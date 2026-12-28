import { createBrushStyle } from './brush-tools';
import { hexToRgba, sampleCanvasColor } from './color-picker';
import { canvasToBlob, LayersManager } from './layers-manager';
import type { ArtPoint, ArtTool, BrushSettings, ShapeTool } from './types';

interface StrokeGesture {
  layerId: string;
  points: ArtPoint[];
  settings: BrushSettings;
  snapshot: Promise<Blob>;
}
interface ShapeGesture {
  layerId: string;
  start: ArtPoint;
  end: ArtPoint;
  settings: BrushSettings;
  tool: ShapeTool;
  snapshot: Promise<Blob>;
}
interface HistoryEntry {
  blob: Blob;
  sequence: number;
}
interface LayerHistory {
  undo: HistoryEntry[];
  redo: HistoryEntry[];
}

const MAX_HISTORY_ENTRIES = 40;
const MAX_HISTORY_BYTES = 32 * 1024 * 1024;
const FILL_TOLERANCE = 26;

export class DrawingEngine {
  private stroke: StrokeGesture | null = null;
  private shape: ShapeGesture | null = null;
  private committing = false;
  private previewFrame = 0;
  private readonly histories = new Map<string, LayerHistory>();
  private historySequence = 0;
  private readonly compositeContext: CanvasRenderingContext2D;
  private readonly previewContext: CanvasRenderingContext2D;

  constructor(
    readonly layers: LayersManager,
    readonly compositeCanvas: HTMLCanvasElement,
    readonly previewCanvas: HTMLCanvasElement
  ) {
    compositeCanvas.width = layers.width;
    compositeCanvas.height = layers.height;
    previewCanvas.width = layers.width;
    previewCanvas.height = layers.height;
    const composite = compositeCanvas.getContext('2d');
    const preview = previewCanvas.getContext('2d');
    if (!composite || !preview) throw new Error('تعذر تشغيل مساحة الرسم');
    this.compositeContext = composite;
    this.previewContext = preview;
    this.render();
  }

  get toolInProgress(): boolean {
    return this.stroke !== null || this.shape !== null || this.committing;
  }

  get activeLayerId(): string {
    return this.layers.activeLayer.id;
  }

  beginStroke(point: ArtPoint, settings: BrushSettings): void {
    if (this.toolInProgress) return;
    const layer = this.layers.activeLayer;
    this.stroke = {
      layerId: layer.id,
      points: [this.clampPoint(point)],
      settings: { ...settings },
      snapshot: this.captureSnapshot(layer.canvas)
    };
    this.schedulePreview('stroke');
  }

  appendStroke(point: ArtPoint): void {
    if (!this.stroke) return;
    const next = this.clampPoint(point);
    const previous = this.stroke.points[this.stroke.points.length - 1];
    if (previous && Math.hypot(next.x - previous.x, next.y - previous.y) < 0.8) return;
    this.stroke.points.push(next);
    this.schedulePreview('stroke');
  }

  async finishStroke(): Promise<boolean> {
    const gesture = this.stroke;
    if (!gesture) return false;
    this.stroke = null;
    this.committing = true;
    this.cancelPreviewFrame();
    this.clearPreview();
    try {
      const layer = this.layers.getLayer(gesture.layerId);
      if (!layer) return false;
      const context = layer.canvas.getContext('2d');
      if (!context) return false;
      const snapshot = await gesture.snapshot;
      this.pushUndo(gesture.layerId, snapshot);
      this.drawStroke(context, gesture.points, gesture.settings);
      this.render();
      return true;
    } finally {
      this.committing = false;
    }
  }

  beginShape(tool: ShapeTool, start: ArtPoint, settings: BrushSettings): void {
    if (this.toolInProgress) return;
    const layer = this.layers.activeLayer;
    const point = this.clampPoint(start);
    this.shape = {
      layerId: layer.id,
      start: point,
      end: point,
      settings: { ...settings },
      tool,
      snapshot: this.captureSnapshot(layer.canvas)
    };
    this.schedulePreview('shape');
  }

