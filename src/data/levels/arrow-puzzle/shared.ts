import type { Point2D } from '../../../shared/math/geometry';
import type { ArrowDirection, ArrowPuzzleLevel, ArrowPuzzleDifficulty } from '../../../games/arrow-puzzle/types';

export interface ArrowPathDefinition {
  direction: ArrowDirection;
  points: ReadonlyArray<Readonly<Point2D>>;
  color?: string;
  width?: number;
}

export interface ArrowPuzzleLevelDefinition {
  id: number;
  chapter: string;
  title: string;
  difficulty: ArrowPuzzleDifficulty;
  accent: string;
  arrows: ReadonlyArray<ArrowPathDefinition>;
}

const PALETTE = ['#f5c77f', '#ef9db8', '#82d5cf', '#b9a3e8', '#b9d8f0', '#e7a77b', '#9acb9d', '#e6d28b'] as const;

export function defineArrowPuzzleLevel(definition: ArrowPuzzleLevelDefinition): ArrowPuzzleLevel {
  return {
    id: definition.id, boardWidth: 100, boardHeight: 100, layoutVariant: definition.id - 1,
    chapter: definition.chapter, title: definition.title, difficulty: definition.difficulty, accent: definition.accent,
    arrows: definition.arrows.map((arrow, index) => ({
      id: index + 1, direction: arrow.direction,
      points: arrow.points.map(point => ({ x: point.x, y: point.y })),
      color: arrow.color ?? PALETTE[(definition.id * 3 + index) % PALETTE.length]!,
      width: arrow.width ?? 3.2
    }))
  };
}
