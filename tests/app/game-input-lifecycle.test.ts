import { describe, expect, it } from 'vitest';
import { BallSortGame } from '../../src/games/ball-sort/ball-sort';
import { ArrowPuzzleGame } from '../../src/games/arrow-puzzle/arrow-puzzle';
import { MemoryGardenGame } from '../../src/games/memory-garden/memory-garden';

describe('game input lifecycle guards', () => {
  it('Ball Sort ignores tube input while paused or disposed', () => {
    type Probe = {
      paused: boolean;
      disposed: boolean;
      isAnimating: boolean;
      selectedTube: number | null;
      session: { complete: boolean; tubes: number[][] };
      selectTube(index: number): void;
    };
    const game = Object.create(BallSortGame.prototype) as Probe;
    Object.assign(game, {
      paused: true,
      disposed: false,
      isAnimating: false,
      selectedTube: null,
      session: { complete: false, tubes: [[0], []] }
    });

    game.selectTube(0);
    expect(game.selectedTube).toBeNull();

    game.paused = false;
    game.disposed = true;
    game.selectTube(0);
    expect(game.selectedTube).toBeNull();
  });

  it('Arrow Puzzle ignores tools and retry while paused', () => {
    type Probe = {
      paused: boolean;
      disposed: boolean;
      isAnimating: boolean;
      hintTimer: number | null;
      session: {
        complete: boolean;
        hearts: number;
        hintsRemaining: number;
        undosRemaining: number;
        history: number[];
      };
      useHint(): void;
      useUndo(): void;
      resetBoard(): void;
      retryStage(): void;
    };
    const game = Object.create(ArrowPuzzleGame.prototype) as Probe;
    Object.assign(game, {
      paused: true,
      disposed: false,
      isAnimating: false,
      hintTimer: null,
      session: {
        complete: false,
        hearts: 0,
        hintsRemaining: 2,
        undosRemaining: 2,
        history: [1]
      }
    });

    game.useHint();
    game.useUndo();
    game.resetBoard();
    game.retryStage();

    expect(game.session).toEqual({
      complete: false,
      hearts: 0,
      hintsRemaining: 2,
      undosRemaining: 2,
      history: [1]
    });
  });

  it('Memory Garden reports paused and disposed sessions as input-locked', () => {
    type Probe = {
      paused: boolean;
      disposed: boolean;
      mismatchTimer: number | null;
      previewTimer: number | null;
      isInputLocked(): boolean;
    };
    const game = Object.create(MemoryGardenGame.prototype) as Probe;
    Object.assign(game, {
      paused: true,
      disposed: false,
      mismatchTimer: null,
      previewTimer: null
    });

    expect(game.isInputLocked()).toBe(true);
    game.paused = false;
    game.disposed = true;
    expect(game.isInputLocked()).toBe(true);
    game.disposed = false;
    expect(game.isInputLocked()).toBe(false);
  });
});
