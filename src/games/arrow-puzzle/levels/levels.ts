import { arrowHeadPoints, arrowShapesOverlap, sampleArrowPath } from '../geometry';
import { getAvailableArrowIds } from '../collision-engine';
import { solveArrowPuzzle } from '../solver';
import type { ArrowDirection, ArrowEntity, ArrowPuzzleLevel } from '../types';
import level01 from '../../../data/levels/arrow-puzzle/level-01';
import level02 from '../../../data/levels/arrow-puzzle/level-02';
import level03 from '../../../data/levels/arrow-puzzle/level-03';
import level04 from '../../../data/levels/arrow-puzzle/level-04';
import level05 from '../../../data/levels/arrow-puzzle/level-05';
import level06 from '../../../data/levels/arrow-puzzle/level-06';
import level07 from '../../../data/levels/arrow-puzzle/level-07';
import level08 from '../../../data/levels/arrow-puzzle/level-08';
import level09 from '../../../data/levels/arrow-puzzle/level-09';
import level10 from '../../../data/levels/arrow-puzzle/level-10';
import level11 from '../../../data/levels/arrow-puzzle/level-11';
import level12 from '../../../data/levels/arrow-puzzle/level-12';
import level13 from '../../../data/levels/arrow-puzzle/level-13';
import level14 from '../../../data/levels/arrow-puzzle/level-14';
import level15 from '../../../data/levels/arrow-puzzle/level-15';
import level16 from '../../../data/levels/arrow-puzzle/level-16';
import level17 from '../../../data/levels/arrow-puzzle/level-17';
import level18 from '../../../data/levels/arrow-puzzle/level-18';
import level19 from '../../../data/levels/arrow-puzzle/level-19';
import level20 from '../../../data/levels/arrow-puzzle/level-20';

export const ARROW_BOARD_SIZE = 100;
export const ARROW_LEVEL_COUNT = 20;
export const ARROW_EXPECTED_COUNTS = [5, 5, 5, 5, 6, 6, 6, 6, 7, 6, 8, 7, 8, 8, 8, 8, 9, 9, 9, 9] as const;

const AUTHORED_LEVELS: ArrowPuzzleLevel[] = [
  level01,
  level02,
  level03,
  level04,
  level05,
  level06,
  level07,
  level08,
  level09,
  level10,
  level11,
  level12,
  level13,
  level14,
  level15,
  level16,
  level17,
  level18,
  level19,
  level20
];

export function validateArrowPuzzleLevel(level: ArrowPuzzleLevel): string[] {
  const errors: string[] = [];
  if (!Number.isSafeInteger(level.id) || level.id < 1 || level.id > ARROW_LEVEL_COUNT) {
    errors.push('رقم مرحلة الأسهم غير صحيح.');
  }
  if (level.boardWidth !== ARROW_BOARD_SIZE || level.boardHeight !== ARROW_BOARD_SIZE) {
    errors.push('مقاس لوحة الأسهم غير مدعوم.');
  }
  if (!Array.isArray(level.arrows)) {
    errors.push('قائمة الأسهم غير صالحة.');
    return errors;
  }
  const expectedArrowCount = ARROW_EXPECTED_COUNTS[level.id - 1];
  if (level.arrows.length !== expectedArrowCount) errors.push('عدد الأسهم مش متوافق مع تصميم المرحلة.');
  if (!level.chapter?.trim() || !level.title?.trim()) errors.push('بيانات اسم المرحلة أو عالمها ناقصة.');
  if (!['easy', 'medium', 'hard', 'expert'].includes(level.difficulty ?? '')) errors.push('مستوى صعوبة المرحلة غير صحيح.');
  if (!/^#[0-9a-f]{6}$/i.test(level.accent ?? '')) errors.push('لون المرحلة غير صالح.');

  const validDirections: ArrowDirection[] = ['up', 'right', 'down', 'left'];
  const ids = new Set<number>();
  for (const arrow of level.arrows) {
    if (!Number.isSafeInteger(arrow.id) || arrow.id < 1 || ids.has(arrow.id)) errors.push('معرّف سهم مكرر أو غير صحيح.');
    ids.add(arrow.id);
    if (!validDirections.includes(arrow.direction)) errors.push('اتجاه سهم غير صحيح.');
    if (!Number.isFinite(arrow.width) || arrow.width <= 0 || arrow.width > 8) errors.push('عرض سهم غير صحيح.');
    if (!Array.isArray(arrow.points) || arrow.points.length < 2) {
      errors.push('مسار السهم لازم يحتوي نقطتين على الأقل.');
      continue;
    }
    for (const point of arrow.points) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y) ||
          point.x < 0 || point.x > level.boardWidth || point.y < 0 || point.y > level.boardHeight) {
        errors.push('فيه نقطة مسار خارج حدود اللوحة.');
      }
    }
    const sampledPath = sampleArrowPath(arrow.points, 20);
    if (sampledPath.some(point =>
      point.x < 0 || point.x > level.boardWidth || point.y < 0 || point.y > level.boardHeight
    )) errors.push(`المنحنى المرسوم للسهم ${arrow.id} بيخرج بره حدود اللوحة.`);
    const head = arrowHeadPoints(arrow);
    if (head.some(point =>
      point.x < 0 || point.x > level.boardWidth || point.y < 0 || point.y > level.boardHeight
    )) errors.push(`رأس السهم ${arrow.id} بيخرج بره حدود اللوحة.`);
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

  for (let first = 0; first < level.arrows.length; first++) {
    for (let second = first + 1; second < level.arrows.length; second++) {
      if (arrowShapesOverlap(level.arrows[first]!, level.arrows[second]!)) {
        errors.push('فيه سهمين متداخلين قبل بداية المرحلة.');
      }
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
    arrows: level.arrows.map((arrow: ArrowEntity) => ({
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
    const candidate = AUTHORED_LEVELS[stage - 1]!;
    const errors = validateArrowPuzzleLevel(candidate);
    if (errors.length) throw new Error(`مرحلة الأسهم ${stage} غير صالحة: ${errors.join(' ')}`);
    level = candidate;
    validatedLevelCache.set(stage, level);
  }
  return cloneArrowPuzzleLevel(level);
}

export function getAllArrowPuzzleLevels(): ArrowPuzzleLevel[] {
  return Array.from({ length: ARROW_LEVEL_COUNT }, (_, index) => getArrowPuzzleLevel(index + 1));
}
