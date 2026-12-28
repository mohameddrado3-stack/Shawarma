import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 13, chapter: 'شبكة المتاهة', title: 'نقطة التقاء',
  difficulty: 'hard', accent: '#b9a3e8',
  arrows: [
    { direction: 'right', points: [{ x: 7, y: 15 }, { x: 22, y: 15 }] },
    { direction: 'down', points: [{ x: 33, y: 6 }, { x: 33, y: 29 }] },
    { direction: 'right', points: [{ x: 10, y: 45 }, { x: 19.9, y: 46.5 }, { x: 31.6, y: 43.5 }, { x: 43, y: 45 }, { x: 55, y: 45 }, { x: 60, y: 45 }] },
    { direction: 'up', points: [{ x: 70, y: 31 }, { x: 70, y: 62 }] },
    { direction: 'right', points: [{ x: 63, y: 17 }, { x: 91, y: 17 }] },
    { direction: 'right', points: [{ x: 7, y: 73 }, { x: 29, y: 73 }] },
    { direction: 'down', points: [{ x: 42, y: 62 }, { x: 42, y: 82 }] },
    { direction: 'right', points: [{ x: 20, y: 95 }, { x: 55, y: 95 }] }
  ]
});

export default level;
