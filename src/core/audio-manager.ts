class AudioManager {
  private muted = false;
  private context: AudioContext | null = null;
  private getContext(): AudioContext | null {
    try { this.context ??= new AudioContext(); if (this.context.state === 'suspended') void this.context.resume(); return this.context; }
    catch { return null; }
  }
  play(kind: 'tap' | 'open' | 'blocked' | 'win' = 'tap'): void {
    if (this.muted) return;
    const ctx = this.getContext(); if (!ctx) return;
    const now = ctx.currentTime;
    const frequencies = kind === 'win' ? [523, 659, 784] : kind === 'open' ? [392, 587] : kind === 'blocked' ? [180] : [660];
    frequencies.forEach((frequency, index) => {
      const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      const start = now + index * 0.09;
      gain.gain.setValueAtTime(0.0001, start); gain.gain.exponentialRampToValueAtTime(kind === 'blocked' ? 0.045 : 0.025, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(start); oscillator.stop(start + 0.25);
    });
  }
  toggleMute(): boolean { this.muted = !this.muted; return this.muted; }
  pause(): void { if (this.context?.state === 'running') void this.context.suspend(); }
  resume(): void { if (!this.muted && this.context?.state === 'suspended') void this.context.resume(); }
}
export const audio = new AudioManager();