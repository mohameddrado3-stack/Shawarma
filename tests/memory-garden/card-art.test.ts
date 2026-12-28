import { describe, expect, it } from 'vitest';
import { memoryCardArt } from '../../src/games/memory-garden/card-art';
import { MEMORY_SYMBOLS } from '../../src/games/memory-garden/level-data';

describe('Memory Garden card artwork', () => {
  it('renders a local SVG illustration for every game symbol', () => {
    expect(MEMORY_SYMBOLS).toHaveLength(20);
    for (const symbol of MEMORY_SYMBOLS) {
      const svg = memoryCardArt(symbol);
      expect(svg).toMatch(/^<svg viewBox="0 0 120 120"/);
      expect(svg).toContain('</svg>');
      expect(svg).not.toContain('undefined');
    }
  });

  it('uses a safe SVG fallback for unknown symbols', () => {
    expect(memoryCardArt('not-a-real-symbol')).toContain('<svg');
    expect(memoryCardArt('not-a-real-symbol')).toContain('</svg>');
  });
});
