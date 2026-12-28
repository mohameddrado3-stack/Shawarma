import { describe, expect, it } from 'vitest';
import { getMemoryGardenStageCount, getStagePageBounds, stagesPage } from '../../src/ui/pages/stages-page';
import { games } from '../../src/data/games';

describe('Stage list pagination', () => {
  it('renders large bonus stage ranges in pages of at most 100', () => {
    expect(getStagePageBounds(10_000, 0)).toEqual({
      page: 0, totalPages: 100, startStage: 1, endStage: 100
    });
    expect(getStagePageBounds(10_000, 99)).toEqual({
      page: 99, totalPages: 100, startStage: 9901, endStage: 10_000
    });
  });

  it('shows five world sections and all thirty base Memory Garden stages', () => {
    const game = games.find(item => item.id === 'memory-garden');
    expect(game).toBeDefined();
    expect(getMemoryGardenStageCount(1)).toBe(30);
    expect(getMemoryGardenStageCount(31)).toBe(31);
    expect(getMemoryGardenStageCount(100_001)).toBe(10_000);
    const page = stagesPage(game!, 'normal');
    expect(page).toContain('30 مرحلة + تحديات');
    expect(page.match(/data-play-memory-stage=/g)).toHaveLength(30);
    expect(page.match(/data-memory-world-divider/g)).toHaveLength(5);
    expect(page).toContain('خمس عوالم');
  });

  it('shows five world sections and all thirty base Memory Garden stages', () => {
    const game = games.find(item => item.id === 'memory-garden');
    expect(game).toBeDefined();
    expect(getMemoryGardenStageCount(1)).toBe(30);
    expect(getMemoryGardenStageCount(31)).toBe(31);
    expect(getMemoryGardenStageCount(100_001)).toBe(10_000);
    const page = stagesPage(game!, 'normal');
    expect(page).toContain('30 مرحلة + تحديات');
    expect(page.match(/data-play-memory-stage=/g)).toHaveLength(30);
    expect(page.match(/data-memory-world-divider/g)).toHaveLength(5);
    expect(page).toContain('خمس عوالم');
  });

  it('clamps invalid page requests and handles empty or short games', () => {
    expect(getStagePageBounds(18, 99)).toEqual({
      page: 0, totalPages: 1, startStage: 1, endStage: 18
    });
    expect(getStagePageBounds(0, 0)).toEqual({
      page: 0, totalPages: 1, startStage: 0, endStage: 0
    });
    expect(getStagePageBounds(250, -5).startStage).toBe(1);
  });
});
