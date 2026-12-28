export interface ArtLevel {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  prompt: string;
  hint: string;
  suggestedColors: string[];
}

export type BrushTool = 'pen' | 'marker' | 'eraser';

export interface DrawingPoint {
  x: number;
  y: number;
}

export interface DrawingStroke {
  tool: BrushTool;
  color: string;
  size: number;
  points: DrawingPoint[];
}

export interface SavedArtwork {
  id: string;
  title: string;
  image: string;
  createdAt: number;
}

export interface ArtStudioState {
  completedLevels: string[];
  drafts: Record<string, DrawingStroke[]>;
  paperColors: Record<string, string>;
  savedArtworks: SavedArtwork[];
}
