import { arrowHeadPoints, arrowShapesOverlap, sampleArrowPath } from '../geometry';
import { getAvailableArrowIds } from '../collision-engine';
import { solveArrowPuzzle } from '../solver';
import type { ArrowDirection, ArrowEntity, ArrowPuzzleLevel } from '../types';

export const ARROW_BOARD_SIZE = 100;
export const ARROW_LEVEL_COUNT = 20;

interface ArrowBlueprint {
  points: Array<{ x: number; y: number }>;
  direction: ArrowDirection;
}

const PALETTE = ['#f5c77f', '#ef9db8', '#82d5cf', '#b9a3e8', '#b9d8f0', '#e7a77b', '#9acb9d', '#e6d28b'];

function horizontal(startX: number, endX: number, y: number, phase: number): ArrowBlueprint {
  const span = endX - startX;
  const style = ((phase % 5) + 5) % 5;
  const points = style === 0
    ? [{ x: startX, y }, { x: endX, y }]
    : style === 1
      ? [
          { x: startX, y },
          { x: startX + span * .2, y: y - 2.4 },
          { x: endX - span * .2, y: y + 2.4 },
          { x: endX, y }
        ]
      : style === 2
        ? [
            { x: startX, y },
            { x: startX + span * .2, y: y + 2.5 },
            { x: startX + span * .43, y: y - 2.5 },
            { x: startX + span * .7, y: y + 2.5 },
            { x: endX, y }
          ]
        : style === 3
          ? [
              { x: startX, y },
              { x: startX + span * .28, y: y - 3 },
              { x: startX + span * .72, y: y - 3 },
              { x: endX, y }
            ]
          : [
              { x: startX, y },
              { x: startX + span * .22, y: y + 2.6 },
              { x: startX + span * .5, y: y + 3 },
              { x: startX + span * .78, y: y - 2.6 },
              { x: endX, y }
            ];
  return { direction: 'right', points };
}

function vertical(x: number, startY: number, endY: number, phase: number): ArrowBlueprint {
  const span = endY - startY;
  const style = ((phase % 5) + 5) % 5;
  const points = style === 0
    ? [{ x, y: startY }, { x, y: endY }]
    : style === 1
      ? [
          { x, y: startY },
          { x: x - 2.4, y: startY + span * .2 },
          { x: x + 2.4, y: endY - span * .2 },
          { x, y: endY }
        ]
      : style === 2
        ? [
            { x, y: startY },
            { x: x + 2.5, y: startY + span * .2 },
            { x: x - 2.5, y: startY + span * .43 },
            { x: x + 2.5, y: startY + span * .7 },
            { x, y: endY }
          ]
        : style === 3
          ? [
              { x, y: startY },
              { x: x - 3, y: startY + span * .28 },
              { x: x - 3, y: startY + span * .72 },
              { x, y: endY }
            ]
          : [
              { x, y: startY },
              { x: x + 2.6, y: startY + span * .22 },
              { x: x + 3, y: startY + span * .5 },
              { x: x - 2.6, y: startY + span * .78 },
              { x, y: endY }
            ];
  return { direction: 'down', points };
}

function rotatePoint(point: { x: number; y: number }, rotation: number): { x: number; y: number } {
  switch (rotation) {
    case 1: return { x: ARROW_BOARD_SIZE - point.y, y: point.x };
    case 2: return { x: ARROW_BOARD_SIZE - point.x, y: ARROW_BOARD_SIZE - point.y };
    case 3: return { x: point.y, y: ARROW_BOARD_SIZE - point.x };
    default: return { ...point };
  }
}

function transformDirection(direction: ArrowDirection, rotation: number, mirrored: boolean): ArrowDirection {
  const order: ArrowDirection[] = ['up', 'right', 'down', 'left'];
  const reflected: ArrowDirection = mirrored
    ? direction === 'right' ? 'left' : direction === 'left' ? 'right' : direction
    : direction;
  return order[(order.indexOf(reflected) + rotation) % 4]!;
}

function createBlueprints(stage: number): ArrowBlueprint[] {
  const yA = 12 + (stage % 3);
  const xB = 42 + (stage % 3);
  const yC = 46 + (stage % 3);
  const yD = 67 + (stage % 3);
  const xAEnd = 26 + (stage % 4);
  const xCEnd = 55 + (stage % 4);
  const xDEnd = 27 + (stage % 3);
  const yEEnd = yD + 18;
  const phase = stage;

  // The board contains two interlocking routes and, in the hardest set,
  // a third blocker chain. The first five arrows already have two valid choices.
  const blueprints: ArrowBlueprint[] = [
    horizontal(6 + (stage % 3), xAEnd, yA, phase),
    vertical(xB, yA - 6, yA + 19, phase + 1),
    horizontal(27 + (stage % 3), xCEnd, yC, phase + 2),
    horizontal(7 + (stage % 4), xDEnd, yD, phase + 3),
    vertical(xB, yD - 7, yEEnd, phase + 4),
    horizontal(28 + (stage % 3), xCEnd, 94, phase + 5),
    vertical(74 + (stage % 3), 36 + (stage % 3), 57 + (stage % 3), phase + 6)
  ];

  const arrowCount = stage <= 4 ? 5 : stage <= 9 ? 6 : 7;
  return blueprints.slice(0, arrowCount);
}

