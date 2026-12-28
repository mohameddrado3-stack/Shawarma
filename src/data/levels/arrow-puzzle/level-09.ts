import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 9, chapter: 'ممرات الرياح', title: 'سلسلة متفرعة',
  difficulty: 'medium', accent: '#f5c77f',
  arrows: [
    { direction: 'left', points: [{ x: 55, y: 16 }, { x: 40, y: 16 }] },
    { direction: 'down', points: [{ x: 25, y: 6 }, { x: 25, y: 30 }] },
    { direction: 'right', points: [{ x: 15, y: 44 }, { x: 24.9, y: 45.2 }, { x: 36.6, y: 42.8 }, { x: 48, y: 44 }, { x: 60, y: 44 }, { x: 65, y: 44 }] },
    { direction: 'right', points: [{ x: 8, y: 72 }, { x: 30, y: 72 }] },
    { direction: 'down', points: [{ x: 42, y: 60 }, { x: 42, y: 81 }] },
    { direction: 'right', points: [{ x: 24, y: 91 }, { x: 58, y: 91 }] },
    { direction: 'up', points: [{ x: 84, y: 96 }, { x: 84, y: 79 }] }
  ]
});

export default level;
