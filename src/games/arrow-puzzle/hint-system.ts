import { getAvailableArrowIds } from './collision-engine';
import type { ArrowPuzzleLevel } from './types';

/** Choose the currently safe arrow that reveals the most additional safe choices. */
export function chooseArrowHint(level: ArrowPuzzleLevel, removedArrowIds: Iterable<number>): number | null {
  const removed = new Set(removedArrowIds);
  const available = getAvailableArrowIds(level, removed);
  if (available.length === 0) return null;

  const availableNow = new Set(available);
  const ranked = available.map(id => {
    const afterRemoval = getAvailableArrowIds(level, [...removed, id]);
    const newlyAvailable = afterRemoval.filter(candidate => !availableNow.has(candidate)).length;
    return { id, newlyAvailable, availableAfter: afterRemoval.length };
  });
  ranked.sort((a, b) =>
    b.newlyAvailable - a.newlyAvailable ||
    b.availableAfter - a.availableAfter ||
    a.id - b.id
  );
  return ranked[0]?.id ?? null;
}