  updateShape(point: ArtPoint): void {
    if (!this.shape) return;
    this.shape.end = this.clampPoint(point);
    this.schedulePreview('shape');
  }

  async finishShape(): Promise<boolean> {
    const gesture = this.shape;
    if (!gesture) return false;
    this.shape = null;
    this.committing = true;
    this.cancelPreviewFrame();
    this.clearPreview();
    try {
      const layer = this.layers.getLayer(gesture.layerId);
      const context = layer?.canvas.getContext('2d');
      if (!layer || !context) return false;
      const snapshot = await gesture.snapshot;
      this.pushUndo(gesture.layerId, snapshot);
      this.drawShape(context, gesture.tool, gesture.start, gesture.end, gesture.settings);
      this.render();
      return true;
    } finally {
      this.committing = false;
    }
  }

  cancelGesture(): void {
    this.stroke = null;
    this.shape = null;
    this.cancelPreviewFrame();
    this.clearPreview();
  }

  async fill(point: ArtPoint, color: string, opacity = 1, tolerance = FILL_TOLERANCE): Promise<boolean> {
    if (this.toolInProgress) return false;
    const layer = this.layers.activeLayer;
    const context = layer.canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return false;
    this.committing = true;
    try {
      const snapshot = this.captureSnapshot(layer.canvas);
      const changed = this.floodFill(context, point, color, opacity, tolerance);
      if (!changed) return false;
      this.pushUndo(layer.id, await snapshot);
      this.render();
      return true;
    } finally {
      this.committing = false;
    }
  }

  async clearActiveLayer(): Promise<void> {
    if (this.toolInProgress) return;
    const layer = this.layers.activeLayer;
    const context = layer.canvas.getContext('2d');
    if (!context) return;
    this.committing = true;
    try {
      const snapshot = await this.captureSnapshot(layer.canvas);
      this.pushUndo(layer.id, snapshot);
      context.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      this.render();
    } finally {
      this.committing = false;
    }
  }

  async undo(): Promise<boolean> {
    if (this.toolInProgress) return false;
    const layer = this.layers.activeLayer;
    const history = this.historyFor(layer.id);
    const previous = history.undo.pop();
    if (!previous) return false;
    this.committing = true;
    try {
      this.pushHistoryEntry(history.redo, await this.captureSnapshot(layer.canvas));
      await this.restoreSnapshot(layer.canvas, previous.blob);
      this.render();
      return true;
    } finally {
      this.committing = false;
    }
  }

  async redo(): Promise<boolean> {
    if (this.toolInProgress) return false;
    const layer = this.layers.activeLayer;
    const history = this.historyFor(layer.id);
    const next = history.redo.pop();
    if (!next) return false;
    this.committing = true;
    try {
      this.pushHistoryEntry(history.undo, await this.captureSnapshot(layer.canvas));
      await this.restoreSnapshot(layer.canvas, next.blob);
      this.render();
      return true;
    } finally {
      this.committing = false;
    }
  }

  canUndo(): boolean {
    return this.historyFor(this.layers.activeLayer.id).undo.length > 0;
  }

  canRedo(): boolean {
    return this.historyFor(this.layers.activeLayer.id).redo.length > 0;
  }

  clearHistory(layerId: string): void {
    this.histories.delete(layerId);
  }

  render(): void {
    this.layers.drawComposite(this.compositeContext);
  }

  sampleColor(point: ArtPoint): string | null {
    return sampleCanvasColor(this.compositeContext, point.x, point.y);
  }

  private schedulePreview(kind: 'stroke' | 'shape'): void {
    if (this.previewFrame) return;
    this.previewFrame = requestAnimationFrame(() => {
      this.previewFrame = 0;
      if (kind === 'stroke') this.renderStrokePreview();
      else this.renderShapePreview();
    });
  }

  private cancelPreviewFrame(): void {
    if (!this.previewFrame) return;
    cancelAnimationFrame(this.previewFrame);
    this.previewFrame = 0;
  }

