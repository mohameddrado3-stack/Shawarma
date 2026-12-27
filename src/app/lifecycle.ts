export type AppLifecycleEvent = 'active' | 'inactive' | 'resume' | 'pause';

export class AppLifecycle {
  private readonly listeners = new Set<(event: AppLifecycleEvent) => void>();
  private active = !document.hidden;
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('pagehide', this.onPageHide);
    window.addEventListener('pageshow', this.onPageShow);
  }

  stop(): void {
    if (!this.started) return;
    this.started = false;
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('pagehide', this.onPageHide);
    window.removeEventListener('pageshow', this.onPageShow);
    this.listeners.clear();
  }

  subscribe(listener: (event: AppLifecycleEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  isActive(): boolean {
    return this.active;
  }

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) this.setInactive();
    else this.setActive();
  };

  private readonly onPageHide = (): void => this.setInactive();
  private readonly onPageShow = (): void => {
    if (!document.hidden) this.setActive();
  };

  private setInactive(): void {
    if (!this.active) return;
    this.active = false;
    this.emit('inactive');
    this.emit('pause');
  }

  private setActive(): void {
    if (this.active) return;
    this.active = true;
    this.emit('active');
    this.emit('resume');
  }

  private emit(event: AppLifecycleEvent): void {
    this.listeners.forEach(listener => listener(event));
  }
}

export const lifecycle = new AppLifecycle();