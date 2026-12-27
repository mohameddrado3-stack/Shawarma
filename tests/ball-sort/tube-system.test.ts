import { describe, expect, it } from 'vitest';
import {
  applyBallMove,
  cloneTubeState,
  countBallsByColor,
  isCompleteTube,
  isSolved
} from '../../src/games/ball-sort/tube-system';

describe('Ball Sort tube state', () => {
  it('moves exactly one top ball without mutating the source state', () => {
    const original = [[0, 1], [1], []];
    const result = applyBallMove(original, 0, 1);
    expect(result?.move).toEqual({ from: 0, to: 1, color: 1 });
    expect(result?.state).toEqual([[0], [1, 1], []]);
    expect(original).toEqual([[0, 1], [1], []]);
  });

  it('detects complete tubes and solved boards', () => {
    expect(isCompleteTube([2, 2, 2, 2])).toBe(true);
    expect(isCompleteTube([2, 2, 2])).toBe(false);
    expect(isSolved([[0, 0, 0, 0], [1, 1, 1, 1], [], []], 2)).toBe(true);
    expect(isSolved([[0, 0, 1, 1], [1, 1, 0, 0], [], []], 2)).toBe(false);
  });

  it('clones tube state and counts colors', () => {
    const source = [[0, 1], [1, 0]];
    const copy = cloneTubeState(source);
    copy[0]!.pop();
    expect(source[0]).toEqual([0, 1]);
    expect(countBallsByColor(source, 2)).toEqual([2, 2]);
  });
});