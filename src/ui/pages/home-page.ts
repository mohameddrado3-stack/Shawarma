import { games } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function homePage(): string {
  const completed = progress.getCompletedCount();
  const baseCompleted = progress.getBaseCompletedCount();
  const baseTarget = progress.getBaseStageTargetCount();
  const gamesTouched = progress.getUnlockedCount();
  const cards = games.map(game => {
    const state = progress.getGame(game.id);
    const count = state.completedStages.length;
    const progressLabel = game.id === 'memory-garden' ? count + ' مرحلة مكتملة' : count + ' من ' + (game.plannedStages ?? 0) + ' مرحلة';
    return '<button class="game-card ' + game.theme + '" data-open-game="' + game.id + '" aria-label="افتح لعبة ' + game.title + '">' +
      '<span class="card-index">0' + game.order + '</span>' +
      '<span class="card-art">' + game.art + '</span>' +
      '<span class="card-copy"><strong>' + game.title + '</strong><small>' + game.subtitle + '</small>' +
      '<span class="card-progress">' + progressLabel + '</span></span>' +
      '<span class="card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>' +
    '</button>';
  }).join('');
  const percentage = Math.min(100, Math.round(baseCompleted / Math.max(1, baseTarget) * 100));

  return '<main class="app-shell modern-home">' +
    '<div class="home-glow home-glow-a" aria-hidden="true"></div><div class="home-glow home-glow-b" aria-hidden="true"></div>' +
    '<div class="home-content">' +
      '<header class="topbar home-topbar">' +
        '<div class="brand-mark" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 5 55 18v28L32 59 9 46V18L32 5Z" fill="#F3C66B"/><path d="M32 15 46 23v18l-14 8-14-8V23l14-8Z" fill="#182338"/><path d="m22 33 7 7 14-17" fill="none" stroke="#8BE0CB" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
        '<div class="brand-copy"><p class="eyebrow">مكان واحد.. خمس تجارب</p><h1>شاورما</h1></div>' +
        '<span class="home-pill"><i></i> شغال أوفلاين</span>' +
        '<button class="icon-button settings-trigger" data-go-settings aria-label="الإعدادات" title="الإعدادات"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0-6v2m0 15v2m10-9h-2m-16 0H2m17.1-7.1-1.4 1.4M6.3 17.7l-1.4 1.4m14.2 0-1.4-1.4M6.3 6.3 4.9 4.9"/></svg></button>' +
      '</header>' +
      '<section class="home-hero"><p class="home-kicker"><span></span> اختار مزاجك النهارده</p>' +
        '<h2>خمس ألعاب،<br><em>وكل مرة تجربة جديدة.</em></h2>' +
        '<p class="home-description">ارسم، ركّز، فكّر، واكتشف. العب براحتك وتقدمك هيفضل محفوظ على جهازك.</p>' +
      '</section>' +
      '<section class="games-section home-games"><div class="section-heading"><div><p class="eyebrow">اختار وابدأ</p><h2>عالم الألعاب</h2></div><span class="game-count"><b>05</b> ألعاب</span></div>' +
        '<div class="game-grid">' + cards + '</div></section>' +
      '<section class="progress-overview home-progress" aria-label="التقدم العام">' +
        '<div class="progress-heading"><span>رحلتك في شاورما</span><strong>' + percentage + '% مكتمل</strong></div>' +
        '<div class="overall-track"><i style="width:' + percentage + '%"></i></div>' +
        '<div class="progress-caption"><span>' + baseCompleted + ' من ' + baseTarget + ' مرحلة أساسية</span><span>' + completed + ' مرحلة منجزة · ' + gamesTouched + ' ألعاب بدأتها</span></div>' +
      '</section>' +
      '<footer class="home-footer"><span>بياناتك بتفضل على جهازك</span><span class="footer-divider"></span><span>مش محتاج إنترنت</span></footer>' +
    '</div><div class="welcome-toast" id="welcome" role="status" aria-live="polite">أهلًا بيك في شاورما</div>' +
  '</main>';
}
