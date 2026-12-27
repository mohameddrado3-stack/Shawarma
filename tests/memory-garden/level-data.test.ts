import { describe, expect, it } from 'vitest';
import {
  getMemoryGardenLevel,
  getMemoryPairCount,
  validateMemoryGardenLevel
} from '../../src/games/memory-garden/level-data';

describe('Memory Garden stage data', () => {
  it('starts with eight cards and adds one pair every two stages', () => {
    expect(getMemoryPairCount(1)).toBe(4);
    expect(getMemoryPairCount(2)).toBe(4);
    expect(getMemoryPairCount(3)).toBe(5);
    expect(getMemoryPairCount(15)).toBe(11);
    expect(getMemoryPairCount(17)).toBe(12);
    expect(getMemoryPairCount(18)).toBe(12);
    expect(getMemoryPairCount(19)).toBe(12);
  });

  it('creates a deterministic, valid deck for every stage', () => {
    for (let stage = 1; stage <= 100; stage++) {
      const first = getMemoryGardenLevel(stage);
      const second = getMemoryGardenLevel(stage);
      expect(first).toEqual(second);
      expect(validateMemoryGardenLevel(first)).toEqual([]);
      expect(first.cards).toHaveLength(first.pairCount * 2);
      expect(new Set(first.cards.map(card => card.id)).size).toBe(first.cards.length);
    }
  });

  it('keeps the first 100 shuffled layouts unique', () => {
    const layouts = Array.from({ length: 100 }, (_, index) => getMemoryGardenLevel(index + 1).cards.map(card => card.pairId).join(','));
    expect(new Set(layouts).size).toBe(100);
  });

  it('changes the arrangement after the 18-stage ramp', () => {
    const stage19 = getMemoryGardenLevel(19);
    const stage20 = getMemoryGardenLevel(20);
    expect(stage19.pairCount).toBe(12);
    expect(stage20.pairCount).toBe(12);
    expect(stage19.cards.map(card => card.pairId)).not.toEqual(stage20.cards.map(card => card.pairId));
  });

  it('rejects invalid stage numbers', () => {
    expect(() => getMemoryGardenLevel(0)).toThrow();
    expect(() => getMemoryGardenLevel(1.5)).toThrow();
  });
});
