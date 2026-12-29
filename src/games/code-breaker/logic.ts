import { GAME_STAGE_LIMITS } from '../../data/game-limits';
import { seededRandom, shuffle } from '../shared/random';

export const CODE_COLORS = ['#F06F68', '#F2C45D', '#62C5A7', '#65A9E8', '#A98BE8', '#F09BC3', '#5A657A', '#E7E8EA'];
export const CODE_COLOR_NAMES = ['أحمر', 'أصفر', 'أخضر', 'أزرق', 'موف', 'وردي', 'كحلي', 'فضي'];

export interface CodeBreakerLevel {
  stage: number;
  slots: number;
  palette: number;
  maxAttempts: number;
  secret: number[];
}

export function createCodeBreakerLevel(stage: number): CodeBreakerLevel {
  if (!Number.isSafeInteger(stage) || stage < 1 || stage > GAME_STAGE_LIMITS['code-breaker']) {
    throw new RangeError('رقم مرحلة الشفرة خارج الحدود.');
  }
  const slots = Math.min(6, 4 + Math.floor((stage - 1) / 35));
  const palette = Math.min(8, 6 + Math.floor((stage - 1) / 35));
  const secret = shuffle(Array.from({ length: palette }, (_, index) => index), seededRandom(stage * 7919 + 401)).slice(0, slots);
  return { stage, slots, palette, maxAttempts: 10, secret };
}


export function applyCodeHint(secret: readonly number[], guess: readonly number[], position: number): number[] {
  if (
    secret.length !== guess.length ||
    !Number.isInteger(position) ||
    position < 0 ||
    position >= secret.length ||
    secret.some(color => !Number.isInteger(color) || color < 0)
  ) {
    throw new RangeError('بيانات التلميح مش متوافقة مع الشفرة.');
  }

  const color = secret[position]!;
  const next = [...guess];
  for (let index = 0; index < next.length; index++) {
    if (index !== position && next[index] === color) next[index] = -1;
  }
  next[position] = color;
  return next;
}

export function scoreCodeGuess(secret: readonly number[], guess: readonly number[]): { exact: number; misplaced: number } {
  if (secret.length !== guess.length || guess.some(value => !Number.isInteger(value) || value < 0)) {
    throw new RangeError('المحاولة لازم تحتوي على رمز لكل خانة.');
  }
  let exact = 0;
  const remainingSecret = new Map<number, number>();
  const remainingGuess = new Map<number, number>();
  for (let i = 0; i < secret.length; i++) {
    if (secret[i] === guess[i]) exact++;
    else {
      const secretColor = secret[i]!;
      const guessColor = guess[i]!;
      remainingSecret.set(secretColor, (remainingSecret.get(secretColor) ?? 0) + 1);
      remainingGuess.set(guessColor, (remainingGuess.get(guessColor) ?? 0) + 1);
    }
  }
  let misplaced = 0;
  for (const [color, count] of remainingGuess) misplaced += Math.min(count, remainingSecret.get(color) ?? 0);
  return { exact, misplaced };
}



export function calculateCodeBreakerStars(attempts: number, hintUsed: boolean): 1 | 2 | 3 {
  const safeAttempts = Number.isSafeInteger(attempts) ? Math.max(1, attempts) : 10;
  const base: 1 | 2 | 3 = safeAttempts <= 3 ? 3 : safeAttempts <= 6 ? 2 : 1;
  return hintUsed ? Math.max(1, base - 1) as 1 | 2 | 3 : base;
}
