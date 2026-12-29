import { describe, expect, it } from 'vitest';
import { homePage } from '../../src/ui/pages/home-page';
import { splashPage } from '../../src/ui/pages/splash-page';

describe('Shawarma five-game identity', () => {
  it('renders each of the five approved games exactly once', () => {
    const markup = homePage();
    for (const id of ['art-studio', 'memory-garden', 'code-breaker', 'spot-difference', 'word-scramble']) {
      expect(markup).toContain('data-open-game="' + id + '"');
    }
    expect((markup.match(/data-open-game=/g) ?? [])).toHaveLength(5);
    expect(markup).not.toContain('arrow-puzzle');
    expect(markup).not.toContain('ball-sort');
    expect(markup).toContain('05');
  });

  it('uses the refreshed five-game splash identity', () => {
    const markup = splashPage();
    expect(markup).toContain('خمس تجارب');
    expect(markup).toContain('شاورما');
    expect(markup).not.toContain('لعبتين مختلفتين');
  });
});
