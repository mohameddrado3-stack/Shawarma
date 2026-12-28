import { describe, expect, it } from 'vitest';
import { ArrowEngine } from '../../src/games/arrow-puzzle/arrow-engine';
import { getArrowPuzzleLevel } from '../../src/games/arrow-puzzle/level-data';

describe('ArrowEngine availability adapter', () => {
  it('delegates valid and removed-arrow checks to collision logic', () => {
    const engine = new ArrowEngine(getArrowPuzzleLevel(1));
    const available = engine.getAvailableArrowIds([]);

    expect(available.length).toBeGreaterThan(0);
    expect(engine.canExit(available[0]!, [])).toBe(true);
    expect(engine.canExit(available[0]!, [available[0]!])).toBe(false);
    expect(engine.canExit(999, [])).toBe(false);
  });
});
