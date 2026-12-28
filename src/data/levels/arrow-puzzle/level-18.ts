import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 18, chapter: 'قلب المتاهة', title: 'عقدة المسارات',
  difficulty: 'expert', accent: '#ef9db8',
  arrows: [
    { direction: 'down', points: [{ x: 15, y: 7 }, { x: 15, y: 24 }] },
    { direction: 'right', points: [{ x: 6, y: 38 }, { x: 36, y: 38 }] },
    { direction: 'up', points: [{ x: 55, y: 52 }, { x: 55, y: 25 }] },
    { direction: 'right', points: [{ x: 45, y: 14 }, { x: 78, y: 14 }] },
    { direction: 'right', points: [{ x: 8, y: 65 }, { x: 30, y: 65 }] },
    { direction: 'down', points: [{ x: 86, y: 62 }, { x: 86, y: 80 }] },
    { direction: 'right', points: [{ x: 70, y: 92 }, { x: 85, y: 92 }] },
    { direction: 'down', points: [{ x: 96, y: 78 }, { x: 96, y: 96 }] },
    { direction: 'down', points: [{ x: 45, y: 80 }, { x: 45, y: 95 }] }
  ]
});

export default level;
