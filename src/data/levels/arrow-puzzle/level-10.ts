import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 10, chapter: 'ممرات الرياح', title: 'ثلاثة مخارج',
  difficulty: 'medium', accent: '#f5c77f',
  arrows: [
    { direction: 'right', points: [{ x: 8, y: 16 }, { x: 23, y: 16 }] },
    { direction: 'down', points: [{ x: 34, y: 6 }, { x: 34, y: 31 }] },
    { direction: 'right', points: [{ x: 10, y: 47 }, { x: 21.44, y: 48.6 }, { x: 34.96, y: 45.4 }, { x: 50, y: 47 }, { x: 62, y: 47 }, { x: 67, y: 47 }] },
    { direction: 'up', points: [{ x: 86, y: 93 }, { x: 86, y: 73 }] },
    { direction: 'left', points: [{ x: 93, y: 60 }, { x: 86.4, y: 58.6 }, { x: 78.6, y: 61.4 }, { x: 75, y: 60 }, { x: 63, y: 60 }, { x: 58, y: 60 }] },
    { direction: 'left', points: [{ x: 34, y: 88 }, { x: 18, y: 88 }] }
  ]
});

export default level;
