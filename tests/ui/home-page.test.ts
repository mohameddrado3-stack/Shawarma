import { describe, expect, it } from 'vitest';
import { homePage } from '../../src/ui/pages/home-page';
import { splashPage } from '../../src/ui/pages/splash-page';

describe('clean white app identity', () => {
  it('renders the four games without village, snow, or winter artwork', () => {
    const markup = homePage();
    expect(markup).toContain('modern-home');
    expect((markup.match(/data-open-game=/g) ?? [])).toHaveLength(4);
    expect(markup).not.toContain('winter-world');
    expect(markup).not.toContain('data-winter-snow');
    expect(markup).not.toContain('قرية');
    expect(markup).not.toContain('مملكة جليدية');
  });

  it('uses a short clean splash with no village or endless fake progress copy', () => {
    const markup = splashPage();
    expect(markup).toContain('clean-splash');
    expect(markup).toContain('أربع ألعاب مختلفة');
    expect(markup).not.toContain('winter-world');
    expect(markup).not.toContain('قرية');
  });
});
