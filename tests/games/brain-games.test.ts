import { describe, expect, it } from 'vitest';
import { applyCodeHint, calculateCodeBreakerStars, createCodeBreakerLevel, scoreCodeGuess } from '../../src/games/code-breaker/logic';
import { calculateSpotDifferenceStars, createSpotDifferenceLevel, isSpotDifferenceTarget, renderSpotPanel, validateSpotDifferenceLevel } from '../../src/games/spot-difference/logic';
import { getWordScrambleLevel, validateWordScrambleContent } from '../../src/games/word-scramble/logic';

describe('Code Breaker content and scoring', () => {
  it('generates a valid deterministic secret for all 100 stages', () => {
    for (let stage = 1; stage <= 100; stage++) {
      const level = createCodeBreakerLevel(stage);
      expect(level.secret).toHaveLength(level.slots);
      expect(new Set(level.secret).size).toBe(level.slots);
      expect(level.secret.every(color => color >= 0 && color < level.palette)).toBe(true);
      expect(createCodeBreakerLevel(stage)).toEqual(level);
    }
  });

  it('applies a hint without leaving duplicate colors in another slot', () => {
    expect(applyCodeHint([2, 0, 1, 3], [0, 2, -1, -1], 0)).toEqual([2, -1, -1, -1]);
    expect(applyCodeHint([2, 0, 1, 3], [-1, -1, -1, -1], 2)).toEqual([-1, -1, 1, -1]);
    expect(() => applyCodeHint([1], [1, 2], 0)).toThrow(RangeError);
    expect(() => applyCodeHint([1], [-1], 1)).toThrow(RangeError);
  });

  it('counts exact and misplaced colors without double counting', () => {
    expect(scoreCodeGuess([0, 1, 2, 3], [0, 2, 3, 1])).toEqual({ exact: 1, misplaced: 3 });
    expect(scoreCodeGuess([1, 2, 3, 4], [1, 1, 2, 3])).toEqual({ exact: 1, misplaced: 2 });
    expect(scoreCodeGuess([0, 1, 2, 3], [0, 1, 2, 3])).toEqual({ exact: 4, misplaced: 0 });
  });

  it('deducts one star when a hint is used', () => {
    expect(calculateCodeBreakerStars(2, false)).toBe(3);
    expect(calculateCodeBreakerStars(2, true)).toBe(2);
    expect(calculateCodeBreakerStars(5, false)).toBe(2);
    expect(calculateCodeBreakerStars(5, true)).toBe(1);
    expect(calculateCodeBreakerStars(10, true)).toBe(1);
  });

  it('rejects incomplete guesses', () => {
    expect(() => scoreCodeGuess([0, 1], [0])).toThrow(RangeError);
    expect(() => scoreCodeGuess([0, 1], [0, -1])).toThrow(RangeError);
  });
});

describe('Spot the Difference level content', () => {
  it('provides five distinct tappable difference targets in every stage', () => {
    for (let stage = 1; stage <= 60; stage++) {
      const level = createSpotDifferenceLevel(stage);
      expect(validateSpotDifferenceLevel(level)).toEqual([]);
      expect(level.differentObjects).toHaveLength(5);
      expect(new Set(level.differentObjects).size).toBe(5);
      expect(level.variations).toHaveLength(6);
      expect(isSpotDifferenceTarget(level, level.differentObjects[0]!)).toBe(true);
      const unchangedIndex = [0, 1, 2, 3, 4, 5].find(index => !level.differentObjects.includes(index))!;
      expect(isSpotDifferenceTarget(level, unchangedIndex)).toBe(false);
      expect(renderSpotPanel(level, false, new Set(), null)).not.toBe(renderSpotPanel(level, true, new Set(), null));
    }
  });

  it('deducts one star when a hint is used', () => {
    expect(calculateSpotDifferenceStars(0, false)).toBe(3);
    expect(calculateSpotDifferenceStars(0, true)).toBe(2);
    expect(calculateSpotDifferenceStars(3, false)).toBe(2);
    expect(calculateSpotDifferenceStars(3, true)).toBe(1);
    expect(calculateSpotDifferenceStars(8, true)).toBe(1);
  });

  it('rejects an invalid or duplicated difference target', () => {
    const level = createSpotDifferenceLevel(1);
    expect(validateSpotDifferenceLevel({ ...level, differentObjects: [0, 0, 1, 2, 3] }).length).toBeGreaterThan(0);
  });
});

describe('Word Scramble content', () => {
  it('contains 100 unique words with clues and categories', () => {
    expect(validateWordScrambleContent()).toEqual([]);
    const words = Array.from({ length: 100 }, (_, index) => getWordScrambleLevel(index + 1).word);
    expect(new Set(words).size).toBe(100);
  });

  it('preserves every letter and returns a repeatable scramble for each stage', () => {
    for (let stage = 1; stage <= 100; stage++) {
      const level = getWordScrambleLevel(stage);
      expect([...level.letters].sort()).toEqual([...Array.from(level.word)].sort());
      expect(level.letters.join('')).not.toBe(level.word);
      expect(getWordScrambleLevel(stage)).toEqual(level);
    }
  });

  it('rejects stage numbers outside the content set', () => {
    expect(() => getWordScrambleLevel(0)).toThrow(RangeError);
    expect(() => getWordScrambleLevel(101)).toThrow(RangeError);
  });
});
