import './styles/arrow-puzzle.css';
import { audio } from '../../core/audio-manager';
import { progress } from '../../core/progress-manager';
import { getArrowPuzzleLevel } from './level-data';
import { ArrowEngine } from './arrow-engine';
import { chooseArrowHint } from './hint-system';
import { easeArrowExitProgress, getArrowMovement } from './movement-system';
import { renderArrowHintGuide, renderArrowSvg } from './path-renderer';
import { loadArrowSession, saveArrowSession, createArrowSession } from './session-store';
import { resetArrowBoard, undoLastArrow } from './undo-system';
import { ArrowCameraControls, normalizeArrowViewBox } from './camera-controls';
import { ARROW_HINT_PREVIEW_MS, ARROW_MOVE_ANIMATION_MS } from './tool-config';
import type { ArrowPuzzleLevel, ArrowPuzzleDifficulty, ArrowSession } from './types';

export interface ArrowPuzzleActions {
  onHome:()=>void;
  onStages:()=>void;
  onNext:(stage:number)=>void;
}

const HOME_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>';
const HINT_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.3 6.1L21 10l-6.7 1.9L12 18l-2.3-6.1L3 10l6.7-1.9L12 2Z"/></svg>';
const UNDO_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h9a7 7 0 0 1 0 14h-2"/></svg>';
const RESET_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V3m0 5h5M4.8 8A8 8 0 1 1 4 14"/></svg>';
const ZOOM_IN_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21m-10.5-14v7m-3.5-3.5h7"/></svg>';
const ZOOM_OUT_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21m-14.5-10h7"/></svg>';
const CAMERA_RESET_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.7-6.4L3 8m0-5v5h5"/></svg>';
const STAR_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8L2.2 9.2l6.8-1Z"/></svg>';

const DIFFICULTY_LABELS: Record<ArrowPuzzleDifficulty, string> = { easy: 'سهل', medium: 'متوسط', hard: 'صعب', expert: 'خبير' };

export class ArrowPuzzleGame {
  private readonly level:ArrowPuzzleLevel;
  private readonly engine:ArrowEngine;
  private session:ArrowSession;
  private camera:ArrowCameraControls|null=null;
  private hintTimer:number|null=null;
  private hintArrowId:number|null=null;
  private activeExitId:number|null=null;
  private animationFrame=0;
  private paused=false;
  private disposed=false;
  private feedbackText='اختاري السهم اللي طريقه مفتوح عشان يخرج من اللوحة.';
  private isAnimating=false;
  private blockedArrowIds:number[]=[];
  private blockedTimer:number|null=null;

  constructor(private readonly root:HTMLElement,stage:number,private readonly actions:ArrowPuzzleActions){
    this.level=getArrowPuzzleLevel(stage);
    this.engine=new ArrowEngine(this.level);
    const saved=loadArrowSession(this.level);
    this.session=saved.complete?createArrowSession(this.level):saved;
  }

  mount():void{this.render();}
  pause():void{
    if(this.paused||this.disposed)return;
    this.paused=true;
    this.clearHint();
    this.clearBlockedFeedback();
    if(this.activeExitId!==null)this.completeActiveExit();
    this.persist();
  }
  resume():void{if(!this.paused||this.disposed)return;this.paused=false;this.render();}
  flushSave():void{this.persist();}
  destroy():void{
    if(this.disposed)return;
    this.clearHint();
    this.clearBlockedFeedback();
    if(this.activeExitId!==null)this.completeActiveExit();
    this.persist();
    this.camera?.destroy();this.camera=null;
    if(this.animationFrame)window.cancelAnimationFrame(this.animationFrame);
    this.disposed=true;
  }

