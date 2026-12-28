import type { MemoryCard, MemoryGardenLevel, MemoryGardenStageDefinition, MemoryWorldDefinition } from '../types';
import { stage01 } from './stages/stage-01';
import { stage02 } from './stages/stage-02';
import { stage03 } from './stages/stage-03';
import { stage04 } from './stages/stage-04';
import { stage05 } from './stages/stage-05';
import { stage06 } from './stages/stage-06';
import { stage07 } from './stages/stage-07';
import { stage08 } from './stages/stage-08';
import { stage09 } from './stages/stage-09';
import { stage10 } from './stages/stage-10';
import { stage11 } from './stages/stage-11';
import { stage12 } from './stages/stage-12';
import { stage13 } from './stages/stage-13';
import { stage14 } from './stages/stage-14';
import { stage15 } from './stages/stage-15';
import { stage16 } from './stages/stage-16';
import { stage17 } from './stages/stage-17';
import { stage18 } from './stages/stage-18';
import { stage19 } from './stages/stage-19';
import { stage20 } from './stages/stage-20';
import { stage21 } from './stages/stage-21';
import { stage22 } from './stages/stage-22';
import { stage23 } from './stages/stage-23';
import { stage24 } from './stages/stage-24';
import { stage25 } from './stages/stage-25';
import { stage26 } from './stages/stage-26';
import { stage27 } from './stages/stage-27';
import { stage28 } from './stages/stage-28';
import { stage29 } from './stages/stage-29';
import { stage30 } from './stages/stage-30';
export const MEMORY_SYMBOLS = ['flower','butterfly','moon','bird','star','mushroom','cat','leaf','berry','cloud','shell','sun','ladybug','bee','snail','acorn','tulip','dragonfly','frog','dew_drop'] as const;
// The first 18 stages retain the original twelve-symbol pool for saved-session compatibility.
const LEGACY_MEMORY_SYMBOLS = MEMORY_SYMBOLS.slice(0,12);
export const MEMORY_TOOL_USES = 2;
export const MEMORY_STAGE_RAMP_END = 18;
export const MEMORY_BASE_STAGE_COUNT = 30;
export const MEMORY_WORLD_COUNT = 5;
export const MEMORY_AUDIT_STAGE_COUNT = 100;
export const MEMORY_STAGE_LIMIT = 10_000;
export const MEMORY_WORLDS: readonly MemoryWorldDefinition[] = [
{id:1,name:"مرج الصباح",subtitle:"ابدئي يومك بين الورد وقطرات الندى.",theme:'meadow',firstStage:1,lastStage:6,symbols:['flower','bird','leaf','berry','sun','butterfly','ladybug','bee','snail','acorn','tulip','mushroom']},
{id:2,name:"درب الفراشات",subtitle:"اتبعي الأجنحة الملونة واكتشفي طريقها.",theme:'butterfly',firstStage:7,lastStage:12,symbols:['butterfly','bee','dragonfly','flower','ladybug','star','cloud','sun','bird','tulip','frog','dew_drop']},
{id:3,name:"غابة القمر",subtitle:"وسط الأشجار الهادية، كل رسمة ليها سر.",theme:'moonlit',firstStage:13,lastStage:18,symbols:['moon','star','mushroom','cat','cloud','bird','leaf','acorn','snail','flower','dragonfly','bee']},
{id:4,name:"بحيرة الندى",subtitle:"اكتشفي عالم الميه والأصداف اللامعة.",theme:'pond',firstStage:19,lastStage:24,symbols:['shell','frog','dew_drop','dragonfly','cloud','bird','moon','star','butterfly','bee','snail','leaf']},
{id:5,name:"البيت الزجاجي",subtitle:"اجمعي آخر أسرار الحديقة في بيت الزهور.",theme:'glasshouse',firstStage:25,lastStage:30,symbols:['flower','leaf','berry','cat','sun','shell','tulip','acorn','butterfly','bee','star','mushroom']}
];
export const MEMORY_STAGE_DEFINITIONS: readonly MemoryGardenStageDefinition[] = [stage01, stage02, stage03, stage04, stage05, stage06, stage07, stage08, stage09, stage10, stage11, stage12, stage13, stage14, stage15, stage16, stage17, stage18, stage19, stage20, stage21, stage22, stage23, stage24, stage25, stage26, stage27, stage28, stage29, stage30];

