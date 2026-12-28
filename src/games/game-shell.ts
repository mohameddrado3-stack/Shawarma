import type { GameInfo } from '../data/games';
import { audio } from '../core/audio-manager';
import { startArrowPuzzle } from './arrow-puzzle/arrow-puzzle';
import { startArtStudio } from './art-studio/art-studio';
import { startBallSort } from './ball-sort/ball-sort';

export function renderGame(root: HTMLElement, game: GameInfo, goHome: () => void): void {
  if (game.id === 'art-studio') {
    startArtStudio(root, game, goHome);
    return;
  }
  if (game.id === 'ball-sort') {
    startBallSort(root, game, goHome);
    return;
  }
  if (game.id === 'arrow-puzzle') {
    startArrowPuzzle(root, game, goHome);
    return;
  }

  root.innerHTML = `
    <main class="game-screen">
      <header class="game-topbar">
        <button class="icon-button home-button" aria-label="الرئيسية" type="button">⌂</button>
        <span class="eyebrow">SHAWARMA / ${game.id.toUpperCase()}</span>
        <span class="level-pill">قريبًا</span>
      </header>
      <section class="coming-card ${game.theme}">
        <div class="coming-art">${game.art}</div>
        <p class="eyebrow">مساحة جديدة بتتجهز</p>
        <h1>${game.title}</h1>
        <p>${game.description}</p>
        <div class="coming-line"></div>
        <small>اللعبة دي لسه في مرحلة التطوير</small>
      </section>
    </main>`;

  root.querySelector('.home-button')?.addEventListener('click', () => {
    audio.play('tap');
    goHome();
  });
}
