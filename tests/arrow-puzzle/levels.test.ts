import { describe, expect, it } from 'vitest';
import {
  getAllArrowPuzzleLevels,
  getArrowPuzzleLevel,
  validateArrowPuzzleLevel
} from '../../src/games/arrow-puzzle/level-data';
import { getAvailableArrowIds } from '../../src/games/arrow-puzzle/collision-engine';
import { solveArrowPuzzle } from '../../src/games/arrow-puzzle/solver';

describe('Arrow Puzzle level set', () => {
  it('creates 20 unique, non-overlapping and fully solvable boards', () => {
    const levels = getAllArrowPuzzleLevels();
    expect(levels).toHaveLength(20);
    const signatures = new Set<string>();

    for (const level of levels) {
      const signature = level.arrows.map(arrow =>
        arrow.direction + ':' + arrow.points.map(point => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(';')
      ).join('|');
      signatures.add(signature);

      const initialChoices = getAvailableArrowIds(level, []);
      expect(initialChoices.length, `stage ${level.id} initial choices`).toBeGreaterThanOrEqual(2);
      expect(initialChoices.length, `stage ${level.id} must contain blockers`).toBeLessThan(level.arrows.length);

      const solution = solveArrowPuzzle(level);
      expect(solution, `stage ${level.id} solution`).not.toBeNull();
      const removed: number[] = [];
      for (const id of solution!.arrowIds) {
        expect(getAvailableArrowIds(level, removed), `stage ${level.id}, arrow ${id}`).toContain(id);
        removed.push(id);
      }
      expect(removed).toHaveLength(level.arrows.length);
      expect(new Set(removed).size).toBe(level.arrows.length);
      expect(getAvailableArrowIds(level, removed)).toEqual([]);
    }

    expect(signatures.size).toBe(20);
  }, 15000);

  it('uses a measured density ramp without making levels deterministic single-choice chains', () => {
    const levels = getAllArrowPuzzleLevels();
    expect(levels.filter(level => level.arrows.length === 5)).toHaveLength(4);
    expect(levels.filter(level => level.arrows.length === 6)).toHaveLength(5);
    expect(levels.filter(level => level.arrows.length === 7)).toHaveLength(11);
    for (const level of levels) {
      expect(getAvailableArrowIds(level, []).length).toBeGreaterThan(1);
    }
  }, 15000);


  it('uses multiple route silhouettes rather than only straight or four-point paths', () => {
    const levels = getAllArrowPuzzleLevels();
    const pointCounts = new Set(levels.flatMap(level => level.arrows.map(arrow => arrow.points.length)));
    const allArrows = levels.flatMap(level => level.arrows);
    const curvedRoutes = allArrows.filter(arrow => arrow.points.length > 2);

    expect(pointCounts.size).toBeGreaterThanOrEqual(3);
    expect(curvedRoutes.length).toBeGreaterThan(allArrows.length / 2);
  }, 15000);

  it('rejects stage numbers outside the fixed 20 stages', () => {
    expect(() => getArrowPuzzleLevel(0)).toThrow();
    expect(() => getArrowPuzzleLevel(21)).toThrow();
  });
});
