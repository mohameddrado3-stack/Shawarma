import type { MoveValidation, TubeState } from './types';

export function validateBallMove(
  tubes: TubeState,
  from: number,
  to: number,
  capacity = 4
): MoveValidation {
  if (
    !Number.isInteger(from) || !Number.isInteger(to) ||
    from < 0 || to < 0 || from >= tubes.length || to >= tubes.length
  ) return { valid: false, reason: 'invalid-index' };

  if (from === to) return { valid: false, reason: 'same-tube' };
  const source = tubes[from];
  const target = tubes[to];
  if (!source || !target) return { valid: false, reason: 'invalid-index' };
  if (source.length === 0) return { valid: false, reason: 'empty-source' };
  if (target.length >= capacity) return { valid: false, reason: 'full-target' };

  const color = source[source.length - 1]!;
  if (target.length > 0 && target[target.length - 1] !== color) {
    return { valid: false, reason: 'different-color' };
  }
  return { valid: true, color };
}

export function canMoveBall(tubes: TubeState, from: number, to: number, capacity = 4): boolean {
  return validateBallMove(tubes, from, to, capacity).valid;
}
