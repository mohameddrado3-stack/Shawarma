import { afterEach, describe, expect, it, vi } from 'vitest';
import { ArrowCameraControls, normalizeArrowViewBox } from '../../src/games/arrow-puzzle/camera-controls';

class FakeSvg extends EventTarget {
  style = { touchAction: '' };
  viewBox = { baseVal: { x: 0, y: 0, width: 100, height: 100 } };

  getBoundingClientRect(): DOMRect {
    return {
      x: 0, y: 0, left: 0, top: 0, right: 200, bottom: 200,
      width: 200, height: 200, toJSON: () => ({})
    } as DOMRect;
  }

  getScreenCTM(): null { return null; }
  setPointerCapture(): void {}

  setAttribute(name: string, value: string): void {
    if (name !== 'viewBox') return;
    const [x, y, width, height] = value.split(' ').map(Number);
    Object.assign(this.viewBox.baseVal, { x, y, width, height });
  }
}

function pointerEvent(type: string, pointerId: number, clientX: number, clientY: number): Event {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, {
    pointerId: { value: pointerId },
    clientX: { value: clientX },
    clientY: { value: clientY }
  });
  return event;
}

afterEach(() => vi.unstubAllGlobals());

describe('Arrow camera pointer lifecycle', () => {
  it('keeps the remaining finger usable for panning after the other pinch pointer is cancelled', () => {
    vi.stubGlobal('Element', class Element {});
    const svg = new FakeSvg();
    const onTap = vi.fn();
    const camera = new ArrowCameraControls(svg as unknown as SVGSVGElement, onTap);

    svg.dispatchEvent(pointerEvent('pointerdown', 1, 40, 60));
    svg.dispatchEvent(pointerEvent('pointerdown', 2, 140, 60));
    svg.dispatchEvent(pointerEvent('pointermove', 2, 100, 60));
    const widthAfterPinch = svg.viewBox.baseVal.width;

    svg.dispatchEvent(pointerEvent('pointercancel', 1, 40, 60));
    const xBeforePan = svg.viewBox.baseVal.x;
    const yBeforePan = svg.viewBox.baseVal.y;
    svg.dispatchEvent(pointerEvent('pointermove', 2, 120, 80));

    expect(svg.viewBox.baseVal.width).toBeCloseTo(widthAfterPinch, 5);
    expect(svg.viewBox.baseVal.x).not.toBeCloseTo(xBeforePan, 5);
    expect(svg.viewBox.baseVal.y).not.toBeCloseTo(yBeforePan, 5);
    svg.dispatchEvent(pointerEvent('pointerup', 2, 120, 80));
    expect(onTap).not.toHaveBeenCalled();
    camera.destroy();
  });

  it('ignores a late lost-pointer event after the pointer has already ended', () => {
    vi.stubGlobal('Element', class Element {});
    const svg = new FakeSvg();
    const onTap = vi.fn();
    const camera = new ArrowCameraControls(svg as unknown as SVGSVGElement, onTap);

    svg.dispatchEvent(pointerEvent('pointerdown', 4, 50, 50));
    svg.dispatchEvent(pointerEvent('pointerup', 4, 50, 50));
    svg.dispatchEvent(pointerEvent('lostpointercapture', 4, 50, 50));
    expect(onTap).toHaveBeenCalledTimes(1);
    camera.destroy();
  });
});


describe('Arrow camera viewBox persistence', () => {
  it('preserves valid zoom and pan coordinates through a board re-render', () => {
    expect(normalizeArrowViewBox('12.5 -4 64 64')).toBe('12.5 -4 64 64');
    expect(normalizeArrowViewBox(' 12.5, -4, 64, 64 ')).toBe('12.5 -4 64 64');
  });

  it('falls back safely for malformed or unusable viewBoxes', () => {
    expect(normalizeArrowViewBox(null)).toBe('0 0 100 100');
    expect(normalizeArrowViewBox('not-a-viewbox')).toBe('0 0 100 100');
    expect(normalizeArrowViewBox('0 0 0 100')).toBe('0 0 100 100');
    expect(normalizeArrowViewBox('0 0 100 NaN')).toBe('0 0 100 100');
  });
});
