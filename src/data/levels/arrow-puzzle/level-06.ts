import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 6, chapter: 'ممرات الرياح', title: 'اتجاهين',
  difficulty: 'medium', accent: '#f5c77f',
  arrows: [
    { direction: 'down', points: [{ x: 12, y: 8 }, { x: 12, y: 27 }] },
    { direction: 'right', points: [{ x: 6, y: 40 }, { x: 35, y: 40 }] },
    { direction: 'up', points: [{ x: 51, y: 56 }, { x: 51, y: 29 }] },
    { direction: 'up', points: [{ x: 84, y: 91 }, { x: 84, y: 74 }] },
    { direction: 'left', points: [{ x: 92, y: 64 }, { x: 62, y: 64 }] },
    { direction: 'down', points: [{ x: 26, y: 55 }, { x: 26, y: 76 }] }
  ]
});

export default level;
