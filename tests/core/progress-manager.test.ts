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

describe('ProgressManager for the five active games', () => {
  it('marks any active game as visited and persists that state', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    manager.markVisited('code-breaker');
    expect(manager.getUnlockedCount()).toBe(1);
    expect(manager.getGame('code-breaker').visited).toBe(true);
  });

  it('records completed stages, unlocks the next stage, and keeps the best stars', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    manager.completeStage('spot-difference', 1, 2);
    manager.completeStage('spot-difference', 1, 1);
    manager.completeStage('spot-difference', 2, 3);
    const state = manager.getGame('spot-difference');
    expect(state.completedStages).toEqual([1, 2]);
    expect(state.unlockedStage).toBe(3);
    expect(state.bestStars['1']).toBe(2);
    expect(state.bestStars['2']).toBe(3);
    expect(manager.getCompletedCount()).toBe(2);
  });

  it('persists progress across manager instances and returns defensive copies', () => {
    const store = new SafeStorage(createMemoryStorage());
    const first = new ProgressManager(store);
    first.completeStage('word-scramble', 1, 3);
    first.completeStage('word-scramble', 2, 2);
    const restored = new ProgressManager(store);
    expect(restored.getGame('word-scramble').completedStages).toEqual([1, 2]);
    expect(restored.getGame('word-scramble').unlockedStage).toBe(3);
    const snapshot = restored.getGame('word-scramble');
    snapshot.completedStages.push(999);
    expect(restored.getGame('word-scramble').completedStages).toEqual([1, 2]);
  });

  it('ignores legacy records for retired games without damaging active-game progress', () => {
    const store = new SafeStorage(createMemoryStorage());
    store.set('progress', {
      schemaVersion: 1,
      games: {
        'ball-sort': { visited: true, unlockedStage: 2, completedStages: [1], bestStars: {} },
        'arrow-puzzle': { visited: true, unlockedStage: 2, completedStages: [1], bestStars: {} },
        'art-studio': { visited: true, unlockedStage: 2, completedStages: [1], bestStars: { '1': 2 } }
      }
    });
    const manager = new ProgressManager(store);
    expect(manager.getGame('art-studio').completedStages).toEqual([1]);
    expect(manager.getGame('code-breaker').completedStages).toEqual([]);
    expect(manager.getCompletedCount()).toBe(1);
  });

  it('keeps the finite progress bar independent from Memory Garden bonus stages', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    for (let stage = 1; stage <= 20; stage++) manager.completeStage('art-studio', stage);
    for (let stage = 1; stage <= 25; stage++) manager.completeStage('memory-garden', stage);
    for (let stage = 1; stage <= 5; stage++) manager.completeStage('code-breaker', stage);
    expect(manager.getCompletedCount()).toBe(50);
    expect(manager.getBaseCompletedCount()).toBe(43);
    expect(manager.getBaseStageTargetCount()).toBe(298);
  });

  it('rejects skipped stages, invalid bounds and non-contiguous progress', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    manager.completeStage('word-scramble', 2, 3);
    manager.completeStage('spot-difference', 61, 3);
    manager.completeStage('code-breaker', 101, 3);
    expect(manager.getGame('word-scramble').completedStages).toEqual([]);
    expect(manager.getGame('spot-difference').completedStages).toEqual([]);
    expect(manager.getGame('code-breaker').completedStages).toEqual([]);
    manager.completeStage('word-scramble', 1, 3);
    manager.completeStage('word-scramble', 2, 3);
    expect(manager.getGame('word-scramble').unlockedStage).toBe(3);
  });
});
