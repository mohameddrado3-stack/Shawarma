import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 12, chapter: 'شبكة المتاهة', title: 'القفل الجانبي',
  difficulty: 'hard', accent: '#b9a3e8',
  arrows: [
    { direction: 'left', points: [{ x: 56, y: 8 }, { x: 40, y: 8 }] },
    { direction: 'down', points: [{ x: 28, y: 2 }, { x: 28, y: 25 }] },
    { direction: 'right', points: [{ x: 10, y: 44 }, { x: 48, y: 44 }] },
    { direction: 'up', points: [{ x: 70, y: 35 }, { x: 70, y: 63 }] },
    { direction: 'right', points: [{ x: 63, y: 23 }, { x: 90, y: 23 }] },
    { direction: 'left', points: [{ x: 96, y: 60 }, { x: 86, y: 60 }] },
    { direction: 'down', points: [{ x: 96.4, y: 72 }, { x: 96.4, y: 90 }] }
  ]
});

export default level;
