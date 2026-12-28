import { describe, expect, it } from 'vitest';
import {
  ARROW_EXPECTED_COUNTS,
  getAllArrowPuzzleLevels,
  getArrowPuzzleLevel,
  validateArrowPuzzleLevel
} from '../../src/games/arrow-puzzle/level-data';
import { getAvailableArrowIds } from '../../src/games/arrow-puzzle/collision-engine';
import { solveArrowPuzzle } from '../../src/games/arrow-puzzle/solver';

describe('Arrow Puzzle independently authored level set', () => {
  it('has 20 unique, non-overlapping and fully solvable boards', () => {
    const levels = getAllArrowPuzzleLevels();
    expect(levels).toHaveLength(20);
    const signatures = new Set<string>();

    for (const level of levels) {
      expect(validateArrowPuzzleLevel(level), `stage ${level.id} validation`).toEqual([]);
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
  }, 20000);

  it('follows the planned difficulty ramp from five to nine arrows', () => {
    const levels = getAllArrowPuzzleLevels();
    expect(levels.map(level => level.arrows.length)).toEqual([...ARROW_EXPECTED_COUNTS]);
    const average = (subset: typeof levels): number =>
      subset.reduce((sum, level) => sum + level.arrows.length, 0) / subset.length;
    expect(average(levels.slice(0, 5))).toBeLessThan(average(levels.slice(5, 10)));
    expect(average(levels.slice(5, 10))).toBeLessThan(average(levels.slice(10, 15)));
    expect(average(levels.slice(10, 15))).toBeLessThan(average(levels.slice(15, 20)));
    expect(levels.slice(0, 5).every(level => level.difficulty === 'easy')).toBe(true);
    expect(levels.slice(5, 10).every(level => level.difficulty === 'medium')).toBe(true);
    expect(levels.slice(10, 15).every(level => level.difficulty === 'hard')).toBe(true);
    expect(levels.slice(15, 20).every(level => level.difficulty === 'expert')).toBe(true);
  });

  it('uses varied route silhouettes and distinct stage names/worlds', () => {
    const levels = getAllArrowPuzzleLevels();
    const pointCounts = new Set(levels.flatMap(level => level.arrows.map(arrow => arrow.points.length)));
    const curvedRoutes = levels.flatMap(level => level.arrows).filter(arrow => arrow.points.length > 2);
    expect(pointCounts.size).toBeGreaterThanOrEqual(2);
    expect(curvedRoutes.length).toBeGreaterThanOrEqual(15);
    expect(new Set(levels.map(level => level.chapter)).size).toBe(4);
    expect(new Set(levels.map(level => level.title)).size).toBe(20);
  });

  it('returns isolated level copies and rejects unknown stages', () => {
    const first = getArrowPuzzleLevel(1);
    first.arrows[0]!.points[0]!.x = 99;
    expect(getArrowPuzzleLevel(1).arrows[0]!.points[0]!.x).not.toBe(99);
    expect(() => getArrowPuzzleLevel(0)).toThrow();
    expect(() => getArrowPuzzleLevel(21)).toThrow();
  });
});
