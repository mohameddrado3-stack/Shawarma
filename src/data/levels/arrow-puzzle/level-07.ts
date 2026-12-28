import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 7, chapter: 'ممرات الرياح', title: 'الممر الضيق',
  difficulty: 'medium', accent: '#f5c77f',
  arrows: [
    { direction: 'right', points: [{ x: 8, y: 14 }, { x: 22, y: 14 }] },
    { direction: 'down', points: [{ x: 34, y: 6 }, { x: 34, y: 29 }] },
    { direction: 'right', points: [{ x: 10, y: 44 }, { x: 58, y: 44 }] },
    { direction: 'up', points: [{ x: 84, y: 95 }, { x: 84, y: 78 }] },
    { direction: 'left', points: [{ x: 93, y: 63 }, { x: 61, y: 63 }] },
    { direction: 'down', points: [{ x: 42, y: 52 }, { x: 42, y: 74 }] }
  ]
});

export default level;
