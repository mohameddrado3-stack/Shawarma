import { getArrowBlockers, getAvailableArrowIds, isArrowAvailable } from './collision-engine';
import type { ArrowPuzzleLevel } from './types';

export class ArrowEngine {
  constructor(readonly level:ArrowPuzzleLevel){}
  getRemainingArrowIds(removed:Iterable<number>):number[]{
    const set=new Set(removed);
    return this.level.arrows.filter(arrow=>!set.has(arrow.id)).map(arrow=>arrow.id);
  }
  getAvailableArrowIds(removed:Iterable<number>):number[]{return getAvailableArrowIds(this.level,removed);}
  getBlockingArrowIds(id:number,removed:Iterable<number>):number[]{return getArrowBlockers(this.level,id,removed);}
  canExit(id:number,removed:Iterable<number>):boolean{return isArrowAvailable(this.level,id,removed);}
  isComplete(removed:Iterable<number>):boolean{return this.getRemainingArrowIds(removed).length===0;}
}
