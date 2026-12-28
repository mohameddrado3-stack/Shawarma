export type MemoryMode = 'normal' | 'timed';
export type MemoryGardenTheme = 'meadow' | 'butterfly' | 'moonlit' | 'pond' | 'glasshouse';
export type MemoryGardenLayoutVariant = 0 | 1 | 2 | 3 | 4 | 5;
export interface MemoryGardenStageDefinition {
  id: number; stageName: string; worldId: number; worldName: string; worldSubtitle: string;
  theme: MemoryGardenTheme; pairCount: number; layoutVariant: MemoryGardenLayoutVariant;
  seed: number; isWorldFinal: boolean;
}
export interface MemoryWorldDefinition {
  id: number; name: string; subtitle: string; theme: MemoryGardenTheme;
  firstStage: number; lastStage: number; symbols: readonly string[];
}
export interface MemoryCard { id: number; pairId: number; symbol: string; }
export interface MemoryGardenLevel extends MemoryGardenStageDefinition { cards: MemoryCard[]; }
export interface MatchSnapshot {
  revealedIds: number[]; matchedPairIds: number[]; attempts: number;
  phase: 'ready' | 'one-open' | 'resolving' | 'complete';
}
export interface MemorySession {
  schemaVersion: 1; stage: number; mode: MemoryMode; matchedPairIds: number[]; revealedCardIds: number[];
  attempts: number; elapsedMs: number; timerStarted: boolean; hintsRemaining: number;
  quickPeeksRemaining: number; freezeTimeRemaining: number; freezeMs: number; complete: boolean; failed: boolean;
}
export interface MemoryBestRecord { stage: number; mode: MemoryMode; stars: 1 | 2 | 3; attempts: number; elapsedMs: number; }
