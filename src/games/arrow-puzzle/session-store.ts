import { storage, type SafeStorage } from '../../core/storage';
import { getAvailableArrowIds } from './collision-engine';
import { ARROW_TOOL_USES } from './tool-config';
import type { ArrowPuzzleLevel, ArrowSession } from './types';

const SESSION_PREFIX = 'arrow-puzzle:session:';

export function createArrowSession(level: ArrowPuzzleLevel): ArrowSession {
  return {
    schemaVersion: 1,
    stage: level.id,
    removedArrowIds: [],
    hearts: 3,
    hintsRemaining: ARROW_TOOL_USES,
    undosRemaining: ARROW_TOOL_USES,
    history: [],
    complete: false
  };
}

export function normalizeArrowSession(value: unknown, level: ArrowPuzzleLevel): ArrowSession {
  const fresh = createArrowSession(level);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fresh;
  const saved = value as Partial<ArrowSession>;
  if (saved.schemaVersion !== 1 || saved.stage !== level.id) return fresh;

  const validIds = new Set(level.arrows.map(arrow => arrow.id));
  const savedRemovedIds = new Set(
    Array.isArray(saved.removedArrowIds)
      ? saved.removedArrowIds.filter((id): id is number =>
          typeof id === 'number' && Number.isSafeInteger(id) && validIds.has(id))
      : []
  );
  const candidateHistory: unknown[] = Array.isArray(saved.history) ? saved.history : [];

  // History order is authoritative: each arrow must have been available when it left.
  // Stop at the first malformed or impossible entry. Never skip corruption and replay later items.
  const history: number[] = [];
  for (const candidateId of candidateHistory) {
    if (typeof candidateId !== 'number' || !Number.isSafeInteger(candidateId) || !validIds.has(candidateId)) break;
    const id = candidateId;
    if (!savedRemovedIds.has(id) || history.includes(id)) break;
    if (!getAvailableArrowIds(level, history).includes(id)) break;
    history.push(id);
  }

  const removedArrowIds = [...history];
  const hearts = typeof saved.hearts === 'number' && Number.isInteger(saved.hearts)
    ? Math.max(0, Math.min(3, saved.hearts))
    : 3;

  return {
    schemaVersion: 1,
    stage: level.id,
    removedArrowIds,
    hearts,
    hintsRemaining: typeof saved.hintsRemaining === 'number' && Number.isInteger(saved.hintsRemaining)
      ? Math.max(0, Math.min(ARROW_TOOL_USES, saved.hintsRemaining))
      : ARROW_TOOL_USES,
    undosRemaining: typeof saved.undosRemaining === 'number' && Number.isInteger(saved.undosRemaining)
      ? Math.max(0, Math.min(ARROW_TOOL_USES, saved.undosRemaining))
      : ARROW_TOOL_USES,
    history,
    complete: removedArrowIds.length === level.arrows.length
  };
}

export function loadArrowSession(level: ArrowPuzzleLevel, store: Pick<SafeStorage, 'get' | 'set'> = storage): ArrowSession {
  return normalizeArrowSession(store.get<unknown>(SESSION_PREFIX + level.id, null), level);
}

export function saveArrowSession(session: ArrowSession, store: Pick<SafeStorage, 'get' | 'set'> = storage): boolean {
  return store.set(SESSION_PREFIX + session.stage, session);
}
