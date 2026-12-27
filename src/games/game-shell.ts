import type { GameInfo } from '../data/games';

/**
 * Shared game entry contract. Individual games implement this interface in
 * their own feature folders when their development phase begins.
 */
export interface GameRuntime {
  mount(container: HTMLElement, game: GameInfo, onHome: () => void): void;
  destroy(): void;
}
