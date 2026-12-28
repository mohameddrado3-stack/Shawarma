import type { GameInfo } from '../../data/games';
import { progress } from '../../core/progress-manager';
import type { MemoryMode } from '../../games/memory-garden/types';

export const STAGE_PAGE_SIZE = 100;
const MEMORY_GARDEN_STAGE_LIMIT = 10_000;
export const MEMORY_GARDEN_BASE_STAGE_COUNT = 30;
const MEMORY_WORLD_NAMES = ['مرج الصباح', 'درب الفراشات', 'غابة القمر', 'بحيرة الندى', 'البيت الزجاجي'] as const;

export function getMemoryGardenStageCount(unlockedStage: number): number {
  const unlocked = Number.isSafeInteger(unlockedStage) ? Math.max(1, unlockedStage) : 1;
  return Math.min(MEMORY_GARDEN_STAGE_LIMIT, Math.max(MEMORY_GARDEN_BASE_STAGE_COUNT, unlocked));
}

export interface StagePageBounds {
  page: number;
  totalPages: number;
  startStage: number;
  endStage: number;
}

export function getStagePageBounds(totalStages: number, requestedPage: number): StagePageBounds {
  const safeTotal = Number.isSafeInteger(totalStages) ? Math.max(0, totalStages) : 0;
  const totalPages = Math.max(1, Math.ceil(safeTotal / STAGE_PAGE_SIZE));
  const page = Number.isSafeInteger(requestedPage)
    ? Math.max(0, Math.min(totalPages - 1, requestedPage))
    : 0;
  const startStage = safeTotal === 0 ? 0 : page * STAGE_PAGE_SIZE + 1;
  const endStage = safeTotal === 0 ? 0 : Math.min(safeTotal, startStage + STAGE_PAGE_SIZE - 1);
  return { page, totalPages, startStage, endStage };
}

function getGameStageCount(game: GameInfo, unlockedStage: number): number {
  if (game.id === 'memory-garden') {
    return getMemoryGardenStageCount(unlockedStage);
  }
  return game.plannedStages ?? 0;
}

export function stagesPage(game: GameInfo, mode: MemoryMode = 'normal', requestedPage = 0): string {
  const state = progress.getGame(game.id);
  const stageCount = getGameStageCount(game, state.unlockedStage);
  const bounds = getStagePageBounds(stageCount, requestedPage);
  const tiles = stageCount
    ? Array.from({ length: bounds.endStage - bounds.startStage + 1 }, (_, index) => {
        const n = bounds.startStage + index;
        const complete = state.completedStages.includes(n);
        const unlocked = n <= state.unlockedStage;
        const stars = state.bestStars[String(n)] ?? 0;
        const classes = `stage-tile ${complete ? 'is-complete' : ''} ${unlocked ? 'is-open' : 'is-locked'}`;
        const memoryWorldHeader = game.id === 'memory-garden' && [1, 7, 13, 19, 25].includes(n)
          ? `<div class="memory-stage-world-divider" data-memory-world-divider><span>العالم ${Math.floor((n - 1) / 6) + 1}</span><strong>${MEMORY_WORLD_NAMES[Math.floor((n - 1) / 6)] ?? 'عالم جديد'}</strong></div>`
          : '';
        if (game.id === 'ball-sort') {
          return `<button type="button" class="${classes}" data-play-stage="${n}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'ابدئي' : 'مقفولة'} مرحلة ${n}">
            <span class="stage-number">${n}</span><span class="stage-stars">${complete ? '✓' : unlocked ? 'ابدئي' : 'مقفولة'}</span>
          </button>`;
        }
        if (game.id === 'memory-garden') {
          return `${memoryWorldHeader}<button type="button" class="${classes}" data-play-memory-stage="${n}" data-memory-mode="${mode}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'ابدئي' : 'مقفولة'} مرحلة ${n}">
            <span class="stage-number">${n}</span><span class="stage-stars">${complete ? '★'.repeat(stars) + '☆'.repeat(3-stars) : unlocked ? 'ابدئي' : 'مقفولة'}</span>
          </button>`;
        }
        if (game.id === 'arrow-puzzle') {
          return `<button type="button" class="${classes}" data-play-arrow-stage="${n}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'ابدئي' : 'مقفولة'} مرحلة ${n}">
            <span class="stage-number">${n}</span><span class="stage-stars">${complete ? '★'.repeat(stars) + '☆'.repeat(3-stars) : unlocked ? 'ابدئي' : 'مقفولة'}</span>
          </button>`;
        }
        return `<div class="${classes}" aria-label="مرحلة ${n}">
          <span class="stage-number">${n}</span><span class="stage-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span>
        </div>`;
      }).join('')
    : '<div class="stage-note">عدد تحديات الرسم وطريقة تقييمها هيتحددوا قبل تنفيذ وضع التحديات.</div>';

  const totalLabel = game.id === 'memory-garden' ? '30 مرحلة + تحديات' : game.plannedStages ? game.plannedStages + ' مرحلة' : 'تحديات';
  const note = game.id === 'memory-garden'
    ? 'خمس عوالم، كل عالم فيه 6 مراحل. عدد البطاقات بيزيد تدريجيًا لحد 24، وبعدها تكمّلي بتحديات إضافية.'
    : game.id === 'art-studio'
      ? 'عدد تحديات الرسم وطريقة تقييمها لسه محتاجين يتحددوا قبل التنفيذ.'
      : game.id === 'ball-sort'
        ? 'المراحل بتتفتح واحدة واحدة. اختاري أي مرحلة مفتوحة عشان تكمّلي.'
        : game.id === 'arrow-puzzle'
          ? '20 مرحلة. كل قلب متبقي وقت الفوز بيتحسب نجمة. خسارة القلوب تعيد المرحلة بأدوات كاملة.'
          : 'المراحل هتكون متاحة بعد اكتمال تنفيذ اللعبة واختبارها.';

  const pagination = bounds.totalPages > 1
    ? `<nav class="stage-pagination" aria-label="التنقل بين صفحات المراحل">
        <button type="button" data-stage-page="${bounds.page - 1}" data-stage-game="${game.id}" data-stage-mode="${mode}" ${bounds.page === 0 ? 'disabled' : ''}>السابق</button>
        <span>صفحة ${bounds.page + 1} من ${bounds.totalPages}<small>المراحل ${bounds.startStage}–${bounds.endStage}</small></span>
        <button type="button" data-stage-page="${bounds.page + 1}" data-stage-game="${game.id}" data-stage-mode="${mode}" ${bounds.page >= bounds.totalPages - 1 ? 'disabled' : ''}>التالي</button>
      </nav>`
    : '';

  return `<main class="subpage stages-page">
    <header class="subpage-header"><button class="icon-button home-button" data-go-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button><span class="eyebrow">${game.title}</span><span class="stage-total">${totalLabel}</span></header>
    <section class="stages-heading"><p class="eyebrow">تقدّمك</p><h1>المراحل</h1><p>${game.id === 'memory-garden' ? mode === 'timed' ? 'وضع تحدي الوقت.' : 'وضع اللعب الهادي من غير وقت.' : 'اللي اتفتح واللي لسه جاي، كله باين هنا.'}</p></section>
    <section class="stage-grid">${tiles}</section>
    ${pagination}
    <p class="stage-footer">${note}</p>
  </main>`;
}
