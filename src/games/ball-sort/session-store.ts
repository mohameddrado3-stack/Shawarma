import { cloneTubeState } from './tube-system';
import type { BallSortLevel, BallSortSession, TubeState } from './types';

export const BALL_SORT_START_HINTS = 2;
export const BALL_SORT_START_UNDOS = 2;
export const BALL_SORT_START_EXTRA_TUBES = 1;

export function createBallSortSession(level: BallSortLevel): BallSortSession {
  return {
    levelId: level.id,
    tubes: cloneTubeState(level.tubes),
    movesCount: 0,
    hintsRemaining: BALL_SORT_START_HINTS,
    undosRemaining: BALL_SORT_START_UNDOS,
    extraTubeRemaining: BALL_SORT_START_EXTRA_TUBES,
    history: [],
    complete: false
  };
}

export function isValidBallSortBoard(value: unknown, level: BallSortLevel): value is TubeState {
  if (!Array.isArray(value) ||
      (value.length !== level.tubes.length && value.length !== level.tubes.length + 1)) {
    return false;
  }

  const colorCounts = Array<number>(level.colors).fill(0);
  for (const tube of value) {
    if (!Array.isArray(tube) || tube.length > level.capacity) return false;
    for (const color of tube) {
      if (!Number.isSafeInteger(color) || color < 0 || color >= level.colors) return false;
      colorCounts[color] = (colorCounts[color] ?? 0) + 1;
    }
  }

  return colorCounts.every(count => count === level.capacity);
}

function normalizeUses(value: unknown, fallback: number, maximum: number): number {
  return Number.isSafeInteger(value)
    ? Math.max(0, Math.min(maximum, value as number))
    : fallback;
}

export function normalizeBallSortSession(value: unknown, level: BallSortLevel): BallSortSession {
  const fresh = createBallSortSession(level);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fresh;
  const saved = value as Partial<BallSortSession>;
  if (saved.complete || saved.levelId !== level.id || !isValidBallSortBoard(saved.tubes, level)) return fresh;

  const hintsRemaining = normalizeUses(saved.hintsRemaining, BALL_SORT_START_HINTS, BALL_SORT_START_HINTS);
  const undosRemaining = normalizeUses(saved.undosRemaining, BALL_SORT_START_UNDOS, BALL_SORT_START_UNDOS);
  const extraTubeRemaining = normalizeUses(saved.extraTubeRemaining, BALL_SORT_START_EXTRA_TUBES, BALL_SORT_START_EXTRA_TUBES);

  // An extra tube can exist only after the one-use resource has been consumed.
  if (saved.tubes.length === level.tubes.length + 1 && extraTubeRemaining !== 0) return fresh;

  const history = Array.isArray(saved.history)
    ? saved.history
      .filter(item =>
        item &&
        isValidBallSortBoard(item.tubes, level) &&
        (item.tubes.length === level.tubes.length || extraTubeRemaining === 0) &&
        Number.isSafeInteger(item.movesCount) &&
        item.movesCount >= 0
      )
      .map(item => ({
        tubes: cloneTubeState(item.tubes),
        movesCount: Math.min(1_000_000, item.movesCount)
      }))
      .slice(-80)
    : [];

  return {
    levelId: level.id,
    tubes: cloneTubeState(saved.tubes),
    movesCount: normalizeUses(saved.movesCount, 0, 1_000_000),
    hintsRemaining,
    undosRemaining,
    extraTubeRemaining,
    history,
    complete: false
  };
}
