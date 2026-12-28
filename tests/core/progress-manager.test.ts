import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { ProgressManager } from '../../src/core/progress-manager';

function createMemoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key: string) => values.get(key) ?? null,
    key: (index: number) => [...values.keys()][index] ?? null,
    removeItem: (key: string) => { values.delete(key); },
    setItem: (key: string, value: string) => { values.set(key, String(value)); }
  } as Storage;
}

describe('ProgressManager', () => {
  it('marks a game as visited and persists that state', () => {
    const store = new SafeStorage(createMemoryStorage());
    const manager = new ProgressManager(store);
    manager.markVisited('arrow-puzzle');

    expect(manager.getUnlockedCount()).toBe(1);
    expect(manager.getGame('arrow-puzzle').visited).toBe(true);
  });

  it('records completed stages, unlocks the next stage, and keeps the best stars', () => {
    const store = new SafeStorage(createMemoryStorage());
    const manager = new ProgressManager(store);
    manager.completeStage('ball-sort', 1, 2);
    manager.completeStage('ball-sort', 1, 1);
    manager.completeStage('ball-sort', 2, 3);

    const state = manager.getGame('ball-sort');
    expect(state.completedStages).toEqual([1, 2]);
    expect(state.unlockedStage).toBe(3);
    expect(state.bestStars['1']).toBe(2);
    expect(state.bestStars['2']).toBe(3);
    expect(manager.getCompletedCount()).toBe(2);
  });

  it('records completion without inventing a star rating when none is defined', () => {
    const store = new SafeStorage(createMemoryStorage());
    const manager = new ProgressManager(store);
    manager.completeStage('ball-sort', 1);
    const game = manager.getGame('ball-sort');
    expect(game.completedStages).toEqual([1]);
    expect(game.unlockedStage).toBe(2);
    expect(game.bestStars).toEqual({});
  });


  it('persists progress across manager instances and returns defensive copies', () => {
    const store = new SafeStorage(createMemoryStorage());
    const first = new ProgressManager(store);
    for (let stage = 1; stage <= 4; stage++) first.completeStage('memory-garden', stage, stage === 4 ? 3 : undefined);

    const restored = new ProgressManager(store);
    const snapshot = restored.getGame('memory-garden');
    expect(snapshot.completedStages).toEqual([1, 2, 3, 4]);
    expect(snapshot.unlockedStage).toBe(5);
    expect(snapshot.bestStars['4']).toBe(3);

    snapshot.completedStages.push(999);
    snapshot.bestStars['4'] = 1;
    expect(restored.getGame('memory-garden').completedStages).toEqual([1, 2, 3, 4]);
    expect(restored.getGame('memory-garden').bestStars['4']).toBe(3);
  });

  it('sanitizes corrupted progress records and ignores invalid star values', () => {
    const store = new SafeStorage(createMemoryStorage());
    store.set('progress', {
      schemaVersion: 1,
      games: {
        'ball-sort': {
          visited: true,
          unlockedStage: -5,
          completedStages: [1, 1, 0, -2, '4'],
          bestStars: { '1': 5, '2': 3, '4': 2, '-1': 1 }
        }
      }
    });

    const manager = new ProgressManager(store);
    const ballSort = manager.getGame('ball-sort');
    expect(ballSort.visited).toBe(true);
    expect(ballSort.unlockedStage).toBe(2);
    expect(ballSort.completedStages).toEqual([1]);
    expect(ballSort.bestStars).toEqual({});
    expect(manager.getGame('arrow-puzzle').completedStages).toEqual([]);
  });

  it('keeps bonus Memory Garden stages from inflating the finite base progress bar', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    for (let stage = 1; stage <= 20; stage++) manager.completeStage('art-studio', stage);
    for (let stage = 1; stage <= 100; stage++) manager.completeStage('ball-sort', stage);
    for (let stage = 1; stage <= 25; stage++) manager.completeStage('memory-garden', stage);
    for (let stage = 1; stage <= 20; stage++) manager.completeStage('arrow-puzzle', stage);

    expect(manager.getCompletedCount()).toBe(165);
    expect(manager.getBaseCompletedCount()).toBe(158);
    expect(manager.getBaseStageTargetCount()).toBe(158);
  });

  it('rejects skipped and out-of-range stages for fixed games', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    manager.completeStage('ball-sort', 2, 3);
    manager.completeStage('art-studio', 21, 3);
    manager.completeStage('arrow-puzzle', 21, 3);
    expect(manager.getGame('ball-sort').completedStages).toEqual([]);
    expect(manager.getGame('art-studio').completedStages).toEqual([]);
    expect(manager.getGame('arrow-puzzle').completedStages).toEqual([]);

    manager.completeStage('arrow-puzzle', 1, 2);
    manager.completeStage('arrow-puzzle', 2, 3);
    expect(manager.getGame('arrow-puzzle').completedStages).toEqual([1, 2]);
    expect(manager.getGame('arrow-puzzle').unlockedStage).toBe(3);
  });

  it('rebuilds the unlock pointer from contiguous valid completions', () => {
    const store = new SafeStorage(createMemoryStorage());
    store.set('progress', {
      schemaVersion: 1,
      games: {
        'arrow-puzzle': {
          visited: true,
          unlockedStage: 999999,
          completedStages: [1, 2, 21, 999999],
          bestStars: { '1': 2, '2': 3, '21': 3, '999999': 3 }
        }
      }
    });
    const manager = new ProgressManager(store);
    expect(manager.getGame('arrow-puzzle')).toEqual({
      visited: true,
      unlockedStage: 3,
      completedStages: [1, 2],
      bestStars: { '1': 2, '2': 3 }
    });
  });

  it('prunes completed stages and stars beyond the first unfinished stage', () => {
    const store = new SafeStorage(createMemoryStorage());
    store.set('progress', {
      schemaVersion: 1,
      games: {
        'arrow-puzzle': {
          visited: true,
          unlockedStage: 4,
          completedStages: [1, 3],
          bestStars: { '1': 2, '3': 3 }
        }
      }
    });

    const manager = new ProgressManager(store);
    expect(manager.getGame('arrow-puzzle')).toEqual({
      visited: true,
      unlockedStage: 2,
      completedStages: [1],
      bestStars: { '1': 2 }
    });
  });

  it('caps Memory Garden unlocks at one past the configured maximum', () => {
    const store = new SafeStorage(createMemoryStorage());
    store.set('progress', {
      schemaVersion: 1,
      games: {
        'memory-garden': {
          visited: true,
          unlockedStage: 10_000,
          completedStages: Array.from({ length: 9_999 }, (_, index) => index + 1),
          bestStars: {}
        }
      }
    });
    const manager = new ProgressManager(store);
    manager.completeStage('memory-garden', 10_000);
    manager.completeStage('memory-garden', 10_001);

    expect(manager.getGame('memory-garden').completedStages).toHaveLength(10_000);
    expect(manager.getGame('memory-garden').unlockedStage).toBe(10_001);
    expect(manager.getGame('memory-garden').completedStages.at(-1)).toBe(10_000);
  });

  it('ignores invalid stage numbers', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    manager.completeStage('memory-garden', 0, 3);
    expect(manager.getCompletedCount()).toBe(0);
  });
});