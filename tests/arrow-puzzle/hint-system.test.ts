import { describe, expect, it } from 'vitest';
import { chooseArrowHint } from '../../src/games/arrow-puzzle/hint-system';
import { getAvailableArrowIds } from '../../src/games/arrow-puzzle/collision-engine';
import { getArrowPuzzleLevel } from '../../src/games/arrow-puzzle/level-data';

describe('Arrow Puzzle strategic hints', () => {
  it('always returns a legal and deterministic move for all stages', () => {
    for (let stage = 1; stage <= 20; stage++) {
      const level = getArrowPuzzleLevel(stage);
      const first = chooseArrowHint(level, []);
      expect(first, `stage ${stage}`).not.toBeNull();
      expect(getAvailableArrowIds(level, [])).toContain(first);
      expect(chooseArrowHint(level, [])).toBe(first);
    }
  });

  it('prefers a move that opens another route when the choice makes progress', () => {
    const level = getArrowPuzzleLevel(10);
    const available = getAvailableArrowIds(level, []);
    expect(available).toContain(5);
    expect(getAvailableArrowIds(level, [5])).toContain(4);
    expect(chooseArrowHint(level, [])).toBe(5);
  });

  it('adapts after earlier arrows have been removed', () => {
    const level = getArrowPuzzleLevel(17);
    const first = chooseArrowHint(level, []);
    const second = chooseArrowHint(level, [first!]);
    expect(getAvailableArrowIds(level, [first!])).toContain(second);
  });

  it('returns null when every arrow has been removed', () => {
    const level = getArrowPuzzleLevel(1);
    expect(chooseArrowHint(level, level.arrows.map(arrow => arrow.id))).toBeNull();
  });
});
