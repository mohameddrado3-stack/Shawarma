import type { GameId } from '../../data/games';
import { GAME_STAGE_LIMITS } from '../../data/game-limits';
import { progress } from '../../core/progress-manager';
import { audio } from '../../core/audio-manager';
import { applyCodeHint, calculateCodeBreakerStars, CODE_COLORS, CODE_COLOR_NAMES, createCodeBreakerLevel, scoreCodeGuess } from '../code-breaker/logic';
import { calculateSpotDifferenceStars, createSpotDifferenceLevel, isSpotDifferenceTarget, renderSpotPanel } from '../spot-difference/logic';
import { getWordScrambleLevel } from '../word-scramble/logic';


export type BrainGameId = Extract<GameId, 'code-breaker' | 'spot-difference' | 'word-scramble'>;
export interface BrainGameCallbacks {
  onHome(): void;
  onStages(): void;
  onNext(stage: number): void;
  onComplete(stage: number, stars: number): void;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
}

export class BrainGame {
  private readonly controller = new AbortController();
  private paused = false;
  private completedNotified = false;
  private activeSlot = 0;
  private activeColor: number | null = null;
  private codeGuess: number[];
  private codeAttempts: Array<{ guess: number[]; exact: number; misplaced: number }> = [];
  private codeWon = false;
  private codeLost = false;
  private codeHintUsed = false;
  private codeMessage = 'اختار لون، وبعدها اضغط على الخانة اللي عايزه تحطّه فيها.';
  private readonly spotFound = new Set<number>();
  private spotMisses = 0;
  private spotHintUsed = false;
  private spotHintTarget: number | null = null;
  private spotMessage = 'دور على الاختلافات الخمسة واضغط على مكانها في أي صورة.';
  private wordSelected: number[] = [];
  private wordHintUsed = false;
  private wordMessage = 'رتّب الحروف بالضغط عليها، وبعدها اتأكد من إجابتك.';

  constructor(
    private readonly root: HTMLElement,
    private readonly gameId: BrainGameId,
    private readonly stage: number,
    private readonly callbacks: BrainGameCallbacks
  ) {
    this.codeGuess = Array(createCodeBreakerLevel(stage).slots).fill(-1) as number[];
  }

  mount(): void {
    if (!Number.isSafeInteger(this.stage) || this.stage < 1 || this.stage > GAME_STAGE_LIMITS[this.gameId]) {
      this.root.innerHTML = '<main class="subpage"><p class="puzzle-message">المرحلة دي مش موجودة.</p><button class="secondary-button" data-action="stages">رجوع للمراحل</button></main>';
    } else {
      this.render();
    }
    this.root.addEventListener('click', this.handleClick, { signal: this.controller.signal });
  }

  pause(): void { this.paused = true; }
  resume(): void { this.paused = false; }

  destroy(): void {
    this.controller.abort();
    this.root.replaceChildren();
  }

  private handleClick = (event: Event): void => {
    if (this.paused) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLElement>('[data-action]');
    if (!button || !this.root.contains(button)) return;
    const action = button.dataset.action;
    const index = Number(button.dataset.index);
    switch (action) {
      case 'home': this.callbacks.onHome(); return;
      case 'stages': this.callbacks.onStages(); return;
      case 'next': this.callbacks.onNext(this.stage + 1); return;
      case 'code-slot': {
        if (!Number.isInteger(index) || index < 0 || index >= this.codeGuess.length) return;
        this.activeSlot = index;
        if (this.activeColor === null) {
          this.codeMessage = 'اختار لون من لوحة الألوان الأول.';
          this.render();
          return;
        }
        const duplicateAt = this.codeGuess.findIndex((color, slot) => slot !== index && color === this.activeColor);
        if (duplicateAt !== -1) {
          this.codeMessage = 'اللون ده موجود في خانة تانية؛ اختار لون مختلف.';
          audio.play('blocked');
          this.render();
          return;
        }
        this.codeGuess[index] = this.activeColor;
        this.codeMessage = 'تمام، اختار لون تاني للخانة اللي بعدها.';
        audio.play('tap');
        this.render();
        return;
      }
      case 'code-color':
        if (!Number.isInteger(index) || index < 0 || index >= CODE_COLORS.length) return;
        this.activeColor = index;
        this.codeMessage = 'اختار الخانة اللي هتحط فيها اللون.';
        audio.play('tap');
        this.render();
        return;
      case 'code-submit': this.submitCode(); return;
      case 'code-hint': this.hintCode(); return;
      case 'code-retry': this.resetCode(); return;
      case 'spot': this.selectSpot(index); return;
      case 'spot-hint': this.hintSpot(); return;
      case 'word-letter': {
        const level = getWordScrambleLevel(this.stage);
        if (this.completedNotified || !Number.isInteger(index) || index < 0 || index >= level.letters.length || this.wordSelected.includes(index)) return;
        this.wordSelected.push(index);
        this.wordMessage = 'كمّل ترتيب الحروف.';
        audio.play('tap');
        this.render();
        return;
      }
      case 'word-remove':
        if (this.completedNotified || !Number.isInteger(index) || index < 0 || index >= this.wordSelected.length) return;
        this.wordSelected.splice(index, 1);
        this.wordMessage = 'تقدر تغيّر ترتيب الحروف براحتك.';
        audio.play('tap');
        this.render();
        return;
      case 'word-check': this.checkWord(); return;
      case 'word-hint': this.hintWord(); return;
      case 'word-clear':
        if (this.completedNotified) return;
        this.wordSelected = [];
        this.wordMessage = 'ابدأ ترتيب الحروف من جديد.';
        this.render();
        return;
    }
  };