  private renderStrokePreview(): void {
    this.clearPreview();
    if (!this.stroke) return;
    this.drawStroke(this.previewContext, this.stroke.points, this.stroke.settings);
  }

  private renderShapePreview(): void {
    this.clearPreview();
    if (!this.shape) return;
    this.drawShape(
      this.previewContext,
      this.shape.tool,
      this.shape.start,
      this.shape.end,
      this.shape.settings
    );
  }

  private clearPreview(): void {
    this.previewContext.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
  }

  private drawStroke(
    context: CanvasRenderingContext2D,
    points: ArtPoint[],
    settings: BrushSettings
  ): void {
    if (points.length === 0) return;
    const style = createBrushStyle(settings);
    context.save();
    context.globalCompositeOperation = style.composite;
    context.globalAlpha = style.opacity;
    context.strokeStyle = style.color;
    context.fillStyle = style.color;
    context.lineWidth = style.width;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.shadowColor = settings.tool === 'soft-brush' ? style.color : 'transparent';
    context.shadowBlur = style.shadowBlur;

    if (points.length === 1) {
      context.beginPath();
      context.arc(points[0]!.x, points[0]!.y, style.width / 2, 0, Math.PI * 2);
      context.fill();
      context.restore();
      return;
    }

    context.beginPath();
    context.moveTo(points[0]!.x, points[0]!.y);
    for (let index = 1; index < points.length - 1; index++) {
      const current = points[index]!;
      const next = points[index + 1]!;
      const midX = (current.x + next.x) / 2;
      const midY = (current.y + next.y) / 2;
      context.quadraticCurveTo(current.x, current.y, midX, midY);
    }
    const last = points[points.length - 1]!;
    context.lineTo(last.x, last.y);
    context.stroke();
    context.restore();
  }

  private drawShape(
    context: CanvasRenderingContext2D,
    tool: ShapeTool,
    start: ArtPoint,
    end: ArtPoint,
    settings: BrushSettings
  ): void {
    const style = createBrushStyle({ ...settings, tool: 'pencil' });
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);

    context.save();
    context.globalAlpha = Math.min(1, Math.max(0, settings.opacity));
    context.strokeStyle = settings.color;
    context.lineWidth = style.width;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();

