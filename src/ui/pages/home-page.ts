import { games } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function homePage(): string {
  const assetBase = import.meta.env.BASE_URL;
  const completed = progress.getCompletedCount();
  const baseCompleted = progress.getBaseCompletedCount();
  const baseTarget = progress.getBaseStageTargetCount();
  const bonusCompleted = Math.max(0, completed - baseCompleted);
  const gamesTouched = progress.getUnlockedCount();

  const cards = games.map(game => {
    const state = progress.getGame(game.id);
    const count = state.completedStages.length;
    return '<button class="game-card ' + game.theme + '" data-open-game="' + game.id + '" aria-label="افتح لعبة ' + game.title + '">' +
      '<span class="card-art">' + game.art + '</span>' +
      '<span class="card-copy"><strong>' + game.title + '</strong><small>' + game.subtitle + '</small>' +
      '<span class="card-progress">' + count + ' مرحلة مكتملة · ' + game.stageLabel + '</span></span>' +
      '<span class="card-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>' +
    '</button>';
  }).join('');

  return '<main class="app-shell home-screen winter-home">' +
    '<div class="winter-world" aria-hidden="true"><img src="' + assetBase + 'assets/images/winter-world.svg" alt="" fetchpriority="high"><span class="winter-world-glow"></span></div>' +
    '<canvas class="winter-snow" data-winter-snow aria-hidden="true"></canvas>' +
    '<div class="winter-content">' +
      '<header class="topbar winter-topbar">' +
        '<div class="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 5v38M7.5 14.5l33 19M7.5 33.5l33-19M24 5l-5 5m5-5 5 5M24 43l-5-5m5 5 5-5M7.5 14.5l7 1m-7-1 2 7m31-7-7 1m7-1-2 7M7.5 33.5l7-1m-7 1 2-7m31 7-7-1m7 1-2-7"/></svg></div>' +
        '<div class="brand-copy"><p class="eyebrow">قرية شاورما الشتوية</p><h1>شاورما</h1></div>' +
        '<span class="new-year-tag">2027</span>' +
        '<button class="icon-button settings-trigger" data-go-settings aria-label="الإعدادات" title="الإعدادات"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0-6v2m0 15v2m10-9h-2m-16 0H2m17.1-7.1-1.4 1.4M6.3 17.7l-1.4 1.4m14.2 0-1.4-1.4M6.3 6.3 4.9 4.9"/></svg></button>' +
      '</header>' +
      '<section class="hero winter-hero">' +
        '<p class="hero-kicker"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1v18M2.2 5.5l15.6 9M2.2 14.5l15.6-9M10 1 7.8 3.2M10 1l2.2 2.2M10 19l-2.2-2.2M10 19l2.2-2.2"/></svg> ليلة رأس السنة · استقبال 2027</p>' +
        '<h2>من دفء القرية<br><em>لسحر المملكة الجليدية</em></h2>' +
        '<p class="hero-note">ليلة شتوية مليانة تفاصيل صغيرة، وأربع ألعاب مستنياكي تكتشفيها.</p>' +
        '<div class="year-medallion" aria-label="عام 2027"><span>سنة جديدة</span><strong>20<span>27</span></strong><i>حكايات جديدة</i></div>' +
        '<span class="hero-snowflake hero-snowflake-one" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M12 1 9 4m3-3 3 3M12 23l-3-3m3 3 3-3"/></svg></span><span class="hero-snowflake hero-snowflake-two" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M12 1 9 4m3-3 3 3M12 23l-3-3m3 3 3-3"/></svg></span>' +
      '</section>' +
      '<section class="games-section winter-games">' +
        '<div class="section-heading"><div><p class="eyebrow">اختاري محطتك الجاية</p><h2>ألعاب القرية</h2></div><span class="game-count"><b>04</b> تجارب</span></div>' +
        '<div class="game-grid">' + cards + '</div>' +
      '</section>' +
      '<section class="progress-overview winter-progress" aria-label="التقدم العام">' +
        '<div class="progress-heading"><span>رحلتك في شاورما</span><strong>' + completed + ' مرحلة مكتملة</strong></div>' +
        '<div class="overall-track"><i style="width:' + Math.min(100, baseCompleted / Math.max(1, baseTarget) * 100) + '%"></i></div>' +
        '<div class="progress-caption"><span>' + baseCompleted + ' من ' + baseTarget + ' مرحلة أساسية</span><span>' + (bonusCompleted > 0 ? '+ ' + bonusCompleted + ' مرحلة إضافية' : gamesTouched + ' من 4 ألعاب بدأتيها') + '</span></div>' +
      '</section>' +
      '<footer class="home-footer winter-footer"><span>ليلة شتوية في عالم شاورما</span><span class="footer-divider"></span><span>يشتغل من غير إنترنت</span></footer>' +
    '</div>' +
    '<div class="welcome-toast" id="welcome" role="status" aria-live="polite">أهلًا بيكي في ليلة شاورما الشتوية!</div>' +
  '</main>';
}