  private render(): void {
    if (this.gameId === 'code-breaker') this.root.innerHTML = this.renderCode();
    else if (this.gameId === 'spot-difference') this.root.innerHTML = this.renderSpot();
    else this.root.innerHTML = this.renderWord();
  }

  private shell(title: string, subtitle: string, body: string): string {
    return '<main class="subpage puzzle-screen puzzle-' + this.gameId + '">' +
      '<header class="subpage-header puzzle-header"><button class="icon-button home-button" data-action="home" aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button>' +
      '<div><span class="eyebrow">' + title + '</span><strong>مرحلة ' + this.stage + '</strong></div><button class="text-button" data-action="stages">المراحل</button></header>' +
      '<section class="puzzle-heading"><p class="eyebrow">' + subtitle + '</p><h1>' + title + '</h1></section>' + body + '</main>';
  }

  private renderCompletion(stars: number, message: string, retryAction: string | null = null): string {
    const next = stars > 0 && this.stage < GAME_STAGE_LIMITS[this.gameId]
      ? '<button class="primary-button" data-action="next">المرحلة اللي بعدها</button>'
      : '';
    const retry = retryAction ? '<button class="secondary-button" data-action="' + retryAction + '">جرّب تاني</button>' : '';
    return '<section class="puzzle-result" role="status"><div class="result-medal"><svg viewBox="0 0 64 64"><path d="m32 5 7 17 18 1-14 12 5 18-16-10-16 10 5-18L7 23l18-1Z" fill="#F2C66B"/></svg></div><p class="eyebrow">نتيجتك</p><h2>' + message + '</h2><div class="result-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><div class="result-actions">' + next + retry + '<button class="secondary-button" data-action="stages">قائمة المراحل</button></div></section>';
  }

  private renderCode(): string {
    const level = createCodeBreakerLevel(this.stage);
    const history = this.codeAttempts.map((attempt, row) =>
      '<div class="code-history-row"><span class="history-number">' + (row + 1) + '</span><div class="code-mini-row">' +
      attempt.guess.map(color => '<i style="--token-color:' + CODE_COLORS[color] + '"></i>').join('') +
      '</div><span class="history-feedback"><b>' + attempt.exact + '</b> في مكانهم <b>' + attempt.misplaced + '</b> في مكان تاني</span></div>'
    ).join('');
    const slots = this.codeGuess.map((color, index) =>
      '<button type="button" class="code-slot ' + (this.activeSlot === index ? 'is-active' : '') + '" data-action="code-slot" data-index="' + index + '" aria-label="الخانة ' + (index + 1) + '" style="--token-color:' + (color >= 0 ? CODE_COLORS[color] : 'transparent') + '"><i></i><small>' + (index + 1) + '</small></button>'
    ).join('');
    const palette = Array.from({ length: level.palette }, (_, index) =>
      '<button type="button" class="palette-token ' + (this.activeColor === index ? 'is-selected' : '') + '" data-action="code-color" data-index="' + index + '" style="--token-color:' + CODE_COLORS[index] + '" aria-label="' + CODE_COLOR_NAMES[index] + '"></button>'
    ).join('');
    let result = '';
    if (this.codeWon) result = this.renderCompletion(calculateCodeBreakerStars(this.codeAttempts.length, this.codeHintUsed), 'فكّيت الشفرة بنجاح!');
    else if (this.codeLost) result = this.renderCompletion(0, 'المحاولات خلصت، جرّب تاني.', 'code-retry');
    return this.shell('شفرة الرموز', 'فكّر في كل محاولة', '<section class="puzzle-card"><div class="code-meta"><span>المحاولات</span><b>' + this.codeAttempts.length + ' / ' + level.maxAttempts + '</b></div><p class="puzzle-instruction">كوّن شفرة من ' + level.slots + ' ألوان مختلفة. التلميح هيقولك كام لون صح وفي مكانه.</p>' +
      '<div class="code-slots">' + slots + '</div><p class="mini-label">اختار لون</p><div class="code-palette">' + palette + '</div>' +
      '<p class="puzzle-message" role="status">' + escapeHtml(this.codeMessage) + '</p><div class="puzzle-actions"><button class="primary-button" data-action="code-submit" ' + (this.codeGuess.some(color => color < 0) || this.codeWon || this.codeLost ? 'disabled' : '') + '>تأكيد المحاولة</button><button class="secondary-button" data-action="code-hint" ' + (this.codeHintUsed || this.codeWon || this.codeLost ? 'disabled' : '') + '>تلميح واحد</button></div></section>' +
      (history ? '<section class="code-history"><h2>محاولاتك</h2>' + history + '</section>' : '') + result);
  }

