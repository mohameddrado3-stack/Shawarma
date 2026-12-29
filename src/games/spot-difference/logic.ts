import { GAME_STAGE_LIMITS } from '../../data/game-limits';

export interface SpotDifferenceLevel {
  stage: number;
  theme: number;
  palette: number;
  differentObjects: number[];
  variations: number[];
}

export function createSpotDifferenceLevel(stage: number): SpotDifferenceLevel {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > GAME_STAGE_LIMITS['spot-difference']) {
    throw new RangeError('رقم مرحلة الاختلافات خارج الحدود.');
  }
  const unchangedObject = (stage - 1) % 6;
  return {
    stage,
    theme: (stage - 1) % 6,
    palette: Math.floor((stage - 1) / 6) % 10,
    differentObjects: Array.from({ length: 6 }, (_, index) => index).filter(index => index !== unchangedObject),
    variations: Array.from({ length: 6 }, (_, index) => (stage + index) % 5)
  };
}

export function validateSpotDifferenceLevel(level: SpotDifferenceLevel): string[] {
  const errors: string[] = [];
  if (!Number.isSafeInteger(level.stage) || level.stage < 1 || level.stage > GAME_STAGE_LIMITS['spot-difference']) errors.push('رقم المرحلة غير صحيح.');
  if (level.differentObjects.length !== 5 || new Set(level.differentObjects).size !== 5 || level.differentObjects.some(n => n < 0 || n > 5)) errors.push('لازم يبقى فيه 5 اختلافات مميزة.');
  if (level.variations.length !== 6 || level.variations.some(n => !Number.isInteger(n) || n < 0 || n > 4)) errors.push('نوع اختلاف غير معروف.');
  return errors;
}

export function isSpotDifferenceTarget(level: SpotDifferenceLevel, objectIndex: number): boolean {
  return level.differentObjects.includes(objectIndex);
}


const SCENES = [
  { sky: '#D9EFF0', ground: '#91C8A0', accent: '#F0C76E', objects: ['sun', 'tree', 'flower', 'house', 'bird', 'cloud'] },
  { sky: '#D8E5FA', ground: '#8DB7D0', accent: '#F4B7A2', objects: ['cloud', 'fish', 'sun', 'flower', 'tree', 'bird'] },
  { sky: '#F4E4C9', ground: '#B4C99B', accent: '#C98E6B', objects: ['house', 'tree', 'bird', 'flower', 'sun', 'cloud'] },
  { sky: '#D7E9E5', ground: '#9EB6D2', accent: '#B79EE6', objects: ['flower', 'cloud', 'house', 'fish', 'tree', 'sun'] },
  { sky: '#E8E0F2', ground: '#B0C6A0', accent: '#F2C66B', objects: ['bird', 'sun', 'tree', 'cloud', 'flower', 'house'] },
  { sky: '#CFE9EF', ground: '#C3B38F', accent: '#F19A9A', objects: ['fish', 'flower', 'cloud', 'bird', 'sun', 'tree'] }
] as const;

const SCENE_PALETTES = [
  { sky: '#D9EFF0', ground: '#91C8A0', accent: '#F0C76E' },
  { sky: '#D8E5FA', ground: '#8DB7D0', accent: '#F4B7A2' },
  { sky: '#F4E4C9', ground: '#B4C99B', accent: '#C98E6B' },
  { sky: '#D7E9E5', ground: '#9EB6D2', accent: '#B79EE6' },
  { sky: '#E8E0F2', ground: '#B0C6A0', accent: '#F2C66B' },
  { sky: '#CFE9EF', ground: '#C3B38F', accent: '#F19A9A' },
  { sky: '#F3DED5', ground: '#A6BFA8', accent: '#E5A85E' },
  { sky: '#D6E8E8', ground: '#9CB8A9', accent: '#E6A2A2' },
  { sky: '#E7E0D5', ground: '#9AAFC3', accent: '#DAAD69' },
  { sky: '#DDE1F4', ground: '#A7B995', accent: '#B494D1' }
] as const;

const OBJECT_POSITIONS = [[58, 82], [150, 76], [250, 88], [355, 78], [112, 185], [292, 184]] as const;