function makeArrow(id: number, blueprint: ArrowBlueprint, stage: number, rotation: number, mirrored: boolean): ArrowEntity {
  return {
    id,
    points: blueprint.points.map(point => {
      const reflected = mirrored ? { x: ARROW_BOARD_SIZE - point.x, y: point.y } : point;
      return rotatePoint(reflected, rotation);
    }),
    direction: transformDirection(blueprint.direction, rotation, mirrored),
    color: PALETTE[(stage + id * 3) % PALETTE.length]!,
    width: 3.2
  };
}

function createArrowStage(stage: number): ArrowPuzzleLevel {
  const rotation = (stage - 1) % 4;
  const mirrored = Math.floor((stage - 1) / 4) % 2 === 1;
  const arrows = createBlueprints(stage).map((item, index) =>
    makeArrow(index + 1, item, stage, rotation, mirrored)
  );
  return {
    id: stage,
    boardWidth: ARROW_BOARD_SIZE,
    boardHeight: ARROW_BOARD_SIZE,
    arrows,
    layoutVariant: stage - 1
  };
}

export function validateArrowPuzzleLevel(level: ArrowPuzzleLevel): string[] {
  const errors: string[] = [];
  if (!Number.isSafeInteger(level.id) || level.id < 1 || level.id > ARROW_LEVEL_COUNT) errors.push('رقم مرحلة الأسهم غير صحيح.');
  if (level.boardWidth !== ARROW_BOARD_SIZE || level.boardHeight !== ARROW_BOARD_SIZE) errors.push('مقاس لوحة الأسهم غير مدعوم.');
  const expectedArrowCount = level.id <= 4 ? 5 : level.id <= 9 ? 6 : 7;
  if (!Array.isArray(level.arrows) || level.arrows.length !== expectedArrowCount) {
    errors.push('عدد الأسهم مش متوافق مع خطة المرحلة.');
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
    // Validate the rendered spline, not only its control points: Catmull-Rom
    // interpolation can overshoot between two points.
    const sampledPath = sampleArrowPath(arrow.points, 20);
    if (sampledPath.some(point =>
      point.x < 0 || point.x > level.boardWidth || point.y < 0 || point.y > level.boardHeight
    )) {
      errors.push(`المنحنى المرسوم للسهم ${arrow.id} بيخرج بره حدود اللوحة.`);
    }
    const head = arrowHeadPoints(arrow);
    if (head.some(point =>
      point.x < 0 || point.x > level.boardWidth || point.y < 0 || point.y > level.boardHeight
    )) {
      errors.push(`رأس السهم ${arrow.id} بيخرج بره حدود اللوحة.`);
    }
    const last = arrow.points[arrow.points.length - 1]!;
    const previous = arrow.points[arrow.points.length - 2]!;
    const deltaX = last.x - previous.x;
    const deltaY = last.y - previous.y;
    const aligned = arrow.direction === 'right' ? deltaX > 0
      : arrow.direction === 'left' ? deltaX < 0
      : arrow.direction === 'down' ? deltaY > 0
      : deltaY < 0;
    if (!aligned) errors.push(`اتجاه الخروج مش متوافق مع نهاية مسار السهم ${arrow.id}.`);
  }

  for (let i = 0; i < level.arrows.length; i++) {
    for (let j = i + 1; j < level.arrows.length; j++) {
      if (arrowShapesOverlap(level.arrows[i]!, level.arrows[j]!)) errors.push('فيه سهمين متداخلين قبل بداية المرحلة.');
    }
  }

  const initiallyAvailable = getAvailableArrowIds(level, []);
  if (initiallyAvailable.length < 2 || initiallyAvailable.length >= level.arrows.length) {
    errors.push('المرحلة لازم تبدأ باختيارين آمنين على الأقل، مع وجود أسهم محجوبة فعلًا.');
  }
  if (!solveArrowPuzzle(level)) errors.push('المرحلة مفيش لها تسلسل خروج كامل.');
  return errors;
}

const validatedLevelCache = new Map<number, ArrowPuzzleLevel>();

function cloneArrowPuzzleLevel(level: ArrowPuzzleLevel): ArrowPuzzleLevel {
  return {
    ...level,
    arrows: level.arrows.map(arrow => ({
      ...arrow,
      points: arrow.points.map(point => ({ ...point }))
    }))
  };
}

export function getArrowPuzzleLevel(stage: number): ArrowPuzzleLevel {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > ARROW_LEVEL_COUNT) {
    throw new RangeError('رقم المرحلة لازم يكون من 1 لـ 20.');
  }

  let level = validatedLevelCache.get(stage);
  if (!level) {
    level = createArrowStage(stage);
    const errors = validateArrowPuzzleLevel(level);
    if (errors.length) throw new Error(`مرحلة الأسهم ${stage} غير صالحة: ${errors.join(' ')}`);
    validatedLevelCache.set(stage, level);
  }

  // Callers receive a fresh copy so gameplay state cannot corrupt cached level data.
  return cloneArrowPuzzleLevel(level);
}

export function getAllArrowPuzzleLevels(): ArrowPuzzleLevel[] {
  return Array.from({ length: ARROW_LEVEL_COUNT }, (_, index) => getArrowPuzzleLevel(index + 1));
}
