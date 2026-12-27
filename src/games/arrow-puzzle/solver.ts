import { getAvailableArrowIds } from './collision-engine';
import type { ArrowPuzzleLevel, ArrowSolution } from './types';

export function solveArrowPuzzle(level:ArrowPuzzleLevel):ArrowSolution|null{
  const arrows=[...level.arrows].sort((a,b)=>a.id-b.id);
  if(arrows.length>30) return null;
  const completeMask=(1<<arrows.length)-1;
  const memo=new Map<number,number[]|null>();
  let exploredStates=0;
  const search=(removedMask:number):number[]|null=>{
    if(removedMask===completeMask) return [];
    if(memo.has(removedMask)) return memo.get(removedMask)!;
    exploredStates++;
    const removedIds=arrows.filter((_,index)=>(removedMask&(1<<index))!==0).map(arrow=>arrow.id);
    const available=getAvailableArrowIds(level,removedIds);
    for(const id of available){
      const index=arrows.findIndex(arrow=>arrow.id===id);
      if(index<0) continue;
      const suffix=search(removedMask|(1<<index));
      if(suffix){const solution=[id,...suffix];memo.set(removedMask,solution);return solution;}
    }
    memo.set(removedMask,null);
    return null;
  };
  const arrowIds=search(0);
  return arrowIds?{arrowIds,exploredStates}:null;
}
