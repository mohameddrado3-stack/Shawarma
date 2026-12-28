import './styles/ball-sort.css';
import { audio } from '../../core/audio-manager';
import { progress } from '../../core/progress-manager';
import { storage } from '../../core/storage';
import { ballMarkup, getBallArrivalTranslation } from './ball-system';
import { findHintMoveAsync } from './hint-system';
import { getBallSortLevel } from './level-generator';
import { validateBallMove } from './move-validator';
import { UndoSystem } from './undo-system';
import { applyBallMove, cloneTubeState, isCompleteTube, isSolved } from './tube-system';
import type { BallSortLevel, BallSortSession } from './types';
import { normalizeBallSortSession } from './session-store';

export interface BallSortActions {
  onHome: () => void;
  onNext: (stage: number) => void;
}

const SESSION_PREFIX = 'ball-sort:session:';

export class BallSortGame {
  private readonly level: BallSortLevel;
  private session: BallSortSession;
  private readonly undoStack = new UndoSystem();
  private selectedTube: number | null = null;
  private disposed = false;
  private paused = false;
  private isAnimating = false;
  private moveAnimationTimer: number | null = null;
  private activeBallAnimation: Animation | null = null;
  private flightBall: HTMLElement | null = null;
  private arrivalTarget: { tubeIndex: number; position: number } | null = null;
  private isHinting = false;
  private hintController: AbortController | null = null;
  private feedbackMessage = 'اختاري أنبوبة فيها كرة، وبعدها اختاري المكان اللي هتنقلي له الكرة.';

  constructor(
    private readonly root: HTMLElement,
    stage: number,
    private readonly actions: BallSortActions
  ) {
    const level = getBallSortLevel(stage);
    if (!level) throw new Error('المرحلة دي مش موجودة');
    this.level = level;
    this.session = normalizeBallSortSession(storage.get<unknown>(this.sessionKey(), null), level);
    this.undoStack.restore(this.session.history);
    if (!this.session.complete && isSolved(this.session.tubes, this.level.colors, this.level.capacity)) {
      this.session.complete = true;
      progress.completeStage('ball-sort', this.level.id);
      this.feedbackMessage = 'المرحلة اتكملت بنجاح!';
      this.persist();
    }
  }

  mount(): void {
    this.render();
  }

  flushSave(): void {
    this.persist();
  }

  pause(): void {
    if (this.paused || this.disposed) return;
    this.paused = true;
    this.cancelHintSearch();
    this.clearMoveAnimation();
    this.persist();
    this.render();
  }

  resume(): void {
    if (!this.paused || this.disposed) return;
    this.paused = false;
    this.render();
  }

  destroy(): void {
    this.cancelHintSearch();
    this.clearMoveAnimation();
    this.persist();
    this.disposed = true;
  }

  private sessionKey(): string {
    return SESSION_PREFIX + this.level.id;
  }

  private persist(): void {
    if (this.disposed) return;
    this.session.history = this.undoStack.serialize();
    storage.set(this.sessionKey(), this.session);
  }

  private render(): void {
    const completedTubes = this.session.tubes.filter(tube => isCompleteTube(tube, this.level.capacity)).length;
    const totalBalls = this.level.colors * this.level.capacity;
    const placedBalls = this.session.tubes.reduce((sum, tube) => sum + tube.length, 0);
    const columns = Math.min(5, Math.max(2, Math.ceil(this.session.tubes.length / 2)));
    this.root.innerHTML = `
      <main class="game-screen ball-sort-screen">
        <header class="game-topbar">
          <button class="icon-button home-button" data-ball-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button>
          <div class="level-title"><span class="eyebrow">رتّبي الكرات</span><strong>المرحلة ${this.level.id} / 100</strong></div>
          <span class="level-pill">${this.session.movesCount} نقلة</span>
        </header>

        <section class="ball-sort-status">
          <div><strong>${completedTubes} / ${this.level.colors}</strong><span>مجموعات مكتملة</span></div>
          <div class="ball-sort-progress"><i style="width:${Math.round(completedTubes / this.level.colors * 100)}%"></i></div>
          <div class="ball-sort-count">${placedBalls} / ${totalBalls} كرة</div>
        </section>

        <section class="ball-sort-board-wrap">
          <div class="ball-sort-board" id="ball-sort-board" style="--tube-columns:${columns}">
            ${this.session.tubes.map((tube, index) => this.renderTube(tube, index)).join('')}
          </div>
        </section>

        <section class="ball-sort-tools">
          <button type="button" class="ball-tool-button" data-ball-hint ${this.paused || this.disposed || this.session.hintsRemaining <= 0 || this.session.complete || this.isAnimating || this.isHinting ? 'disabled' : ''}>
            <span class="ball-tool-icon">✦</span><span>تلميح</span><b>${this.session.hintsRemaining}</b>
          </button>
          <button type="button" class="ball-tool-button" data-ball-undo ${this.paused || this.disposed || this.session.undosRemaining <= 0 || !this.undoStack.length || this.session.complete || this.isAnimating ? 'disabled' : ''}>
            <span class="ball-tool-icon">↶</span><span>تراجع</span><b>${this.session.undosRemaining}</b>
          </button>
          <button type="button" class="ball-tool-button" data-ball-extra ${this.paused || this.disposed || this.session.extraTubeRemaining <= 0 || this.session.complete || this.isAnimating ? 'disabled' : ''}>
            <span class="ball-tool-icon">＋</span><span>أنبوبة</span><b>${this.session.extraTubeRemaining}</b>
          </button>
          <button type="button" class="ball-tool-button ball-restart" data-ball-restart ${this.paused || this.disposed || this.session.complete || this.isAnimating ? 'disabled' : ''}>
            <span class="ball-tool-icon">⟳</span><span>إعادة</span><b>مجاني</b>
          </button>
        </section>

        <p class="ball-sort-feedback" id="ball-sort-feedback">${this.escapeHtml(this.feedbackMessage)}</p>
        ${this.session.complete ? this.renderCompleteOverlay() : ''}
      </main>`;

    this.bindEvents();
  }

