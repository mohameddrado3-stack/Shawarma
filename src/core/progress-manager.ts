import { storage, type SafeStorage } from './storage';
import type { GameId } from '../data/games';

export interface GameProgress {
  visited: boolean;
  unlockedStage: number;
  completedStages: number[];
  bestStars: Record<string, number>;
}
export interface ProgressState {
  schemaVersion: 1;
  games: Record<GameId, GameProgress>;
}
const GAME_IDS: GameId[] = ['art-studio', 'ball-sort', 'memory-garden', 'arrow-puzzle'];
const freshGameProgress = (): GameProgress => ({ visited: false, unlockedStage: 1, completedStages: [], bestStars: {} });
const freshState = (): ProgressState => ({
  schemaVersion: 1,
  games: Object.fromEntries(GAME_IDS.map(id => [id, freshGameProgress()])) as Record<GameId, GameProgress>
});

function normalizeProgress(value: unknown): ProgressState {
  const fallback = freshState();
  if (!value || typeof value !== 'object') return fallback;
  const candidate = value as Partial<ProgressState>;
  if (candidate.schemaVersion !== 1 || !candidate.games) return fallback;
  for (const id of GAME_IDS) {
    const game = candidate.games[id] as Partial<GameProgress> | undefined;
    if (!game || !Number.isInteger(game.unlockedStage) || !Array.isArray(game.completedStages)) {
      fallback.games[id] = freshGameProgress();
      continue;
    }
    const completedStages = game.completedStages.filter(Number.isInteger).filter((n) => n > 0);
    fallback.games[id] = {
      visited: Boolean(game.visited) || completedStages.length > 0,
      unlockedStage: Math.max(1, game.unlockedStage ?? 1),
      completedStages,
      bestStars: game.bestStars && typeof game.bestStars === 'object' ? game.bestStars : {}
    };
  }
  return fallback;
}

export class ProgressManager {
  private state: ProgressState;

  constructor(private readonly store: Pick<SafeStorage, 'get' | 'set'> = storage) {
    this.state = normalizeProgress(this.store.get<unknown>('progress', null));
  }

  getGame(id: GameId): GameProgress {
    return structuredClone(this.state.games[id]);
  }

  getCompletedCount(): number {
    return GAME_IDS.reduce((sum, id) => sum + this.state.games[id].completedStages.length, 0);
  }

  getUnlockedCount(): number {
    return GAME_IDS.filter(id => this.state.games[id].visited).length;
  }

  markVisited(id: GameId): void {
    if (this.state.games[id].visited) return;
    this.state.games[id].visited = true;
    this.persist();
  }

  completeStage(id: GameId, stage: number, stars: number): void {
    if (!Number.isInteger(stage) || stage < 1) return;
    const game = this.state.games[id];
    game.visited = true;
    if (!game.completedStages.includes(stage)) game.completedStages.push(stage);
    game.completedStages.sort((a, b) => a - b);
    game.unlockedStage = Math.max(game.unlockedStage, stage + 1);
    const key = String(stage);
    game.bestStars[key] = Math.max(game.bestStars[key] ?? 0, Math.min(3, Math.max(1, Math.trunc(stars))));
    this.persist();
  }

  private persist(): void {
    this.store.set('progress', this.state);
  }
}

export const progress = new ProgressManager();