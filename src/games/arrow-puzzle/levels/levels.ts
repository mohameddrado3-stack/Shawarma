import { arrowHeadPoints, arrowShapesOverlap, sampleArrowPath } from '../geometry';
import { getArrowBlockers, getAvailableArrowIds } from '../collision-engine';
import { solveArrowPuzzle } from '../solver';
import type { ArrowDirection, ArrowEntity, ArrowPuzzleLevel } from '../types';

export const ARROW_BOARD_SIZE = 100;
export const ARROW_LEVEL_COUNT = 20;

interface ArrowBlueprint {
  points: Array<{ x: number; y: number }>;
  direction: ArrowDirection;
}

const PALETTE = ['#f5c77f', '#ef9db8', '#82d5cf', '#b9a3e8', '#b9d8f0', '#e7a77b', '#9acb9d', '#e6d28b'];

type Coordinate = readonly [number, number];

function route(direction: ArrowDirection, coordinates: readonly Coordinate[]): ArrowBlueprint {
  return {
    direction,
    points: coordinates.map(([x, y]) => ({ x, y }))
  };
}

/**
 * The 20 boards below are authored individually.
 * Coordinates, route silhouettes, exit directions and blocker relationships
 * are level data, not transformed copies of a shared template.
 */
const AUTHORED_LEVELS: ArrowBlueprint[][] = [
  // 01 — Two crossing lanes and a curved escape route.
  [
    route('right', [[5, 16], [22, 16]]),
    route('up', [[31, 43], [31, 8]]),
    route('left', [[95, 81], [76, 81]]),
    route('down', [[65, 54], [65, 93]]),
    route('right', [[8, 52], [16, 49], [25, 52]])
  ],
  // 02 — Offset lanes with two different curved routes.
  [
    route('right', [[8, 22], [26, 22]]),
    route('up', [[36, 50], [36, 9]]),
    route('left', [[92, 86], [73, 86]]),
    route('down', [[62, 56], [62, 96]]),
    route('up', [[50, 94], [47, 86], [53, 78], [50, 70]])
  ],
  // 03 — A vertical drop and a raised right-side pocket.
  [
    route('down', [[16, 8], [16, 27]]),
    route('left', [[50, 40], [7, 40]]),
    route('up', [[86, 94], [86, 69]]),
    route('right', [[49, 58], [94, 58]]),
    route('left', [[95, 18], [89, 21], [82, 15], [75, 18]])
  ],
  // 04 — A tighter upper-left barrier and a lower-right curve.
  [
    route('down', [[21, 7], [21, 29]]),
    route('left', [[57, 43], [10, 43]]),
    route('up', [[82, 96], [82, 72]]),
    route('right', [[45, 62], [96, 62]]),
    route('down', [[48, 8], [51, 15], [45, 23], [49, 34]])
  ],
  // 05 — A shallow top lane and a long lower escape.
  [
    route('right', [[7, 14], [24, 14]]),
    route('up', [[33, 45], [33, 7]]),
    route('left', [[96, 87], [75, 87]]),
    route('down', [[64, 55], [64, 96]]),
    route('left', [[95, 35], [88, 38], [82, 32], [76, 35]]),
    route('up', [[46, 95], [43, 87], [49, 78], [46, 70]])
  ],
  // 06 — A left-to-right lower gate beneath the opening lane.
  [
    route('right', [[6, 22], [25, 22]]),
    route('up', [[36, 51], [36, 9]]),
    route('up', [[87, 96], [87, 70]]),
    route('right', [[52, 60], [95, 60]]),
    route('left', [[95, 35], [89, 38], [82, 32], [76, 35]]),
    route('down', [[50, 8], [53, 16], [47, 25], [50, 34]])
  ],
  // 07 — Three distinct horizontal bands with a curved middle route.
  [
    route('down', [[15, 8], [15, 26]]),
    route('left', [[49, 39], [7, 39]]),
    route('left', [[95, 82], [75, 82]]),
    route('down', [[64, 55], [64, 94]]),
    route('right', [[8, 55], [12, 52], [18, 58], [24, 55]]),
    route('up', [[48, 94], [45, 87], [51, 78], [48, 70]])
  ],
  // 08 — A curved vertical escape between two wide lanes.
  [
    route('down', [[19, 6], [19, 28]]),
    route('left', [[55, 42], [8, 42]]),
    route('up', [[84, 95], [84, 71]]),
    route('right', [[47, 59], [96, 59]]),
    route('up', [[48, 94], [45, 87], [51, 81], [48, 75]]),
    route('right', [[72, 18], [78, 15], [86, 21], [94, 18]])
  ],
  // 09 — Two compact blockers and a central downstroke.
  [
    route('right', [[8, 13], [25, 13]]),
    route('up', [[36, 44], [36, 7]]),
    route('up', [[88, 96], [88, 73]]),
    route('right', [[54, 62], [96, 62]]),
    route('left', [[95, 34], [89, 37], [82, 31], [76, 34]]),
    route('down', [[50, 8], [53, 16], [47, 25], [50, 34]])
  ],
  // 10 — A three-step blocker chain on the left and a lower lane on the right.
  [
    route('right', [[6, 17], [22, 17]]),
    route('up', [[31, 44], [31, 7]]),
    route('left', [[95, 82], [76, 82]]),
    route('down', [[65, 55], [65, 94]]),
    route('down', [[49, 6], [49, 26]]),
    route('left', [[80, 39], [39, 39]]),
    route('right', [[8, 56], [12, 53], [18, 59], [25, 56]])
  ],
  // 11 — Two clear blocker chains with three independent escape routes.
  [
    route('down', [[15, 7], [15, 26]]),
    route('left', [[50, 40], [7, 40]]),
    route('up', [[86, 95], [86, 70]]),
    route('right', [[52, 59], [95, 59]]),
    route('right', [[70, 18], [80, 15], [90, 18]]),
    route('left', [[31, 75], [20, 72], [10, 75]]),
    route('down', [[55, 72], [52, 82], [55, 91]])
  ],
  // 12 — A central chain nested between two long side lanes.
  [
    route('right', [[8, 22], [24, 22]]),
    route('up', [[31, 50], [31, 9]]),
    route('left', [[95, 88], [74, 88]]),
    route('down', [[63, 58], [63, 97]]),
    route('down', [[50, 7], [50, 26]]),
    route('left', [[82, 38], [40, 38]]),
    route('left', [[95, 51], [89, 54], [82, 48], [75, 51]])
  ],
  // 13 — A low exit lane and a curved blocker near the center.
  [
    route('right', [[5, 15], [23, 15]]),
    route('up', [[32, 44], [32, 7]]),
    route('left', [[95, 86], [74, 86]]),
    route('down', [[64, 56], [64, 96]]),
    route('down', [[49, 7], [52, 14], [46, 21], [49, 26]]),
    route('left', [[80, 38], [40, 38]]),
    route('left', [[95, 57], [89, 60], [82, 54], [76, 57]])
  ],
  // 14 — Three blocker pairs with a wide open middle corridor.
  [
    route('down', [[18, 8], [18, 27]]),
    route('left', [[53, 40], [7, 40]]),
    route('up', [[83, 96], [83, 72]]),
    route('right', [[49, 61], [95, 61]]),
    route('right', [[5, 82], [24, 82]]),
    route('up', [[35, 97], [35, 66]]),
    route('right', [[8, 55], [12, 52], [18, 58], [24, 55]])
  ],
  // 15 — Two outer lanes linked by a central three-arrow sequence.
  [
    route('right', [[5, 18], [23, 18]]),
    route('up', [[34, 46], [34, 8]]),
    route('left', [[95, 84], [75, 84]]),
    route('down', [[65, 54], [65, 95]]),
    route('down', [[50, 7], [50, 27]]),
    route('left', [[83, 39], [42, 39]]),
    route('left', [[95, 52], [89, 55], [82, 49], [76, 52]])
  ],
  // 16 — A curved lower chain with a separate top-right exit.
  [
    route('down', [[20, 7], [20, 28]]),
    route('left', [[55, 42], [8, 42]]),
    route('up', [[87, 96], [87, 73]]),
    route('right', [[52, 60], [96, 60]]),
    route('right', [[6, 83], [26, 83]]),
    route('up', [[37, 97], [37, 65]]),
    route('down', [[74, 8], [77, 15], [71, 23], [74, 31]])
  ],
  // 17 — A narrow upper corridor feeding a nested lower chain.
  [
    route('right', [[7, 12], [25, 12]]),
    route('up', [[33, 42], [33, 7]]),
    route('left', [[95, 89], [76, 89]]),
    route('down', [[64, 57], [64, 96]]),
    route('down', [[50, 6], [50, 25]]),
    route('left', [[83, 37], [40, 37]]),
    route('left', [[95, 58], [89, 61], [82, 55], [76, 58]])
  ],
  // 18 — A split vertical route and a low left-hand escape.
  [
    route('down', [[16, 6], [16, 25]]),
    route('left', [[49, 38], [7, 38]]),
    route('up', [[85, 95], [85, 70]]),
    route('right', [[50, 58], [95, 58]]),
    route('right', [[6, 80], [25, 80]]),
    route('up', [[36, 96], [36, 65]]),
    route('right', [[72, 20], [78, 17], [86, 23], [95, 20]])
  ],
  // 19 — Three chained exits and a separate downstroke.
  [
    route('right', [[8, 20], [24, 20]]),
    route('up', [[37, 48], [37, 8]]),
    route('left', [[95, 85], [74, 85]]),
    route('down', [[62, 55], [62, 95]]),
    route('down', [[50, 6], [50, 26]]),
    route('left', [[85, 36], [43, 36]]),
    route('down', [[51, 73], [48, 79], [54, 87], [51, 95]])
  ],
  // 20 — Final board: three separated blocker groups and a hooked route.
  [
    route('down', [[17, 8], [17, 26]]),
    route('left', [[52, 39], [7, 39]]),
    route('up', [[86, 95], [86, 72]]),
    route('right', [[50, 60], [95, 60]]),
    route('right', [[5, 82], [25, 82]]),
    route('up', [[36, 97], [36, 66]]),
    route('right', [[73, 18], [80, 15], [88, 21], [95, 18]])
  ]
];

function makeArrow(id: number, blueprint: ArrowBlueprint, stage: number): ArrowEntity {
  return {
    id,
    points: blueprint.points.map(point => ({ ...point })),
    direction: blueprint.direction,
    color: PALETTE[(stage + id * 3) % PALETTE.length]!,
    width: 3.2
  };
}

function createArrowStage(stage: number): ArrowPuzzleLevel {
  const blueprints = AUTHORED_LEVELS[stage - 1];
  if (!blueprints) throw new RangeError('تصميم المرحلة المستقلة مش موجود.');
  return {
    id: stage,
    boardWidth: ARROW_BOARD_SIZE,
    boardHeight: ARROW_BOARD_SIZE,
    arrows: blueprints.map((item, index) => makeArrow(index + 1, item, stage)),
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
  if (!solveArrowPuzzle(level)) {
    const blockers = level.arrows
      .map(arrow => `${arrow.id}:[${getArrowBlockers(level, arrow.id, []).join(',')}]`)
      .join(' ');
    errors.push(`المرحلة مفيش لها تسلسل خروج كامل. الاختيارات الأولية: [${initiallyAvailable.join(',')}]. الحواجز: ${blockers}`);
  }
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
