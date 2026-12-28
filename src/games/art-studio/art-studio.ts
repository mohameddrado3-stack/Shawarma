import type { GameInfo } from '../../data/games';
import { audio } from '../../core/audio-manager';
import { storage } from '../../core/storage';
import { artLevels } from './levels';
import type { ArtStudioState, BrushTool, DrawingStroke, SavedArtwork } from './types';
import './art-studio.css';

const KEY = 'shawarma.art-studio.v1';
const colors = ['#d96b8c', '#e8b86e', '#79aaa5', '#8d8ac4', '#6d7898', '#3f4658'];
const papers = [{ value: '#fffdf8', label: 'ورق كريمي' }, { value: '#ffffff', label: 'ورق أبيض' }, { value: '#eef6f4', label: 'ورق نعناعي' }];
const initial = (): ArtStudioState => ({ completedLevels: [], drafts: {}, paperColors: {}, savedArtworks: [] });
function load(): ArtStudioState {
  const data = storage.get<Partial<ArtStudioState>>(KEY, {});
  return {
    completedLevels: Array.isArray(data.completedLevels) ? data.completedLevels : [],
    drafts: data.drafts && typeof data.drafts === 'object' ? data.drafts : {},
    paperColors: data.paperColors && typeof data.paperColors === 'object' ? data.paperColors : {},
    savedArtworks: Array.isArray(data.savedArtworks) ? data.savedArtworks.filter(item => item && typeof item.id === 'string' && typeof item.image === 'string') : [],
  };
}