    if (tool === 'line') {
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
    } else if (tool === 'rectangle') {
      context.rect(left, top, width, height);
    } else {
      context.ellipse(left + width / 2, top + height / 2, Math.max(0.5, width / 2), Math.max(0.5, height / 2), 0, 0, Math.PI * 2);
    }
    context.stroke();
    context.restore();
  }

  private floodFill(
    context: CanvasRenderingContext2D,
    point: ArtPoint,
    hexColor: string,
    opacity: number,
    tolerance: number
  ): boolean {
    const width = context.canvas.width;
    const height = context.canvas.height;
    const x = Math.floor(point.x);
    const y = Math.floor(point.y);
    if (x < 0 || y < 0 || x >= width || y >= height) return false;

    const image = context.getImageData(0, 0, width, height);
    const data = image.data;
    const start = (y * width + x) * 4;
    const target = [data[start]!, data[start + 1]!, data[start + 2]!, data[start + 3]!];
    const fill = hexToRgba(hexColor, opacity);
    const replacement = [fill.r, fill.g, fill.b, Math.round(fill.a * 255)];
    if (target.every((channel, index) => Math.abs(channel - replacement[index]!) <= 1)) return false;

    const pixelCount = width * height;
    // One bit per pixel replaces a full byte-per-pixel visited array. The work
    // queue grows with the connected region instead of allocating for the whole canvas.
    const queued = new Uint8Array(Math.ceil(pixelCount / 8));
    let queue = new Int32Array(Math.min(pixelCount, 4096));
    let readIndex = 0;
    let writeIndex = 0;

    const matches = (pixelIndex: number): boolean => {
      const offset = pixelIndex * 4;
      return (
        Math.abs(data[offset]! - target[0]!) <= tolerance &&
        Math.abs(data[offset + 1]! - target[1]!) <= tolerance &&
        Math.abs(data[offset + 2]! - target[2]!) <= tolerance &&
        Math.abs(data[offset + 3]! - target[3]!) <= tolerance
      );
    };

    const enqueue = (pixelIndex: number): void => {
      const byteIndex = pixelIndex >> 3;
      const bit = 1 << (pixelIndex & 7);
      if ((queued[byteIndex]! & bit) !== 0 || !matches(pixelIndex)) return;
      queued[byteIndex] = queued[byteIndex]! | bit;

      if (writeIndex >= queue.length && queue.length < pixelCount) {
        const capacity = Math.min(pixelCount, Math.max(64, queue.length * 2));
        const expanded = new Int32Array(capacity);
        expanded.set(queue);
        queue = expanded;
      }
      queue[writeIndex++] = pixelIndex;
    };

    enqueue(y * width + x);
    let changed = 0;
    while (readIndex < writeIndex) {
      const pixelIndex = queue[readIndex++]!;
      const offset = pixelIndex * 4;
      data[offset] = replacement[0]!;
      data[offset + 1] = replacement[1]!;
      data[offset + 2] = replacement[2]!;
      data[offset + 3] = replacement[3]!;
      changed++;

      const px = pixelIndex % width;
      const py = Math.floor(pixelIndex / width);
      if (px > 0) enqueue(pixelIndex - 1);
      if (px < width - 1) enqueue(pixelIndex + 1);
      if (py > 0) enqueue(pixelIndex - width);
      if (py < height - 1) enqueue(pixelIndex + width);
    }

    if (changed === 0) return false;
    context.putImageData(image, 0, 0);
    return true;
  }

  private captureSnapshot(canvas: HTMLCanvasElement): Promise<Blob> {
    // Undo/redo must be lossless; re-compressing WebP snapshots would soften
    // edges and accumulate artifacts after repeated undo/redo cycles.
    return canvasToBlob(canvas, 'image/png');
  }

  private async restoreSnapshot(canvas: HTMLCanvasElement, blob: Blob): Promise<void> {
    const bitmap = await createImageBitmap(blob);
    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      throw new Error('تعذر استرجاع الطبقة');
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
  }

  private pushUndo(layerId: string, snapshot: Blob): void {
    const history = this.historyFor(layerId);
    history.redo = [];
    this.pushHistoryEntry(history.undo, snapshot);
  }

  private pushHistoryEntry(target: HistoryEntry[], blob: Blob): void {
    if (blob.size > MAX_HISTORY_BYTES) return;
    target.push({ blob, sequence: ++this.historySequence });
    this.trimHistoryBudget();
  }

  private trimHistoryBudget(): void {
    const entries = (): Array<{ stack: HistoryEntry[]; index: number; sequence: number }> => {
      const result: Array<{ stack: HistoryEntry[]; index: number; sequence: number }> = [];
      for (const history of this.histories.values()) {
        for (const stack of [history.undo, history.redo]) {
          stack.forEach((entry, index) => result.push({ stack, index, sequence: entry.sequence }));
        }
      }
      return result;
    };

    let current = entries();
    const count = (): number => current.length;
    const bytes = (): number => current.reduce((sum, item) => sum + item.stack[item.index]!.blob.size, 0);
    while (count() > MAX_HISTORY_ENTRIES || bytes() > MAX_HISTORY_BYTES) {
      const oldest = current.reduce((previous, item) =>
        item.sequence < previous.sequence ? item : previous
      );
      oldest.stack.splice(oldest.index, 1);
      current = entries();
      if (current.length === 0) break;
    }
  }

  private historyFor(layerId: string): LayerHistory {
    let history = this.histories.get(layerId);
    if (!history) {
      history = { undo: [], redo: [] };
      this.histories.set(layerId, history);
    }
    return history;
  }

  private clampPoint(point: ArtPoint): ArtPoint {
    return {
      x: Math.min(this.layers.width, Math.max(0, point.x)),
      y: Math.min(this.layers.height, Math.max(0, point.y))
    };
  }
}
