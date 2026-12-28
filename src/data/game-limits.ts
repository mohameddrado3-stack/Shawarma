import type { GameId } from './games';

/** Single source of truth for playable stage bounds across routes, progress and game data. */
export const GAME_STAGE_LIMITS = {
  'art-studio': 20,
  'ball-sort': 100,
  'memory-garden': 10_000,
  'arrow-puzzle': 20
} satisfies Record<GameId, number>;
