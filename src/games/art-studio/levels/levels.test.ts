import { describe, expect, it } from 'vitest';
import { artLevels } from './index';

describe('art studio challenge levels', () => {
  it('keeps the eight challenge files in a stable sequence', () => {
    expect(artLevels).toHaveLength(8);
    expect(artLevels.map((level) => level.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('uses unique ids and complete Arabic challenge instructions', () => {
    const ids = artLevels.map((level) => level.id);
    expect(new Set(ids).size).toBe(artLevels.length);

    for (const level of artLevels) {
      expect(level.title.trim().length).toBeGreaterThan(0);
      expect(level.prompt.trim().length).toBeGreaterThan(12);
      expect(level.hint.trim().length).toBeGreaterThan(12);
      expect(level.suggestedColors.length).toBeGreaterThanOrEqual(3);
      expect(level.suggestedColors.every((color) => /^#[0-9a-f]{6}$/i.test(color))).toBe(true);
    }
  });
});