  private renderTube(tube: number[], index: number): string {
    const selected = this.selectedTube === index;
    const complete = isCompleteTube(tube, this.level.capacity);
    const balls = tube.map((color, position) => ballMarkup(
      color,
      position,
      this.isAnimating &&
        this.arrivalTarget?.tubeIndex === index &&
        this.arrivalTarget.position === position
    )).join('');
    const colorName = tube.length ? `لون ${tube[tube.length - 1]! + 1}` : 'فاضية';
    return `<button type="button" class="ball-tube ${selected ? 'is-selected' : ''} ${complete ? 'is-complete' : ''} ${tube.length ? '' : 'is-empty'}" data-tube-index="${index}" aria-label="أنبوبة ${index + 1}، ${colorName}" ${this.paused || this.disposed || this.isAnimating ? 'disabled' : ''}>
      <span class="tube-neck"></span>
      <span class="tube-glass"><span class="tube-balls">${balls}</span><i class="tube-shine"></i></span>
      <span class="tube-base"></span>
    </button>`;
  }

  private renderCompleteOverlay(): string {
    const isLast = this.level.id === 100;
    return `<div class="ball-sort-win" role="dialog" aria-modal="true" aria-label="إكمال المرحلة">
      <div class="ball-win-card">
        <span class="ball-win-star">✦</span>
        <p class="eyebrow">اكتملت المرحلة</p>
        <h2>${isLast ? 'خلصتي كل المراحل!' : 'برافو عليكي!'}</h2>
        <p>${isLast ? 'كده خلصتي رحلة فرز الكرات كلها.' : 'كل لون رجع مكانه، وفتحنا المرحلة اللي بعدها.'}</p>
        <div class="ball-win-stats"><span>${this.session.movesCount} نقلة</span><span>${this.level.colors} ألوان</span></div>
        <button type="button" class="primary-button" data-ball-next>${isLast ? 'الرجوع للمراحل' : 'المرحلة اللي بعدها'}</button>
      </div>
    </div>`;
  }

