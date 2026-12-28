import type { GameInfo } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function gamePage(game: GameInfo): string {
  const state = progress.getGame(game.id);
  const count = state.completedStages.length;
  const resumableStage = game.id === 'arrow-puzzle'
    ? Math.min(20, Math.max(1, state.unlockedStage))
    : Math.min(100, Math.max(1, state.unlockedStage));
  const quickPlayLabel = count > 0 ? `كمّلي من المرحلة ${resumableStage}` : `ابدئي من المرحلة ${resumableStage}`;
  const actions = game.id === 'art-studio'
    ? `<button class="primary-button" data-art-open>ابدئي الرسم الحر</button>
       <button class="secondary-button" data-art-challenges-open>تحديات الرسم (20)</button>
       <button class="secondary-button" data-art-gallery>معرض رسوماتك</button>`
    : game.id === 'memory-garden'
      ? `<button class="primary-button" data-memory-mode-select="normal">ابدئي بهدوء</button>
         <button class="secondary-button" data-memory-mode-select="timed">تحدي الوقت</button>`
      : `<button class="primary-button" data-show-stages="${game.id}">اختاري مرحلة</button>
         <button class="secondary-button" data-quick-play="${game.id}" data-quick-stage="${resumableStage}">${quickPlayLabel}</button>`;
  const footer = game.id === 'art-studio'
    ? 'تقدري تحفظي رسوماتك على الجهاز وتفتحيها وتكمّلي عليها في أي وقت.'
    : game.id === 'memory-garden'
      ? 'اختاري الوضع اللي يناسبك. اللعب والتقدم بيتحفظوا على نفس الجهاز.'
      : game.id === 'arrow-puzzle'
        ? 'فكّي تشابك المسارات، وطلّعي الأسهم من غير ما تخبطي في سهم تاني.'
        : 'بنجهّز اللعبة واختباراتها قبل ما تبقى متاحة للعب.';

  return `<main class="subpage game-landing">
    <header class="subpage-header"><button class="icon-button home-button" data-go-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button><span class="eyebrow">عالم شاورما / اللعبة ${game.order}</span><button class="text-button" data-go-settings>الإعدادات</button></header>
    <section class="game-intro-card ${game.theme}">
      <div class="game-intro-art">${game.art}</div>
      <p class="eyebrow">خطوتك الجاية</p>
      <h1>${game.title}</h1>
      <p class="game-description">${game.description}</p>
      <div class="intro-progress"><span>${game.stageLabel}</span><b>${count} مكتملة</b></div>
      <div class="intro-actions">${actions}</div>
      <p class="not-ready-note">${footer}</p>
    </section>
  </main>`;
}
