import { applyBallMove, cloneTubeState, isSolved, stateKey } from './tube-system';
import type { BallSortLevel, BallSortMove, TubeState } from './types';
import { findSolutionMove } from './solver';

export function findStoredSolutionMove(current: TubeState, level: BallSortLevel): BallSortMove | null {
  let state = cloneTubeState(level.tubes);
  if (stateKey(state) === stateKey(current)) return level.solution[0] ?? null;

  for (const move of level.solution) {
    const applied = applyBallMove(state, move.from, move.to, level.capacity);
    if (!applied) return null;
    state = applied.state;
    if (stateKey(state) === stateKey(current)) {
      const index = level.solution.indexOf(move);
      return level.solution[index + 1] ?? null;
    }
  }
  return null;
}

export function findHintMove(current: TubeState, level: BallSortLevel): BallSortMove | null {
  if (isSolved(current, level.colors, level.capacity)) return null;
  const stored = findStoredSolutionMove(current, level);
  if (stored) return stored;
  return findSolutionMove(current, level.colors, level.capacity, 45_000);
}
