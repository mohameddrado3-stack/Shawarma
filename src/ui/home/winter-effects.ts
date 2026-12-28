interface SnowParticle {
  x: number; y: number; radius: number; speed: number; drift: number; opacity: number; phase: number;
}

export function getSnowParticleCount(viewportWidth: number): number {
  const safeWidth = Number.isFinite(viewportWidth) ? Math.max(0, viewportWidth) : 360;
  return Math.min(48, Math.max(18, Math.round(safeWidth / 10)));
}

/** Home-only snowfall with a capped canvas pool and lifecycle-aware scheduling. */
export class WinterHomeEffects {
  private canvas: HTMLCanvasElement | null = null;
  private context: CanvasRenderingContext2D | null = null;
  private motionQuery: MediaQueryList | null = null;
  private particles: SnowParticle[] = [];
  private width = 0;
  private height = 0;
  private pixelRatio = 1;
  private frameId = 0;
  private lastFrame = 0;
  private running = false;
  private reducedMotion = false;

  constructor(private readonly root: HTMLElement) {}

  start(): this {
    this.canvas = this.root.querySelector<HTMLCanvasElement>('[data-winter-snow]');
    if (!this.canvas) return this;
    this.context = this.canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!this.context) return this;

    this.motionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    this.reducedMotion = this.motionQuery?.matches ?? false;
    this.motionQuery?.addEventListener('change', this.onMotionChange);
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('pagehide', this.onPageHide);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.resize();
    if (this.reducedMotion) this.draw();
    else this.resume();
    return this;
  }

  pause(): void { this.stopLoop(); }

  resume(): void {
    if (this.reducedMotion || document.visibilityState === 'hidden') return;
    this.startLoop();
  }

  destroy(): void {
    this.stopLoop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pagehide', this.onPageHide);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.motionQuery?.removeEventListener('change', this.onMotionChange);
    this.motionQuery = null;
    this.context?.clearRect(0, 0, this.width, this.height);
    this.particles = [];
    this.context = null;
    this.canvas = null;
  }

  private readonly onResize = (): void => { this.resize(); this.draw(); };
  private readonly onPageHide = (): void => { this.stopLoop(); };
  private readonly onVisibilityChange = (): void => {
    if (document.visibilityState === 'hidden') this.stopLoop();
    else this.resume();
  };
  private readonly onMotionChange = (event: MediaQueryListEvent): void => {
    this.reducedMotion = event.matches;
    if (this.reducedMotion) { this.stopLoop(); this.draw(); }
    else this.resume();
  };

  private resize(): void {
    const canvas = this.canvas;
    const context = this.context;
    if (!canvas || !context) return;
    this.width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 360);
    this.height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 640);
    this.pixelRatio = Math.min(1.35, Math.max(1, window.devicePixelRatio || 1));
    canvas.width = Math.round(this.width * this.pixelRatio);
    canvas.height = Math.round(this.height * this.pixelRatio);
    context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    this.particles = Array.from({ length: getSnowParticleCount(this.width) }, () => this.createParticle(true));
  }

  private createParticle(randomY: boolean): SnowParticle {
    return {
      x: Math.random() * this.width, y: randomY ? Math.random() * this.height : -8,
      radius: 0.65 + Math.random() * 1.45, speed: 13 + Math.random() * 24,
      drift: -5 + Math.random() * 10, opacity: 0.26 + Math.random() * 0.48,
      phase: Math.random() * Math.PI * 2
    };
  }

  private startLoop(): void {
    if (this.running || this.reducedMotion || document.visibilityState === 'hidden' || !this.context) return;
    this.running = true;
    this.lastFrame = 0;
    this.frameId = window.requestAnimationFrame(this.frame);
  }

  private stopLoop(): void {
    this.running = false;
    if (this.frameId) window.cancelAnimationFrame(this.frameId);
    this.frameId = 0;
  }

  private readonly frame = (timestamp: number): void => {
    if (!this.running) return;
    this.frameId = window.requestAnimationFrame(this.frame);
    if (timestamp - this.lastFrame < 32) return;
    const delta = this.lastFrame === 0 ? 0 : Math.min(0.05, (timestamp - this.lastFrame) / 1000);
    this.lastFrame = timestamp;
    this.update(delta);
    this.draw();
  };

  private update(delta: number): void {
    for (const particle of this.particles) {
      particle.phase += delta * 0.75;
      particle.x += (particle.drift + Math.sin(particle.phase) * 4) * delta;
      particle.y += particle.speed * delta;
      if (particle.y > this.height + 8) { particle.y = -8; particle.x = Math.random() * this.width; }
      if (particle.x < -8) particle.x = this.width + 8;
      else if (particle.x > this.width + 8) particle.x = -8;
    }
  }

  private draw(): void {
    const context = this.context;
    if (!context) return;
    context.clearRect(0, 0, this.width, this.height);
    context.fillStyle = '#f3faff';
    for (const particle of this.particles) {
      context.globalAlpha = particle.opacity;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }
}