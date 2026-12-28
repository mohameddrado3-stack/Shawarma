import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 15, chapter: 'شبكة المتاهة', title: 'تشابك مزدوج',
  difficulty: 'hard', accent: '#b9a3e8',
  arrows: [
    { direction: 'right', points: [{ x: 6, y: 8 }, { x: 18, y: 8 }] },
    { direction: 'down', points: [{ x: 31, y: 2 }, { x: 31, y: 25 }] },
    { direction: 'right', points: [{ x: 10, y: 45 }, { x: 19.24, y: 46.2 }, { x: 30.16, y: 43.8 }, { x: 40, y: 45 }, { x: 52, y: 45 }, { x: 57, y: 45 }] },
    { direction: 'up', points: [{ x: 68, y: 60 }, { x: 68, y: 31 }] },
    { direction: 'right', points: [{ x: 55, y: 15 }, { x: 80, y: 15 }] },
    { direction: 'right', points: [{ x: 8, y: 75 }, { x: 22, y: 75 }] },
    { direction: 'down', points: [{ x: 36, y: 62 }, { x: 36, y: 84 }] },
    { direction: 'right', points: [{ x: 20, y: 95 }, { x: 55, y: 95 }] }
  ]
});

export default level;
