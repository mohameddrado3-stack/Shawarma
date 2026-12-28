import { MAX_CANVAS_DIMENSION, MAX_LAYERS, MIN_CANVAS_DIMENSION } from './types';
import type { LayerBlendMode, LayerView, SavedLayer } from './types';

export interface CanvasLayer extends LayerView {
  canvas: HTMLCanvasElement;
}

const BLEND_MODES: LayerBlendMode[] = ['source-over', 'multiply', 'screen', 'overlay'];

export function normalizeLayerBlendMode(value: unknown): LayerBlendMode {
  return typeof value === 'string' && BLEND_MODES.includes(value as LayerBlendMode)
    ? value as LayerBlendMode
    : 'source-over';
}

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `layer-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/png', quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('تعذر تجهيز صورة الطبقة للحفظ'));
    }, type, quality);
  });
}

export class LayersManager {
  private layers: CanvasLayer[];
  private activeId: string;

  constructor(readonly width: number, readonly height: number) {
    const first = this.createLayerRecord('الطبقة 1');
    this.layers = [first];
    this.activeId = first.id;
  }

  static async restore(width: number, height: number, saved: SavedLayer[], activeLayerId?: string): Promise<LayersManager> {
    if (!Number.isInteger(width) || !Number.isInteger(height) ||
      width < MIN_CANVAS_DIMENSION || height < MIN_CANVAS_DIMENSION ||
      width > MAX_CANVAS_DIMENSION || height > MAX_CANVAS_DIMENSION) {
      throw new Error('مقاس لوحة الرسم المحفوظة غير صالح.');
    }
    if (!Array.isArray(saved) || saved.length === 0 || saved.length > MAX_LAYERS) {
      throw new Error('عدد طبقات المشروع المحفوظ غير صالح.');
    }
    const ids = new Set<string>();
    let totalBytes = 0;
    for (const item of saved) {
      if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id) ||
        typeof item.name !== 'string' || !item.name.trim() || item.name.length > 32 ||
        typeof item.visible !== 'boolean' || !Number.isFinite(item.opacity) || item.opacity < 0 || item.opacity > 1 ||
        (item.blendMode !== undefined && !BLEND_MODES.includes(item.blendMode)) || !(item.bitmap instanceof Blob) || item.bitmap.size <= 0 || item.bitmap.size > 32 * 1024 * 1024) {
        throw new Error('بيانات إحدى طبقات الرسمة المحفوظة غير صالحة.');
      }
      ids.add(item.id);
      totalBytes += item.bitmap.size;
      if (totalBytes > 96 * 1024 * 1024) throw new Error('حجم مشروع الرسم أكبر من الحد الآمن للتحميل.');
    }
    const manager = new LayersManager(width, height);
    manager.layers = [];

    for (const item of saved) {
      const layer = manager.createLayerRecord(item.name, item.id);
      layer.visible = item.visible;
      layer.opacity = Math.min(1, Math.max(0, item.opacity));
      layer.blendMode = normalizeLayerBlendMode(item.blendMode);
      const bitmap = await createImageBitmap(item.bitmap);
      try {
        const context = layer.canvas.getContext('2d');
        if (!context) throw new Error('المتصفح مش قادر يفتح مساحة الرسم');
        context.drawImage(bitmap, 0, 0, width, height);
      } finally {
        bitmap.close();
      }
      manager.layers.push(layer);
    }

    manager.activeId = manager.layers.some(layer => layer.id === activeLayerId)
      ? activeLayerId!
      : manager.layers[manager.layers.length - 1]!.id;
    return manager;
  }

  get count(): number {
    return this.layers.length;
  }

  get activeLayer(): CanvasLayer {
    const layer = this.layers.find(item => item.id === this.activeId);
    if (!layer) throw new Error('الطبقة النشطة مش موجودة');
    return layer;
  }

  getLayers(): LayerView[] {
    return this.layers.map(({ id, name, visible, opacity, blendMode }) => ({
      id, name, visible, opacity, blendMode, active: id === this.activeId
    }));
  }

  getLayer(id: string): CanvasLayer | null {
    return this.layers.find(layer => layer.id === id) ?? null;
  }

  setActive(id: string): boolean {
    if (!this.layers.some(layer => layer.id === id)) return false;
    this.activeId = id;
    return true;
  }

  addLayer(name?: string): CanvasLayer {
    if (this.layers.length >= MAX_LAYERS) throw new Error(`وصلنا للحد الأقصى للطبقات: ${MAX_LAYERS}`);
    const layer = this.createLayerRecord(name?.trim() || `الطبقة ${this.layers.length + 1}`);
    const activeIndex = this.layers.findIndex(item => item.id === this.activeId);
    this.layers.splice(activeIndex + 1, 0, layer);
    this.activeId = layer.id;
    return layer;
  }

  duplicateLayer(id = this.activeId): CanvasLayer {
    if (this.layers.length >= 12) throw new Error('وصلنا للحد الأقصى للطبقات: 12');
    const sourceIndex = this.layers.findIndex(layer => layer.id === id);
    const source = this.layers[sourceIndex];
    if (!source) throw new Error('الطبقة المطلوب نسخها مش موجودة');
    const duplicate = this.createLayerRecord(`${source.name} - نسخة`);
    duplicate.visible = source.visible;
    duplicate.opacity = source.opacity;
    duplicate.blendMode = source.blendMode;
    const context = duplicate.canvas.getContext('2d');
    if (!context) throw new Error('تعذر نسخ محتوى الطبقة');
    context.drawImage(source.canvas, 0, 0);
    this.layers.splice(sourceIndex + 1, 0, duplicate);
    this.activeId = duplicate.id;
    return duplicate;
  }

  removeLayer(id = this.activeId): boolean {
    if (this.layers.length <= 1) return false;
    const index = this.layers.findIndex(layer => layer.id === id);
    if (index < 0) return false;
    const [removed] = this.layers.splice(index, 1);
    if (removed?.id === this.activeId) {
      this.activeId = this.layers[Math.max(0, index - 1)]!.id;
    }
    return true;
  }

  renameLayer(id: string, name: string): boolean {
    const normalized = name.trim().slice(0, 32);
    if (!normalized) return false;
    const layer = this.getLayer(id);
    if (!layer) return false;
    layer.name = normalized;
    return true;
  }

  setVisibility(id: string, visible: boolean): boolean {
    const layer = this.getLayer(id);
    if (!layer) return false;
    layer.visible = visible;
    return true;
  }

  setOpacity(id: string, opacity: number): boolean {
    const layer = this.getLayer(id);
    if (!layer || !Number.isFinite(opacity)) return false;
    layer.opacity = Math.min(1, Math.max(0, opacity));
    return true;
  }

  setBlendMode(id: string, blendMode: unknown): boolean {
    const layer = this.getLayer(id);
    if (!layer || !BLEND_MODES.includes(blendMode as LayerBlendMode)) return false;
    layer.blendMode = blendMode as LayerBlendMode;
    return true;
  }

  moveLayer(id: string, targetIndex: number): boolean {
    const from = this.layers.findIndex(layer => layer.id === id);
    if (from < 0 || !Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= this.layers.length) return false;
    const [layer] = this.layers.splice(from, 1);
    if (!layer) return false;
    this.layers.splice(targetIndex, 0, layer);
    return true;
  }

  mergeActiveDown(): boolean {
    const upperIndex = this.layers.findIndex(layer => layer.id === this.activeId);
    if (upperIndex <= 0) return false;
    const lower = this.layers[upperIndex - 1]!;
    const upper = this.layers[upperIndex]!;
    // Flattening blended or translucent lower layers changes how pixels composite with layers beneath.
    if (lower.opacity !== 1 || lower.blendMode !== 'source-over' || upper.blendMode !== 'source-over') return false;
    const merged = makeCanvas(this.width, this.height);
    const context = merged.getContext('2d');
    if (!context) throw new Error('تعذر دمج الطبقات');

    if (lower.visible) {
      context.globalAlpha = lower.opacity;
      context.drawImage(lower.canvas, 0, 0);
    }
    if (upper.visible) {
      context.globalAlpha = upper.opacity;
      context.globalCompositeOperation = upper.blendMode;
      context.drawImage(upper.canvas, 0, 0);
    }
    context.globalAlpha = 1;

    lower.canvas = merged;
    lower.visible = lower.visible || upper.visible;
    lower.opacity = 1;
    lower.name = (lower.name + ' + ' + upper.name).slice(0, 32);
    this.layers.splice(upperIndex, 1);
    this.activeId = lower.id;
    return true;
  }

  drawComposite(context: CanvasRenderingContext2D): void {
    context.clearRect(0, 0, this.width, this.height);
    for (const layer of this.layers) {
      if (!layer.visible || layer.opacity <= 0) continue;
      context.save();
      context.globalAlpha = layer.opacity;
      context.globalCompositeOperation = layer.blendMode;
      context.drawImage(layer.canvas, 0, 0);
      context.restore();
    }
  }

  async serialize(): Promise<SavedLayer[]> {
    const records: SavedLayer[] = [];
    for (const layer of this.layers) {
      records.push({
        id: layer.id,
        name: layer.name,
        visible: layer.visible,
        opacity: layer.opacity,
        blendMode: layer.blendMode,
        bitmap: await canvasToBlob(layer.canvas)
      });
    }
    return records;
  }

  private createLayerRecord(name: string, id = createId()): CanvasLayer {
    return {
      id,
      name,
      visible: true,
      opacity: 1,
      blendMode: 'source-over',
      active: false,
      canvas: makeCanvas(this.width, this.height)
    };
  }
}
