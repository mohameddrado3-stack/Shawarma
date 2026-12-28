import './ball-sort.css';
import type { GameInfo } from '../../data/games';
import { audio } from '../../core/audio-manager';
import { storage } from '../../core/storage';
import { ballSortLevels } from './levels';
import type { BallSortLevel, BallSortProgress } from './types';

const STORAGE_KEY = 'shawarma.ball-sort.v1';
const CAPACITY = 4;
const THEMES = ['theme-rose', 'theme-lagoon', 'theme-citrus', 'theme-orchid', 'theme-sunset', 'theme-meadow', 'theme-night'];

type Tube = string[];
type MoveSnapshot = { tubes: Tube[]; moves: number };
type HintMove = { from: number; to: number };

function cloneTubes(tubes: readonly (readonly string[])[]): Tube[] {
  return tubes.map((tube) => [...tube]);
}

function canMove(tubes: readonly Tube[], from: number, to: number): boolean {
  if (from === to) return false;
  const source = tubes[from];
  const destination = tubes[to];
  if (!source || !destination || source.length === 0 || destination.length >= CAPACITY) return false;
  const color = source[source.length - 1];
  return destination.length === 0 || destination[destination.length - 1] === color;
}

function isSolved(tubes: readonly Tube[]): boolean {
  return tubes.every((tube) => tube.length === 0 || (
    tube.length === CAPACITY && tube.every((color) => color === tube[0])
  ));
}

function readProgress(): BallSortProgress {
  const saved = storage.get<Partial<BallSortProgress>>(STORAGE_KEY, {});
  const validIds = new Set(ballSortLevels.map((level) => level.id));
  const completed = Array.isArray(saved.completed)
    ? saved.completed.filter((id): id is string => typeof id === 'string' && validIds.has(id))
    : [];
  const bestMoves: Record<string, number> = {};
  if (saved.bestMoves && typeof saved.bestMoves === 'object') {
    for (const [id, value] of Object.entries(saved.bestMoves)) {
      if (validIds.has(id) && Number.isInteger(value) && value > 0) bestMoves[id] = value;
    }
  }
  const unlockedLevel = Number.isInteger(saved.unlockedLevel)
    ? Math.max(1, Math.min(ballSortLevels.length, saved.unlockedLevel as number))
    : 1;
  return { unlockedLevel, completed: [...new Set(completed)], bestMoves };
}

