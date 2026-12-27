import { getAvailableArrowIds } from './collision-engine';
import type { ArrowPuzzleLevel } from './types';

export function chooseArrowHint(level:ArrowPuzzleLevel,removedArrowIds:Iterable<number>):number|null{
  const available=getAvailableArrowIds(level,removedArrowIds);
  return available.length?available[0]!:null;
}
