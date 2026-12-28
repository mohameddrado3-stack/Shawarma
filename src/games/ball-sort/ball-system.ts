const BALL_GLOSS: Record<number, string> = {
  0: '#f2a4bd', 1: '#78d1ce', 2: '#f1c77e', 3: '#aa99df',
  4: '#f28f70', 5: '#8fb2ea', 6: '#bad17e', 7: '#d49abf'
};

export function ballColor(colorId: number): string {
  return BALL_GLOSS[colorId] ?? '#d9d9e6';
}

export interface BallScreenPoint {
  left: number;
  top: number;
}

export function getBallArrivalTranslation(
  source: BallScreenPoint,
  target: BallScreenPoint
): { x: number; y: number } {
  return { x: target.left - source.left, y: target.top - source.top };
}

export function ballMarkup(colorId: number, index: number, arriving = false): string {
  const color = ballColor(colorId);
  return `<span class="sort-ball${arriving ? ' is-arriving' : ''}" data-ball-position="${index}" style="--ball-color:${color};--ball-index:${index}" aria-hidden="true"><i></i></span>`;
}
