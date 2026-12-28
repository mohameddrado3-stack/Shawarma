import { arrowShapesOverlap } from './geometry';
import { solveArrowPuzzle } from './solver';
import type { ArrowDirection, ArrowEntity, ArrowPuzzleLevel } from './types';

export const ARROW_BOARD_SIZE = 100;
export const ARROW_LEVEL_COUNT = 20;

interface ArrowBlueprint {
  points: Array<{ x: number; y: number }>;
  direction: ArrowDirection;
}

const PALETTE = ['#f5c77f', '#ef9db8', '#82d5cf', '#b9a3e8', '#b9d8f0', '#e7a77b', '#9acb9d', '#e6d28b'];

const LEVEL_BLUEPRINTS: ArrowBlueprint[][] = [
  // Family 1: a rising/falling chain with a delayed side branch.
  [
    { direction: 'right', points: [{x:14,y:29},{x:20,y:26},{x:28,y:34},{x:36,y:30}] },
    { direction: 'down', points: [{x:60,y:10},{x:57,y:21},{x:63,y:34},{x:60,y:45}] },
    { direction: 'right', points: [{x:39,y:60},{x:48,y:56},{x:64,y:64},{x:80,y:60}] },
    { direction: 'down', points: [{x:91,y:25},{x:87,y:40},{x:95,y:58},{x:91,y:80}] },
    { direction: 'up', points: [{x:19,y:91},{x:15,y:80},{x:22,y:73},{x:19,y:65}] }
  ],
  // Family 2: a rectangular pinwheel with a separate arrow trapped behind its lower arm.
  [
    { direction: 'right', points: [{x:12,y:28},{x:18,y:25},{x:27,y:31},{x:36,y:28}] },
    { direction: 'down', points: [{x:58,y:8},{x:55,y:18},{x:61,y:30},{x:58,y:44}] },
    { direction: 'left', points: [{x:90,y:60},{x:78,y:57},{x:66,y:63},{x:57,y:60}] },
    { direction: 'up', points: [{x:50,y:91},{x:47,y:79},{x:53,y:69},{x:50,y:62}] },
    { direction: 'left', points: [{x:92,y:84},{x:81,y:81},{x:69,y:87},{x:60,y:84}] }
  ],
  // Family 3: a six-arrow staircase with a long final dependency.
  [
    { direction: 'right', points: [{x:8,y:18},{x:14,y:15},{x:22,y:21},{x:30,y:18}] },
    { direction: 'down', points: [{x:48,y:6},{x:45,y:16},{x:51,y:26},{x:48,y:34}] },
    { direction: 'right', points: [{x:28,y:47},{x:38,y:44},{x:50,y:51},{x:63,y:47}] },
    { direction: 'down', points: [{x:80,y:16},{x:77,y:28},{x:83,y:43},{x:80,y:58}] },
    { direction: 'left', points: [{x:92,y:72},{x:81,y:69},{x:67,y:75},{x:55,y:72}] },
    { direction: 'down', points: [{x:16,y:50},{x:13,y:62},{x:19,y:75},{x:16,y:89}] }
  ],
  // Family 4: two independent chains that meet at different points on the board.
  [
    { direction: 'left', points: [{x:92,y:28},{x:85,y:25},{x:76,y:31},{x:68,y:28}] },
    { direction: 'up', points: [{x:50,y:42},{x:46,y:32},{x:53,y:23},{x:50,y:14}] },
    { direction: 'left', points: [{x:64,y:8},{x:55,y:5},{x:40,y:11},{x:25,y:8}] },
    { direction: 'right', points: [{x:8,y:55},{x:16,y:52},{x:25,y:58},{x:32,y:55}] },
    { direction: 'down', points: [{x:48,y:40},{x:54,y:50},{x:45,y:62},{x:48,y:75}] },
    { direction: 'right', points: [{x:26,y:88},{x:38,y:84},{x:53,y:92},{x:70,y:88}] }
  ],
  // Family 5: a dense seven-arrow fork; two paths must be cleared before the final exit.
  [
    { direction: 'left', points: [{x:94,y:27},{x:87,y:24},{x:78,y:30},{x:72,y:27}] },
    { direction: 'up', points: [{x:52,y:42},{x:48,y:33},{x:55,y:24},{x:52,y:18}] },
    { direction: 'left', points: [{x:64,y:10},{x:56,y:7},{x:42,y:13},{x:28,y:10}] },
    { direction: 'right', points: [{x:8,y:55},{x:16,y:52},{x:25,y:58},{x:32,y:55}] },
    { direction: 'down', points: [{x:48,y:40},{x:54,y:50},{x:45,y:62},{x:48,y:75}] },
    { direction: 'right', points: [{x:26,y:88},{x:38,y:84},{x:53,y:92},{x:70,y:88}] },
    { direction: 'down', points: [{x:15,y:8},{x:12,y:17},{x:18,y:28},{x:15,y:38}] }
  ]
];