export function startArtStudio(root: HTMLElement, _game: GameInfo, home: () => void): void {
  const state = load();
  let mode: 'challenge' | 'free' = 'challenge';
  let levelId = artLevels.find(level => !state.completedLevels.includes(level.id))?.id ?? artLevels[0].id;
  let strokes: DrawingStroke[] = [];
  let redo: DrawingStroke[] = [];
  let active: DrawingStroke | null = null;
  let tool: BrushTool = 'pen';
  let color = colors[0];
  let size = 5;
  let paper = papers[0].value;
  let pointer: number | null = null;
  let destroyed = false;
  const canvasKey = () => mode === 'free' ? 'free' : levelId;
  const $ = <T extends HTMLElement>(selector: string) => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Art Studio element missing: ${selector}`);
    return element;
  };
  root.innerHTML = `
    <main class="game-screen art-screen">
      <header class="game-topbar art-topbar">
        <button class="icon-button home-button" id="art-home" type="button" aria-label="الرئيسية">⌂</button>
        <div class="art-brand"><span class="eyebrow">SHAWARMA / ART CORNER</span><strong>استوديو الألوان</strong></div>
        <button class="art-gallery-open" id="art-gallery-open" type="button">▧ <span>معرضي</span></button>
      </header>
      <section class="art-welcome">
        <div><p class="eyebrow">مساحتك الخاصة</p><h1>كل فكرة ليها لون</h1><p>ارسمي براحتك، جرّبي ألوان جديدة، واحتفظي بكل رسمة بتحبيها.</p></div>
        <div class="art-bloom" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
      </section>
      <section class="art-progress"><div><span>تحديات خلصتيها</span><strong id="art-progress-value">0 / 8</strong></div><div class="art-progress-track"><i id="art-progress-fill"></i></div></section>
      <section class="art-challenges">
        <div class="art-section-heading"><div><span class="art-label">اختاري فكرة</span><h2>تحديات الرسم</h2></div><button id="art-free-mode" class="art-free-button" type="button">رسم حر</button></div>
        <div class="art-level-list" id="art-level-list"></div>
      </section>
      <section class="art-workspace">
        <div class="art-workspace-heading"><div><span class="art-label" id="art-mode-label">التحدي الأول</span><h2 id="art-task-title">وردة صغيرة</h2></div><span class="art-autosave" id="art-autosave">حفظ تلقائي شغال</span></div>
        <p id="art-prompt" class="art-prompt"></p>
        <button class="art-hint" id="art-hint" type="button">مساعدة صغيرة</button><p id="art-hint-text" class="art-hint-text" hidden></p>
        <div class="art-canvas-frame"><canvas id="art-canvas" width="900" height="600" aria-label="مساحة الرسم"></canvas></div>
        <div class="art-toolbox">
          <div class="art-tools" role="group" aria-label="أدوات الرسم">
            <button class="art-tool is-active" data-tool="pen" type="button" aria-pressed="true"><i class="tool-pen"></i> قلم</button>
            <button class="art-tool" data-tool="marker" type="button" aria-pressed="false"><i class="tool-marker"></i> ماركر</button>
            <button class="art-tool" data-tool="eraser" type="button" aria-pressed="false"><i class="tool-eraser"></i> ممحاة</button>
          </div>
          <div class="art-palette" id="art-palette" role="group" aria-label="الألوان"></div>
          <label class="art-custom-color" title="اختاري لونك"><input id="art-custom-color" type="color" value="#d96b8c"><span>لون تاني</span></label>
          <div class="art-settings">
            <label>حجم القلم <input id="art-size" type="range" min="2" max="28" value="5"><output id="art-size-value">5</output></label>
            <label>لون الورق <select id="art-paper"></select></label>
          </div>
          <div class="art-actions">
            <button id="art-undo" type="button">↶ تراجع</button><button id="art-redo" type="button">↷ إعادة</button>
            <button id="art-clear" type="button">مسح اللوحة</button><button id="art-download" type="button" class="art-primary">تنزيل PNG</button>
            <button id="art-save" type="button" class="art-primary">احفظي الرسمة</button>
          </div>
        </div>
        <div class="art-finish-row" id="art-finish-row"><button id="art-complete" class="art-complete" type="button">خلصت التحدي</button><span>مفيش إجابة واحدة صح — دي رسمة من خيالك.</span></div>
      </section>
    </main>
    <dialog class="art-dialog" id="art-gallery"><div class="art-dialog-head"><h2>معرض رسوماتك</h2><button data-close type="button" aria-label="إغلاق">×</button></div><div id="art-gallery-grid" class="art-gallery-grid"></div><p id="art-gallery-empty" class="art-empty">لسه مفيش رسومات محفوظة. أول رسمة مستنياكي!</p></dialog>
    <dialog class="art-dialog art-confirm" id="art-confirm"><h2>نمسح الرسمة الحالية؟</h2><p>الخطوة دي مش هتتمسح من المعرض، بس اللوحة الحالية هتفضى.</p><div><button data-cancel type="button">خليها</button><button id="art-confirm-clear" class="art-primary" type="button">امسحيها</button></div></dialog>
    <div class="art-toast" id="art-toast" role="status" aria-live="polite"></div>`;

  const canvas = $('#art-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not supported');
  const gallery = $('#art-gallery') as HTMLDialogElement;
  const confirmDialog = $('#art-confirm') as HTMLDialogElement;
  const toast = $('#art-toast');
  let toastTimer = 0;

  function notify(message: string): void {
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2300);
  }
  function saveState(): void {
    state.drafts[canvasKey()] = strokes;
    state.paperColors[canvasKey()] = paper;
    storage.set(KEY, state);
    $('#art-autosave').textContent = 'اتحفظت على الجهاز';
  }
  function paintStroke(stroke: DrawingStroke): void {
    if (!stroke.points.length) return;
    ctx!.save();
    ctx!.globalCompositeOperation = 'source-over';
    ctx!.globalAlpha = stroke.tool === 'marker' ? 0.38 : 1;
    ctx!.strokeStyle = stroke.color;
    ctx!.lineWidth = stroke.size * (stroke.tool === 'marker' ? 2.4 : stroke.tool === 'eraser' ? 3 : 1);
    ctx!.lineCap = 'round'; ctx!.lineJoin = 'round';
    ctx!.beginPath();
    const first = stroke.points[0];
    ctx!.moveTo(first.x * canvas.width, first.y * canvas.height);
    if (stroke.points.length === 1) ctx!.lineTo(first.x * canvas.width + 0.01, first.y * canvas.height + 0.01);
    else stroke.points.slice(1).forEach(point => ctx!.lineTo(point.x * canvas.width, point.y * canvas.height));
    ctx!.stroke(); ctx!.restore();
  }
  function redraw(): void {
    ctx!.globalCompositeOperation = 'source-over';
    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    ctx!.fillStyle = paper; ctx!.fillRect(0, 0, canvas.width, canvas.height);
    strokes.forEach(paintStroke);
    if (active) paintStroke(active);
  }
  function updateActions(): void {
    $('#art-undo').toggleAttribute('disabled', strokes.length === 0 || pointer !== null);
    $('#art-redo').toggleAttribute('disabled', redo.length === 0 || pointer !== null);
  }
  function setCanvas(nextKey: string): void {
    strokes = (state.drafts[nextKey] ?? []).map(stroke => ({ ...stroke, points: stroke.points.map(point => ({ ...point })) }));
    redo = [];
    paper = state.paperColors[nextKey] ?? papers[0].value;
    ($('#art-paper') as HTMLSelectElement).value = paper;
    redraw(); updateActions();
  }
  function renderProgress(): void {
    const count = state.completedLevels.length;
    $('#art-progress-value').textContent = `${count} / ${artLevels.length}`;
    ($('#art-progress-fill') as HTMLElement).style.width = `${count / artLevels.length * 100}%`;
  }
  function selectLevel(id: string): void {
    const selected = artLevels.find(level => level.id === id);
    if (!selected) return;
    mode = 'challenge'; levelId = id;
    $('#art-mode-label').textContent = `التحدي ${String(selected.order).padStart(2, '0')}`;
    $('#art-task-title').textContent = selected.title;
    $('#art-prompt').textContent = selected.prompt;
    $('#art-hint-text').textContent = selected.hint;
    $('#art-hint-text').hidden = true;
    $('#art-finish-row').classList.remove('is-hidden');
    $('#art-level-list').querySelectorAll('button').forEach(button => button.classList.toggle('is-selected', (button as HTMLButtonElement).dataset.level === id));
    renderPalette(selected.suggestedColors);
    setCanvas(id); audio.play('tap');
  }
  function renderLevels(): void {
    const list = $('#art-level-list'); list.innerHTML = '';
    artLevels.forEach(level => {
      const unlocked = level.order === 1 || state.completedLevels.includes(artLevels[level.order - 2]?.id);
      const card = document.createElement('button');
      card.type = 'button'; card.className = 'art-level-card'; card.dataset.level = level.id;
      card.disabled = !unlocked;
      const number = document.createElement('b'); number.textContent = String(level.order).padStart(2, '0');
      const title = document.createElement('span'); title.textContent = level.title;
      const stateLabel = document.createElement('small'); stateLabel.textContent = state.completedLevels.includes(level.id) ? 'اتعمل' : unlocked ? 'متاحة' : 'مقفولة';
      card.append(number, title, stateLabel); list.append(card);
    });
  }
  function renderPalette(suggested: string[] = colors): void {
    const palette = $('#art-palette'); palette.innerHTML = '';
    [...new Set([...suggested, ...colors])].forEach(value => {
      const swatch = document.createElement('button'); swatch.type = 'button'; swatch.className = 'art-swatch';
      swatch.style.background = value; swatch.dataset.color = value; swatch.setAttribute('aria-label', `لون ${value}`);
      swatch.classList.toggle('is-selected', color === value); palette.append(swatch);
    });
  }
  function setColor(value: string): void {
    if (!/^#[0-9a-f]{6}$/i.test(value)) return;
    color = value; renderPalette(mode === 'challenge' ? artLevels.find(level => level.id === levelId)?.suggestedColors : colors);
    ($('#art-custom-color') as HTMLInputElement).value = value;
  }
  function freeMode(): void {
    mode = 'free';
    $('#art-mode-label').textContent = 'مساحة مفتوحة'; $('#art-task-title').textContent = 'ارسمي اللي في خيالك';
    $('#art-prompt').textContent = 'مفيش قواعد ولا وقت. ابدئي من أي نقطة وخلّي الألوان تحكي.';
    $('#art-hint-text').hidden = true; $('#art-finish-row').classList.add('is-hidden');
    $('#art-level-list').querySelectorAll('button').forEach(button => button.classList.remove('is-selected'));
    renderPalette(); setCanvas('free'); audio.play('open');
  }
  function pointFrom(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
  }
  function startDraw(event: PointerEvent): void {
    if (event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId; canvas.setPointerCapture(pointer);
    active = { tool, color: tool === 'eraser' ? paper : color, size, points: [pointFrom(event)] }; redraw();
  }
  function moveDraw(event: PointerEvent): void {
    if (pointer !== event.pointerId || !active) return;
    const next = pointFrom(event); const previous = active.points[active.points.length - 1];
    if (Math.hypot(next.x - previous.x, next.y - previous.y) < 0.001) return;
    active.points.push(next); redraw();
  }
  function endDraw(event: PointerEvent): void {
    if (pointer !== event.pointerId) return;
    if (active) { strokes.push(active); if (strokes.length > 500) strokes.shift(); active = null; redo = []; saveState(); redraw(); }
    pointer = null; updateActions();
  }
  function downloadImage(data: string, name: string): void {
    const link = document.createElement('a'); link.href = data; link.download = name; link.click();
  }
  function saveArtwork(): void {
    const image = canvas.toDataURL('image/jpeg', 0.84);
    const artwork: SavedArtwork = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title: mode === 'free' ? 'رسمة حرة' : (artLevels.find(level => level.id === levelId)?.title ?? 'رسمة'), image, createdAt: Date.now() };
    const previousArtworks = state.savedArtworks;
    state.savedArtworks = [artwork, ...previousArtworks].slice(0, 6);
    storage.set(KEY, state);
    const persisted = storage.get<Partial<ArtStudioState>>(KEY, {});
    const artworkWasStored = Array.isArray(persisted.savedArtworks)
      && persisted.savedArtworks.some(item => item?.id === artwork.id);
    if (!artworkWasStored) {
      state.savedArtworks = previousArtworks;
      notify('المساحة على الجهاز مش كفاية للحفظ');
      return;
    }
    notify('رسمة جميلة! اتحفظت في معرضك'); audio.play('win');
  }
  function renderGallery(): void {
    const grid = $('#art-gallery-grid'); grid.innerHTML = '';
    $('#art-gallery-empty').classList.toggle('is-hidden', state.savedArtworks.length > 0);
    state.savedArtworks.forEach(item => {
      const card = document.createElement('article'); card.className = 'art-gallery-card';
      const image = document.createElement('img'); image.src = item.image; image.alt = item.title; image.loading = 'lazy';
      const title = document.createElement('strong'); title.textContent = item.title;
      const actions = document.createElement('div'); actions.className = 'art-gallery-actions';
      const download = document.createElement('button'); download.type = 'button'; download.textContent = 'تنزيل';
      download.addEventListener('click', () => downloadImage(item.image, `shawarma-${item.id}.jpg`));
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'حذف';
      remove.addEventListener('click', () => { state.savedArtworks = state.savedArtworks.filter(entry => entry.id !== item.id); storage.set(KEY, state); renderGallery(); });
      actions.append(download, remove); card.append(image, title, actions); grid.append(card);
    });
  }

  $('#art-level-list').addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-level]');
    if (button && !button.disabled && button.dataset.level) selectLevel(button.dataset.level);
  });
  root.querySelectorAll<HTMLButtonElement>('[data-tool]').forEach(button => button.addEventListener('click', () => {
    tool = button.dataset.tool as BrushTool;
    root.querySelectorAll('[data-tool]').forEach(item => { item.classList.toggle('is-active', item === button); item.setAttribute('aria-pressed', String(item === button)); });
  }));
  $('#art-palette').addEventListener('click', event => { const swatch = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-color]'); if (swatch?.dataset.color) setColor(swatch.dataset.color); });
  $('#art-custom-color').addEventListener('input', event => setColor((event.target as HTMLInputElement).value));
  $('#art-size').addEventListener('input', event => { size = Number((event.target as HTMLInputElement).value); $('#art-size-value').textContent = String(size); });
  $('#art-paper').innerHTML = papers.map(item => `<option value="${item.value}">${item.label}</option>`).join('');
  $('#art-paper').addEventListener('change', event => { paper = (event.target as HTMLSelectElement).value; redraw(); saveState(); });
  $('#art-hint').addEventListener('click', () => { $('#art-hint-text').hidden = !$('#art-hint-text').hidden; audio.play('tap'); });
  $('#art-free-mode').addEventListener('click', freeMode);
  $('#art-undo').addEventListener('click', () => { const last = strokes.pop(); if (!last) return; redo.push(last); saveState(); redraw(); updateActions(); audio.play('tap'); });
  $('#art-redo').addEventListener('click', () => { const next = redo.pop(); if (!next) return; strokes.push(next); saveState(); redraw(); updateActions(); audio.play('tap'); });
  $('#art-clear').addEventListener('click', () => confirmDialog.showModal());
  $('[data-cancel]').addEventListener('click', () => confirmDialog.close());
  $('#art-confirm-clear').addEventListener('click', () => { strokes = []; redo = []; saveState(); redraw(); updateActions(); confirmDialog.close(); notify('اللوحة بقت فاضية، ابدئي من جديد'); });
  $('#art-complete').addEventListener('click', () => {
    if (mode !== 'challenge') return;
    if (!state.completedLevels.includes(levelId)) state.completedLevels.push(levelId);
    storage.set(KEY, state); renderProgress(); renderLevels();
    const next = artLevels.find(level => !state.completedLevels.includes(level.id));
    if (next) selectLevel(next.id); else notify('خلصتي كل التحديات! افتحي مساحة الرسم الحر');
    audio.play('win');
  });
  $('#art-download').addEventListener('click', () => { downloadImage(canvas.toDataURL('image/png'), 'shawarma-drawing.png'); audio.play('tap'); });
  $('#art-save').addEventListener('click', saveArtwork);
  $('#art-gallery-open').addEventListener('click', () => { renderGallery(); gallery.showModal(); });
  gallery.querySelector('[data-close]')?.addEventListener('click', () => gallery.close());
  $('#art-home').addEventListener('click', () => { if (destroyed) return; saveState(); destroyed = true; window.clearTimeout(toastTimer); audio.play('tap'); home(); });
  for (const dialog of [gallery, confirmDialog]) dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  canvas.addEventListener('pointerdown', startDraw); canvas.addEventListener('pointermove', moveDraw);
  canvas.addEventListener('pointerup', endDraw); canvas.addEventListener('pointercancel', endDraw); canvas.addEventListener('lostpointercapture', endDraw);
  renderProgress(); renderLevels();
  const firstAvailable = artLevels.find(level => !state.completedLevels.includes(level.id)) ?? artLevels[artLevels.length - 1];
  selectLevel(firstAvailable.id);
  redraw(); updateActions();
}
