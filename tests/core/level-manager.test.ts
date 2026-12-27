import { describe, expect, it } from 'vitest';
import { LevelManager } from '../../src/core/level-manager';

describe('LevelManager', () => {
  it('loads unique positive level ids', () => {
    const manager = new LevelManager([{ id: 1, data: 'one' }, { id: 2, data: 'two' }]);
    expect(manager.count).toBe(2);
    expect(manager.getLevel(2)).toBe('two');
  });

  it('rejects an empty level list', () => {
    expect(() => new LevelManager([])).toThrow('At least one level is required');
  });

  it('rejects duplicate or invalid level ids', () => {
    expect(() => new LevelManager([{ id: 1, data: 'a' }, { id: 1, data: 'b' }])).toThrow();
    expect(() => new LevelManager([{ id: 0, data: 'invalid' }])).toThrow();
  });

  it('keeps later levels locked until the previous level is completed', () => {
    const manager = new LevelManager([{ id: 1, data: 'a' }, { id: 2, data: 'b' }, { id: 3, data: 'c' }]);
    expect(manager.isUnlocked(1)).toBe(true);
    expect(manager.isUnlocked(2)).toBe(false);
    expect(manager.unlockNext(1)).toBe(2);
    expect(manager.isUnlocked(2)).toBe(true);
  });

  it('restores progress within the known level range', () => {
    const manager = new LevelManager([{ id: 1, data: 'a' }, { id: 2, data: 'b' }]);
    manager.restoreUnlocked(99);
    expect(manager.unlockedStage).toBe(3);
    expect(() => manager.restoreUnlocked(0)).toThrow();
  });
});