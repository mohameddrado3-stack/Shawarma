import { describe, expect, it } from 'vitest';
import { fitImageIntoCanvas } from '../../src/games/art-studio/image-import';

describe('Art Studio image import placement', () => {
  it('fits large images inside the canvas without changing aspect ratio', () => {
    const placement = fitImageIntoCanvas(4000, 2000, 1000, 1000);
    expect(placement).toEqual({ x: 0, y: 250, width: 1000, height: 500 });
  });

  it('centers smaller images without upscaling them', () => {
    expect(fitImageIntoCanvas(400, 200, 1000, 800)).toEqual({
      x: 300, y: 300, width: 400, height: 200
    });
  });

  it('rejects invalid dimensions', () => {
    expect(fitImageIntoCanvas(0, 200, 1000, 800)).toBeNull();
    expect(fitImageIntoCanvas(400, 200, Infinity, 800)).toBeNull();
  });
});