  private submitCode(): void {
    if (this.codeGuess.some(color => color < 0) || this.codeWon || this.codeLost) return;
    const level = createCodeBreakerLevel(this.stage);
    const score = scoreCodeGuess(level.secret, this.codeGuess);
    this.codeAttempts.push({ guess: [...this.codeGuess], ...score });
    if (score.exact === level.slots) {
      this.codeWon = true;
      this.codeMessage = 'الشفرة اتفكت.';
      this.notifyComplete(calculateCodeBreakerStars(this.codeAttempts.length, this.codeHintUsed));
      audio.play('success');
    } else if (this.codeAttempts.length >= level.maxAttempts) {
      this.codeLost = true;
      this.codeMessage = 'وصلت للحد الأقصى من المحاولات.';
      audio.play('blocked');
    } else {
      this.codeMessage = 'نتيجتك: ' + score.exact + ' صح في مكانهم، و' + score.misplaced + ' صح بس في مكان تاني.';
      audio.play('tap');
    }
    this.codeGuess = Array(level.slots).fill(-1) as number[];
    this.activeSlot = 0;
    this.activeColor = null;
    this.render();
  }

  private hintCode(): void {
    if (this.codeHintUsed || this.codeWon || this.codeLost) return;
    const level = createCodeBreakerLevel(this.stage);
    const position = Math.floor(this.stage % level.slots);
    this.activeSlot = position;
    this.activeColor = level.secret[position]!;
    this.codeGuess = applyCodeHint(level.secret, this.codeGuess, position);
    this.codeHintUsed = true;
    this.codeMessage = 'الخانة رقم ' + (position + 1) + ' لونها ' + CODE_COLOR_NAMES[this.activeColor] + '.';
    audio.play('open');
    this.render();
  }

  private resetCode(): void {
    this.codeGuess = Array(createCodeBreakerLevel(this.stage).slots).fill(-1) as number[];
    this.activeColor = null;
    this.codeAttempts = [];
    this.codeWon = false;
    this.codeLost = false;
    this.codeHintUsed = false;
    this.completedNotified = false;
    this.codeMessage = 'ابدأ محاولة جديدة. اختار لون لكل خانة.';
    this.render();
  }

  private renderSpot(): string {
    const level = createSpotDifferenceLevel(this.stage);
    const found = this.spotFound.size;
    const left = renderSpotPanel(level, false, this.spotFound, this.spotHintTarget);
    const right = renderSpotPanel(level, true, this.spotFound, this.spotHintTarget);
    const result = found === 5 ? this.renderCompletion(calculateSpotDifferenceStars(this.spotMisses, this.spotHintUsed), 'عينك لقطت كل الاختلافات!') : '';
    return this.shell('مين المختلف؟', 'لاحظ التفاصيل الصغيرة', '<section class="puzzle-card"><div class="spot-progress"><span>الاختلافات</span><b>' + found + ' / 5</b></div><div class="spot-track"><i style="width:' + (found * 20) + '%"></i></div><div class="spot-pictures"><div class="spot-frame"><span>الصورة الأولى</span>' + left + '</div><div class="spot-frame"><span>الصورة التانية</span>' + right + '</div></div><p class="puzzle-message" role="status">' + escapeHtml(this.spotMessage) + '</p><div class="puzzle-actions"><button class="secondary-button" data-action="spot-hint" ' + (this.spotHintUsed || found === 5 ? 'disabled' : '') + '>ورّيني تلميح</button><span class="spot-misses">محاولات غلط: ' + this.spotMisses + '</span></div></section>' + result);
  }

