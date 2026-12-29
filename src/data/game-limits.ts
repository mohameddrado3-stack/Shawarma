import type { GameId } from './games';

/** Single source of truth for every shipped game's stage bounds. */
export const GAME_STAGE_LIMITS = {
  'art-studio': 20,
  'memory-garden': 10_000,
  'code-breaker': 100,
  'spot-difference': 60,
  'word-scramble': 100
} satisfies Record<GameId, number>;
