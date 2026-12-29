import type { GameInfo } from '../../data/games';
import { progress } from '../../core/progress-manager';

export function gamePage(game: GameInfo): string {
  const state = progress.getGame(game.id);
  const count = state.completedStages.length;
  let actions = '';
  let footer = 'تقدمك بيتحفظ على نفس الجهاز، وتقدر ترجع تكمل في أي وقت.';
  if (game.id === 'art-studio') {
    actions = '<button class="primary-button" data-art-open>ابدأ الرسم الحر</button><button class="secondary-button" data-art-challenges-open>تحديات الرسم (20)</button><button class="secondary-button" data-art-gallery>معرض الرسومات</button>';
    footer = 'احفظ رسوماتك وافتحها وكمّل عليها وقت ما تحب.';
  } else if (game.id === 'memory-garden') {
    actions = '<button class="primary-button" data-memory-mode-select="normal">العب بهدوء</button><button class="secondary-button" data-memory-mode-select="timed">تحدي الوقت</button>';
    footer = 'اختار الوضع اللي يناسبك: من غير وقت أو بتحدي أسرع.';
  } else {
    actions = '<button class="primary-button" data-open-stages>اختار مرحلة</button><button class="secondary-button" data-play-game-stage="' + state.unlockedStage + '">كمّل من المرحلة ' + state.unlockedStage + '</button>';
  }

  return '<main class="subpage game-landing">' +
    '<header class="subpage-header"><button class="icon-button home-button" data-go-home aria-label="الرئيسية"><svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg></button><span class="eyebrow">شاورما / اللعبة ' + game.order + '</span><button class="text-button" data-go-settings>الإعدادات</button></header>' +
    '<section class="game-intro-card ' + game.theme + '"><div class="game-intro-art">' + game.art + '</div>' +
    '<p class="eyebrow">اللعبة رقم ' + game.order + '</p><h1>' + game.title + '</h1><p class="game-description">' + game.description + '</p>' +
    '<div class="intro-progress"><span>' + game.stageLabel + '</span><b>' + count + ' مكتملة</b></div>' +
    '<div class="intro-actions">' + actions + '</div><p class="not-ready-note">' + footer + '</p></section></main>';
}
