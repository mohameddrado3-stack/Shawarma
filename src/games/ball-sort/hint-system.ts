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


const DYNAMIC_HINT_LIMIT = 45_000;
const DYNAMIC_HINT_TIMEOUT_MS = 12_000;

export async function findHintMoveAsync(
  current: TubeState,
  level: BallSortLevel,
  signal?: AbortSignal
): Promise<BallSortMove | null> {
  if (signal?.aborted || isSolved(current, level.colors, level.capacity)) return null;

  const stored = findStoredSolutionMove(current, level);
  if (stored) return stored;

  // Keep a synchronous fallback for browsers without module Worker support.
  if (typeof Worker === 'undefined') {
    return findSolutionMove(current, level.colors, level.capacity, DYNAMIC_HINT_LIMIT);
  }

  let worker: Worker;
  try {
    worker = new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return findSolutionMove(current, level.colors, level.capacity, DYNAMIC_HINT_LIMIT);
  }

  return new Promise(resolve => {
    let settled = false;
    const timeout = globalThis.setTimeout(() => finish(null), DYNAMIC_HINT_TIMEOUT_MS);
    const onAbort = (): void => finish(null);

    const finish = (move: BallSortMove | null): void => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timeout);
      signal?.removeEventListener('abort', onAbort);
      worker.terminate();
      resolve(move);
    };

    worker.onmessage = (event: MessageEvent<unknown>): void => {
      const result = event.data;
      if (result === null) {
        finish(null);
        return;
      }
      if (!result || typeof result !== 'object') {
        finish(null);
        return;
      }
      const candidate = result as Partial<BallSortMove>;
      if (
        Number.isSafeInteger(candidate.from) && candidate.from! >= 0 && candidate.from! < current.length &&
        Number.isSafeInteger(candidate.to) && candidate.to! >= 0 && candidate.to! < current.length &&
        Number.isSafeInteger(candidate.color) && candidate.color! >= 0 && candidate.color! < level.colors
      ) {
        finish({ from: candidate.from!, to: candidate.to!, color: candidate.color! });
      } else {
        finish(null);
      }
    };
    worker.onerror = () => finish(null);
    signal?.addEventListener('abort', onAbort, { once: true });
    if (signal?.aborted) {
      finish(null);
      return;
    }
    worker.postMessage({
      initial: cloneTubeState(current),
      colors: level.colors,
      capacity: level.capacity,
      maxExpanded: DYNAMIC_HINT_LIMIT
    });
  });
}
