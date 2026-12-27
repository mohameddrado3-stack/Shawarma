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

  it('ignores invalid stage numbers', () => {
    const manager = new ProgressManager(new SafeStorage(createMemoryStorage()));
    manager.completeStage('memory-garden', 0, 3);
    expect(manager.getCompletedCount()).toBe(0);
  });
});