function rotatePoint(point: { x: number; y: number }, rotation: number): { x: number; y: number } {
  switch (rotation) {
    case 1: return { x: ARROW_BOARD_SIZE - point.y, y: point.x };
    case 2: return { x: ARROW_BOARD_SIZE - point.x, y: ARROW_BOARD_SIZE - point.y };
    case 3: return { x: point.y, y: ARROW_BOARD_SIZE - point.x };
    default: return { ...point };
  }
}

function rotateDirection(direction: ArrowDirection, rotation: number): ArrowDirection {
  const order: ArrowDirection[] = ['up', 'right', 'down', 'left'];
  return order[(order.indexOf(direction) + rotation) % 4]!;
}

function makeArrow(id: number, blueprint: ArrowBlueprint, stage: number, rotation: number): ArrowEntity {
  return {
    id,
    points: blueprint.points.map(point => rotatePoint(point, rotation)),
    direction: rotateDirection(blueprint.direction, rotation),
    color: PALETTE[(stage + id * 3) % PALETTE.length]!,
    width: 3.2
  };
}

function createArrowStage(stage: number): ArrowPuzzleLevel {
  const family = Math.floor((stage - 1) / 4);
  const rotation = (stage - 1) % 4;
  const blueprint = LEVEL_BLUEPRINTS[family]!;
  return {
    id: stage,
    boardWidth: ARROW_BOARD_SIZE,
    boardHeight: ARROW_BOARD_SIZE,
    arrows: blueprint.map((item, index) => makeArrow(index + 1, item, stage, rotation)),
    layoutVariant: family
  };
}

export function validateArrowPuzzleLevel(level: ArrowPuzzleLevel): string[] {
  const errors: string[] = [];
  if (!Number.isSafeInteger(level.id) || level.id < 1 || level.id > ARROW_LEVEL_COUNT) errors.push('رقم مرحلة الأسهم غير صحيح.');
  if (level.boardWidth !== ARROW_BOARD_SIZE || level.boardHeight !== ARROW_BOARD_SIZE) errors.push('مقاس لوحة الأسهم غير مدعوم.');
  if (!Array.isArray(level.arrows) || level.arrows.length < 3 || level.arrows.length > 8) {
    errors.push('عدد الأسهم خارج الحدود المتوقعة.');
    return errors;
  }

  const ids = new Set<number>();
  for (const arrow of level.arrows) {
    if (!Number.isSafeInteger(arrow.id) || arrow.id < 1 || ids.has(arrow.id)) errors.push('معرّف سهم مكرر أو غير صحيح.');
    ids.add(arrow.id);
    if (!['up', 'right', 'down', 'left'].includes(arrow.direction)) errors.push('اتجاه سهم غير صحيح.');
    if (!Number.isFinite(arrow.width) || arrow.width <= 0 || arrow.width > 8) errors.push('عرض سهم غير صحيح.');
    if (!Array.isArray(arrow.points) || arrow.points.length < 2) {
      errors.push('مسار السهم لازم يحتوي نقطتين على الأقل.');
      continue;
    }
    for (const point of arrow.points) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.x > level.boardWidth || point.y < 0 || point.y > level.boardHeight) {
        errors.push('فيه نقطة مسار خارج حدود اللوحة.');
      }
    }
  }

  for (let i = 0; i < level.arrows.length; i++) {
    for (let j = i + 1; j < level.arrows.length; j++) {
      if (arrowShapesOverlap(level.arrows[i]!, level.arrows[j]!)) errors.push('فيه سهمين متداخلين قبل بداية المرحلة.');
    }
  }
  if (!solveArrowPuzzle(level)) errors.push('المرحلة مفيش لها تسلسل خروج كامل.');
  return errors;
}

export function getArrowPuzzleLevel(stage: number): ArrowPuzzleLevel {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > ARROW_LEVEL_COUNT) throw new RangeError('رقم المرحلة لازم يكون من 1 لـ 20.');
  const level = createArrowStage(stage);
  const errors = validateArrowPuzzleLevel(level);
  if (errors.length) throw new Error(`مرحلة الأسهم ${stage} غير صالحة: ${errors.join(' ')}`);
  return level;
}

export function getAllArrowPuzzleLevels(): ArrowPuzzleLevel[] {
  return Array.from({ length: ARROW_LEVEL_COUNT }, (_, index) => getArrowPuzzleLevel(index + 1));
}
