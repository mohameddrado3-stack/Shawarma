import type { GameId } from '../data/games';
import type { MemoryMode } from '../games/memory-garden/types';

export type AppRoute =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'game'; gameId: GameId; stage?: number; mode?: MemoryMode }
  | { name: 'stages'; gameId: GameId; mode?: MemoryMode };

export class Router {
  private current: AppRoute = { name: 'home' };
  private readonly listeners = new Set<(route: AppRoute) => void>();

  getRoute(): AppRoute {
    return this.current;
  }

  navigate(route: AppRoute): void {
    this.current = route;
    this.listeners.forEach(listener => listener(route));
  }

  subscribe(listener: (route: AppRoute) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  home(): void {
    this.navigate({ name: 'home' });
  }
}
