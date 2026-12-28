import { describe, expect, it } from 'vitest';
import { ballMarkup, getBallArrivalTranslation } from '../../src/games/ball-sort/ball-system';

describe('Ball Sort movement visuals', () => {
  it('calculates the flight translation from source to destination', () => {
    expect(
      getBallArrivalTranslation({ left: 24, top: 80 }, { left: 148, top: 36 })
    ).toEqual({ x: 124, y: -44 });
  });

  it('keeps each ball addressable by its tube position', () => {
    expect(ballMarkup(2, 3)).toContain('data-ball-position="3"');
    expect(ballMarkup(2, 3)).toContain('--ball-color:#f1c77e');
  });
});
