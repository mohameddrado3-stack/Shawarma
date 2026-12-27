import { describe, expect, it } from 'vitest';
import { hexToRgba, normalizeHex, rgbaToHex } from '../../src/games/art-studio/color-picker';

describe('Art Studio color picker', () => {
  it('normalizes short and full hexadecimal colors', () => {
    expect(normalizeHex('#AbC')).toBe('#aabbcc');
    expect(normalizeHex('#12ABEF')).toBe('#12abef');
  });

  it('rejects invalid hexadecimal values', () => {
    expect(() => normalizeHex('red')).toThrow();
    expect(() => normalizeHex('#12345')).toThrow();
  });

  it('converts HEX to RGBA while clamping opacity', () => {
    expect(hexToRgba('#336699', 2)).toEqual({ r: 51, g: 102, b: 153, a: 1 });
    expect(hexToRgba('#000000', -1).a).toBe(0);
  });

  it('converts RGB channel values back to a HEX color', () => {
    expect(rgbaToHex({ r: 51, g: 102, b: 153, a: 1 })).toBe('#336699');
    expect(rgbaToHex({ r: 999, g: -10, b: 12.4, a: 1 })).toBe('#ff000c');
  });
});