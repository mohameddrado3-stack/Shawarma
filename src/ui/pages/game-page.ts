import type { GameInfo } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function gamePage(game: GameInfo): string {
  const state = progress.getGame(game.id);
  const count = state.completedStages.length;
  const stageDescription = game.plannedStages ? `كمّلتي ${count} من ${game.plannedStages} مرحلة` : 'الرسم الحر من غير مراحل، والتحديات هيتحدد نظامها قبل تنفيذها';
  return `<main class="subpage game-landing">
    <header class="subpage-header"><button class="icon-button home-button" data-go-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button><span class="eyebrow">عالم شاورما / اللعبة ${game.order}</span><button class="text-button" data-go-settings>الإعدادات</button></header>
    <section class="game-intro-card ${game.theme}">
      <div class="game-intro-art">${game.art}</div>
      <p class="eyebrow">YOUR NEXT ADVENTURE</p>
      <h1>${game.title}</h1>
      <p class="game-description">${game.description}</p>
      <div class="intro-progress"><span>${stageDescription}</span><b>${count} مكتملة</b></div>
      <div class="intro-actions">
        <button class="primary-button" data-show-stages="${game.id}">عرض المراحل</button>
        <button class="secondary-button" disabled aria-disabled="true">اللعبة قيد التنفيذ</button>
      </div>
      <p class="not-ready-note">بنجهّز اللعبة واختباراتها قبل ما تبقى متاحة للعب.</p>
    </section>
  </main>`;
}