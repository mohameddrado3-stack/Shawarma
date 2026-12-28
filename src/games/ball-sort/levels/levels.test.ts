import { describe, expect, it } from 'vitest';
import { ballSortLevels } from './index';

const CAPACITY = 4;

describe('Ball Sort challenge levels', () => {
  it('keeps 24 independent stages in a stable sequence', () => {
    expect(ballSortLevels).toHaveLength(24);
    expect(ballSortLevels.map((level) => level.order)).toEqual(
      Array.from({ length: 24 }, (_, index) => index + 1),
    );
    expect(new Set(ballSortLevels.map((level) => level.id)).size).toBe(ballSortLevels.length);
  });

  it('gives every stage its own valid board and complete color sets', () => {
    const layouts = new Set<string>();

    for (const level of ballSortLevels) {
      expect(level.title.trim().length).toBeGreaterThan(0);
      expect(level.subtitle.trim().length).toBeGreaterThan(0);
      expect(level.colors.length).toBeGreaterThanOrEqual(3);
      expect(level.colors.length).toBeLessThanOrEqual(6);
      expect(new Set(level.colors.map((color) => color.id)).size).toBe(level.colors.length);
      expect(level.colors.every((color) => /^#[0-9a-f]{6}$/i.test(color.value))).toBe(true);
      expect(level.tubes).toHaveLength(level.colors.length + 2);
      expect(level.tubes.filter((tube) => tube.length === 0)).toHaveLength(2);
      expect(level.tubes.every((tube) => tube.length === 0 || tube.length === CAPACITY)).toBe(true);

      for (const color of level.colors) {
        expect(level.tubes.flat().filter((ball) => ball === color.id)).toHaveLength(CAPACITY);
      }

      const layout = JSON.stringify(level.tubes);
      expect(layouts.has(layout)).toBe(false);
      layouts.add(layout);
    }
  });

  it('includes a verified legal solution for every board', () => {
    for (const level of ballSortLevels) {
      const tubes = level.tubes.map((tube) => [...tube]);
      expect(level.solution).toHaveLength(level.colors.length * CAPACITY);

      for (const [from, to] of level.solution) {
        const source = tubes[from];
        const destination = tubes[to];
        expect(source).toBeDefined();
        expect(destination).toBeDefined();
        expect(source.length).toBeGreaterThan(0);
        const ball = source[source.length - 1];
        expect(destination.length).toBeLessThan(CAPACITY);
        expect(destination.length === 0 || destination[destination.length - 1] === ball).toBe(true);
        source.pop();
        destination.push(ball);
      }

      expect(tubes.every((tube) => tube.length === 0 || (
        tube.length === CAPACITY && tube.every((ball) => ball === tube[0])
      ))).toBe(true);
    }
  });
});
