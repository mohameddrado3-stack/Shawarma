import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';
import { getArrowPuzzleLevel } from '../../src/games/arrow-puzzle/level-data';
import { getAvailableArrowIds } from '../../src/games/arrow-puzzle/collision-engine';
import {
  createArrowSession,
  normalizeArrowSession,
  saveArrowSession,
  loadArrowSession
} from '../../src/games/arrow-puzzle/session-store';
import { resetArrowBoard, undoLastArrow } from '../../src/games/arrow-puzzle/undo-system';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => { data.delete(key); },
    setItem: (key: string, value: string) => { data.set(key, String(value)); }
  } as Storage;
}

function firstLegalArrow(levelNumber = 1) {
  const level = getArrowPuzzleLevel(levelNumber);
  const id = getAvailableArrowIds(level, [])[0];
  if (id === undefined) throw new Error('Test level must start with an available arrow.');
  return { level, id };
}

describe('Arrow Puzzle sessions and tools', () => {
  it('starts with three hearts and two uses of each tool', () => {
    const { level } = firstLegalArrow();
    const session = createArrowSession(level);
    expect(session.hearts).toBe(3);
    expect(session.hintsRemaining).toBe(2);
    expect(session.undosRemaining).toBe(2);
  });

  it('undoes one legally exited arrow without refunding hearts or tools', () => {
    const { level, id } = firstLegalArrow();
    const changed = {
      ...createArrowSession(level),
      removedArrowIds: [id],
      history: [id],
      hearts: 2,
      hintsRemaining: 1,
      undosRemaining: 2
    };
    const result = undoLastArrow(changed);
    expect(result.removedArrowIds).toEqual([]);
    expect(result.hearts).toBe(2);
    expect(result.hintsRemaining).toBe(1);
    expect(result.undosRemaining).toBe(1);
  });

  it('resets the board without replenishing tools or hearts', () => {
    const { level, id } = firstLegalArrow();
    const changed = {
      ...createArrowSession(level),
      removedArrowIds: [id],
      history: [id],
      hearts: 1,
      hintsRemaining: 0,
      undosRemaining: 1
    };
    const reset = resetArrowBoard(changed);
    expect(reset.removedArrowIds).toEqual([]);
    expect(reset.hearts).toBe(1);
    expect(reset.hintsRemaining).toBe(0);
    expect(reset.undosRemaining).toBe(1);
  });

  it('preserves zero hearts until an explicit retry creates a fresh session', () => {
    const { level, id } = firstLegalArrow();
    const changed = {
      ...createArrowSession(level),
      removedArrowIds: [id],
      history: [id],
      hearts: 0,
      hintsRemaining: 0,
      undosRemaining: 0
    };
    const restored = normalizeArrowSession(changed, level);
    expect(restored.hearts).toBe(0);
    expect(restored.removedArrowIds).toEqual([id]);
    const retry = createArrowSession(level);
    expect(retry.hearts).toBe(3);
    expect(retry.hintsRemaining).toBe(2);
    expect(retry.undosRemaining).toBe(2);
    expect(retry.removedArrowIds).toEqual([]);
  });

  it('validates inventory and restores only the legal history prefix', () => {
    const { level, id } = firstLegalArrow();
    const base = createArrowSession(level);
    const blockedId = level.arrows.find(arrow =>
      !getAvailableArrowIds(level, []).includes(arrow.id)
    )!.id;
    const restored = normalizeArrowSession({
      ...base,
      removedArrowIds: [id, id, blockedId, 999],
      hearts: 8,
      hintsRemaining: -1,
      undosRemaining: 3,
      history: [id, 999]
    }, level);

    expect(restored.removedArrowIds).toEqual([id]);
    expect(restored.hearts).toBe(3);
    expect(restored.hintsRemaining).toBe(0);
    expect(restored.undosRemaining).toBe(2);
    expect(restored.history).toEqual([id]);
    expect(restored.complete).toBe(false);
  });

  it('stops at a malformed history entry instead of skipping it', () => {
    const { level, id } = firstLegalArrow();
    const restored = normalizeArrowSession({
      ...createArrowSession(level),
      removedArrowIds: [id],
      history: [999, id]
    }, level);
    expect(restored.history).toEqual([]);
    expect(restored.removedArrowIds).toEqual([]);
  });

  it('does not restore removed-arrow ids that are absent from the saved history', () => {
    const { level, id } = firstLegalArrow();
    const restored = normalizeArrowSession({
      ...createArrowSession(level),
      removedArrowIds: [id],
      history: []
    }, level);
    expect(restored.removedArrowIds).toEqual([]);
    expect(restored.history).toEqual([]);
  });

  it('rejects an arrow that was blocked at the time it was supposedly removed', () => {
    const { level } = firstLegalArrow();
    const available = getAvailableArrowIds(level, []);
    const blocked = level.arrows.find(arrow => !available.includes(arrow.id))!;
    const restored = normalizeArrowSession({
      ...createArrowSession(level),
      removedArrowIds: [blocked.id],
      history: [blocked.id]
    }, level);
    expect(restored.removedArrowIds).toEqual([]);
    expect(restored.complete).toBe(false);
  });

  it('saves and restores a legal local session', () => {
    const store = new SafeStorage(memoryStorage());
    const { level, id } = firstLegalArrow(2);
    const session = {
      ...createArrowSession(level),
      removedArrowIds: [id],
      history: [id],
      hearts: 2
    };
    expect(saveArrowSession(session, store)).toBe(true);
    expect(loadArrowSession(level, store)).toEqual(session);
  });
});
