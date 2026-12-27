import type { GameId } from '../../data/games';

export type { GameId };
export type GameMode = 'free' | 'normal' | 'timed' | 'challenge';

export interface StageResult {
  stage: number;
  completedAt: number;
  stars: 1 | 2 | 3;
  moves?: number;
  elapsedMs?: number;
}

export interface Disposable {
  destroy(): void;
}