function seededRandom(seed:number):()=>number {
 let state=seed>>>0;
 return ()=>{state=(state+0x6D2B79F5)>>>0;let value=state;value=Math.imul(value^(value>>>15),value|1);value^=value+Math.imul(value^(value>>>7),value|61);return((value^(value>>>14))>>>0)/4294967296;};
}
function shuffle<T>(items:T[],random:()=>number):T[]{
 const result=[...items];for(let i=result.length-1;i>0;i--){const target=Math.floor(random()*(i+1));[result[i],result[target]!]=[result[target]!,result[i]!];}return result;
}
export function getMemoryPairCount(stage:number):number {
 if(!Number.isSafeInteger(stage)||stage<1||stage>MEMORY_STAGE_LIMIT)throw new RangeError('رقم المرحلة لازم يكون من 1 لـ 10000.');
 return Math.min(12,4+Math.floor((stage-1)/2));
}
function getBonusDefinition(stage:number):MemoryGardenStageDefinition {
 const world=MEMORY_WORLDS[Math.floor((stage-1)/6)%MEMORY_WORLDS.length]!;
 return {id:stage,stageName:`تحدي الذاكرة ${stage-MEMORY_BASE_STAGE_COUNT}`,worldId:world.id,worldName:world.name,worldSubtitle:world.subtitle,theme:world.theme,pairCount:12,layoutVariant:((stage-1)%6) as MemoryGardenStageDefinition['layoutVariant'],seed:stage*104729+0x51A7,isWorldFinal:false};
}
export function getMemoryGardenLevel(stage:number):MemoryGardenLevel {
 if(!Number.isSafeInteger(stage)||stage<1||stage>MEMORY_STAGE_LIMIT)throw new RangeError('رقم المرحلة لازم يكون من 1 لـ 10000.');
 const definition=MEMORY_STAGE_DEFINITIONS[stage-1]??getBonusDefinition(stage);
 const random=seededRandom(definition.seed);
 const world=MEMORY_WORLDS[definition.worldId-1]!;
 const source=stage<=MEMORY_STAGE_RAMP_END?LEGACY_MEMORY_SYMBOLS:world.symbols;
 const symbols=shuffle([...source],random).slice(0,definition.pairCount);
 const cards:MemoryCard[]=[];
 symbols.forEach((symbol,pairId)=>{cards.push({id:pairId*2,pairId,symbol},{id:pairId*2+1,pairId,symbol});});
 return {...definition,cards:shuffle(cards,random)};
}
export function validateMemoryGardenLevel(level:MemoryGardenLevel):string[] {
 const errors:string[]=[];
 if(!Number.isSafeInteger(level.id)||level.id<1||level.id>MEMORY_STAGE_LIMIT)errors.push('رقم المرحلة غير صحيح.');
 if(!Number.isInteger(level.pairCount)||level.pairCount<4||level.pairCount>12)errors.push('عدد الأزواج لازم يكون من 4 لـ 12.');
 if(!Number.isInteger(level.layoutVariant)||level.layoutVariant<0||level.layoutVariant>5)errors.push('تخطيط البطاقات خارج القوالب المتاحة.');
 if(!Number.isInteger(level.worldId)||level.worldId<1||level.worldId>MEMORY_WORLD_COUNT)errors.push('رقم العالم غير صحيح.');
 const world=MEMORY_WORLDS.find(item=>item.id===level.worldId);
 if(!world||world.theme!==level.theme)errors.push('ثيم العالم مش مطابق لتعريفه.');
 if(world&&level.id>MEMORY_STAGE_RAMP_END&&level.cards.some(card=>!world.symbols.includes(card.symbol)))errors.push('فيه رسمة مش من مجموعة العالم الحالي.');
 if(typeof level.stageName!=='string'||!level.stageName.trim())errors.push('اسم المرحلة لازم يكون موجود.');
 if(typeof level.worldName!=='string'||!level.worldName.trim())errors.push('اسم العالم لازم يكون موجود.');
 if(typeof level.worldSubtitle!=='string'||!level.worldSubtitle.trim())errors.push('وصف العالم لازم يكون موجود.');
 if(typeof level.isWorldFinal!=='boolean')errors.push('حالة ختام العالم غير صحيحة.');
 if(!Array.isArray(level.cards)||level.cards.length!==level.pairCount*2){errors.push('عدد البطاقات مش مطابق لعدد الأزواج.');return errors;}
 const ids=new Set<number>(),counts=new Map<number,number>(),symbolByPair=new Map<number,string>(),pairBySymbol=new Map<string,number>();
 for(const card of level.cards){
  if(!Number.isSafeInteger(card.id)||card.id<0||ids.has(card.id))errors.push('فيه رقم بطاقة مكرر أو غير صحيح.');
  ids.add(card.id);
  if(!Number.isInteger(card.pairId)||card.pairId<0||card.pairId>=level.pairCount){errors.push('معرّف زوج غير صحيح.');continue;}
  counts.set(card.pairId,(counts.get(card.pairId)??0)+1);
  const priorSymbol=symbolByPair.get(card.pairId);
  if(priorSymbol!==undefined&&priorSymbol!==card.symbol)errors.push('البطاقتين في الزوج لازم يكون ليهم نفس الرسم.');
  symbolByPair.set(card.pairId,card.symbol);
  const priorPair=pairBySymbol.get(card.symbol);
  if(priorPair!==undefined&&priorPair!==card.pairId)errors.push('نفس الرسمة مستخدمة لأكتر من زوج.');
  pairBySymbol.set(card.symbol,card.pairId);
  if(!(MEMORY_SYMBOLS as readonly string[]).includes(card.symbol))errors.push('رمز بطاقة غير معروف.');
 }
 for(let pairId=0;pairId<level.pairCount;pairId++)if(counts.get(pairId)!==2)errors.push(`الزوج ${pairId} لازم يظهر مرتين بالضبط.`);
 return errors;
}
export function validateMemoryGardenStages(stageCount=MEMORY_AUDIT_STAGE_COUNT):string[] {
 if(!Number.isSafeInteger(stageCount)||stageCount<1||stageCount>MEMORY_STAGE_LIMIT)throw new RangeError('عدد مراحل المراجعة خارج الحدود.');
 const errors:string[]=[],signatures=new Set<string>();
 for(let stage=1;stage<=stageCount;stage++){
  const level=getMemoryGardenLevel(stage);
  for(const issue of validateMemoryGardenLevel(level))errors.push(`مرحلة ${stage}: ${issue}`);
  const signature=level.cards.map(card=>`${card.pairId}:${card.symbol}`).join('|');
  if(signatures.has(signature))errors.push(`ترتيب مكرر في المرحلة ${stage}.`);
  signatures.add(signature);
 }
 return errors;
}
