import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 11, chapter: 'شبكة المتاهة', title: 'السلسلة الطويلة',
  difficulty: 'hard', accent: '#b9a3e8',
  arrows: [
    { direction: 'right', points: [{ x: 8, y: 14 }, { x: 24, y: 14 }] },
    { direction: 'down', points: [{ x: 36, y: 6 }, { x: 36, y: 30 }] },
    { direction: 'right', points: [{ x: 10, y: 44 }, { x: 22.1, y: 45.8 }, { x: 36.4, y: 42.2 }, { x: 53, y: 44 }, { x: 65, y: 44 }, { x: 70, y: 44 }] },
    { direction: 'up', points: [{ x: 80, y: 61 }, { x: 78.5, y: 54.18 }, { x: 81.5, y: 46.12 }, { x: 80, y: 42 }, { x: 80, y: 30 }, { x: 80, y: 25 }] },
    { direction: 'right', points: [{ x: 70, y: 17 }, { x: 91, y: 17 }] },
    { direction: 'right', points: [{ x: 8, y: 75 }, { x: 30, y: 75 }] },
    { direction: 'down', points: [{ x: 45, y: 63 }, { x: 45, y: 84 }] },
    { direction: 'right', points: [{ x: 30, y: 95 }, { x: 60, y: 95 }] }
  ]
});

export default level;
