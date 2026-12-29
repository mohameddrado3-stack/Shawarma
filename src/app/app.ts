import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { games, type GameId } from '../data/games';
import { GAME_STAGE_LIMITS } from '../data/game-limits';
import { audio } from '../core/audio-manager';
import { progress } from '../core/progress-manager';
import { storage } from '../core/storage';
import { lifecycle } from './lifecycle';
import { Router, type AppRoute } from './router';
import { ScreenManager } from '../core/screen-manager';
import { homePage } from '../ui/pages/home-page';
import { splashPage } from '../ui/pages/splash-page';
import { gamePage } from '../ui/pages/game-page';
import { stagesPage } from '../ui/pages/stages-page';
import { settingsPage } from '../ui/pages/settings-page';
import type { ArtStudio } from '../games/art-studio/art-studio';
import type { MemoryGardenGame } from '../games/memory-garden/memory-garden';
import type { BrainGame } from '../games/brain-games/brain-games';
import { showToast } from '../ui/notifications/toast';
import type { MemoryMode } from '../games/memory-garden/types';

const BRAIN_GAME_IDS = new Set<GameId>(['code-breaker', 'spot-difference', 'word-scramble']);

export class App {
  private readonly router = new Router();
  private readonly screens: ScreenManager;
  private welcomeTimer = 0;
  private artStudio: ArtStudio | null = null;
  private memoryGarden: MemoryGardenGame | null = null;
  private brainGame: BrainGame | null = null;
  private lastHomeBackAt = 0;
  private renderGeneration = 0;
  private artStudioLoading = false;

  constructor(private readonly root: HTMLElement) {
    this.screens = new ScreenManager(root);
  }

