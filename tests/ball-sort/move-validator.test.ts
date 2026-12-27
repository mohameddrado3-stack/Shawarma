import { describe, expect, it } from 'vitest';
import { validateBallMove } from '../../src/games/ball-sort/move-validator';

describe('Ball Sort move validator', () => {
  it('allows moving only the top ball onto an empty or matching tube', () => {
    const tubes = [[0, 1], [1], []];
    expect(validateBallMove(tubes, 0, 1)).toEqual({ valid: true, color: 1 });
    expect(validateBallMove(tubes, 0, 2)).toEqual({ valid: true, color: 1 });
  });

  it('rejects empty sources, full targets and different colors', () => {
    expect(validateBallMove([[], []], 0, 1)).toMatchObject({ valid: false, reason: 'empty-source' });
    expect(validateBallMove([[0], [1, 1, 1, 1]], 0, 1)).toMatchObject({ valid: false, reason: 'full-target' });
    expect(validateBallMove([[0], [1]], 0, 1)).toMatchObject({ valid: false, reason: 'different-color' });
  });

  it('rejects the same tube and invalid indexes', () => {
    expect(validateBallMove([[0]], 0, 0)).toMatchObject({ valid: false, reason: 'same-tube' });
    expect(validateBallMove([[0]], 0, 2)).toMatchObject({ valid: false, reason: 'invalid-index' });
  });
});