import { describe, expect, it } from 'vitest';
import { calculateMemoryStars, getMemoryStarThresholds } from '../../src/games/memory-garden/scoring-system';

describe('Memory Garden scoring', () => {
  it('uses attempt thresholds in normal mode', () => {
    const limits = getMemoryStarThresholds(4);
    expect(calculateMemoryStars('normal', 4, limits.normalThreeStarAttempts, 0)).toBe(3);
    expect(calculateMemoryStars('normal', 4, limits.normalThreeStarAttempts + 1, 0)).toBe(2);
    expect(calculateMemoryStars('normal', 4, limits.normalTwoStarAttempts + 1, 0)).toBe(1);
  });

  it('uses elapsed time thresholds in timed mode', () => {
    const limits = getMemoryStarThresholds(12);
    expect(calculateMemoryStars('timed', 12, 100, limits.timedThreeStarMs)).toBe(3);
    expect(calculateMemoryStars('timed', 12, 100, limits.timedThreeStarMs + 1)).toBe(2);
    expect(calculateMemoryStars('timed', 12, 100, limits.timedTwoStarMs + 1)).toBe(1);
  });

  it('rejects unsupported pair counts', () => {
    expect(() => getMemoryStarThresholds(3)).toThrow();
  });
});
