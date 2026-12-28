import rawData from './levels/levels.json';
import { applyBallMove, isSolved, cloneTubeState, stateKey } from './tube-system';
import type { BallSortLevel, TubeState } from './types';

interface BallSortDataFile {
  schemaVersion: number;
  capacity: number;
  levels: BallSortLevel[];
}

const source = rawData as unknown as BallSortDataFile;

export function validateBallSortLevel(level: BallSortLevel): string[] {
  const errors: string[] = [];
  if (!Number.isInteger(level.id) || level.id < 1 || level.id > 100) errors.push('رقم المرحلة غير صالح');
  if (!Number.isInteger(level.colors) || level.colors < 2 || level.colors > 8) errors.push('عدد الألوان غير صالح');
  if (level.capacity !== 4) errors.push('سعة الأنبوبة لازم تكون 4');
  if (!Array.isArray(level.tubes) || level.tubes.length !== level.colors + 2) errors.push('عدد الأنابيب غير متوافق مع المرحلة');
  if (!Array.isArray(level.solution) || level.solution.length !== level.solutionLength || !Number.isSafeInteger(level.solutionLength) || level.solutionLength < 1) {
    errors.push('بيانات الحل ناقصة أو طول الحل غير صحيح');
  }
  if (level.difficultyBand !== Math.ceil(level.id / 10)) errors.push('درجة صعوبة المرحلة مش متوافقة مع ترتيبها');
  if (!Number.isSafeInteger(level.seed) || level.seed <= 0) errors.push('بذرة المرحلة غير صالحة');

  const colors = level.colors;
  const capacity = level.capacity;
  const counts = Array(colors).fill(0) as number[];
  for (const tube of level.tubes) {
    if (!Array.isArray(tube) || tube.length > capacity) {
      errors.push('في أنبوبة فيها عدد كرات غير صالح');
      continue;
    }
    for (const ball of tube) {
      if (!Number.isInteger(ball) || ball < 0 || ball >= colors) errors.push('لون كرة غير صالح');
      else counts[ball] = (counts[ball] ?? 0) + 1;
    }
  }
  if (!counts.every(count => count === capacity)) errors.push('عدد الكرات لكل لون لازم يساوي 4');
  if (isSolved(level.tubes, colors, capacity)) errors.push('المرحلة بتبدأ محلولة بالفعل');

  let replay: TubeState = cloneTubeState(level.tubes);
  const visitedStates = new Set<string>([stateKey(replay)]);
  for (const move of level.solution) {
    const applied = applyBallMove(replay, move.from, move.to, capacity);
    if (!applied || applied.move.color !== move.color) {
      errors.push('مسار الحل فيه نقلة غير قانونية');
      break;
    }
    replay = applied.state;
    const signature = stateKey(replay);
    if (visitedStates.has(signature)) errors.push('مسار الحل بيرجع لحالة سابقة من غير تقدم');
    visitedStates.add(signature);
  }
  if (!isSolved(replay, colors, capacity)) errors.push('مسار الحل لا يكمل المرحلة');
  if (level.verification?.solvedStateConfirmed !== true) errors.push('علامة التحقق من الحل مفقودة');
  if (level.verification?.method !== 'cycle-erased-legal-witness') errors.push('الحل لازم يكون منقحًا من الدورات المتكررة');
  if (level.verification?.legalMovesReplayed !== level.solution.length) errors.push('عدد النقلات المتحقق منها لا يطابق الحل');
  return errors;
}

export function validateAllBallSortLevels(): string[] {
  const errors: string[] = [];
  if (source.schemaVersion !== 1 || source.capacity !== 4) errors.push('إصدار ملف المراحل غير مدعوم');
  if (!Array.isArray(source.levels) || source.levels.length !== 100) errors.push('لازم يكون فيه 100 مرحلة بالضبط');

  const ids = new Set<number>();
  const layouts = new Set<string>();
  const seeds = new Set<number>();
  for (const level of source.levels ?? []) {
    if (ids.has(level.id)) errors.push(`رقم مرحلة مكرر: ${level.id}`);
    ids.add(level.id);
    if (seeds.has(level.seed)) errors.push(`بذرة مكررة في المرحلة ${level.id}`);
    seeds.add(level.seed);
    const signature = JSON.stringify(level.tubes);
    if (layouts.has(signature)) errors.push(`تخطيط مكرر في المرحلة ${level.id}`);
    layouts.add(signature);
    for (const issue of validateBallSortLevel(level)) errors.push(`مرحلة ${level.id}: ${issue}`);
  }
  if (ids.size !== 100 || [...ids].some(id => id < 1 || id > 100)) errors.push('أرقام المراحل لازم تكون متصلة من 1 لـ 100');
  return errors;
}

const startupErrors = validateAllBallSortLevels();
if (startupErrors.length) {
  throw new Error(`بيانات Ball Sort غير صالحة: ${startupErrors.slice(0, 8).join('؛ ')}`);
}

export const BALL_SORT_LEVELS: BallSortLevel[] = source.levels;
export function getBallSortLevel(id: number): BallSortLevel | null {
  return Number.isInteger(id) && id >= 1 && id <= BALL_SORT_LEVELS.length
    ? BALL_SORT_LEVELS[id - 1] ?? null
    : null;
}
