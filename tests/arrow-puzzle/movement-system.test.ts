import { describe, expect, it } from 'vitest';
import { easeArrowExitProgress, interpolateExitTranslation } from '../../src/games/arrow-puzzle/movement-system';

describe('Arrow exit motion', () => {
  it('eases smoothly from rest to the exact exit point', () => {
    expect(easeArrowExitProgress(-1)).toBe(0);
    expect(easeArrowExitProgress(0)).toBe(0);
    expect(easeArrowExitProgress(0.5)).toBe(0.5);
    expect(easeArrowExitProgress(1)).toBe(1);
    expect(easeArrowExitProgress(2)).toBe(1);
  });

  it('keeps movement monotonic and bounded through the exit', () => {
    const samples = Array.from({ length: 101 }, (_, index) =>
      interpolateExitTranslation({ x: 80, y: -12 }, index / 100)
    );
    expect(samples[0]).toEqual({ x: 0, y: 0 });
    expect(samples[100]).toEqual({ x: 80, y: -12 });
    for (let index = 1; index < samples.length; index++) {
      expect(samples[index]!.x).toBeGreaterThanOrEqual(samples[index - 1]!.x);
      expect(samples[index]!.y).toBeLessThanOrEqual(samples[index - 1]!.y);
    }
  });
});
