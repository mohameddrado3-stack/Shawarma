import { describe, expect, it } from 'vitest';
import {
  BALL_SORT_LEVELS,
  getBallSortLevel,
  validateAllBallSortLevels,
  validateBallSortLevel
} from '../../src/games/ball-sort/level-generator';
import { findHintMove } from '../../src/games/ball-sort/hint-system';
import { applyBallMove, isSolved } from '../../src/games/ball-sort/tube-system';

describe('Ball Sort fixed stage data', () => {
  it('contains 100 unique, validated boards and unique seeds', () => {
    expect(BALL_SORT_LEVELS).toHaveLength(100);
    expect(validateAllBallSortLevels()).toEqual([]);
    expect(new Set(BALL_SORT_LEVELS.map(level => level.id)).size).toBe(100);
    expect(new Set(BALL_SORT_LEVELS.map(level => JSON.stringify(level.tubes))).size).toBe(100);
    expect(new Set(BALL_SORT_LEVELS.map(level => level.seed)).size).toBe(100);
  });

  it('ramps color count and difficulty band across all 100 stages', () => {
    const milestones = [[1, 2], [6, 3], [13, 4], [21, 5], [33, 6], [47, 7], [65, 8]] as const;
    for (const [stage, colors] of milestones) {
      expect(getBallSortLevel(stage)?.colors, `stage ${stage}`).toBe(colors);
    }
    for (const level of BALL_SORT_LEVELS) {
      expect(level.difficultyBand, `stage ${level.id}`).toBe(Math.ceil(level.id / 10));
    }
    const distribution = BALL_SORT_LEVELS.reduce<Record<number, number>>((counts, level) => {
      counts[level.colors] = (counts[level.colors] ?? 0) + 1;
      return counts;
    }, {});
    expect(distribution).toEqual({ 2: 5, 3: 7, 4: 8, 5: 12, 6: 14, 7: 18, 8: 36 });
  });

  it('replays every stage solution legally, with no repeated board state', () => {
    for (const level of BALL_SORT_LEVELS) {
      let state = level.tubes.map(tube => [...tube]);
      const visited = new Set([JSON.stringify(state)]);
      for (const move of level.solution) {
        const result = applyBallMove(state, move.from, move.to, level.capacity);
        expect(result, `stage ${level.id}, move ${move.from}->${move.to}`).not.toBeNull();
        expect(result?.move.color).toBe(move.color);
        state = result!.state;
        const signature = JSON.stringify(state);
        expect(visited.has(signature), `stage ${level.id} contains a redundant loop`).toBe(false);
        visited.add(signature);
      }
      expect(isSolved(state, level.colors, level.capacity), `stage ${level.id}`).toBe(true);
      expect(level.solutionLength).toBe(level.solution.length);
      expect(level.verification.legalMovesReplayed).toBe(level.solution.length);
    }
  });

  it('provides a working hint at every step of every stored solution', () => {
    for (const level of BALL_SORT_LEVELS) {
      let state = level.tubes.map(tube => [...tube]);
      for (const [index, move] of level.solution.entries()) {
        expect(findHintMove(state, level), `stage ${level.id}, hint step ${index + 1}`).toEqual(move);
        const result = applyBallMove(state, move.from, move.to, level.capacity);
        expect(result).not.toBeNull();
        state = result!.state;
      }
      expect(findHintMove(state, level)).toBeNull();
    }
  });

  it('returns null for unknown stages and validates known stages', () => {
    expect(getBallSortLevel(0)).toBeNull();
    expect(getBallSortLevel(101)).toBeNull();
    expect(validateBallSortLevel(BALL_SORT_LEVELS[0]!)).toEqual([]);
  });
});