  private render():void{
    const preservedViewBox=normalizeArrowViewBox(
      this.root.querySelector<SVGSVGElement>('#arrow-board')?.getAttribute('viewBox')??null
    );
    this.camera?.destroy();this.camera=null;
    const remaining=this.engine.getRemainingArrowIds(this.session.removedArrowIds).length;
    const hearts=Array.from({length:3},(_,index)=>`<span class="arrow-heart ${index<this.session.hearts?'is-full':'is-empty'}" aria-label="${index<this.session.hearts?'قلب متبقي':'قلب مستخدم'}"><svg viewBox="0 0 24 24"><path d="M12 21S2.5 15.4 2.5 8.8A4.8 4.8 0 0 1 12 7.3a4.8 4.8 0 0 1 9.5 1.5C21.5 15.4 12 21 12 21Z"/></svg></span>`).join('');
    const active=this.level.arrows.filter(arrow=>!this.session.removedArrowIds.includes(arrow.id));
    const arrows=active.map(arrow=>renderArrowSvg(arrow,arrow.id===this.hintArrowId,this.blockedArrowIds.includes(arrow.id))).join('');
    const guide=this.hintArrowId===null?'':this.level.arrows.find(arrow=>arrow.id===this.hintArrowId)
      ?renderArrowHintGuide(this.level.arrows.find(arrow=>arrow.id===this.hintArrowId)!,this.level):'';
    const overlay=this.session.hearts===0?this.renderLossOverlay():this.session.complete?this.renderWinOverlay():'';
    const difficulty=this.level.difficulty??'medium';
    const difficultyLabel=DIFFICULTY_LABELS[difficulty];
    const chapter=this.level.chapter??'لغز الأسهم';
    const title=this.level.title??`المرحلة ${this.level.id}`;
    this.root.innerHTML=`<main class="game-screen arrow-puzzle-screen" style="--arrow-accent:${this.level.accent??'#f5c77f'}">
      <header class="game-topbar arrow-topbar">
        <button class="icon-button home-button" data-arrow-home aria-label="الرئيسية">${HOME_ICON}</button>
        <div class="level-title arrow-level-heading"><span class="eyebrow">${chapter} · ${difficultyLabel}</span><strong>المرحلة ${this.level.id}</strong><small class="arrow-level-name">${title}</small></div>
        <button class="arrow-stage-button" data-arrow-stages>المراحل</button>
      </header>
      <section class="arrow-status-row">
        <div class="arrow-hearts" aria-label="القلوب المتبقية">${hearts}</div>
        <div class="arrow-progress-copy"><span>الأسهم المتبقية</span><strong id="arrow-remaining">${remaining}</strong></div>
      </section>
      <section class="arrow-board-frame">
        <svg id="arrow-board" class="arrow-board" viewBox="${preservedViewBox}" role="group" aria-label="لوحة الأسهم المتشابكة" preserveAspectRatio="xMidYMid meet">
          <defs>
            <pattern id="arrow-grid" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r=".22" fill="#ffffff" opacity=".23"/></pattern>
            <radialGradient id="arrow-board-glow"><stop offset="0" stop-color="#414765" stop-opacity=".8"/><stop offset="1" stop-color="#161c36" stop-opacity="0"/></radialGradient>
          </defs>
          <rect x="0" y="0" width="100" height="100" rx="5" fill="url(#arrow-board-glow)"/>
          <rect x="0" y="0" width="100" height="100" rx="5" fill="url(#arrow-grid)"/>
          <g id="arrow-board-content">${guide}${arrows}</g>
          <rect class="arrow-board-border" x=".5" y=".5" width="99" height="99" rx="4" fill="none" pointer-events="none"/>
        </svg>
        <div class="arrow-camera-controls" aria-label="التحكم في تكبير اللوحة">
          <button type="button" data-arrow-zoom-in aria-label="تكبير">${ZOOM_IN_ICON}</button>
          <button type="button" data-arrow-zoom-out aria-label="تصغير">${ZOOM_OUT_ICON}</button>
          <button type="button" data-arrow-zoom-reset aria-label="إعادة عرض اللوحة">${CAMERA_RESET_ICON}</button>
        </div>
      </section>
      <div class="arrow-instructions">اسحبي بإصبعك لتحريك اللوحة، واستخدمي إصبعين للتكبير والتصغير.</div>
      <section class="arrow-tools" aria-label="أدوات المرحلة">
        <button type="button" class="arrow-tool" data-arrow-hint ${this.session.hintsRemaining<=0||this.session.complete||this.session.hearts===0||this.isAnimating?'disabled':''}>${HINT_ICON}<span>تلميح</span><b>${this.session.hintsRemaining}</b></button>
        <button type="button" class="arrow-tool" data-arrow-undo ${this.session.undosRemaining<=0||this.session.history.length===0||this.session.complete||this.session.hearts===0||this.isAnimating?'disabled':''}>${UNDO_ICON}<span>تراجع</span><b>${this.session.undosRemaining}</b></button>
        <button type="button" class="arrow-tool arrow-tool-reset" data-arrow-reset ${this.session.complete||this.session.hearts===0||this.isAnimating?'disabled':''}>${RESET_ICON}<span>إعادة</span><b>مجاني</b></button>
      </section>
      <p class="arrow-feedback" id="arrow-feedback" aria-live="polite">${this.feedbackText}</p>
      ${overlay}
    </main>`;
    this.bindEvents();
    const svg=this.root.querySelector<SVGSVGElement>('#arrow-board');
    if(svg){
      this.camera=new ArrowCameraControls(svg,id=>this.handleBoardTap(id),active);
      this.root.querySelector('[data-arrow-zoom-in]')?.addEventListener('click',()=>this.camera?.zoomIn());
      this.root.querySelector('[data-arrow-zoom-out]')?.addEventListener('click',()=>this.camera?.zoomOut());
      this.root.querySelector('[data-arrow-zoom-reset]')?.addEventListener('click',()=>this.camera?.reset());
    }
  }

