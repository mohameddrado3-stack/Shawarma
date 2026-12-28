import { getArrowExitTranslation } from './geometry';
import type { ArrowPuzzleLevel } from './types';

export function getArrowMovement(level:ArrowPuzzleLevel,arrowId:number):{x:number;y:number}|null{
  const arrow=level.arrows.find(item=>item.id===arrowId);
  return arrow?getArrowExitTranslation(arrow,level.boardWidth,level.boardHeight):null;
}
export function easeArrowExitProgress(progress:number):number{
  const amount=Math.max(0,Math.min(1,progress));
  return amount<0.5
    ?4*amount*amount*amount
    :1-Math.pow(-2*amount+2,3)/2;
}

export function interpolateExitTranslation(movement:{x:number;y:number},progress:number):{x:number;y:number}{
  const amount=easeArrowExitProgress(progress);
  return {x:movement.x*amount,y:movement.y*amount};
}
