import { describe, expect, it } from 'vitest';
import { getSnowParticleCount } from '../../src/ui/home/winter-effects';

describe('winter home snowfall budget', () => {
  it('keeps the particle pool inside the mobile performance budget', () => {
    expect(getSnowParticleCount(320)).toBe(32);
    expect(getSnowParticleCount(430)).toBe(43);
    expect(getSnowParticleCount(1000)).toBe(48);
  });

  it('uses a safe minimum for very narrow viewports', () => {
    expect(getSnowParticleCount(0)).toBe(18);
  });

  it('falls back safely for invalid viewport widths', () => {
    expect(getSnowParticleCount(Number.NaN)).toBe(36);
    expect(getSnowParticleCount(Number.POSITIVE_INFINITY)).toBe(36);
  });
});
