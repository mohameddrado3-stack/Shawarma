const BALL_GLOSS: Record<number, string> = {
  0: '#f2a4bd', 1: '#78d1ce', 2: '#f1c77e', 3: '#aa99df',
  4: '#f28f70', 5: '#8fb2ea', 6: '#bad17e', 7: '#d49abf'
};

export function ballColor(colorId: number): string {
  return BALL_GLOSS[colorId] ?? '#d9d9e6';
}

export function ballMarkup(colorId: number, index: number): string {
  const color = ballColor(colorId);
  return `<span class="sort-ball" style="--ball-color:${color};--ball-index:${index}" aria-hidden="true"><i></i></span>`;
}
