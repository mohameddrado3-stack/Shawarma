export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function normalizeHex(value: string): string {
  const trimmed = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    return '#' + trimmed.slice(1).split('').map(char => char + char).join('').toLowerCase();
  }
  throw new Error('لون HEX غير صالح');
}

export function hexToRgba(hex: string, alpha = 1): RgbaColor {
  const normalized = normalizeHex(hex);
  const value = normalized.slice(1);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
    a: Math.min(1, Math.max(0, Number.isFinite(alpha) ? alpha : 1))
  };
}

export function rgbaToHex(color: RgbaColor): string {
  const parts = [color.r, color.g, color.b].map(value =>
    Math.min(255, Math.max(0, Math.round(value))).toString(16).padStart(2, '0')
  );
  return '#' + parts.join('');
}

export function sampleCanvasColor(
  context: CanvasRenderingContext2D,
  x: number,
  y: number
): string | null {
  const px = Math.floor(x);
  const py = Math.floor(y);
  if (px < 0 || py < 0 || px >= context.canvas.width || py >= context.canvas.height) return null;
  const pixel = context.getImageData(px, py, 1, 1).data;
  if (pixel[3] === 0) return null;
  return rgbaToHex({ r: pixel[0] ?? 0, g: pixel[1] ?? 0, b: pixel[2] ?? 0, a: (pixel[3] ?? 255) / 255 });
}

export const ART_PALETTE = [
  '#303044', '#5e5b81', '#8f83af', '#c8a8cc', '#f0a9c2',
  '#d96f95', '#f2b3a4', '#f4c98c', '#f3e6c8', '#8abbb3',
  '#5c9e9a', '#7e9cce', '#b4c8ec', '#9caa7b', '#6d7f59',
  '#ffffff', '#d6d6dc', '#888895', '#42424d', '#171722'
] as const;
