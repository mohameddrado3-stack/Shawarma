import type { Point2D } from '../../shared/math/geometry';

export type ArrowDirection = 'up' | 'right' | 'down' | 'left';
export type ArrowPuzzleDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface ArrowEntity {
  id: number;
  points: Point2D[];
  direction: ArrowDirection;
  color: string;
  width: number;
}

export interface ArrowPuzzleLevel {
  id: number;
  boardWidth: number;
  boardHeight: number;
  arrows: ArrowEntity[];
  layoutVariant: number;
  chapter?: string;
  title?: string;
  difficulty?: ArrowPuzzleDifficulty;
  accent?: string;
}

export interface ArrowSession {
  schemaVersion: 1;
  stage: number;
  removedArrowIds: number[];
  hearts: number;
  hintsRemaining: number;
  undosRemaining: number;
  history: number[];
  complete: boolean;
}

export interface ArrowExitDecision {
  canExit: boolean;
  blockingArrowIds: number[];
}

export interface ArrowSolution {
  arrowIds: number[];
  exploredStates: number;
}
