export type BallSortTheme = 'theme-rose' | 'theme-lagoon' | 'theme-citrus' | 'theme-orchid' | 'theme-sunset' | 'theme-meadow' | 'theme-night';

export interface BallSortColor {
  id: string;
  label: string;
  value: string;
}

export type BallSortMove = readonly [from: number, to: number];

export interface BallSortLevel {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  chapter: string;
  theme: BallSortTheme;
  colors: readonly BallSortColor[];
  /** Tube contents are stored from bottom to top. */
  tubes: readonly (readonly string[])[];
  /** A verified legal path from the supplied board to the sorted board; used by level tests. */
  solution: readonly BallSortMove[];
}

export interface BallSortProgress {
  unlockedLevel: number;
  completed: string[];
  bestMoves: Record<string, number>;
}
