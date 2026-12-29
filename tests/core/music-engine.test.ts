import { describe, expect, it } from 'vitest';
import { MUSIC_LIBRARY, type MusicScene } from '../../src/core/music-engine';

const scenes: MusicScene[] = ['home', 'art-studio', 'memory-garden', 'code-breaker', 'spot-difference', 'word-scramble'];

describe('Offline music scenes', () => {
  it('provides a distinct pattern for every active game', () => {
    expect(Object.keys(MUSIC_LIBRARY).sort()).toEqual([...scenes].sort());
    const signatures = scenes.map(scene => {
      const pattern = MUSIC_LIBRARY[scene];
      return pattern.bpm + ':' + pattern.wave + ':' + pattern.steps.map(step => step.join(',')).join('|');
    });
    expect(new Set(signatures).size).toBe(scenes.length);
  });

  it('uses valid tempo, levels and a consistent 16-step pattern', () => {
    for (const scene of scenes) {
      const pattern = MUSIC_LIBRARY[scene];
      expect(pattern.bpm).toBeGreaterThanOrEqual(55);
      expect(pattern.bpm).toBeLessThanOrEqual(120);
      expect(pattern.level).toBeGreaterThan(0);
      expect(pattern.level).toBeLessThanOrEqual(1);
      expect(pattern.steps).toHaveLength(16);
      expect(pattern.steps.flat().every(note => Number.isInteger(note) && note >= 24 && note <= 96)).toBe(true);
    }
  });
});
