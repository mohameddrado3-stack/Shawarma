import { findSolutionMove } from './solver';
import type { BallSortMove, TubeState } from './types';

interface SolverRequest {
  initial: TubeState;
  colors: number;
  capacity: number;
  maxExpanded: number;
}

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<SolverRequest>) => void) | null;
  postMessage: (value: BallSortMove | null) => void;
};

scope.onmessage = event => {
  const request = event.data;
  if (
    !request || !Array.isArray(request.initial) ||
    !Number.isSafeInteger(request.colors) || request.colors <= 0 ||
    !Number.isSafeInteger(request.capacity) || request.capacity <= 0 ||
    !Number.isSafeInteger(request.maxExpanded) || request.maxExpanded <= 0
  ) {
    scope.postMessage(null);
    return;
  }

  try {
    scope.postMessage(findSolutionMove(
      request.initial,
      request.colors,
      request.capacity,
      Math.min(45_000, request.maxExpanded)
    ));
  } catch {
    scope.postMessage(null);
  }
};
