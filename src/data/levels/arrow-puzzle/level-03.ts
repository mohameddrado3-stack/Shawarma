import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 3, chapter: 'بداية الخيط', title: 'اللفة الأولى',
  difficulty: 'easy', accent: '#82d5cf',
  arrows: [
    { direction: 'left', points: [{ x: 92, y: 14 }, { x: 78, y: 14 }] },
    { direction: 'down', points: [{ x: 63, y: 6 }, { x: 63, y: 29 }] },
    { direction: 'right', points: [{ x: 40, y: 44 }, { x: 49.02, y: 45.5 }, { x: 59.68, y: 42.5 }, { x: 69, y: 44 }, { x: 81, y: 44 }, { x: 86, y: 44 }] },
    { direction: 'up', points: [{ x: 21, y: 91 }, { x: 21, y: 75 }] },
    { direction: 'right', points: [{ x: 8, y: 62 }, { x: 42, y: 62 }] }
  ]
});

export default level;
