import { games } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function homePage(): string {
  const completed = progress.getCompletedCount();
  const baseCompleted = progress.getBaseCompletedCount();
  const baseTarget = progress.getBaseStageTargetCount();
  const bonusCompleted = Math.max(0, completed - baseCompleted);
  const gamesTouched = progress.getUnlockedCount();
  const cards = games.map(game => {
    const state = progress.getGame(game.id);
    const count = state.completedStages.length;
    return `<button class="game-card ${game.theme}" data-open-game="${game.id}" aria-label="افتح لعبة ${game.title}">
      <span class="card-art">${game.art}</span>
      <span class="card-copy"><strong>${game.title}</strong><small>${game.subtitle}</small><span class="card-progress">${count} مرحلة مكتملة · ${game.stageLabel}</span></span>
      <span class="card-arrow" aria-hidden="true">←</span>
    </button>`;
  }).join('');

  return `<main class="app-shell home-screen">
    <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
    <header class="topbar">
      <div class="brand-mark" aria-hidden="true"><span>✦</span></div>
      <div class="brand-copy"><p class="eyebrow">عالم شاورما الليلي</p><h1>شاورما</h1></div>
      <button class="icon-button settings-trigger" data-go-settings aria-label="الإعدادات" title="الإعدادات"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0-6v2m0 15v2m10-9h-2m-16 0H2m17.1-7.1-1.4 1.4M6.3 17.7l-1.4 1.4m14.2 0-1.4-1.4M6.3 6.3 4.9 4.9" /></svg></button>
    </header>
    <section class="hero">
      <p class="hero-kicker">ليلتك فيها حكاية جديدة</p>
      <h2>اختاري لعبتك<br><em>وادخلي عالمك</em></h2>
      <p class="hero-note">أربع تجارب مختلفة، بتفاصيل صغيرة معمولة مخصوص.</p>
      <div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="hero-star">✧</div>
    </section>
    <section class="games-section">
      <div class="section-heading"><div><p class="eyebrow">عالمك الصغير</p><h2>عالم الألعاب</h2></div><span class="game-count">04 تجارب</span></div>
      <div class="game-grid">${cards}</div>
    </section>
    <section class="progress-overview" aria-label="التقدم العام">
      <div class="progress-heading"><span>رحلتك في شاورما</span><strong>${completed} مرحلة مكتملة</strong></div>
      <div class="overall-track"><i style="width:${Math.min(100, baseCompleted / Math.max(1, baseTarget) * 100)}%"></i></div>
      <div class="progress-caption"><span>${baseCompleted} من ${baseTarget} مرحلة أساسية</span><span>${bonusCompleted > 0 ? `+ ${bonusCompleted} مرحلة إضافية` : `${gamesTouched} من 4 ألعاب بدأتيها`}</span></div>
    </section>
    <footer class="home-footer"><span>عالمك الليلي</span><span class="footer-star">✦</span><span>يشتغل من غير إنترنت</span></footer>
    <div class="welcome-toast" id="welcome" role="status" aria-live="polite">أهلاً بحضرتك يا مزّة ✨💗 نورتي شاورما!</div>
  </main>`;
}