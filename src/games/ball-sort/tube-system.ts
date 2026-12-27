import { validateBallMove } from './move-validator';
import type { BallSortMove, TubeState } from './types';

export function cloneTubeState(tubes: TubeState): TubeState {
  return tubes.map(tube => [...tube]);
}

export function applyBallMove(
  tubes: TubeState,
  from: number,
  to: number,
  capacity = 4
): { state: TubeState; move: BallSortMove } | null {
  const validation = validateBallMove(tubes, from, to, capacity);
  if (!validation.valid) return null;
  const state = cloneTubeState(tubes);
  state[from]!.pop();
  state[to]!.push(validation.color);
  return { state, move: { from, to, color: validation.color } };
}

export function isSolved(tubes: TubeState, colors: number, capacity = 4): boolean {
  const counts = Array(colors).fill(0) as number[];
  for (const tube of tubes) {
    if (tube.length === 0) continue;
    if (tube.length !== capacity) return false;
    const color = tube[0];
    if (color === undefined || color < 0 || color >= colors || !tube.every(ball => ball === color)) return false;
    counts[color] = (counts[color] ?? 0) + 1;
  }
  return counts.every(count => count === 1);
}

export function isCompleteTube(tube: number[], capacity = 4): boolean {
  return tube.length === capacity && tube.every(color => color === tube[0]);
}

export function stateKey(tubes: TubeState): string {
  return tubes.map(tube => tube.join(',')).join('|');
}

export function canonicalStateKey(tubes: TubeState): string {
  return tubes.map(tube => tube.join(',')).sort().join('|');
}

export function countBallsByColor(tubes: TubeState, colors: number): number[] {
  const counts = Array(colors).fill(0) as number[];
  for (const tube of tubes) {
    for (const color of tube) {
      if (color >= 0 && color < colors) counts[color] = (counts[color] ?? 0) + 1;
    }
  }
  return counts;
}
