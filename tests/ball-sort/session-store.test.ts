import { describe, expect, it } from 'vitest';
import { BALL_SORT_LEVELS } from '../../src/games/ball-sort/level-generator';
import {
  createBallSortSession,
  isValidBallSortBoard,
  normalizeBallSortSession
} from '../../src/games/ball-sort/session-store';
import { cloneTubeState } from '../../src/games/ball-sort/tube-system';

describe('Ball Sort session validation', () => {
  const level = BALL_SORT_LEVELS[0]!;

  it('accepts the initial board and a legitimately consumed extra tube', () => {
    const initial = createBallSortSession(level);
    expect(isValidBallSortBoard(initial.tubes, level)).toBe(true);
    expect(normalizeBallSortSession(initial, level)).toEqual(initial);

    const expanded = {
      ...initial,
      tubes: [...cloneTubeState(level.tubes), []],
      extraTubeRemaining: 0
    };
    expect(isValidBallSortBoard(expanded.tubes, level)).toBe(true);
    expect(normalizeBallSortSession(expanded, level)).toEqual(expanded);
  });

  it('rejects a color that does not exist in this level even when valid color totals remain unchanged', () => {
    const initial = createBallSortSession(level);
    const invalid = cloneTubeState(level.tubes);
    invalid[0]!.push(7);
    expect(isValidBallSortBoard(invalid, level)).toBe(false);
    const restored = normalizeBallSortSession({ ...initial, tubes: invalid }, level);
    expect(restored).toEqual(initial);
  });

  it('rejects missing/extra balls and an extra tube whose resource was not used', () => {
    const initial = createBallSortSession(level);
    const missing = cloneTubeState(level.tubes);
    missing[1]!.pop();
    expect(normalizeBallSortSession({ ...initial, tubes: missing }, level)).toEqual(initial);

    const extraTube = [...cloneTubeState(level.tubes), []];
    expect(normalizeBallSortSession({ ...initial, tubes: extraTube, extraTubeRemaining: 1 }, level)).toEqual(initial);
  });

  it('rejects undo snapshots containing an extra tube before its resource was consumed', () => {
    const initial = createBallSortSession(level);
    const expandedSnapshot = [...cloneTubeState(level.tubes), []];
    const restored = normalizeBallSortSession({
      ...initial,
      history: [{ tubes: expandedSnapshot, movesCount: 1 }]
    }, level);
    expect(restored.history).toEqual([]);
    expect(restored.extraTubeRemaining).toBe(1);
  });

  it('filters corrupt undo snapshots while preserving a valid current board', () => {
    const initial = createBallSortSession(level);
    const invalidSnapshot = cloneTubeState(level.tubes);
    invalidSnapshot[1]!.pop();
    const restored = normalizeBallSortSession({
      ...initial,
      history: [
        { tubes: cloneTubeState(level.tubes), movesCount: 0 },
        { tubes: invalidSnapshot, movesCount: 1 },
        { tubes: cloneTubeState(level.tubes), movesCount: -1 }
      ]
    }, level);
    expect(restored.tubes).toEqual(initial.tubes);
    expect(restored.history).toEqual([{ tubes: cloneTubeState(level.tubes), movesCount: 0 }]);
  });
});