  start(): void {
    this.screens.render(splashPage);
    this.router.subscribe(route => {
      try {
        this.render(route);
      } catch (error) {
        console.error('Unable to render the requested screen.', error);
        this.showStartupError();
      }
    });

    lifecycle.subscribe(event => {
      if (event === 'pause') {
        audio.pause();
        void this.artStudio?.pause().catch(() => showToast('تعذر حفظ الرسمة قبل إيقاف التطبيق.'));
        this.memoryGarden?.pause();
        this.brainGame?.pause();
      }
      if (event === 'resume') {
        audio.resume();
        this.artStudio?.resume();
        this.memoryGarden?.resume();
        this.brainGame?.resume();
      }
    });
    lifecycle.start();

    if (Capacitor.isNativePlatform()) {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        lifecycle.syncNativeState(isActive);
      }).catch(error => console.warn('Unable to subscribe to native app state changes.', error));
      void CapacitorApp.addListener('backButton', () => { void this.handleAndroidBack(); })
        .catch(() => showToast('تعذر تفعيل زر الرجوع في الجهاز.'));
    }

    window.setTimeout(() => {
      this.router.initialize();
      this.showWelcome();
    }, 420);
  }

  private async handleAndroidBack(): Promise<void> {
    const challengeOverlay = this.root.querySelector<HTMLElement>('[data-art-challenge-overlay]');
    if (challengeOverlay) {
      challengeOverlay.querySelector<HTMLButtonElement>('[data-art-challenge-close]')?.click();
      return;
    }
    const challengeCancel = this.root.querySelector<HTMLButtonElement>('[data-art-cancel-challenge]');
    if (challengeCancel) {
      challengeCancel.click();
      return;
    }

    const galleryBack = this.root.querySelector<HTMLButtonElement>('[data-gallery-back]');
    if (galleryBack) {
      galleryBack.click();
      return;
    }

    if (this.artStudio) {
      try {
        await this.artStudio.flushAutosave();
      } catch {
        showToast('مش قادرين نحفظ الرسمة؛ فضّل في الاستوديو وجرب تاني.');
        return;
      }
    }

    if (this.router.back()) {
      this.lastHomeBackAt = 0;
      return;
    }
    if (this.router.getRoute().name !== 'home') {
      this.router.home();
      this.lastHomeBackAt = 0;
      return;
    }

    const now = Date.now();
    if (now - this.lastHomeBackAt <= 1800) {
      this.lastHomeBackAt = 0;
      void CapacitorApp.exitApp();
      return;
    }
    this.lastHomeBackAt = now;
    showToast('اضغط رجوع مرة كمان للخروج.');
  }

  private renderGameLoading(title: string, stage: number): string {
    return '<div class="game-loading" id="game-loading" role="status" aria-live="polite">' +
      '<span class="game-loading-spinner" aria-hidden="true"></span>' +
      '<strong>بنجهز ' + title + '...</strong><small>بنفتح المرحلة ' + stage + '.</small></div>';
  }

  private showGameLoadError(generation: number, message: string): void {
    if (generation !== this.renderGeneration) return;
    const loading = this.root.querySelector<HTMLElement>('#game-loading');
    if (!loading) return;
    loading.classList.add('has-error');
    loading.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = message;
    const home = document.createElement('button');
    home.type = 'button';
    home.className = 'secondary-button';
    home.textContent = 'الرجوع للرئيسية';
    home.addEventListener('click', () => this.router.home(), { once: true });
    loading.append(title, home);
  }

  private disposeActiveGames(): void {
    if (this.artStudio) {
      this.artStudio.destroy();
      this.artStudio = null;
    }
    if (this.memoryGarden) {
      this.memoryGarden.destroy();
      this.memoryGarden = null;
    }
    if (this.brainGame) {
      this.brainGame.destroy();
      this.brainGame = null;
    }
  }

  private render(route: AppRoute): void {
    const generation = ++this.renderGeneration;
    window.clearTimeout(this.welcomeTimer);
    this.disposeActiveGames();

    let page: () => string = homePage;
    let memoryStage: number | null = null;
    let memoryMode: MemoryMode = 'normal';
    let brainStage: number | null = null;
    let brainGameId: GameId | null = null;

    if (route.name === 'home') audio.playScene('home');
    if (route.name === 'settings') page = settingsPage;

    if (route.name === 'game') {
      const game = games.find(item => item.id === route.gameId);
      if (game) audio.playScene(game.id);

      if (game?.id === 'memory-garden' && route.stage !== undefined) {
        memoryStage = route.stage;
        memoryMode = route.mode === 'timed' ? 'timed' : 'normal';
        page = () => '<main class="game-screen memory-garden-screen" id="memory-garden-root">' +
          this.renderGameLoading(game.title, memoryStage!) + '</main>';
      } else if (game && BRAIN_GAME_IDS.has(game.id) && route.stage !== undefined) {
        if (Number.isSafeInteger(route.stage) && route.stage >= 1 &&
            route.stage <= GAME_STAGE_LIMITS[game.id]) {
          brainStage = route.stage;
          brainGameId = game.id;
          page = () => '<main class="game-screen brain-game-root" id="brain-game-root">' +
            this.renderGameLoading(game.title, brainStage!) + '</main>';
        } else {
          page = () => gamePage(game);
        }
      } else {
        page = game ? () => gamePage(game) : homePage;
      }
    }

    if (route.name === 'stages') {
      const game = games.find(item => item.id === route.gameId);
      if (game) audio.playScene(game.id);
      page = game ? () => stagesPage(game, route.mode ?? 'normal', route.page ?? 0) : homePage;
    }

    this.screens.render(page);
    this.bindNavigation();

    if (memoryStage !== null) this.mountMemoryGarden(generation, memoryStage, memoryMode);
    if (brainStage !== null && brainGameId !== null) this.mountBrainGame(generation, brainGameId, brainStage);
    if (route.name === 'settings') this.bindSettings();
  }

  private mountMemoryGarden(generation: number, stage: number, mode: MemoryMode): void {
    const unlockedStage = progress.getGame('memory-garden').unlockedStage;
    if (!Number.isSafeInteger(stage) || stage < 1 ||
        stage > GAME_STAGE_LIMITS['memory-garden'] || stage > unlockedStage) {
      this.router.replace({ name: 'game', gameId: 'memory-garden' });
      return;
    }
    storage.set('memory-garden:last-mode', mode);
    void import('../games/memory-garden/memory-garden').then(({ MemoryGardenGame: Game }) => {
      if (generation !== this.renderGeneration) return;
      this.memoryGarden = new Game(this.root, stage, mode, {
        onHome: () => this.router.home(),
        onStages: selectedMode => this.router.navigate({ name: 'stages', gameId: 'memory-garden', mode: selectedMode }),
        onNext: (nextStage, nextMode) => this.router.navigate({ name: 'game', gameId: 'memory-garden', stage: nextStage, mode: nextMode })
      });
      this.memoryGarden.mount();
    }).catch(() => this.showGameLoadError(generation, 'مش قادرين نفتح حديقة الذاكرة دلوقتي.'));
  }

  private mountBrainGame(generation: number, gameId: GameId, stage: number): void {
    if (!BRAIN_GAME_IDS.has(gameId)) return;
    if (!Number.isSafeInteger(stage) || stage < 1 ||
        stage > GAME_STAGE_LIMITS[gameId] || stage > progress.getGame(gameId).unlockedStage) {
      this.router.replace({ name: 'game', gameId });
      return;
    }

    void import('../games/brain-games/brain-games').then(({ BrainGame: Game }) => {
      if (generation !== this.renderGeneration) return;
      if (gameId !== 'code-breaker' && gameId !== 'spot-difference' && gameId !== 'word-scramble') return;
      this.brainGame = new Game(this.root, gameId, stage, {
        onHome: () => this.router.home(),
        onStages: () => this.router.navigate({ name: 'stages', gameId }),
        onNext: nextStage => this.router.navigate({ name: 'game', gameId, stage: nextStage }),
        onComplete: () => undefined
      });
      this.brainGame.mount();
    }).catch(() => this.showGameLoadError(generation, 'مش قادرين نفتح اللعبة دلوقتي. جرّب تاني.'));
  }

  private bindNavigation(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-go-home]').forEach(button => {
      button.addEventListener('click', () => {
        audio.play('tap');
        this.router.home();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-go-settings]').forEach(button => {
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

    this.root.querySelectorAll<HTMLButtonElement>('[data-open-stages]').forEach(button => {
      button.addEventListener('click', () => {
        const route = this.router.getRoute();
        if (route.name !== 'game' || !BRAIN_GAME_IDS.has(route.gameId)) return;
        audio.play('open');
        this.router.navigate({ name: 'stages', gameId: route.gameId });
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-memory-mode-select]').forEach(button => {
      button.addEventListener('click', () => {
        const mode = button.dataset.memoryModeSelect === 'timed' ? 'timed' : 'normal';
        storage.set('memory-garden:last-mode', mode);
        audio.play('tap');
        this.router.navigate({ name: 'stages', gameId: 'memory-garden', mode });
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-memory-continue-stage]').forEach(button => {
      button.addEventListener('click', () => {
        const stage = Number(button.dataset.memoryContinueStage);
        const mode = button.dataset.memoryContinueMode === 'timed' ? 'timed' : 'normal';
        const state = progress.getGame('memory-garden');
        if (!Number.isSafeInteger(stage) || stage < 1 || stage > GAME_STAGE_LIMITS['memory-garden']) {
          this.router.navigate({ name: 'stages', gameId: 'memory-garden', mode });
          return;
        }
        storage.set('memory-garden:last-mode', mode);
        audio.play('open');
        if (state.unlockedStage > GAME_STAGE_LIMITS['memory-garden']) {
          this.router.navigate({ name: 'stages', gameId: 'memory-garden', mode });
        } else {
          this.router.navigate({ name: 'game', gameId: 'memory-garden', stage: state.unlockedStage, mode });
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-play-memory-stage]').forEach(button => {
      button.addEventListener('click', () => {
        const stage = Number(button.dataset.playMemoryStage);
        if (!Number.isSafeInteger(stage) || stage < 1 || stage > progress.getGame('memory-garden').unlockedStage ||
            stage > GAME_STAGE_LIMITS['memory-garden']) return;
        const mode = button.dataset.memoryMode === 'timed' ? 'timed' : 'normal';
        storage.set('memory-garden:last-mode', mode);
        audio.play('open');
        this.router.navigate({ name: 'game', gameId: 'memory-garden', stage, mode });
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-play-game-stage]').forEach(button => {
      button.addEventListener('click', () => {
        const route = this.router.getRoute();
        const stage = Number(button.dataset.playGameStage);
        if (!Number.isSafeInteger(stage)) return;

        if (route.name === 'stages' && BRAIN_GAME_IDS.has(route.gameId)) {
          const gameId = route.gameId;
          if (stage < 1 || stage > progress.getGame(gameId).unlockedStage || stage > GAME_STAGE_LIMITS[gameId]) return;
          audio.play('open');
          this.router.navigate({ name: 'game', gameId, stage });
          return;
        }

        if (route.name === 'game' && BRAIN_GAME_IDS.has(route.gameId)) {
          const gameId = route.gameId;
          if (stage !== progress.getGame(gameId).unlockedStage || stage > GAME_STAGE_LIMITS[gameId]) return;
          audio.play('open');
          this.router.navigate({ name: 'game', gameId, stage });
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-stage-page]').forEach(button => {
      button.addEventListener('click', () => {
        const game = games.find(item => item.id === button.dataset.stageGame);
        const page = Number(button.dataset.stagePage);
        if (!game || !Number.isSafeInteger(page) || page < 0) return;
        const mode = button.dataset.stageMode === 'timed' ? 'timed' : 'normal';
        const nextRoute: AppRoute = game.id === 'memory-garden'
          ? { name: 'stages', gameId: game.id, mode, page }
          : { name: 'stages', gameId: game.id, page };
        this.router.replace(nextRoute);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-art-open]').forEach(button => {
      button.addEventListener('click', () => {
        audio.play('open');
        this.openArtStudio(false);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-art-challenges-open]').forEach(button => {
      button.addEventListener('click', () => {
        audio.play('open');
        this.openArtStudio(false, true);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-art-gallery]').forEach(button => {
      button.addEventListener('click', () => {
        audio.play('open');
        this.openArtStudio(true);
      });
    });
  }

  private async openArtStudio(openGallery: boolean, openChallenges = false): Promise<void> {
    if (this.artStudioLoading || this.artStudio) return;
    this.artStudioLoading = true;
    const generation = this.renderGeneration;
    audio.playScene('art-studio');
    try {
      const { ArtStudio: Studio } = await import('../games/art-studio/art-studio');
      if (generation !== this.renderGeneration) return;
      this.artStudio = new Studio(this.root, () => this.router.home());
      this.artStudio.mount(openGallery);
      if (openChallenges) this.artStudio.openChallenges();
    } catch {
      if (generation === this.renderGeneration) showToast('مش قادرين نفتح استوديو الرسم دلوقتي.');
    } finally {
      this.artStudioLoading = false;
    }
  }

  private bindSettings(): void {
    const music = this.root.querySelector<HTMLInputElement>('#music-volume');
    const effects = this.root.querySelector<HTMLInputElement>('#effects-volume');
    const musicOutput = this.root.querySelector<HTMLOutputElement>('#music-output');
    const effectsOutput = this.root.querySelector<HTMLOutputElement>('#effects-output');
    const muteButton = this.root.querySelector<HTMLButtonElement>('#mute-toggle');
    const previewButton = this.root.querySelector<HTMLButtonElement>('#audio-preview');
    const resetButton = this.root.querySelector<HTMLButtonElement>('#audio-reset');
    const feedback = this.root.querySelector<HTMLElement>('#settings-feedback');

    music?.addEventListener('input', () => {
      audio.setMusicVolume(Number(music.value) / 100);
      if (musicOutput) musicOutput.value = music.value + '%';
    });
    effects?.addEventListener('input', () => {
      audio.setEffectsVolume(Number(effects.value) / 100);
      if (effectsOutput) effectsOutput.value = effects.value + '%';
    });
    muteButton?.addEventListener('click', () => {
      const muted = audio.toggleMute();
      muteButton.textContent = muted ? 'تشغيل الصوت' : 'كتم كل الأصوات';
      muteButton.classList.toggle('is-muted', muted);
      muteButton.setAttribute('aria-pressed', String(muted));
      if (feedback) feedback.textContent = muted ? 'كل الأصوات اتكتمت.' : 'الصوت اشتغل تاني.';
    });
    previewButton?.addEventListener('click', () => {
      const current = audio.getSettings();
      if (current.muted || current.effectsVolume <= 0) {
        if (feedback) feedback.textContent = 'فعّلي الصوت أو ارفعي مستوى المؤثرات الأول.';
        return;
      }
      audio.play('success');
      if (feedback) feedback.textContent = 'شغّلنا نغمة تجريبية للمؤثرات.';
    });
    resetButton?.addEventListener('click', () => {
      const defaults = audio.resetSettings();
      if (music) music.value = String(Math.round(defaults.musicVolume * 100));
      if (effects) effects.value = String(Math.round(defaults.effectsVolume * 100));
      if (music && musicOutput) musicOutput.value = music.value + '%';
      if (effects && effectsOutput) effectsOutput.value = effects.value + '%';
      if (muteButton) {
        muteButton.textContent = defaults.muted ? 'تشغيل الصوت' : 'كتم كل الأصوات';
        muteButton.classList.toggle('is-muted', defaults.muted);
        muteButton.setAttribute('aria-pressed', String(defaults.muted));
      }
      audio.play('success');
      if (feedback) feedback.textContent = 'رجّعنا إعدادات الصوت للوضع الافتراضي.';
    });
  }

  private showStartupError(): void {
    this.screens.render(() => '<main class="splash-screen startup-error" role="alert">' +
      '<div class="splash-emblem" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M10 10h17v17H10zM37 10h17v17H37zM10 37h17v17H10zM37 37h17v17H37z"/></svg></div>' +
      '<p class="eyebrow">شاورما</p><h1>حصلت مشكلة في فتح الشاشة</h1>' +
      '<p class="splash-caption">اقفل التطبيق وافتحه تاني. لو المشكلة اتكررت، ابعت لنا لقطة للشاشة.</p>' +
      '<button class="primary-button" id="startup-retry" type="button">إعادة المحاولة</button></main>');
    this.root.querySelector<HTMLButtonElement>('#startup-retry')
      ?.addEventListener('click', () => window.location.reload(), { once: true });
  }

  private showWelcome(): void {
    const welcome = this.root.querySelector<HTMLElement>('#welcome');
    if (!welcome) return;
    welcome.classList.add('is-visible');
    this.welcomeTimer = window.setTimeout(() => welcome.classList.remove('is-visible'), 2600);
  }
}
