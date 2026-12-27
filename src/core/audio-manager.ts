import { storage } from './storage';

export interface AudioSettings {
  musicVolume: number;
  effectsVolume: number;
  muted: boolean;
}
const DEFAULTS: AudioSettings = { musicVolume: 0.48, effectsVolume: 0.78, muted: false };

class AudioManager {
  private settings: AudioSettings = { ...DEFAULTS, ...storage.get<Partial<AudioSettings>>('audio', {}) };
  private context: AudioContext | null = null;
  private music: HTMLAudioElement | null = null;
  private pausedByApp = false;

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  setMusicVolume(value: number): void {
    this.settings.musicVolume = this.clamp(value);
    this.applyMusicVolume();
    this.persist();
  }

  setEffectsVolume(value: number): void {
    this.settings.effectsVolume = this.clamp(value);
    this.persist();
  }

  setMuted(muted: boolean): void {
    this.settings.muted = muted;
    this.applyMusicVolume();
    this.persist();
  }

  toggleMute(): boolean {
    this.setMuted(!this.settings.muted);
    return this.settings.muted;
  }

  playMusic(source: string): void {
    if (this.music?.src.endsWith(source)) {
      if (this.music.paused) void this.music.play().catch(() => undefined);
      return;
    }
    this.stopMusic();
    this.music = new Audio(source);
    this.music.loop = true;
    this.music.preload = 'none';
    this.applyMusicVolume();
    void this.music.play().catch(() => undefined);
  }

  stopMusic(): void {
    if (!this.music) return;
    this.music.pause();
    this.music.currentTime = 0;
    this.music = null;
  }

  pause(): void {
    this.pausedByApp = true;
    this.music?.pause();
    if (this.context?.state === 'running') void this.context.suspend();
  }

  resume(): void {
    this.pausedByApp = false;
    if (!this.settings.muted && this.music?.paused) void this.music.play().catch(() => undefined);
    if (this.context?.state === 'suspended') void this.context.resume().catch(() => undefined);
  }

  play(effect: 'tap' | 'open' | 'blocked' | 'success' | 'save' = 'tap'): void {
    if (this.settings.muted || this.settings.effectsVolume <= 0 || this.pausedByApp) return;
    const context = this.getContext();
    if (!context) return;
    const notes = effect === 'success' ? [523.25, 659.25, 783.99] :
      effect === 'open' ? [392, 587.33] :
      effect === 'blocked' ? [185] :
      effect === 'save' ? [740, 880] : [660];
    const now = context.currentTime;
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = now + index * 0.075;
      oscillator.type = effect === 'blocked' ? 'triangle' : 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      const peak = (effect === 'blocked' ? 0.035 : 0.022) * this.settings.effectsVolume;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.21);
    });
  }

  private getContext(): AudioContext | null {
    try {
      this.context ??= new AudioContext();
      if (this.context.state === 'suspended') void this.context.resume().catch(() => undefined);
      return this.context;
    } catch {
      return null;
    }
  }

  private applyMusicVolume(): void {
    if (this.music) this.music.volume = this.settings.muted ? 0 : this.settings.musicVolume;
  }

  private persist(): void {
    storage.set('audio', this.settings);
  }

  private clamp(value: number): number {
    return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  }
}

export const audio = new AudioManager();