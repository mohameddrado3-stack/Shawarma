import type { GameInfo } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function stagesPage(game: GameInfo): string {
  const state = progress.getGame(game.id);
  const planned = game.plannedStages;
  const stageCount = planned ?? 0;
  const tiles = stageCount ? Array.from({ length: stageCount }, (_, index) => {
    const n = index + 1;
    const complete = state.completedStages.includes(n);
    const unlocked = n <= state.unlockedStage;
    const stars = state.bestStars[String(n)] ?? 0;
    return `<div class="stage-tile ${complete ? 'is-complete' : ''} ${unlocked ? 'is-open' : 'is-locked'}" aria-label="مرحلة ${n}">
      <span class="stage-number">${n}</span><span class="stage-stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span>
    </div>`;
  }).join('') : '<div class="stage-note">عدد تحديات الرسم وطريقة تقييمها هيتحددوا قبل تنفيذ وضع التحديات.</div>';
  const totalLabel = game.id === 'memory-garden' ? '18+ مرحلة' : planned ? planned + ' مرحلة' : 'تحديات';
  const note = game.id === 'memory-garden'
    ? 'التدرج المعروف لحد المرحلة 18، وبعدها مراحل إضافية بتصميمات وصعوبة متغيرة.'
    : game.id === 'art-studio'
      ? 'عدد تحديات الرسم وطريقة تقييمها لسه محتاجين يتحددوا قبل التنفيذ.'
      : 'المراحل دي للعرض حاليًا؛ اللعب بيتفتح بعد ما تنفيذ اللعبة واختبارها يكتمل.';
  return `<main class="subpage stages-page">
    <header class="subpage-header"><button class="icon-button home-button" data-go-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button><span class="eyebrow">${game.title}</span><span class="stage-total">${totalLabel}</span></header>
    <section class="stages-heading"><p class="eyebrow">YOUR PROGRESS</p><h1>المراحل</h1><p>اللي اتفتح واللي لسه جاي، كله باين هنا.</p></section>
    <section class="stage-grid">${tiles}</section>
    <p class="stage-footer">${note}</p>
  </main>`;
}