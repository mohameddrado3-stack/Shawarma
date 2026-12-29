import { describe, expect, it } from 'vitest';
import { games } from '../../src/data/games';
import { progress } from '../../src/core/progress-manager';
import { gamePage } from '../../src/ui/pages/game-page';

describe('Game landing navigation', () => {
  it('provides a continue action for Memory Garden using the last unlocked stage', () => {
    const game = games.find(item => item.id === 'memory-garden');
    expect(game).toBeDefined();
    const unlocked = progress.getGame('memory-garden').unlockedStage;
    const markup = gamePage(game!);
    expect(markup).toContain('data-memory-mode-select="normal"');
    expect(markup).toContain('data-memory-mode-select="timed"');
    expect(markup).toContain('data-memory-continue-stage="' + Math.min(unlocked, 10_000) + '"');
    expect(markup).toContain('data-memory-continue-mode=');
  });

  it('keeps puzzle stages accessible from each new game landing page', () => {
    for (const id of ['code-breaker', 'spot-difference', 'word-scramble'] as const) {
      const game = games.find(item => item.id === id);
      expect(game).toBeDefined();
      const markup = gamePage(game!);
      expect(markup).toContain('data-open-stages');
      expect(markup).toContain('data-play-game-stage=');
    }
  });
});
