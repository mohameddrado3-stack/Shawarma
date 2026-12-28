import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 1, chapter: 'بداية الخيط', title: 'أول سهم',
  difficulty: 'easy', accent: '#82d5cf',
  arrows: [
    { direction: 'right', points: [{ x: 8, y: 14 }, { x: 24, y: 14 }] },
    { direction: 'down', points: [{ x: 34, y: 6 }, { x: 34, y: 30 }] },
    { direction: 'right', points: [{ x: 10, y: 44 }, { x: 21.44, y: 45.7 }, { x: 34.96, y: 42.3 }, { x: 50, y: 44 }, { x: 62, y: 44 }, { x: 67, y: 44 }] },
    { direction: 'up', points: [{ x: 80, y: 92 }, { x: 80, y: 75 }] },
    { direction: 'left', points: [{ x: 92, y: 58 }, { x: 85.4, y: 56.8 }, { x: 77.6, y: 59.2 }, { x: 74, y: 58 }, { x: 62, y: 58 }, { x: 57, y: 58 }] }
  ]
});

export default level;