  private bindEvents(): void {
    this.root.querySelector('[data-ball-home]')?.addEventListener('click', () => {
      this.persist();
      audio.play('tap');
      this.actions.onHome();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-tube-index]').forEach(button => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.tubeIndex);
        this.selectTube(index);
      });
    });

    this.root.querySelector('[data-ball-hint]')?.addEventListener('click', () => this.useHint());
    this.root.querySelector('[data-ball-undo]')?.addEventListener('click', () => this.useUndo());
    this.root.querySelector('[data-ball-extra]')?.addEventListener('click', () => this.useExtraTube());
    this.root.querySelector('[data-ball-restart]')?.addEventListener('click', () => this.restart());
    this.root.querySelector('[data-ball-next]')?.addEventListener('click', () => {
      if (this.level.id < 100) this.actions.onNext(this.level.id + 1);
      else this.actions.onHome();
    });
  }

  private selectTube(index: number): void {
    if (this.paused || this.disposed || this.isAnimating || this.session.complete || !Number.isInteger(index) || index < 0 || index >= this.session.tubes.length) return;
    if (this.selectedTube === null) {
      if (!this.session.tubes[index]!.length) {
        this.feedback('اختاري أنبوبة فيها كرة الأول.');
        return;
      }
      this.selectedTube = index;
      audio.play('tap');
      this.render();
      return;
    }

    if (this.selectedTube === index) {
      this.selectedTube = null;
      this.render();
      return;
    }

    const result = this.move(this.selectedTube, index);
    if (!result) {
      if (this.session.tubes[index]!.length) this.selectedTube = index;
      this.render();
    }
  }

  private move(from: number, to: number): boolean {
    if (this.paused || this.isAnimating || this.session.complete || this.disposed) return false;
    const validation = validateBallMove(this.session.tubes, from, to, this.level.capacity);
    if (!validation.valid) {
      const messages: Record<typeof validation.reason, string> = {
        'same-tube': 'اختاري أنبوبة مختلفة.',
        'empty-source': 'الأنبوبة دي فاضية.',
        'full-target': 'الأنبوبة دي مليانة.',
        'different-color': 'حطي الكرة فوق نفس اللون أو في أنبوبة فاضية.',
        'invalid-index': 'اختيار الأنبوبة مش صحيح.'
      };
      this.feedback(messages[validation.reason]);
      audio.play('blocked');
      return false;
    }

    const sourceTube = this.root.querySelector<HTMLElement>(`[data-tube-index="${from}"]`);
    const sourceBall = sourceTube?.querySelector<HTMLElement>(`.sort-ball[data-ball-position="${this.session.tubes[from]!.length - 1}"]`) ?? null;
    const flight = sourceBall ? this.createFlightBall(sourceBall) : null;
    this.undoStack.push(this.session.tubes, this.session.movesCount);
    const applied = applyBallMove(this.session.tubes, from, to, this.level.capacity);
    if (!applied) {
      flight?.element.remove();
      return false;
    }
    this.session.tubes = applied.state;
    const targetPosition = applied.state[to]!.length - 1;
    this.session.movesCount++;
    this.selectedTube = null;
    this.feedbackMessage = 'نقلة صح! كمّلي تجميع كل لون لوحده.';
    audio.play('tap');
    this.afterStateChange(flight, to, targetPosition);
    return true;
  }

  private async useHint(): Promise<void> {
    if (this.paused || this.disposed || this.isAnimating || this.isHinting || this.session.complete || this.session.hintsRemaining <= 0) return;
    const controller = new AbortController();
    this.hintController = controller;
    this.isHinting = true;
    const button = this.root.querySelector<HTMLButtonElement>('[data-ball-hint]');
    if (button) button.disabled = true;
    this.feedback('بندور على نقلة مناسبة...');
    try {
      const move = await findHintMoveAsync(this.session.tubes, this.level, controller.signal);
      if (this.disposed || controller.signal.aborted) return;
      if (!move) {
        this.feedback('مش لاقيين نقلة مضمونة دلوقتي. جرّبي التراجع أو إعادة المرحلة.');
        return;
      }
      this.session.hintsRemaining--;
      if (this.move(move.from, move.to)) {
        audio.play('open');
        this.feedback('نفذنا نقلة صحيحة بالتلميح.');
        this.persist();
      } else {
        this.session.hintsRemaining++;
      }
    } catch {
      if (!this.disposed) this.feedback('حصلت مشكلة وإحنا بندور على النقلة. جرّبي تاني.');
    } finally {
      if (this.hintController === controller) {
        this.hintController = null;
        this.isHinting = false;
        if (!this.disposed) this.updateHintButton();
      }
    }
  }

  private cancelHintSearch(): void {
    this.hintController?.abort();
    this.hintController = null;
    this.isHinting = false;
  }

  private updateHintButton(): void {
    const button = this.root.querySelector<HTMLButtonElement>('[data-ball-hint]');
    if (button) {
      button.disabled = this.session.hintsRemaining <= 0 ||
        this.paused || this.disposed || this.session.complete || this.isAnimating || this.isHinting;
    }
  }

  private useUndo(): void {
    if (this.paused || this.disposed || this.isAnimating || this.session.complete || this.session.undosRemaining <= 0) return;
    const snapshot = this.undoStack.undo();
    if (!snapshot) {
      this.feedback('لسه مفيش نقلة نرجع عنها.');
      return;
    }
    this.session.tubes = snapshot.tubes;
    this.session.movesCount = snapshot.movesCount;
    this.session.undosRemaining--;
    this.selectedTube = null;
    audio.play('tap');
    this.persist();
    this.render();
  }

  private useExtraTube(): void {
    if (this.paused || this.disposed || this.isAnimating || this.session.complete || this.session.extraTubeRemaining <= 0) return;
    if (this.session.tubes.length >= this.level.colors + 3) return;
    this.session.tubes.push([]);
    this.session.extraTubeRemaining--;
    this.selectedTube = null;
    audio.play('open');
    this.persist();
    this.render();
  }

  private restart(): void {
    if (this.paused || this.disposed || this.isAnimating || this.session.complete) return;
    if (!window.confirm('نرجّع الكرات لبداية المرحلة؟ الأدوات اللي استخدمتيها مش هترجع.')) return;
    this.session.tubes = cloneTubeState(this.level.tubes);
    this.session.movesCount = 0;
    this.session.history = [];
    this.undoStack.clear();
    this.selectedTube = null;
    this.feedback('رجعنا الكرات لبداية المرحلة. أرصدة الأدوات زي ما هي.');
    audio.play('tap');
    this.persist();
    this.render();
  }

  private afterStateChange(
    flight: { element: HTMLElement; rect: DOMRect } | null,
    targetTube: number,
    targetPosition: number
  ): void {
    if (isSolved(this.session.tubes, this.level.colors, this.level.capacity)) {
      this.session.complete = true;
      this.feedbackMessage = 'المرحلة اتكملت بنجاح!';
      progress.completeStage('ball-sort', this.level.id);
      audio.play('success');
    }
    const reducedMotion = typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.arrivalTarget = flight && !this.session.complete && !reducedMotion
      ? { tubeIndex: targetTube, position: targetPosition }
      : null;
    this.isAnimating = this.arrivalTarget !== null;
    this.persist();
    this.render();
    if (!flight) return;
    if (!this.isAnimating) {
      flight.element.remove();
      return;
    }
    this.animateFlightBall(flight, targetTube, targetPosition);
  }

  private createFlightBall(source: HTMLElement): { element: HTMLElement; rect: DOMRect } | null {
    const rect = source.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || typeof document === 'undefined') return null;
    const element = source.cloneNode(true) as HTMLElement;
    element.classList.remove('is-arriving');
    element.classList.add('sort-ball-flight');
    element.style.position = 'fixed';
    element.style.left = `${rect.left}px`;
    element.style.top = `${rect.top}px`;
    element.style.width = `${rect.width}px`;
    element.style.height = `${rect.height}px`;
    element.style.margin = '0';
    element.style.zIndex = '10000';
    element.style.pointerEvents = 'none';
    element.style.animation = 'none';
    element.style.transform = 'none';
    document.body.append(element);
    this.flightBall = element;
    return { element, rect };
  }

  private animateFlightBall(
    flight: { element: HTMLElement; rect: DOMRect },
    targetTube: number,
    targetPosition: number
  ): void {
    const destination = this.root.querySelector<HTMLElement>(
      `[data-tube-index="${targetTube}"] .sort-ball[data-ball-position="${targetPosition}"]`
    );
    if (!destination) {
      flight.element.remove();
      this.finishMoveAnimation();
      return;
    }
    const targetRect = destination.getBoundingClientRect();
    const { x: deltaX, y: deltaY } = getBallArrivalTranslation(flight.rect, targetRect);
    if (typeof flight.element.animate === 'function') {
      this.activeBallAnimation = flight.element.animate(
        [
          { transform: 'translate(0, 0) scale(1.06)', opacity: 1 },
          { transform: `translate(${deltaX}px, ${deltaY}px) scale(.9)`, opacity: .45 }
        ],
        { duration: 340, easing: 'cubic-bezier(.22,.78,.24,1)', fill: 'forwards' }
      );
      this.activeBallAnimation.onfinish = () => this.finishMoveAnimation();
    } else {
      flight.element.style.transition = 'transform 340ms cubic-bezier(.22,.78,.24,1), opacity 340ms ease';
      requestAnimationFrame(() => {
        flight.element.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(.9)`;
        flight.element.style.opacity = '.45';
      });
    }
    this.moveAnimationTimer = window.setTimeout(() => this.finishMoveAnimation(), 460);
  }

  private finishMoveAnimation(): void {
    if (!this.isAnimating) return;
    if (this.moveAnimationTimer !== null) window.clearTimeout(this.moveAnimationTimer);
    this.moveAnimationTimer = null;
    this.activeBallAnimation?.cancel();
    this.activeBallAnimation = null;
    this.flightBall?.remove();
    this.flightBall = null;
    this.arrivalTarget = null;
    this.isAnimating = false;
    if (!this.disposed) this.render();
  }

  private clearMoveAnimation(): void {
    if (this.moveAnimationTimer !== null) window.clearTimeout(this.moveAnimationTimer);
    this.moveAnimationTimer = null;
    this.activeBallAnimation?.cancel();
    this.activeBallAnimation = null;
    this.flightBall?.remove();
    this.flightBall = null;
    this.arrivalTarget = null;
    this.isAnimating = false;
  }

  private feedback(message: string): void {
    this.feedbackMessage = message;
    const element = this.root.querySelector<HTMLElement>('#ball-sort-feedback');
    if (element) element.textContent = message;
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character] ?? character);
  }
}
