import type { GameInfo } from '../../data/games';
import { audio } from '../../core/audio-manager';
import { storage } from '../../core/storage';
import { levels } from './levels';
type Point = {x:number;y:number};
type Arrow = {id:string; points:Point[]; direction:'up'|'down'|'left'|'right'; color:string};
const dirs = {up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}} as const;
const key = 'shawarma.arrow.progress';
export function startArrowPuzzle(root:HTMLElement, _game:GameInfo, home:()=>void):void {
 let levelIndex = Math.min(storage.get<number>(key,0), levels.length-1), hearts=3, hints=2, undos=2, busy=false;
 let arrows:Arrow[] = structuredClone(levels[levelIndex]);
 const removed:string[]=[];
 root.innerHTML = `<main class="game-screen arrow-screen"><header class="game-topbar"><button class="icon-button home-button" aria-label="الرئيسية">⌂</button><div class="level-title"><span class="eyebrow">فكّي الأسهم</span><strong id="level-label"></strong></div><div class="hearts" id="hearts"></div></header><div class="puzzle-meta"><span id="remaining"></span><div class="progress-track"><i id="progress"></i></div></div><section class="board-wrap"><svg class="arrow-board" id="arrow-board" viewBox="0 0 360 360" role="group" aria-label="لوحة الأسهم"></svg></section><div class="tool-row"><button class="tool-button" id="hint">تلميح <b id="hint-count"></b></button><button class="tool-button" id="undo">تراجع <b id="undo-count"></b></button><button class="tool-button" id="reset">إعادة</button></div><p class="game-feedback" id="feedback">اضغطي على سهم طريقه مفتوح</p></main>`;
 const svg=root.querySelector<SVGSVGElement>('#arrow-board')!;
 const $=(id:string)=>root.querySelector<HTMLElement>('#'+id)!;
 root.querySelector('.home-button')!.addEventListener('click',home);
 function render():void {
  $('level-label').textContent='المرحلة '+(levelIndex+1)+' / 20';
  $('hearts').textContent='♥ '.repeat(hearts).trim()+'♡ '.repeat(3-hearts);
  $('remaining').textContent='الأسهم المتبقية: '+arrows.length;
  $('progress').style.width=((removed.length/(removed.length+arrows.length))*100)+'%';
  $('hint-count').textContent=String(hints); $('undo-count').textContent=String(undos);
  svg.innerHTML='<defs><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  arrows.forEach(a=>{
   const d=a.points.map((p,i)=>(i?'L':'M')+(42+p.x*46)+' '+(42+p.y*46)).join(' ');
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke',a.color);path.setAttribute('stroke-width','9');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');path.setAttribute('filter','url(#glow)');path.dataset.id=a.id;path.classList.add('arrow-path');
   const hit=path.cloneNode() as SVGPathElement;hit.setAttribute('stroke','transparent');hit.setAttribute('stroke-width','28');hit.removeAttribute('filter');hit.classList.add('arrow-hit');hit.dataset.id=a.id;
   const end=a.points[a.points.length-1],v=dirs[a.direction],x=42+end.x*46,y=42+end.y*46;
   const head=document.createElementNS('http://www.w3.org/2000/svg','path');head.setAttribute('d',`M ${x-v.x*17-v.y*9} ${y-v.y*17+v.x*9} L ${x} ${y} L ${x-v.x*17+v.y*9} ${y-v.y*17-v.x*9}`);head.setAttribute('stroke',a.color);head.setAttribute('stroke-width','7');head.setAttribute('fill','none');head.setAttribute('stroke-linecap','round');head.setAttribute('stroke-linejoin','round');head.dataset.id=a.id;head.classList.add('arrow-hit');
   svg.append(path,head,hit);
  });
  svg.querySelectorAll<SVGElement>('[data-id]').forEach(el=>el.addEventListener('click',()=>void tryMove(el.dataset.id!)));
 }
 function canExit(a:Arrow):boolean {
  const v=dirs[a.direction];const occupied=new Set<string>();
  arrows.filter(b=>b.id!==a.id).forEach(b=>b.points.forEach(p=>occupied.add(p.x+','+p.y)));
  const points=a.points.map(p=>({...p}));
  for(let step=1;step<=9;step++) for(const p of points) if(occupied.has((p.x+v.x*step)+','+(p.y+v.y*step))) return false;
  return true;
 }
 async function tryMove(id:string):Promise<void>{
  if(busy)return;const a=arrows.find(x=>x.id===id);if(!a)return;
  if(!canExit(a)){hearts--;audio.play('blocked');$('feedback').textContent='السهم ده محاصر! جرّبي سهم تاني';render();if(hearts<=0){busy=true;$('feedback').textContent='المحاولة خلصت — بنبدأ المرحلة من جديد';setTimeout(()=>{hearts=3;hints=2;undos=2;arrows=structuredClone(levels[levelIndex]);removed.length=0;busy=false;render();},1100);}return;}
  busy=true;audio.play('tap');const node=svg.querySelector<SVGPathElement>('.arrow-path[data-id="'+id+'"]');if(node){node.style.transition='transform .42s ease-in';const v=dirs[a.direction];node.style.transform='translate('+(v.x*480)+'px,'+(v.y*480)+'px)';}
  await new Promise(r=>setTimeout(r,440));arrows=arrows.filter(x=>x.id!==id);removed.push(id);busy=false;render();
  if(!arrows.length){audio.play('win');$('feedback').textContent='برافو! خلصتي المرحلة';if(levelIndex<levels.length-1){levelIndex++;storage.set(key,levelIndex);setTimeout(()=>{hearts=3;hints=2;undos=2;removed.length=0;arrows=structuredClone(levels[levelIndex]);render();$('feedback').textContent='مرحلة جديدة — يلا بينا';},1000);}else{$('feedback').textContent='خلصتي كل المراحل!';}}
 }
 $('hint').addEventListener('click',()=>{if(hints<=0||busy)return;const a=arrows.find(canExit);if(!a){$('feedback').textContent='مفيش سهم متاح دلوقتي';return;}hints--;$('feedback').textContent='السهم المضيء هو اللي طريقه مفتوح';render();svg.querySelector('[data-id="'+a.id+'"]')?.classList.add('hinted');audio.play('open');});
 $('undo').addEventListener('click',()=>{if(undos<=0||busy||!removed.length)return;undos--;const id=removed.pop()!;const original=levels[levelIndex].find(a=>a.id===id);if(original)arrows.push(structuredClone(original));render();});
 $('reset').addEventListener('click',()=>{if(busy)return;arrows=structuredClone(levels[levelIndex]);removed.length=0;render();$('feedback').textContent='رجعنا اللوحة من الأول';});
 render();
}