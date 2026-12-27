import { games } from '../data/games';
import { audio } from '../core/audio-manager';
import { storage } from '../core/storage';
import { renderGame } from '../games/game-shell';

export class App {
  private welcomeTimer = 0;
  constructor(private readonly root: HTMLElement) {}

  start(): void {
    this.renderHome();
    if (!storage.get<boolean>('shawarma.welcomed', false)) {
      const welcome = document.querySelector<HTMLElement>('#welcome');
      if (welcome) {
        welcome.classList.add('is-visible');
        storage.set('shawarma.welcomed', true);
        this.welcomeTimer = window.setTimeout(() => welcome.classList.remove('is-visible'), 3000);
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) audio.pause(); else audio.resume();
    });
  }

  private renderHome(): void {
    this.root.innerHTML = `
      <main class="app-shell">
        <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
        <header class="topbar">
          <div class="brand-mark" aria-hidden="true"><span>✦</span></div>
          <div class="brand-copy"><p class="eyebrow">THE MIDNIGHT WORLD</p><h1>شاورما</h1></div>
          <button class="icon-button sound-toggle" aria-label="تشغيل أو كتم الصوت" title="الصوت">♫</button>
        </header>
        <section class="hero">
          <p class="hero-kicker">ليلتك فيها حكاية جديدة</p>
          <h2>اختاري لعبتك<br><em>وادخلي عالمك</em></h2>
          <p class="hero-note">أربع تجارب صغيرة، معمولة بحب وتفاصيل تستاهل وقتك.</p>
          <div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="hero-star">✧</div>
        </section>
        <section class="games-section">
          <div class="section-heading"><div><p class="eyebrow">YOUR LITTLE UNIVERSE</p><h2>عالم الألعاب</h2></div><span class="game-count">04 تجارب</span></div>
          <div class="game-grid" id="game-grid"></div>
        </section>
        <footer class="home-footer"><span>صُمّم لعالم صغير مميز</span><span class="footer-star">✦</span><span>يشتغل من غير إنترنت</span></footer>
        <div class="welcome-toast" id="welcome">أهلاً بحضرتك يا مزّة ✨💗 نورتي شاورما!</div>
      </main>`;
    const grid = this.root.querySelector<HTMLElement>('#game-grid')!;
    grid.innerHTML = games.map(game => `
      <button class="game-card ${game.theme}" data-game="${game.id}">
        <span class="card-art" aria-hidden="true">${game.art}</span>
        <span class="card-copy"><strong>${game.title}</strong><small>${game.subtitle}</small></span>
        <span class="card-arrow" aria-hidden="true">←</span>
      </button>`).join('');
    grid.querySelectorAll<HTMLButtonElement>('[data-game]').forEach(button => {
      button.addEventListener('click', () => {
        const game = games.find(item => item.id === button.dataset.game);
        if (game) { audio.play('open'); renderGame(this.root, game, () => this.renderHome()); }
      });
    });
    this.root.querySelector('.sound-toggle')?.addEventListener('click', event => {
      const button = event.currentTarget as HTMLButtonElement;
      const muted = audio.toggleMute();
      button.classList.toggle('is-muted', muted);
      button.textContent = muted ? '♫̸' : '♫';
    });
  }
}