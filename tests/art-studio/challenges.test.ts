import { describe, expect, it } from 'vitest';
import { ART_STUDIO_CHALLENGES, getArtStudioChallenge, validateArtStudioChallenges } from '../../src/games/art-studio/levels/challenges';

describe('Art Studio challenge levels', () => {
  it('contains 20 authored challenges with valid instructions and palettes', () => {
    expect(ART_STUDIO_CHALLENGES).toHaveLength(20);
    expect(validateArtStudioChallenges()).toEqual([]);
    expect(new Set(ART_STUDIO_CHALLENGES.map(item => item.id)).size).toBe(20);
    expect(new Set(ART_STUDIO_CHALLENGES.map(item => item.title)).size).toBe(20);
  });

  it('returns known challenges and rejects unknown ids', () => {
    expect(getArtStudioChallenge(1)?.title).toBe('شروق هادي');
    expect(getArtStudioChallenge(20)?.title).toBe('الغلاف النهائي');
    expect(getArtStudioChallenge(0)).toBeNull();
    expect(getArtStudioChallenge(21)).toBeNull();
  });

  it('covers all difficulty bands and provides review criteria', () => {
    const bands = new Set(ART_STUDIO_CHALLENGES.map(item => item.difficulty));
    expect(bands).toEqual(new Set(['بداية', 'متوسط', 'متقدم']));
    expect(ART_STUDIO_CHALLENGES.every(item => item.checklist.length >= 3)).toBe(true);
  });
});
