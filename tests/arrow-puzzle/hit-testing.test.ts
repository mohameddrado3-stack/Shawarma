import { describe, expect, it } from 'vitest';
import { findArrowAtPoint } from '../../src/games/arrow-puzzle/hit-testing';
import type { ArrowEntity } from '../../src/games/arrow-puzzle/types';

const horizontal: ArrowEntity = { id: 1, points: [{ x: 10, y: 30 }, { x: 60, y: 30 }], direction: 'right', color: '#f5c77f', width: 3.2 };
const vertical: ArrowEntity = { id: 2, points: [{ x: 30, y: 10 }, { x: 30, y: 60 }], direction: 'down', color: '#82d5cf', width: 3.2 };

describe('Arrow Puzzle touch hit testing', () => {
  it('selects the nearest arrow in SVG coordinates', () => {
    expect(findArrowAtPoint([horizontal, vertical], { x: 30, y: 39 })).toBe(2);
    expect(findArrowAtPoint([horizontal, vertical], { x: 39, y: 30 })).toBe(1);
  });
  it('accepts points inside the filled arrow head', () => {
    const arrow: ArrowEntity = { id: 7, points: [{ x: 10, y: 20 }, { x: 40, y: 20 }], direction: 'right', color: '#f5c77f', width: 3.2 };
    expect(findArrowAtPoint([arrow], { x: 38, y: 20 })).toBe(7);
  });
  it('ignores empty board space', () => {
    expect(findArrowAtPoint([horizontal, vertical], { x: 90, y: 90 })).toBeNull();
  });
});
