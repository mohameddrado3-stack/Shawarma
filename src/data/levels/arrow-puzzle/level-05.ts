import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 5, chapter: 'بداية الخيط', title: 'سلسلة الألوان',
  difficulty: 'easy', accent: '#82d5cf',
  arrows: [
    { direction: 'right', points: [{ x: 8, y: 13 }, { x: 22, y: 13 }] },
    { direction: 'down', points: [{ x: 33, y: 6 }, { x: 33, y: 28 }] },
    { direction: 'right', points: [{ x: 10, y: 43 }, { x: 21, y: 44.5 }, { x: 34, y: 41.5 }, { x: 48, y: 43 }, { x: 60, y: 43 }, { x: 65, y: 43 }] },
    { direction: 'down', points: [{ x: 84, y: 58 }, { x: 84, y: 73 }] },
    { direction: 'left', points: [{ x: 91, y: 86 }, { x: 60, y: 86 }] },
    { direction: 'down', points: [{ x: 14, y: 74 }, { x: 14, y: 92 }] }
  ]
});

export default level;
