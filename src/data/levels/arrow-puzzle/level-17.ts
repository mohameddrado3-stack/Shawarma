import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 17, chapter: 'قلب المتاهة', title: 'ثلاث بوابات',
  difficulty: 'expert', accent: '#ef9db8',
  arrows: [
    { direction: 'left', points: [{ x: 72, y: 6 }, { x: 55, y: 6 }] },
    { direction: 'down', points: [{ x: 42, y: 0 }, { x: 42, y: 22 }] },
    { direction: 'right', points: [{ x: 20, y: 42 }, { x: 28.36, y: 43.2 }, { x: 38.24, y: 40.8 }, { x: 46, y: 42 }, { x: 58, y: 42 }, { x: 63, y: 42 }] },
    { direction: 'up', points: [{ x: 80, y: 60 }, { x: 80, y: 28 }] },
    { direction: 'right', points: [{ x: 70, y: 19 }, { x: 92, y: 19 }] },
    { direction: 'down', points: [{ x: 12, y: 66 }, { x: 12, y: 83 }] },
    { direction: 'right', points: [{ x: 8, y: 94 }, { x: 15.48, y: 95.2 }, { x: 24.32, y: 92.8 }, { x: 30, y: 94 }, { x: 42, y: 94 }, { x: 47, y: 94 }] },
    { direction: 'down', points: [{ x: 60, y: 74 }, { x: 60, y: 95 }] },
    { direction: 'down', points: [{ x: 95, y: 70 }, { x: 95, y: 88 }] }
  ]
});

export default level;