  private renderWinOverlay():string{
    const stars=Math.max(1,Math.min(3,this.session.hearts));
    return `<div class="arrow-win-overlay" role="dialog" aria-modal="true" aria-label="إكمال مرحلة الأسهم">
      <section class="arrow-win-card">
        <span class="arrow-win-emblem">${STAR_ICON}</span>
        <p class="eyebrow">الطريق اتفتح</p>
        <h2>كل الأسهم خرجت!</h2>
        <div class="arrow-win-stars" aria-label="${stars} نجوم">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div>
        <p>فضل معاكي ${this.session.hearts} قلوب من 3.</p>
        <button type="button" class="primary-button" data-arrow-next>${this.level.id<20?'المرحلة اللي بعدها':'خلصتي كل المراحل'}</button>
        <button type="button" class="secondary-button" data-arrow-home-win>الرئيسية</button>
      </section>
    </div>`;
  }

  private renderLossOverlay():string{
    return `<div class="arrow-loss-overlay" role="dialog" aria-modal="true" aria-label="انتهاء المحاولات">
      <section class="arrow-loss-card">
        <span class="arrow-loss-emblem">${RESET_ICON}</span>
        <p class="eyebrow">انتهت المحاولات</p>
        <h2>القلوب خلصت!</h2>
        <p>المسارات لسه زي ما هي. ابدئي المرحلة من جديد ومعاكي 3 قلوب وأدواتك كاملة.</p>
        <button type="button" class="primary-button" data-arrow-retry>إعادة المحاولة</button>
        <button type="button" class="secondary-button" data-arrow-home-loss>الرئيسية</button>
      </section>
    </div>`;
  }

  private bindEvents():void{
    this.root.querySelector('[data-arrow-home]')?.addEventListener('click',()=>{
      this.flushSave();audio.play('tap');this.actions.onHome();
    });
    this.root.querySelector('[data-arrow-stages]')?.addEventListener('click',()=>{
      this.flushSave();audio.play('tap');this.actions.onStages();
    });
    this.root.querySelector('[data-arrow-home-win]')?.addEventListener('click',()=>{
      audio.play('tap');this.actions.onHome();
    });
    this.root.querySelector('[data-arrow-home-loss]')?.addEventListener('click',()=>{
      audio.play('tap');this.actions.onHome();
    });
    this.root.querySelector('[data-arrow-retry]')?.addEventListener('click',()=>this.retryStage());
    this.root.querySelector('[data-arrow-next]')?.addEventListener('click',()=>{
      audio.play('open');
      if(this.level.id<20)this.actions.onNext(this.level.id+1);else this.actions.onStages();
    });
    this.root.querySelector('[data-arrow-hint]')?.addEventListener('click',()=>this.useHint());
    this.root.querySelector('[data-arrow-undo]')?.addEventListener('click',()=>this.useUndo());
    this.root.querySelector('[data-arrow-reset]')?.addEventListener('click',()=>this.resetBoard());
  }

  private handleBoardTap(arrowId:number|null):void{
    if(this.paused||this.disposed||this.isAnimating||this.session.complete||this.session.hearts===0||this.hintTimer!==null)return;
    if(arrowId===null)return;
    const arrow=this.level.arrows.find(item=>item.id===arrowId);
    if(!arrow||this.session.removedArrowIds.includes(arrowId))return;
    const blockers=this.engine.getBlockingArrowIds(arrowId,this.session.removedArrowIds);
    if(blockers.length){
      this.clearBlockedFeedback();
      this.blockedArrowIds=[arrowId,...blockers];
      this.session.hearts=Math.max(0,this.session.hearts-1);
      audio.play('blocked');
      if(this.session.hearts===0){
        this.feedbackText='القلوب خلصت. تقدري تعيدي المرحلة من الشاشة دي.';
      }else{
        this.feedbackText='السهم ده محاصر. الأسهم المضيئة هي اللي قافلة طريقه.';
        this.blockedTimer=window.setTimeout(()=>{
          this.blockedTimer=null;this.blockedArrowIds=[];this.render();
        },850);
      }
      this.persist();this.render();return;
    }
    this.beginExit(arrowId);
  }