export function startBallSort(root: HTMLElement, _game: GameInfo, home: () => void): void {
  const progress = readProgress();
  let levelIndex = Math.min(progress.unlockedLevel - 1, ballSortLevels.length - 1);
  let level: BallSortLevel = ballSortLevels[levelIndex];
  let tubes: Tube[] = cloneTubes(level.tubes);
  let selectedTube: number | null = null;
  let moveCount = 0;
  let history: MoveSnapshot[] = [];
  let hintsRemaining = 3;
  let hintedMove: HintMove | null = null;
  let completed = false;
  let hintTimer = 0;

  root.innerHTML = `
    <main class="game-screen ball-sort-screen ${level.theme}">
      <header class="game-topbar bs-topbar">
        <button class="icon-button home-button" id="bs-home" type="button" aria-label="الرجوع لقائمة الألعاب">⌂</button>
        <div class="bs-brand">
          <span class="eyebrow">SHAWARMA / COLOR LAB</span>
          <strong>رتّبي الكرات</strong>
        </div>
        <button class="bs-levels-open" id="bs-open-levels" type="button">المراحل <span>24</span></button>
      </header>

      <section class="bs-intro">
        <div class="bs-intro-copy">
          <span class="bs-chapter" id="bs-chapter"></span>
          <h1 id="bs-title"></h1>
          <p id="bs-subtitle"></p>
        </div>
        <div class="bs-orbit-art" aria-hidden="true">
          <i class="bs-orbit-ring"></i><i class="bs-orbit-dot dot-one"></i>
          <i class="bs-orbit-dot dot-two"></i><i class="bs-orbit-dot dot-three"></i>
          <i class="bs-orbit-core"></i>
        </div>
      </section>

      <section class="bs-progress-card" aria-label="تقدم المراحل">
        <div class="bs-progress-copy">
          <span>تقدمك في عالم الكرات</span>
          <strong id="bs-progress-label"></strong>
        </div>
        <div class="bs-progress-track"><i id="bs-progress-fill"></i></div>
      </section>

      <section class="bs-stats" aria-label="بيانات المرحلة">
        <div><span>المرحلة</span><strong id="bs-stage-number"></strong></div>
        <div><span>الحركات</span><strong id="bs-move-count">0</strong></div>
        <div><span>أفضل نتيجة</span><strong id="bs-best-count">—</strong></div>
      </section>

      <section class="bs-board-card">
        <div class="bs-board-heading">
          <div><span class="bs-board-kicker">المطلوب</span><strong>كل لون في أنبوبة لوحده</strong></div>
          <span class="bs-capacity">سعة الأنبوبة ٤</span>
        </div>
        <div class="bs-board-scroll">
          <div class="bs-board" id="bs-board" aria-label="لوحة فرز الكرات"></div>
        </div>
        <p class="bs-board-instruction">اختاري أنبوبة، وبعدها اختاري المكان اللي هتنقلي له الكرة.</p>
      </section>

      <section class="bs-tools" aria-label="أدوات اللعبة">
        <button class="bs-tool-button" id="bs-hint" type="button"><span class="bs-tool-icon bs-hint-icon" aria-hidden="true"></span><span>تلميح <b id="bs-hint-count">3</b></span></button>
        <button class="bs-tool-button" id="bs-undo" type="button" disabled><span class="bs-tool-icon bs-undo-icon" aria-hidden="true"></span><span>تراجع</span></button>
        <button class="bs-tool-button" id="bs-restart" type="button"><span class="bs-tool-icon bs-restart-icon" aria-hidden="true"></span><span>إعادة</span></button>
      </section>
      <p class="bs-feedback" id="bs-feedback" role="status" aria-live="polite">ابدئي باختيار أنبوبة فيها كرات.</p>
      <div class="bs-bottom-note"><i></i><span>كل نقلة بتفتحلك احتمال جديد. خدي وقتك وفكّري بهدوء.</span></div>

      <dialog class="bs-dialog bs-level-dialog" id="bs-level-dialog">
        <div class="bs-dialog-heading">
          <div><span class="eyebrow">اختاري محطتك</span><h2>كل مرحلة ليها شكل</h2></div>
          <button class="bs-dialog-close" type="button" data-close aria-label="إغلاق">×</button>
        </div>
        <p class="bs-dialog-copy">المراحل بتتفتح بالترتيب، وكل ما تتقدمي هتلاقي ألوان أكتر وتداخلات مختلفة.</p>
        <div class="bs-level-grid" id="bs-level-grid"></div>
      </dialog>

      <dialog class="bs-dialog bs-confirm-dialog" id="bs-restart-dialog">
        <span class="bs-dialog-symbol bs-reset-symbol" aria-hidden="true"></span>
        <h2>نبدأ المرحلة من جديد؟</h2>
        <p>كل النقلات الحالية هترجع زي ما كانت في بداية المرحلة.</p>
        <div class="bs-dialog-actions">
          <button type="button" class="bs-secondary" data-cancel>كمّلي</button>
          <button type="button" class="bs-primary" id="bs-confirm-restart">إعادة المرحلة</button>
        </div>
      </dialog>

      <dialog class="bs-dialog bs-win-dialog" id="bs-win-dialog">
        <div class="bs-win-emblem" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
        <span class="eyebrow">ترتيب ممتاز</span>
        <h2>كل لون لقى مكانه!</h2>
        <p id="bs-win-copy"></p>
        <div class="bs-dialog-actions">
          <button type="button" class="bs-secondary" id="bs-replay">أعيدي المرحلة</button>
          <button type="button" class="bs-primary" id="bs-next">المرحلة اللي بعدها</button>
        </div>
      </dialog>
    </main>`;

  const main = root.querySelector<HTMLElement>('.ball-sort-screen');
  const board = root.querySelector<HTMLElement>('#bs-board');
  const levelDialog = root.querySelector<HTMLDialogElement>('#bs-level-dialog');
  const restartDialog = root.querySelector<HTMLDialogElement>('#bs-restart-dialog');
  const winDialog = root.querySelector<HTMLDialogElement>('#bs-win-dialog');
  const levelGrid = root.querySelector<HTMLElement>('#bs-level-grid');
  const feedback = root.querySelector<HTMLElement>('#bs-feedback');
  if (!main || !board || !levelDialog || !restartDialog || !winDialog || !levelGrid || !feedback) {
    throw new Error('Ball Sort interface could not be initialized');
  }

  const get = <T extends HTMLElement>(id: string): T => {
    const element = root.querySelector<T>('#' + id);
    if (!element) throw new Error('Ball Sort element missing: #' + id);
    return element;
  };

  function say(message: string, tone: 'normal' | 'alert' | 'success' = 'normal'): void {
    feedback!.textContent = message;
    feedback!.classList.toggle('is-alert', tone === 'alert');
    feedback!.classList.toggle('is-success', tone === 'success');
  }

  function updateProgress(): void {
    const completedCount = progress.completed.length;
    get('bs-progress-label').textContent = `${progress.unlockedLevel} من ${ballSortLevels.length} مرحلة مفتوحة`;
    get('bs-progress-fill').style.width = `${completedCount / ballSortLevels.length * 100}%`;
  }

  function updateStats(): void {
    get('bs-stage-number').textContent = `${String(level.order).padStart(2, '0')} / ${ballSortLevels.length}`;
    get('bs-move-count').textContent = String(moveCount);
    const best = progress.bestMoves[level.id];
    get('bs-best-count').textContent = best ? String(best) : '—';
    get('bs-hint-count').textContent = String(hintsRemaining);
    (get('bs-undo') as HTMLButtonElement).disabled = history.length === 0 || completed;
    updateProgress();
  }

  function renderBoard(): void {
    const colors = new Map(level.colors.map((color) => [color.id, color]));
    board!.style.setProperty('--tube-count', String(tubes.length));
    board!.innerHTML = tubes.map((tube, index) => {
      const slots = Array.from({ length: CAPACITY }, (_, slotIndex) => {
        const colorId = tube[slotIndex];
        if (!colorId) return '<span class="bs-empty-slot" aria-hidden="true"></span>';
        const color = colors.get(colorId);
        if (!color) return '<span class="bs-empty-slot" aria-hidden="true"></span>';
        return `<span class="bs-ball" style="--ball-color:${color.value}" title="${color.label}" aria-hidden="true"></span>`;
      }).join('');
      const selectedClass = selectedTube === index ? ' is-selected' : '';
      const hintClass = hintedMove && (hintedMove.from === index || hintedMove.to === index) ? ' is-hinted' : '';
      const label = `أنبوبة ${index + 1}، ${tube.length} من ${CAPACITY} كرات`;
      return `
        <button class="bs-tube${selectedClass}${hintClass}" data-tube="${index}" type="button" aria-label="${label}" ${completed ? 'disabled' : ''}>
          <span class="bs-tube-glass"><span class="bs-tube-stack">${slots}</span></span>
          <span class="bs-tube-number">${String(index + 1).padStart(2, '0')}</span>
        </button>`;
    }).join('');
  }

  function renderLevelGrid(): void {
    levelGrid!.innerHTML = ballSortLevels.map((item, index) => {
      const unlocked = item.order <= progress.unlockedLevel;
      const isDone = progress.completed.includes(item.id);
      const state = isDone ? 'اتخلصت' : unlocked ? 'متاحة' : 'مقفولة';
      const active = index === levelIndex ? ' is-current' : '';
      return `
        <button class="bs-level-card${active}" data-level-index="${index}" type="button" ${unlocked ? '' : 'disabled'}>
          <span class="bs-level-number">${String(item.order).padStart(2, '0')}</span>
          <strong>${item.title}</strong>
          <small>${state}</small>
        </button>`;
    }).join('');
  }

  function loadLevel(index: number): void {
    const nextLevel = ballSortLevels[index];
    if (!nextLevel || nextLevel.order > progress.unlockedLevel) return;
    window.clearTimeout(hintTimer);
    levelIndex = index;
    level = nextLevel;
    tubes = cloneTubes(level.tubes);
    selectedTube = null;
    moveCount = 0;
    history = [];
    hintsRemaining = 3;
    hintedMove = null;
    completed = false;
    for (const theme of THEMES) main!.classList.remove(theme);
    main!.classList.add(level.theme);
    get('bs-chapter').textContent = level.chapter;
    get('bs-title').textContent = level.title;
    get('bs-subtitle').textContent = level.subtitle;
    renderBoard();
    updateStats();
    renderLevelGrid();
    say('ابدئي باختيار أنبوبة فيها كرات.');
    if (levelDialog!.open) levelDialog!.close();
    audio.play('open');
  }

  function saveWin(): void {
    if (completed) return;
    completed = true;
    if (!progress.completed.includes(level.id)) progress.completed.push(level.id);
    progress.unlockedLevel = Math.max(progress.unlockedLevel, Math.min(ballSortLevels.length, level.order + 1));
    const previousBest = progress.bestMoves[level.id];
    if (!previousBest || moveCount < previousBest) progress.bestMoves[level.id] = moveCount;
    storage.set(STORAGE_KEY, progress);
    renderBoard();
    updateStats();
    renderLevelGrid();
    const nextExists = levelIndex < ballSortLevels.length - 1;
    get('bs-next').textContent = nextExists ? 'المرحلة اللي بعدها' : 'رجوع لعالم الألعاب';
    get('bs-win-copy').textContent = `رتبتي كرات المرحلة في ${moveCount} حركة. ${progress.bestMoves[level.id] === moveCount ? 'دي أحسن نتيجة ليكي لحد دلوقتي.' : 'تقدّم جديد اتسجل على جهازك.'}`;
    winDialog!.showModal();
    say('المرحلة خلصت بنجاح!', 'success');
    audio.play('win');
  }

  function legalMoves(): HintMove[] {
    const moves: HintMove[] = [];
    for (let from = 0; from < tubes.length; from += 1) {
      if (tubes[from].length === 0) continue;
      for (let to = 0; to < tubes.length; to += 1) {
        if (canMove(tubes, from, to)) moves.push({ from, to });
      }
    }
    return moves;
  }

  function handleTube(index: number): void {
    if (completed) return;
    const tube = tubes[index];
    if (!tube) return;
    hintedMove = null;
    window.clearTimeout(hintTimer);

    if (selectedTube === null) {
      if (tube.length === 0) {
        say('اختاري أنبوبة فيها كرة الأول.');
        audio.play('blocked');
        return;
      }
      selectedTube = index;
      say(`اختارتي الأنبوبة ${index + 1}. دلوقتي اختاري مكان مناسب.`);
      audio.play('tap');
      renderBoard();
      return;
    }

    if (selectedTube === index) {
      selectedTube = null;
      say('تمام، ألغينا الاختيار.');
      renderBoard();
      audio.play('tap');
      return;
    }

    if (canMove(tubes, selectedTube, index)) {
      const from = selectedTube;
      history.push({ tubes: cloneTubes(tubes), moves: moveCount });
      const ball = tubes[from].pop();
      if (!ball) return;
      tubes[index].push(ball);
      moveCount += 1;
      selectedTube = null;
      renderBoard();
      updateStats();
      audio.play('open');
      if (isSolved(tubes)) saveWin();
      else say('نقلة مظبوطة. كمّلي ترتيب الألوان.', 'success');
      return;
    }

    if (tube.length > 0) {
      selectedTube = index;
      say('بدّلنا اختيارك للأنبوبة دي. شوفي لون الكرة اللي فوق.');
      audio.play('tap');
      renderBoard();
      return;
    }

    say('الأنبوبة دي مش مناسبة للون الكرة. اختاري أنبوبة فاضية أو فوقها نفس اللون.', 'alert');
    audio.play('blocked');
  }

  function showHint(): void {
    if (completed) return;
    if (hintsRemaining <= 0) {
      say('استخدمتي التلميحات التلاتة في المرحلة دي. تقدري تكمّلي بالملاحظة أو التراجع.', 'alert');
      return;
    }
    const moves = legalMoves();
    const preferred = selectedTube === null ? undefined : moves.find((move) => move.from === selectedTube);
    const hint = preferred ?? moves[0];
    if (!hint) {
      say('مفيش نقلة متاحة حاليًا. جرّبي التراجع أو ابدئي المرحلة من جديد.', 'alert');
      audio.play('blocked');
      return;
    }
    hintsRemaining -= 1;
    selectedTube = hint.from;
    hintedMove = hint;
    renderBoard();
    updateStats();
    say(`التلميح: انقلي الكرة من الأنبوبة ${hint.from + 1} للأنبوبة ${hint.to + 1}.`, 'success');
    audio.play('open');
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => {
      hintedMove = null;
      renderBoard();
    }, 2600);
  }

  function undoMove(): void {
    if (completed) return;
    const previous = history.pop();
    if (!previous) return;
    tubes = cloneTubes(previous.tubes);
    moveCount = previous.moves;
    selectedTube = null;
    hintedMove = null;
    renderBoard();
    updateStats();
    say('رجّعنا آخر نقلة.');
    audio.play('tap');
  }

  function restartLevel(): void {
    window.clearTimeout(hintTimer);
    tubes = cloneTubes(level.tubes);
    selectedTube = null;
    moveCount = 0;
    history = [];
    hintsRemaining = 3;
    hintedMove = null;
    completed = false;
    renderBoard();
    updateStats();
    say('رجعنا لنقطة البداية. جرّبي ترتيب مختلف.');
    if (restartDialog!.open) restartDialog!.close();
    audio.play('tap');
  }

  function leaveGame(): void {
    window.clearTimeout(hintTimer);
    audio.play('tap');
    home();
  }

  get('bs-home').addEventListener('click', leaveGame);
  get('bs-open-levels').addEventListener('click', () => {
    renderLevelGrid();
    levelDialog!.showModal();
    audio.play('tap');
  });
  get('bs-hint').addEventListener('click', showHint);
  get('bs-undo').addEventListener('click', undoMove);
  get('bs-restart').addEventListener('click', () => {
    if (!completed) restartDialog!.showModal();
  });
  get('bs-confirm-restart').addEventListener('click', restartLevel);
  get('bs-replay').addEventListener('click', () => {
    winDialog!.close();
    restartLevel();
  });
  get('bs-next').addEventListener('click', () => {
    winDialog!.close();
    if (levelIndex < ballSortLevels.length - 1) loadLevel(levelIndex + 1);
    else leaveGame();
  });
  board!.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-tube]');
    if (!button) return;
    const index = Number(button.dataset.tube);
    if (Number.isInteger(index)) handleTube(index);
  });
  levelGrid!.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-level-index]');
    if (!button || button.disabled) return;
    const index = Number(button.dataset.levelIndex);
    if (Number.isInteger(index)) loadLevel(index);
  });
  for (const dialog of [levelDialog, restartDialog, winDialog]) {
    dialog.querySelectorAll<HTMLButtonElement>('[data-close], [data-cancel]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog && dialog !== winDialog) dialog.close();
    });
  }

  get('bs-chapter').textContent = level.chapter;
  get('bs-title').textContent = level.title;
  get('bs-subtitle').textContent = level.subtitle;
  renderBoard();
  updateStats();
  renderLevelGrid();
}
