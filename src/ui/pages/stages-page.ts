import type { GameInfo } from '../../data/games';
import { progress } from '../../core/progress-manager';
import type { MemoryMode } from '../../games/memory-garden/types';

export function stagesPage(game: GameInfo, mode: MemoryMode = 'normal'): string {
  const state = progress.getGame(game.id);
  const stageCount = game.id === 'memory-garden'
    ? Math.max(18, state.unlockedStage)
    : game.plannedStages ?? 0;

  const tiles = stageCount ? Array.from({ length: stageCount }, (_, index) => {
    const n = index + 1;
    const complete = state.completedStages.includes(n);
    const unlocked = n <= state.unlockedStage;
    const stars = state.bestStars[String(n)] ?? 0;
    const classes = `stage-tile ${complete ? 'is-complete' : ''} ${unlocked ? 'is-open' : 'is-locked'}`;
    if (game.id === 'ball-sort') {
      return `<button type="button" class="${classes}" data-play-stage="${n}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'ابدئي' : 'مقفولة'} مرحلة ${n}">
        <span class="stage-number">${n}</span><span class="stage-stars">${complete ? '✓' : unlocked ? 'ابدئي' : 'مقفولة'}</span>
      </button>`;
    }
    if (game.id === 'memory-garden') {
      return `<button type="button" class="${classes}" data-play-memory-stage="${n}" data-memory-mode="${mode}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'ابدئي' : 'مقفولة'} مرحلة ${n}">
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
  }).join('') : '<div class="stage-note">عدد تحديات الرسم وطريقة تقييمها هيتحددوا قبل تنفيذ وضع التحديات.</div>';

  const totalLabel = game.id === 'memory-garden' ? '18+ مرحلة' : game.plannedStages ? game.plannedStages + ' مرحلة' : 'تحديات';
  const note = game.id === 'memory-garden'
    ? 'أول 18 مرحلة بتزوّد عدد الأزواج تدريجيًا لحد 24 بطاقة. بعد كده بتكمّلي بمستويات جديدة وترتيبات مختلفة.'
    : game.id === 'art-studio'
      ? 'عدد تحديات الرسم وطريقة تقييمها لسه محتاجين يتحددوا قبل التنفيذ.'
      : game.id === 'ball-sort'
        ? 'المراحل بتتفتح واحدة واحدة. اختاري أي مرحلة مفتوحة عشان تكمّلي.'
        : game.id === 'arrow-puzzle'
          ? '20 مرحلة. كل قلب متبقي وقت الفوز بيتحسب نجمة. خسارة القلوب تعيد المرحلة بأدوات كاملة.'
          : 'المراحل هتكون متاحة بعد اكتمال تنفيذ اللعبة واختبارها.';
  return `<main class="subpage stages-page">
    <header class="subpage-header"><button class="icon-button home-button" data-go-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button><span class="eyebrow">${game.title}</span><span class="stage-total">${totalLabel}</span></header>
    <section class="stages-heading"><p class="eyebrow">YOUR PROGRESS</p><h1>المراحل</h1><p>${game.id === 'memory-garden' ? mode === 'timed' ? 'وضع تحدي الوقت.' : 'وضع اللعب الهادي من غير وقت.' : 'اللي اتفتح واللي لسه جاي، كله باين هنا.'}</p></section>
    <section class="stage-grid">${tiles}</section>
    <p class="stage-footer">${note}</p>
  </main>`;
}