  private selectSpot(index: number): void {
    if (!Number.isInteger(index) || index < 0 || index >= 6 || this.spotFound.size === 5) return;
    if (this.spotFound.has(index)) return;
    const level = createSpotDifferenceLevel(this.stage);
    if (!isSpotDifferenceTarget(level, index)) {
      this.spotMisses += 1;
      this.spotHintTarget = null;
      this.spotMessage = 'قريب، بس التفصيلة دي زي بعض في الصورتين. جرّب عنصر تاني.';
      audio.play('blocked');
      this.render();
      return;
    }
    this.spotHintTarget = null;
    this.spotFound.add(index);
    this.spotMessage = 'صح! لقيت اختلاف كمان.';
    audio.play('success');
    if (this.spotFound.size === 5) {
      const stars = calculateSpotDifferenceStars(this.spotMisses, this.spotHintUsed);
      this.notifyComplete(stars);
    }
    this.render();
  }

  private hintSpot(): void {
    if (this.spotHintUsed || this.spotFound.size === 5) return;
    const level = createSpotDifferenceLevel(this.stage);
    this.spotHintTarget = level.differentObjects.find(index => !this.spotFound.has(index)) ?? null;
    this.spotHintUsed = true;
    this.spotMessage = 'بص على الدايرة المنقطة، فيها اختلاف مستخبي.';
    audio.play('open');
    this.render();
  }

  private renderWord(): string {
    const level = getWordScrambleLevel(this.stage);
    const selected = this.wordSelected.map(index => level.letters[index] ?? '').join('');
    const answer = Array.from({ length: Array.from(level.word).length }, (_, index) =>
      '<button type="button" class="word-answer-slot" data-action="word-remove" data-index="' + index + '" aria-label="احذف الحرف من الخانة ' + (index + 1) + '">' + escapeHtml(Array.from(selected)[index] ?? 'ـ') + '</button>'
    ).join('');
    const letters = level.letters.map((letter, index) => {
      const used = this.wordSelected.includes(index);
      return '<button type="button" class="letter-tile ' + (used ? 'is-used' : '') + '" data-action="word-letter" data-index="' + index + '" ' + (used ? 'disabled' : '') + '>' + escapeHtml(letter) + '</button>';
    }).join('');
    const solved = this.wordMessage === 'مظبوط! الكلمة اتكوّنت.';
    const result = solved ? this.renderCompletion(this.wordHintUsed ? 2 : 3, 'إجابة صحيحة!') : '';
    return this.shell('الكلمة المبعثرة', level.group, '<section class="puzzle-card"><div class="word-clue"><span class="mini-label">التلميح</span><p>' + escapeHtml(level.hint) + '</p></div><div class="word-answer" dir="rtl">' + answer + '</div><div class="word-letters" dir="rtl">' + letters + '</div><p class="puzzle-message" role="status">' + escapeHtml(this.wordMessage) + '</p><div class="puzzle-actions"><button class="primary-button" data-action="word-check" ' + (this.wordSelected.length !== level.letters.length || solved ? 'disabled' : '') + '>تأكيد الكلمة</button><button class="secondary-button" data-action="word-hint" ' + (this.wordHintUsed || solved ? 'disabled' : '') + '>كشف حرف</button><button class="secondary-button" data-action="word-clear" ' + (this.wordSelected.length === 0 || solved ? 'disabled' : '') + '>مسح الترتيب</button></div></section>' + result);
  }

  private checkWord(): void {
    if (this.completedNotified) return;
    const level = getWordScrambleLevel(this.stage);
    const answer = this.wordSelected.map(index => level.letters[index] ?? '').join('');
    if (answer === level.word) {
      this.wordMessage = 'مظبوط! الكلمة اتكوّنت.';
      const stars = this.wordHintUsed ? 2 : 3;
      this.notifyComplete(stars);
      audio.play('success');
    } else {
      this.wordMessage = 'مش هي دي الكلمة. جرّب ترتيب تاني.';
      audio.play('blocked');
    }
    this.render();
  }

  private hintWord(): void {
    if (this.completedNotified || this.wordHintUsed) return;
    const level = getWordScrambleLevel(this.stage);
    const expected = Array.from(level.word);
    const selectedIsCorrectPrefix = this.wordSelected.every((letterIndex, position) =>
      level.letters[letterIndex] === expected[position]
    );
    if (!selectedIsCorrectPrefix) this.wordSelected = [];
    const targetPosition = this.wordSelected.length;
    const targetLetter = expected[targetPosition];
    const available = level.letters.findIndex((letter, index) => letter === targetLetter && !this.wordSelected.includes(index));
    if (available >= 0) this.wordSelected.push(available);
    this.wordHintUsed = true;
    this.wordMessage = targetPosition === 0 ? 'كشفنالك أول حرف. كمّل عليه.' : 'كشفنالك الحرف اللي بعده.';
    audio.play('open');
    this.render();
  }

  private notifyComplete(stars: number): void {
    if (this.completedNotified) return;
    this.completedNotified = true;
    progress.completeStage(this.gameId, this.stage, stars);
    this.callbacks.onComplete(this.stage, stars);
  }
}