  private beginExit(arrowId:number):void{
    const movement=getArrowMovement(this.level,arrowId);
    const element=this.root.querySelector<SVGGElement>(`.arrow-piece[data-arrow-id="${arrowId}"]`);
    if(!movement||!element)return;
    this.isAnimating=true;this.activeExitId=arrowId;
    element.classList.add('is-exiting');
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      this.completeActiveExit();
      return;
    }
    const start=performance.now();
    const tick=(now:number):void=>{
      if(this.disposed||this.activeExitId!==arrowId)return;
      const amount=Math.min(1,(now-start)/ARROW_MOVE_ANIMATION_MS);
      const eased=easeArrowExitProgress(amount);
      element.setAttribute('transform',`translate(${movement.x*eased} ${movement.y*eased})`);
      element.style.opacity=String(1-0.28*eased);
      if(amount<1)this.animationFrame=window.requestAnimationFrame(tick);
      else this.completeActiveExit();
    };
    this.animationFrame=window.requestAnimationFrame(tick);
  }

  private completeActiveExit():void{
    if(this.activeExitId===null)return;
    const id=this.activeExitId;
    if(this.animationFrame)window.cancelAnimationFrame(this.animationFrame);
    this.animationFrame=0;
    this.activeExitId=null;this.isAnimating=false;
    if(!this.session.removedArrowIds.includes(id)){
      this.session.removedArrowIds.push(id);
      this.session.history.push(id);
    }
    audio.play('open');
    if(this.engine.isComplete(this.session.removedArrowIds)){
      this.session.complete=true;
      progress.completeStage('arrow-puzzle',this.level.id,this.session.hearts);
      audio.play('success');
      this.feedbackText='أحسنتي! كل المسارات بقت فاضية.';
    }else{
      this.feedbackText='السهم خرج بنجاح. شوفي المسار اللي اتفتح بعده.';
    }
    this.persist();this.render();
  }

  private useHint():void{
    if(this.session.complete||this.session.hearts===0||this.session.hintsRemaining<=0||this.isAnimating||this.hintTimer!==null)return;
    const id=chooseArrowHint(this.level,this.session.removedArrowIds);
    if(id===null){this.feedbackText='مفيش سهم متاح للخروج دلوقتي.';this.render();return;}
    this.session.hintsRemaining--;
    this.hintArrowId=id;
    this.feedbackText='ده سهم يقدر يخرج دلوقتي، شوفي اتجاهه والمسار اللي هيفضى.';
    audio.play('save');this.persist();this.render();
    this.hintTimer=window.setTimeout(()=>{
      this.hintTimer=null;this.hintArrowId=null;this.render();
    },ARROW_HINT_PREVIEW_MS);
  }

  private useUndo():void{
    if(this.session.complete||this.session.hearts===0||this.isAnimating||this.session.undosRemaining<=0||this.session.history.length===0)return;
    this.session=undoLastArrow(this.session);
    this.feedbackText='رجّعنا آخر سهم. القلوب والأدوات اللي استخدمتيها زي ما هي.';
    audio.play('tap');this.persist();this.render();
  }

  private resetBoard():void{
    if(this.session.complete||this.session.hearts===0||this.isAnimating)return;
    this.clearHint();
    this.session=resetArrowBoard(this.session);
    this.feedbackText='اللوحة رجعت زي البداية، من غير ما نرجّع القلوب أو الأدوات.';
    audio.play('tap');this.persist();this.render();
  }

  private retryStage():void{
    if(this.session.hearts!==0)return;
    this.clearHint();this.clearBlockedFeedback();
    this.session=createArrowSession(this.level);
    this.feedbackText='ابدئي من جديد. اختاري السهم اللي طريقه مفتوح.';
    audio.play('open');this.persist();this.render();
  }

  private clearBlockedFeedback():void{
    if(this.blockedTimer!==null)window.clearTimeout(this.blockedTimer);
    this.blockedTimer=null;this.blockedArrowIds=[];
  }

  private clearHint():void{
    if(this.hintTimer!==null)window.clearTimeout(this.hintTimer);
    this.hintTimer=null;this.hintArrowId=null;
  }
  private persist():void{if(!this.disposed)saveArrowSession(this.session);}
}
