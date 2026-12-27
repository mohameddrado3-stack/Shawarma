export interface PointerPoint {
  x: number;
  y: number;
  pointerId: number;
  pointerType: string;
}

export interface InputHandlers {
  onTap?: (point: PointerPoint) => void;
  onDragStart?: (point: PointerPoint) => void;
  onDragMove?: (point: PointerPoint, delta: { x: number; y: number }) => void;
  onDragEnd?: (point: PointerPoint) => void;
  onMultiPointerChange?: (count: number) => void;
}

export class InputManager {
  private readonly pointers = new Map<number, PointerPoint>();
  private primaryId: number | null = null;
  private origin: PointerPoint | null = null;
  private last: PointerPoint | null = null;
  private dragging = false;

  constructor(private readonly element: HTMLElement, private readonly handlers: InputHandlers) {}

  attach(): () => void {
    this.element.addEventListener('pointerdown', this.onPointerDown);
    this.element.addEventListener('pointermove', this.onPointerMove);
    this.element.addEventListener('pointerup', this.onPointerUp);
    this.element.addEventListener('pointercancel', this.onPointerCancel);
    this.element.addEventListener('lostpointercapture', this.onPointerCancel);
    return () => this.detach();
  }

  detach(): void {
    this.element.removeEventListener('pointerdown', this.onPointerDown);
    this.element.removeEventListener('pointermove', this.onPointerMove);
    this.element.removeEventListener('pointerup', this.onPointerUp);
    this.element.removeEventListener('pointercancel', this.onPointerCancel);
    this.element.removeEventListener('lostpointercapture', this.onPointerCancel);
    this.pointers.clear();
    this.primaryId = null;
    this.origin = null;
    this.last = null;
    this.dragging = false;
  }

  private point(event: PointerEvent): PointerPoint {
    const rect = this.element.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      pointerId: event.pointerId,
      pointerType: event.pointerType
    };
  }

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = this.point(event);
    this.pointers.set(event.pointerId, point);
    this.handlers.onMultiPointerChange?.(this.pointers.size);
    if (this.pointers.size > 1) {
      this.primaryId = null;
      this.dragging = false;
      return;
    }
    this.primaryId = event.pointerId;
    this.origin = point;
    this.last = point;
    this.dragging = false;
    this.element.setPointerCapture?.(event.pointerId);
  };

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.pointers.has(event.pointerId)) return;
    const point = this.point(event);
    this.pointers.set(event.pointerId, point);
    if (this.primaryId !== event.pointerId || !this.origin || !this.last || this.pointers.size !== 1) return;
    const dx = point.x - this.origin.x;
    const dy = point.y - this.origin.y;
    if (!this.dragging && Math.hypot(dx, dy) >= 7) {
      this.dragging = true;
      this.handlers.onDragStart?.(this.origin);
    }
    if (this.dragging) {
      this.handlers.onDragMove?.(point, { x: point.x - this.last.x, y: point.y - this.last.y });
    }
    this.last = point;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    const point = this.point(event);
    const wasPrimary = this.primaryId === event.pointerId;
    this.pointers.delete(event.pointerId);
    if (wasPrimary) {
      if (this.dragging) this.handlers.onDragEnd?.(point);
      else if (this.pointers.size === 0) this.handlers.onTap?.(point);
      this.primaryId = null;
      this.origin = null;
      this.last = null;
      this.dragging = false;
    }
    this.handlers.onMultiPointerChange?.(this.pointers.size);
  };

  private readonly onPointerCancel = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
    if (this.primaryId === event.pointerId) {
      this.primaryId = null;
      this.origin = null;
      this.last = null;
      this.dragging = false;
    }
    this.handlers.onMultiPointerChange?.(this.pointers.size);
  };
}