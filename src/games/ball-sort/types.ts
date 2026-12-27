export type Tube = number[];
export type TubeState = Tube[];

export interface BallSortMove {
  from: number;
  to: number;
  color: number;
}

export interface BallSortLevel {
  id: number;
  colors: number;
  capacity: number;
  tubes: TubeState;
  solution: BallSortMove[];
  solutionLength: number;
  difficultyBand: number;
  seed: number;
  verification: {
    method: string;
    legalMovesReplayed: number;
    solvedStateConfirmed: boolean;
  };
}

export interface BallSortSession {
  levelId: number;
  tubes: TubeState;
  movesCount: number;
  hintsRemaining: number;
  undosRemaining: number;
  extraTubeRemaining: number;
  history: Array<{ tubes: TubeState; movesCount: number }>;
  complete: boolean;
}

export type MoveValidation =
  | { valid: true; color: number }
  | { valid: false; reason: 'same-tube' | 'empty-source' | 'full-target' | 'different-color' | 'invalid-index' };

