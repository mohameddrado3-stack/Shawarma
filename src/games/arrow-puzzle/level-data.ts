import { arrowShapesOverlap } from './geometry';
import { solveArrowPuzzle } from './solver';
import type { ArrowDirection, ArrowEntity, ArrowPuzzleLevel } from './types';

export const ARROW_BOARD_SIZE=100;
export const ARROW_LEVEL_COUNT=20;
const PALETTE=['#f5c77f','#ef9db8','#82d5cf','#b9a3e8','#b9d8f0','#e7a77b','#9acb9d','#e6d28b'];

function rotatePoint(point:{x:number;y:number},rotation:number):{x:number;y:number}{
  switch(rotation){
    case 1:return{x:ARROW_BOARD_SIZE-point.y,y:point.x};
    case 2:return{x:ARROW_BOARD_SIZE-point.x,y:ARROW_BOARD_SIZE-point.y};
    case 3:return{x:point.y,y:ARROW_BOARD_SIZE-point.x};
    default:return{...point};
  }
}
function rotateDirection(direction:ArrowDirection,rotation:number):ArrowDirection{
  const order:ArrowDirection[]=['up','right','down','left'];
  return order[(order.indexOf(direction)+rotation)%4]!;
}
function makeArrow(id:number,points:Array<{x:number;y:number}>,direction:ArrowDirection,stage:number,rotation:number):ArrowEntity{
  return {id,points:points.map(point=>rotatePoint(point,rotation)),direction:rotateDirection(direction,rotation),color:PALETTE[(stage+id*3)%PALETTE.length]!,width:3.2};
}
function createArrowStage(stage:number):ArrowPuzzleLevel{
  const bendA=((stage%3)-1)*0.015,bendB=(stage%4)*0.015,bendC=((stage%5)-2)*0.015;
  const rotation=(stage-1)%4;
  const chain=[
    makeArrow(1,[{x:40,y:30},{x:48,y:30},{x:56,y:28+bendA},{x:65,y:30}],'right',stage,rotation),
    makeArrow(2,[{x:70,y:75},{x:70,y:58},{x:70+bendB,y:42},{x:70,y:20}],'up',stage,rotation),
    makeArrow(3,[{x:94,y:10},{x:82,y:10+bendC},{x:70,y:10},{x:60,y:10}],'left',stage,rotation),
    makeArrow(4,[{x:30,y:4},{x:30,y:10},{x:28.5+bendA,y:18},{x:30,y:24}],'down',stage,rotation),
    makeArrow(5,[{x:52,y:50},{x:38,y:50+bendC},{x:25,y:50},{x:10,y:50}],'left',stage,rotation)
  ];
  const chainLength=Math.min(5,3+Math.floor((stage-1)/2));
  const decoyCount=stage<7?0:Math.min(3,1+Math.floor((stage-7)/2));
  const decoys:ArrowEntity[]=[];
  for(let index=0;index<decoyCount;index++){
    const y=78+index*9,xStart=8;
    decoys.push(makeArrow(6+index,[{x:xStart,y},{x:xStart+12,y:y-0.4},{x:xStart+28,y}],'right',stage,rotation));
  }
  return {id:stage,boardWidth:ARROW_BOARD_SIZE,boardHeight:ARROW_BOARD_SIZE,arrows:[...chain.slice(0,chainLength),...decoys],layoutVariant:rotation};
}
export function validateArrowPuzzleLevel(level:ArrowPuzzleLevel):string[]{
  const errors:string[]=[];
  if(!Number.isSafeInteger(level.id)||level.id<1||level.id>ARROW_LEVEL_COUNT)errors.push('رقم مرحلة الأسهم غير صحيح.');
  if(level.boardWidth!==ARROW_BOARD_SIZE||level.boardHeight!==ARROW_BOARD_SIZE)errors.push('مقاس لوحة الأسهم غير مدعوم.');
  if(!Array.isArray(level.arrows)||level.arrows.length<3||level.arrows.length>8){errors.push('عدد الأسهم خارج الحدود المتوقعة.');return errors;}
  const ids=new Set<number>();
  for(const arrow of level.arrows){
    if(!Number.isSafeInteger(arrow.id)||arrow.id<1||ids.has(arrow.id))errors.push('معرّف سهم مكرر أو غير صحيح.');
    ids.add(arrow.id);
    if(!['up','right','down','left'].includes(arrow.direction))errors.push('اتجاه سهم غير صحيح.');
    if(!Number.isFinite(arrow.width)||arrow.width<=0||arrow.width>8)errors.push('عرض سهم غير صحيح.');
    if(!Array.isArray(arrow.points)||arrow.points.length<2){errors.push('مسار السهم لازم يحتوي نقطتين على الأقل.');continue;}
    for(const point of arrow.points){
      if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<0||point.x>level.boardWidth||point.y<0||point.y>level.boardHeight)
        errors.push('فيه نقطة مسار خارج حدود اللوحة.');
    }
  }
  for(let i=0;i<level.arrows.length;i++)for(let j=i+1;j<level.arrows.length;j++)
    if(arrowShapesOverlap(level.arrows[i]!,level.arrows[j]!))errors.push('فيه سهمين متداخلين قبل بداية المرحلة.');
  if(!solveArrowPuzzle(level))errors.push('المرحلة مفيش لها تسلسل خروج كامل.');
  return errors;
}
export function getArrowPuzzleLevel(stage:number):ArrowPuzzleLevel{
  if(!Number.isSafeInteger(stage)||stage<1||stage>ARROW_LEVEL_COUNT)throw new RangeError('رقم المرحلة لازم يكون من 1 لـ 20.');
  const level=createArrowStage(stage),errors=validateArrowPuzzleLevel(level);
  if(errors.length)throw new Error(`مرحلة الأسهم ${stage} غير صالحة: ${errors.join(' ')}`);
  return level;
}
export function getAllArrowPuzzleLevels():ArrowPuzzleLevel[]{
  return Array.from({length:ARROW_LEVEL_COUNT},(_,index)=>getArrowPuzzleLevel(index+1));
}
