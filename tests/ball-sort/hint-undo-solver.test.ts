import { describe, expect, it } from 'vitest';
import { BALL_SORT_LEVELS } from '../../src/games/ball-sort/level-generator';
import { findStoredSolutionMove, findHintMove, findHintMoveAsync } from '../../src/games/ball-sort/hint-system';
import { findSolutionMove } from '../../src/games/ball-sort/solver';
import { UndoSystem } from '../../src/games/ball-sort/undo-system';
import { applyBallMove, cloneTubeState, isSolved } from '../../src/games/ball-sort/tube-system';

describe('Ball Sort helper systems', () => {
  it('finds the next stored hint from the initial board and after its first move', () => {
    const level = BALL_SORT_LEVELS[0]!;
    const first = findStoredSolutionMove(level.tubes, level);
    expect(first).toEqual(level.solution[0]);
    const afterFirst = applyBallMove(level.tubes, first!.from, first!.to, level.capacity);
    expect(afterFirst).not.toBeNull();
    expect(findStoredSolutionMove(afterFirst!.state, level)).toEqual(level.solution[1]);
  });

  it('returns a stored solution hint through the async API without starting a worker', async () => {
    const level = BALL_SORT_LEVELS[0]!;
    await expect(findHintMoveAsync(level.tubes, level)).resolves.toEqual(level.solution[0]);
  });

  it('does not spend a hint when the signal is already aborted', async () => {
    const level = BALL_SORT_LEVELS[0]!;
    const controller = new AbortController();
    controller.abort();
    await expect(findHintMoveAsync(level.tubes, level, controller.signal)).resolves.toBeNull();
  });

  it('finds a valid first move with the dynamic solver', () => {
    const level = BALL_SORT_LEVELS[0]!;
    const move = findSolutionMove(level.tubes, level.colors, level.capacity, 45000);
    expect(move).not.toBeNull();
    expect(applyBallMove(level.tubes, move!.from, move!.to, level.capacity)).not.toBeNull();
  });

  it('restores snapshots through the bounded undo system', () => {
    const level = BALL_SORT_LEVELS[0]!;
    const stack = new UndoSystem();
    const original = cloneTubeState(level.tubes);
    stack.push(original, 0);
    const move = level.solution[0]!;
    const next = applyBallMove(original, move.from, move.to, level.capacity)!;
    stack.push(next.state, 1);
    const restored = stack.undo();
    expect(restored?.tubes).toEqual(next.state);
    expect(restored?.movesCount).toBe(1);
    expect(stack.undo()?.tubes).toEqual(original);
    expect(stack.undo()).toBeNull();
  });

  it('reaches a solved state using repeated stored moves', () => {
    const level = BALL_SORT_LEVELS[0]!;
    let state = cloneTubeState(level.tubes);
    while (!isSolved(state, level.colors, level.capacity)) {
      const move = findHintMove(state, level);
      expect(move).not.toBeNull();
      state = applyBallMove(state, move!.from, move!.to, level.capacity)!.state;
    }
    expect(isSolved(state, level.colors, level.capacity)).toBe(true);
  });
});