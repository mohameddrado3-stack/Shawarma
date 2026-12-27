import { describe, expect, it } from 'vitest';
import {
  createBrushStyle,
  defaultBrushSettings,
  normalizeBrushSettings
} from '../../src/games/art-studio/brush-tools';

describe('Art Studio brush tools', () => {
  it('starts with a usable pencil configuration', () => {
    expect(defaultBrushSettings()).toEqual({
      tool: 'pencil',
      color: '#303044',
      size: 5,
      opacity: 1
    });
  });

  it('uses eraser compositing for the eraser tool', () => {
    const style = createBrushStyle({
      tool: 'eraser',
      color: '#ff0000',
      size: 10,
      opacity: 0.4
    });
    expect(style.composite).toBe('destination-out');
    expect(style.width).toBeGreaterThan(10);
    expect(style.opacity).toBe(1);
  });

  it('normalizes invalid and out-of-range brush settings', () => {
    expect(normalizeBrushSettings({
      tool: 'unknown' as never,
      color: 'red',
      size: 1000,
      opacity: -4
    })).toEqual({
      tool: 'pencil',
      color: '#303044',
      size: 96,
      opacity: 0
    });
  });

  it('keeps a valid color and clamps brush size and opacity', () => {
    expect(normalizeBrushSettings({
      tool: 'soft-brush',
      color: '#aabbcc',
      size: 0,
      opacity: 2
    })).toEqual({
      tool: 'soft-brush',
      color: '#aabbcc',
      size: 1,
      opacity: 1
    });
  });
});