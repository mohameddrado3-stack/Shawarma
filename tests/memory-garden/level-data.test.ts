import { describe, expect, it } from 'vitest';
import {
  getMemoryGardenLevel,
  getMemoryPairCount,
  MEMORY_AUDIT_STAGE_COUNT,
  MEMORY_BASE_STAGE_COUNT,
  MEMORY_STAGE_DEFINITIONS,
  MEMORY_SYMBOLS,
  MEMORY_WORLDS,
  validateMemoryGardenLevel,
  validateMemoryGardenStages
} from '../../src/games/memory-garden/level-data';

describe('Memory Garden authored worlds and stages', () => {
  it('defines five themed worlds with six independently authored stages each', () => {
    expect(MEMORY_WORLDS).toHaveLength(5);
    expect(MEMORY_BASE_STAGE_COUNT).toBe(30);
    expect(MEMORY_STAGE_DEFINITIONS).toHaveLength(30);

    for (let worldIndex = 0; worldIndex < 5; worldIndex++) {
      const stages = MEMORY_STAGE_DEFINITIONS.filter(stage => stage.worldId === worldIndex + 1);
      expect(stages).toHaveLength(6);
      expect(stages.map(stage => stage.id)).toEqual(
        Array.from({ length: 6 }, (_, index) => worldIndex * 6 + index + 1)
      );
      expect(new Set(stages.map(stage => stage.worldName)).size).toBe(1);
      expect(new Set(stages.map(stage => stage.theme)).size).toBe(1);
    }
  });

  it('ramps from four to twelve pairs across the first eighteen stages', () => {
    for (let stage = 1; stage <= 18; stage++) {
      expect(getMemoryPairCount(stage)).toBe(Math.min(12, 4 + Math.floor((stage - 1) / 2)));
    }
    for (let stage = 19; stage <= 30; stage++) expect(getMemoryPairCount(stage)).toBe(12);
  });

  it('uses six layout variants and preserves authored identity on every level', () => {
    const layouts = new Set<number>();
    for (let stage = 1; stage <= MEMORY_BASE_STAGE_COUNT; stage++) {
      const level = getMemoryGardenLevel(stage);
      const definition = MEMORY_STAGE_DEFINITIONS[stage - 1]!;
      expect(level.id).toBe(stage);
      expect(level.stageName).toBe(definition.stageName);
      expect(level.worldName).toBe(definition.worldName);
      expect(level.worldSubtitle).toBe(definition.worldSubtitle);
      expect(level.worldId).toBe(definition.worldId);
      expect(level.theme).toBe(definition.theme);
      expect(level.isWorldFinal).toBe(stage % 6 === 0);
      layouts.add(level.layoutVariant);
      expect(level.cards).toHaveLength(level.pairCount * 2);
      expect(new Set(level.cards.map(card => card.id)).size).toBe(level.cards.length);
      expect(new Set(level.cards.map(card => card.pairId)).size).toBe(level.pairCount);
      expect(new Set(level.cards.map(card => card.symbol)).size).toBe(level.pairCount);
      expect(level.cards.every(card => MEMORY_SYMBOLS.includes(card.symbol as typeof MEMORY_SYMBOLS[number]))).toBe(true);
      expect(validateMemoryGardenLevel(level)).toEqual([]);
    }
    expect(layouts).toEqual(new Set([0, 1, 2, 3, 4, 5]));
  });

  it('uses a twelve-symbol deck curated for each world after the learning ramp', () => {
    for (const world of MEMORY_WORLDS) {
      expect(world.symbols).toHaveLength(12);
      expect(new Set(world.symbols).size).toBe(12);
    }
    for (let stage = 19; stage <= 30; stage++) {
      const level = getMemoryGardenLevel(stage);
      const world = MEMORY_WORLDS.find(item => item.id === level.worldId);
      expect(world).toBeDefined();
      expect(level.cards.every(card => world!.symbols.includes(card.symbol))).toBe(true);
    }
  });

  it('keeps every stage deterministic and distinct, including bonus stages', () => {
    const signatures = new Set<string>();
    for (let stage = 1; stage <= MEMORY_AUDIT_STAGE_COUNT; stage++) {
      const first = getMemoryGardenLevel(stage);
      expect(getMemoryGardenLevel(stage)).toEqual(first);
      signatures.add(first.cards.map(card => `${card.pairId}:${card.symbol}`).join('|'));
    }
    expect(signatures.size).toBe(MEMORY_AUDIT_STAGE_COUNT);
    expect(validateMemoryGardenStages()).toEqual([]);
    expect(getMemoryGardenLevel(31).pairCount).toBe(12);
    expect(getMemoryGardenLevel(100).pairCount).toBe(12);
    expect(getMemoryGardenLevel(10_000).pairCount).toBe(12);
  });

  it('provides twenty original local symbols and rejects invalid stage numbers', () => {
    expect(MEMORY_SYMBOLS).toHaveLength(20);
    expect(() => getMemoryGardenLevel(0)).toThrow();
    expect(() => getMemoryGardenLevel(1.5)).toThrow();
    expect(() => getMemoryGardenLevel(10_001)).toThrow();
  });
});