function objectDrawing(kind: string, color: string): string {
  switch (kind) {
    case 'sun':
      return '<g fill="' + color + '"><circle r="20"/><path d="M0-32v-8m0 80v-8m-32-32h-8m80 0h-8M-23-23l-6-6m58 58-6-6M23-23l6-6M-23 23l-6 6" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/></g>';
    case 'tree':
      return '<rect x="-7" y="2" width="14" height="31" rx="5" fill="#8B654E"/><circle cy="-7" r="24" fill="' + color + '"/><circle cx="-17" cy="5" r="13" fill="' + color + '"/><circle cx="17" cy="5" r="13" fill="' + color + '"/>';
    case 'flower':
      return '<g fill="' + color + '"><circle cy="-18" r="11"/><circle cx="17" cy="-5" r="11"/><circle cx="11" cy="15" r="11"/><circle cx="-11" cy="15" r="11"/><circle cx="-17" cy="-5" r="11"/><circle r="9" fill="#F3C66B"/></g><path d="M0 14v26m0-9-12-7m12 1 12-7" stroke="#49866B" stroke-width="5" fill="none" stroke-linecap="round"/>';
    case 'house':
      return '<path d="M-28-4 0-27 28-4v34h-56Z" fill="' + color + '"/><path d="M-34-4 0-32 34-4" fill="none" stroke="#855C4A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="-8" y="8" width="16" height="22" rx="3" fill="#F6E8C8"/><rect x="-22" y="2" width="10" height="10" rx="2" fill="#D9F1EC"/>';
    case 'cloud':
      return '<g fill="#FFFFFF"><circle cx="-17" cy="3" r="15"/><circle cy="-8" r="20"/><circle cx="19" cy="4" r="15"/><rect x="-26" y="2" width="52" height="17" rx="8"/></g><circle cx="25" cy="-22" r="4" fill="' + color + '"/>';
    case 'fish':
      return '<ellipse cx="-2" cy="0" rx="25" ry="16" fill="' + color + '"/><path d="m20 0 20-15v30Z" fill="#E78D80"/><circle cx="-13" cy="-4" r="3.5" fill="#26374B"/><path d="M-1-13v26m9-24v22" stroke="#FFFFFF" stroke-width="3" opacity=".75"/>';
    case 'bird':
      return '<path d="M-29 4Q-18-18 0 0Q18-18 29 4Q12 25-8 15Z" fill="' + color + '"/><circle cx="12" cy="-3" r="3" fill="#26374B"/><path d="m29 5 15 5-15 5" fill="#E7A76B"/>';
    default:
      return '<path d="M0-29 8-9 29-9 12 4 18 26 0 13-18 26-12 4-29-9-8-9Z" fill="' + color + '"/>';
  }
}

export function renderSpotPanel(level: SpotDifferenceLevel, right: boolean, found: Set<number>, hintTarget: number | null): string {
  const scene = SCENES[level.theme]!;
  const palette = SCENE_PALETTES[level.palette]!;
  const background = '<rect width="420" height="250" rx="22" fill="' + palette.sky + '"/><circle cx="345" cy="42" r="25" fill="#FFFFFF" opacity=".35"/><path d="M0 170Q90 132 170 170T340 160T420 164V250H0Z" fill="' + palette.ground + '"/><path d="M0 207Q100 190 205 212T420 205V250H0Z" fill="#FFFFFF" opacity=".13"/>';
  const items = scene.objects.map((kind, index) => {
    const [x, y] = OBJECT_POSITIONS[index]!;
    const differs = right && isSpotDifferenceTarget(level, index);
    const variation = level.variations[index] ?? 0;
    const fill = differs && variation === 0 ? '#ED786F' : differs && variation === 1 ? '#F1CE63' : differs && variation === 2 ? '#6CA9D9' : differs && variation === 3 ? '#A18ADB' : palette.accent;
    const scale = differs && variation === 1 ? 1.33 : 1;
    const rotate = differs && variation === 2 ? 34 : 0;
    const missing = differs && variation === 3;
    let drawing = missing ? '' : objectDrawing(kind, fill);
    if (differs && variation === 2) drawing += '<circle cx="24" cy="-19" r="6" fill="#ED786F" stroke="#FFFFFF" stroke-width="2"/>';
    if (differs && variation === 4) drawing += '<path d="m25-31 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#ED786F" stroke="#FFFFFF" stroke-width="2"/>'
    const mark = found.has(index) ? '<circle cx="' + x + '" cy="' + y + '" r="40" fill="#67C9A4" fill-opacity=".15" stroke="#258F75" stroke-width="4"/>' : hintTarget === index ? '<circle cx="' + x + '" cy="' + y + '" r="40" fill="none" stroke="#F0A94D" stroke-width="4" stroke-dasharray="7 5"/>' : '';
    const hotspot = '<circle data-action="spot" data-index="' + index + '" cx="' + x + '" cy="' + y + '" r="40" fill="transparent" style="cursor:pointer"/>';
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rotate + ') scale(' + scale + ')">' + drawing + '</g>' + mark + hotspot;
  }).join('');
  return '<svg viewBox="0 0 420 250" role="img" aria-label="' + (right ? 'الصورة التانية' : 'الصورة الأولى') + '">' + background + items + '</svg>';
}



export function calculateSpotDifferenceStars(misses: number, hintUsed: boolean): 1 | 2 | 3 {
  const safeMisses = Number.isSafeInteger(misses) ? Math.max(0, misses) : Number.MAX_SAFE_INTEGER;
  const base: 1 | 2 | 3 = safeMisses <= 1 ? 3 : safeMisses <= 4 ? 2 : 1;
  return hintUsed ? Math.max(1, base - 1) as 1 | 2 | 3 : base;
}
