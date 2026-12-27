import type { BrushSettings, BrushTool } from './types';

export interface BrushStyle {
  color: string;
  width: number;
  opacity: number;
  composite: GlobalCompositeOperation;
  shadowBlur: number;
}

export const BRUSH_PRESETS: Array<{ id: BrushTool; label: string; description: string }> = [
  { id: 'pencil', label: 'قلم رصاص', description: 'خط واضح ورفيع' },
  { id: 'soft-brush', label: 'فرشاة ناعمة', description: 'حواف ناعمة' },
  { id: 'thick-brush', label: 'فرشاة سميكة', description: 'خط عريض' },
  { id: 'eraser', label: 'ممحاة', description: 'مسح من الطبقة الحالية' }
];

export function defaultBrushSettings(): BrushSettings {
  return {
    tool: 'pencil',
    color: '#303044',
    size: 5,
    opacity: 1
  };
}

export function createBrushStyle(settings: BrushSettings): BrushStyle {
  const size = Math.min(96, Math.max(1, settings.size));
  const opacity = Math.min(1, Math.max(0, settings.opacity));
  switch (settings.tool) {
    case 'pencil':
      return { color: settings.color, width: Math.max(1, size * 0.42), opacity, composite: 'source-over', shadowBlur: 0 };
    case 'soft-brush':
      return { color: settings.color, width: size, opacity: opacity * 0.72, composite: 'source-over', shadowBlur: size * 0.32 };
    case 'thick-brush':
      return { color: settings.color, width: size * 1.55, opacity, composite: 'source-over', shadowBlur: 0 };
    case 'eraser':
      return { color: '#000000', width: size * 1.5, opacity: 1, composite: 'destination-out', shadowBlur: 0 };
  }
}

export function normalizeBrushSettings(settings: Partial<BrushSettings>): BrushSettings {
  const fallback = defaultBrushSettings();
  const validTools: BrushTool[] = ['pencil', 'soft-brush', 'thick-brush', 'eraser'];
  return {
    tool: settings.tool && validTools.includes(settings.tool) ? settings.tool : fallback.tool,
    color: typeof settings.color === 'string' && /^#[0-9a-f]{6}$/i.test(settings.color) ? settings.color : fallback.color,
    size: typeof settings.size === 'number' && Number.isFinite(settings.size)
      ? Math.min(96, Math.max(1, settings.size))
      : fallback.size,
    opacity: typeof settings.opacity === 'number' && Number.isFinite(settings.opacity)
      ? Math.min(1, Math.max(0, settings.opacity))
      : fallback.opacity
  };
}
