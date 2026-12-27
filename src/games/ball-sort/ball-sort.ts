import { audio } from '../../core/audio-manager';
import { progress } from '../../core/progress-manager';
import { storage } from '../../core/storage';
import { ballMarkup } from './ball-system';
import { findHintMove } from './hint-system';
import { getBallSortLevel } from './level-generator';
import { validateBallMove } from './move-validator';
import { UndoSystem } from './undo-system';
import { applyBallMove, cloneTubeState, countBallsByColor, isCompleteTube, isSolved } from './tube-system';
import type { BallSortLevel, BallSortMove, BallSortSession, TubeState } from './types';

export interface BallSortActions {
  onHome: () => void;
  onNext: (stage: number) => void;
}

const SESSION_PREFIX = 'ball-sort:session:';
const START_HINTS = 2;
const START_UNDOS = 2;
const START_EXTRA_TUBES = 1;

function emptySession(level: BallSortLevel): BallSortSession {
  return {
    levelId: level.id,
    tubes: cloneTubeState(level.tubes),
    movesCount: 0,
    hintsRemaining: START_HINTS,
    undosRemaining: START_UNDOS,
    extraTubeRemaining: START_EXTRA_TUBES,
    history: [],
    complete: false
  };
}

function isTubeState(value: unknown): value is TubeState {
  return Array.isArray(value) && value.length >= 1 && value.length <= 11 &&
    value.every(tube => Array.isArray(tube) && tube.length <= 4 &&
      tube.every(ball => Number.isInteger(ball) && ball >= 0 && ball <= 7));
}

function normalizeSession(value: unknown, level: BallSortLevel): BallSortSession {
  const fresh = emptySession(level);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fresh;
  const saved = value as Partial<BallSortSession>;
  if (saved.complete) return fresh;

  if (
    saved.levelId !== level.id ||
    !isTubeState(saved.tubes) ||
    saved.tubes.length < level.tubes.length ||
    saved.tubes.length > level.tubes.length + 1 ||
    !Number.isInteger(saved.movesCount) ||
    !Number.isInteger(saved.hintsRemaining) ||
    !Number.isInteger(saved.undosRemaining) ||
    !Number.isInteger(saved.extraTubeRemaining)
  ) return fresh;

  const counts = countBallsByColor(saved.tubes, level.colors);
  const expected = countBallsByColor(level.tubes, level.colors);
  if (!counts.every((count, index) => count === expected[index])) return fresh;

  return {
    levelId: level.id,
    tubes: cloneTubeState(saved.tubes),
    movesCount: Math.max(0, saved.movesCount ?? 0),
    hintsRemaining: Math.min(START_HINTS, Math.max(0, saved.hintsRemaining ?? START_HINTS)),
    undosRemaining: Math.min(START_UNDOS, Math.max(0, saved.undosRemaining ?? START_UNDOS)),
    extraTubeRemaining: Math.min(START_EXTRA_TUBES, Math.max(0, saved.extraTubeRemaining ?? START_EXTRA_TUBES)),
    history: Array.isArray(saved.history)
      ? saved.history.filter(item => item && isTubeState(item.tubes) && Number.isInteger(item.movesCount))
        .map(item => ({ tubes: cloneTubeState(item.tubes), movesCount: Math.max(0, item.movesCount) }))
        .slice(-80)
      : [],
    complete: Boolean(saved.complete)
  };
}

export class BallSortGame {
  private readonly level: BallSortLevel;
  private session: BallSortSession;
  private readonly undoStack = new UndoSystem();
  private selectedTube: number | null = null;
  private disposed = false;
  private feedbackMessage = 'اختاري أنبوبة فيها كرة، وبعدها اختاري المكان اللي هتنقلي له الكرة.';

  constructor(
    private readonly root: HTMLElement,
    stage: number,
    private readonly actions: BallSortActions
  ) {
    const level = getBallSortLevel(stage);
    if (!level) throw new Error('المرحلة دي مش موجودة');
    this.level = level;
    this.session = normalizeSession(storage.get<unknown>(this.sessionKey(), null), level);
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

  destroy(): void {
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
          <button type="button" class="ball-tool-button" data-ball-hint ${this.session.hintsRemaining <= 0 || this.session.complete ? 'disabled' : ''}>
            <span class="ball-tool-icon">✦</span><span>تلميح</span><b>${this.session.hintsRemaining}</b>
          </button>
          <button type="button" class="ball-tool-button" data-ball-undo ${this.session.undosRemaining <= 0 || !this.undoStack.length || this.session.complete ? 'disabled' : ''}>
            <span class="ball-tool-icon">↶</span><span>تراجع</span><b>${this.session.undosRemaining}</b>
          </button>
          <button type="button" class="ball-tool-button" data-ball-extra ${this.session.extraTubeRemaining <= 0 || this.session.complete ? 'disabled' : ''}>
            <span class="ball-tool-icon">＋</span><span>أنبوبة</span><b>${this.session.extraTubeRemaining}</b>
          </button>
          <button type="button" class="ball-tool-button ball-restart" data-ball-restart ${this.session.complete ? 'disabled' : ''}>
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
    const balls = tube.map((color, position) => ballMarkup(color, position)).join('');
    const colorName = tube.length ? `لون ${tube[tube.length - 1]! + 1}` : 'فاضية';
    return `<button type="button" class="ball-tube ${selected ? 'is-selected' : ''} ${complete ? 'is-complete' : ''} ${tube.length ? '' : 'is-empty'}" data-tube-index="${index}" aria-label="أنبوبة ${index + 1}، ${colorName}">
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
        <p class="eyebrow">LEVEL COMPLETE</p>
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
    if (this.session.complete || !Number.isInteger(index) || index < 0 || index >= this.session.tubes.length) return;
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

    this.undoStack.push(this.session.tubes, this.session.movesCount);
    const applied = applyBallMove(this.session.tubes, from, to, this.level.capacity);
    if (!applied) return false;
    this.session.tubes = applied.state;
    this.session.movesCount++;
    this.selectedTube = null;
    this.feedbackMessage = 'نقلة صح! كمّلي تجميع كل لون لوحده.';
    audio.play('tap');
    this.afterStateChange();
    return true;
  }

  private useHint(): void {
    if (this.session.complete || this.session.hintsRemaining <= 0) return;
    const move = findHintMove(this.session.tubes, this.level);
    if (!move) {
      this.feedback('مش لاقيين نقلة مضمونة من الوضع الحالي. جرّبي التراجع.');
      return;
    }
    if (this.move(move.from, move.to)) {
      this.session.hintsRemaining--;
      audio.play('open');
      this.feedback('نفذنا نقلة صحيحة بالتلميح.');
      this.persist();
      this.render();
    }
  }

  private useUndo(): void {
    if (this.session.complete || this.session.undosRemaining <= 0) return;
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
    if (this.session.complete || this.session.extraTubeRemaining <= 0) return;
    if (this.session.tubes.length >= this.level.colors + 3) return;
    this.session.tubes.push([]);
    this.session.extraTubeRemaining--;
    this.selectedTube = null;
    audio.play('open');
    this.persist();
    this.render();
  }

  private restart(): void {
    if (this.session.complete) return;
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

  private afterStateChange(): void {
    if (isSolved(this.session.tubes, this.level.colors, this.level.capacity)) {
      this.session.complete = true;
      this.feedbackMessage = 'المرحلة اتكملت بنجاح!';
      progress.completeStage('ball-sort', this.level.id);
      audio.play('success');
    }
    this.persist();
    this.render();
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
