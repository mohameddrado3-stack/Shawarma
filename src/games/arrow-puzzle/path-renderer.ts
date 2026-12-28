import { arrowHeadPoints, directionVector, sampleArrowPath } from './geometry';
import type { ArrowEntity, ArrowPuzzleLevel } from './types';

function pointList(points:Array<{x:number;y:number}>):string{
  return points.map(point=>point.x.toFixed(2)+','+point.y.toFixed(2)).join(' ');
}
function pathData(points:Array<{x:number;y:number}>):string{
  return points.map((point,index)=>(index===0?'M':'L')+' '+point.x.toFixed(2)+' '+point.y.toFixed(2)).join(' ');
}
export function renderArrowSvg(arrow:ArrowEntity,hinted=false,blocked=false):string{
  const sampled=sampleArrowPath(arrow.points);
  const path=pathData(sampled);
  const head=pointList(arrowHeadPoints(arrow));
  const hintClass=hinted?' is-hinted':'';
  const blockedClass=blocked?' is-blocked':'';
  return `<g class="arrow-piece${hintClass}${blockedClass}" data-arrow-id="${arrow.id}" aria-label="السهم رقم ${arrow.id}">
    <path class="arrow-hit-target" data-arrow-id="${arrow.id}" d="${path}" fill="none" stroke="transparent" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" pointer-events="stroke"/>
    <polygon class="arrow-head-hit-target" data-arrow-id="${arrow.id}" points="${head}" fill="transparent" pointer-events="all"/>
    <path class="arrow-visible-path" d="${path}" fill="none" stroke="${arrow.color}" stroke-width="${arrow.width}" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon class="arrow-visible-head" points="${head}" fill="${arrow.color}"/>
  </g>`;
}
export function renderArrowHintGuide(arrow:ArrowEntity,level:ArrowPuzzleLevel):string{
  const tip=arrow.points[arrow.points.length-1]!;
  const direction=directionVector(arrow.direction);
  const edge=arrow.direction==='right'?level.boardWidth:arrow.direction==='left'?0:
    arrow.direction==='down'?level.boardHeight:0;
  const distance=arrow.direction==='right'?edge-tip.x:arrow.direction==='left'?tip.x:
    arrow.direction==='down'?edge-tip.y:tip.y;
  const end={x:tip.x+direction.x*(distance+4),y:tip.y+direction.y*(distance+4)};
  const start={x:tip.x+direction.x*4,y:tip.y+direction.y*4};
  return `<path class="arrow-hint-guide" d="M ${start.x} ${start.y} L ${end.x} ${end.y}" />`;
}
