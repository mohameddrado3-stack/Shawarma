import { games } from '../data/games';
import { audio } from '../core/audio-manager';
import { progress } from '../core/progress-manager';
import { Router, type AppRoute } from './router';
import { homePage } from '../ui/pages/home-page';
import { splashPage } from '../ui/pages/splash-page';
import { gamePage } from '../ui/pages/game-page';
import { stagesPage } from '../ui/pages/stages-page';
import { settingsPage } from '../ui/pages/settings-page';

export class App {
  private readonly router = new Router();
  private welcomeTimer = 0;

  constructor(private readonly root: HTMLElement) {}

  start(): void {
    this.root.innerHTML = splashPage();
    this.router.subscribe(route => this.render(route));
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('pagehide', this.onPageHide, { passive: true });

    window.setTimeout(() => {
      this.router.home();
      this.showWelcome();
    }, 1050);
  }

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) audio.pause();
    else audio.resume();
  };

  private readonly onPageHide = (): void => audio.pause();

  private render(route: AppRoute): void {
    window.clearTimeout(this.welcomeTimer);
    if (route.name === 'home') this.root.innerHTML = homePage();
    if (route.name === 'settings') this.root.innerHTML = settingsPage();
    if (route.name === 'game') {
      const game = games.find(item => item.id === route.gameId);
      this.root.innerHTML = game ? gamePage(game) : homePage();
    }
    if (route.name === 'stages') {
      const game = games.find(item => item.id === route.gameId);
      this.root.innerHTML = game ? stagesPage(game) : homePage();
    }
    this.bindNavigation();
    if (route.name === 'settings') this.bindSettings();
  }

  private bindNavigation(): void {
    this.root.querySelectorAll<HTMLElement>('[data-go-home]').forEach(button => {
      button.addEventListener('click', () => {
        audio.play('tap');
        this.router.home();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-go-settings]').forEach(button => {
      button.addEventListener('click', () => {
        audio.play('tap');
        this.router.navigate({ name: 'settings' });
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-open-game]').forEach(button => {
      button.addEventListener('click', () => {
        const game = games.find(item => item.id === button.dataset.openGame);
        if (!game) return;
        progress.markVisited(game.id);
        audio.play('open');
        this.router.navigate({ name: 'game', gameId: game.id });
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-show-stages]').forEach(button => {
      button.addEventListener('click', () => {
        const game = games.find(item => item.id === button.dataset.showStages);
        if (!game) return;
        audio.play('tap');
        this.router.navigate({ name: 'stages', gameId: game.id });
      });
    });
  }

  private bindSettings(): void {
    const music = this.root.querySelector<HTMLInputElement>('#music-volume');
    const effects = this.root.querySelector<HTMLInputElement>('#effects-volume');
    const musicOutput = this.root.querySelector<HTMLOutputElement>('#music-output');
    const effectsOutput = this.root.querySelector<HTMLOutputElement>('#effects-output');
    const muteButton = this.root.querySelector<HTMLButtonElement>('#mute-toggle');

    music?.addEventListener('input', () => {
      audio.setMusicVolume(Number(music.value) / 100);
      if (musicOutput) musicOutput.value = music.value + '%';
    });
    effects?.addEventListener('input', () => {
      audio.setEffectsVolume(Number(effects.value) / 100);
      if (effectsOutput) effectsOutput.value = effects.value + '%';
      audio.play('tap');
    });
    muteButton?.addEventListener('click', () => {
      const muted = audio.toggleMute();
      muteButton.textContent = muted ? 'تشغيل الصوت' : 'كتم كل الأصوات';
      muteButton.classList.toggle('is-muted', muted);
      muteButton.setAttribute('aria-pressed', String(muted));
    });
  }

  private showWelcome(): void {
    const welcome = this.root.querySelector<HTMLElement>('#welcome');
    if (!welcome) return;
    welcome.classList.add('is-visible');
    this.welcomeTimer = window.setTimeout(() => welcome.classList.remove('is-visible'), 3000);
  }
}