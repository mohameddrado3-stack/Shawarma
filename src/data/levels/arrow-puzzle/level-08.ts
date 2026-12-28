import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 8, chapter: 'ممرات الرياح', title: 'بوابة مزدوجة',
  difficulty: 'medium', accent: '#f5c77f',
  arrows: [
    { direction: 'down', points: [{ x: 14, y: 8 }, { x: 14, y: 27 }] },
    { direction: 'right', points: [{ x: 7, y: 40 }, { x: 13.82, y: 41.2 }, { x: 21.88, y: 38.8 }, { x: 26, y: 40 }, { x: 38, y: 40 }, { x: 43, y: 40 }] },
    { direction: 'up', points: [{ x: 60, y: 55 }, { x: 60, y: 27 }] },
    { direction: 'right', points: [{ x: 45, y: 15 }, { x: 52.48, y: 16 }, { x: 61.32, y: 14 }, { x: 67, y: 15 }, { x: 79, y: 15 }, { x: 84, y: 15 }] },
    { direction: 'up', points: [{ x: 90, y: 93 }, { x: 90, y: 75 }] },
    { direction: 'left', points: [{ x: 92, y: 62 }, { x: 62, y: 62 }] }
  ]
});

export default level;
