import { describe, expect, it } from 'vitest';
import {
  BALL_SORT_LEVELS,
  getBallSortLevel,
  validateAllBallSortLevels,
  validateBallSortLevel
} from '../../src/games/ball-sort/level-generator';
import { applyBallMove, isSolved } from '../../src/games/ball-sort/tube-system';

describe('Ball Sort fixed stage data', () => {
  it('contains exactly 100 unique and validated stages', () => {
    expect(BALL_SORT_LEVELS).toHaveLength(100);
    expect(validateAllBallSortLevels()).toEqual([]);
    const ids = new Set(BALL_SORT_LEVELS.map(level => level.id));
    const boards = new Set(BALL_SORT_LEVELS.map(level => JSON.stringify(level.tubes)));
    expect(ids.size).toBe(100);
    expect(boards.size).toBe(100);
  });

  it('increases its color count over the first difficulty bands', () => {
    expect(BALL_SORT_LEVELS[0]?.colors).toBe(2);
    expect(BALL_SORT_LEVELS[3]?.colors).toBe(3);
    expect(BALL_SORT_LEVELS[6]?.colors).toBe(4);
    expect(BALL_SORT_LEVELS[99]?.colors).toBe(8);
  });

  it('replays every stored solution using only legal single-ball moves', () => {
    for (const level of BALL_SORT_LEVELS) {
      let state = level.tubes.map(tube => [...tube]);
      for (const move of level.solution) {
        const result = applyBallMove(state, move.from, move.to, level.capacity);
        expect(result, `stage ${level.id}, move ${move.from}->${move.to}`).not.toBeNull();
        expect(result?.move.color).toBe(move.color);
        state = result!.state;
      }
      expect(isSolved(state, level.colors, level.capacity), `stage ${level.id}`).toBe(true);
    }
  });

  it('returns null for an unknown stage and validates a known stage', () => {
    expect(getBallSortLevel(0)).toBeNull();
    expect(getBallSortLevel(101)).toBeNull();
    expect(validateBallSortLevel(BALL_SORT_LEVELS[0]!)).toEqual([]);
  });
});