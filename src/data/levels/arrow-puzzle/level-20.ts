import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 20, chapter: 'قلب المتاهة', title: 'قلب شاورما',
  difficulty: 'expert', accent: '#ef9db8',
  arrows: [
    { direction: 'down', points: [{ x: 12, y: 5 }, { x: 12, y: 22 }] },
    { direction: 'right', points: [{ x: 5, y: 38 }, { x: 31, y: 38 }] },
    { direction: 'up', points: [{ x: 50, y: 55 }, { x: 50, y: 25 }] },
    { direction: 'down', points: [{ x: 12, y: 60 }, { x: 12, y: 80 }] },
    { direction: 'right', points: [{ x: 5, y: 94 }, { x: 35, y: 94 }] },
    { direction: 'down', points: [{ x: 50, y: 85 }, { x: 50, y: 99 }] },
    { direction: 'right', points: [{ x: 64, y: 66 }, { x: 78, y: 66 }] },
    { direction: 'down', points: [{ x: 92, y: 60 }, { x: 92, y: 80 }] },
    { direction: 'right', points: [{ x: 75, y: 94 }, { x: 95, y: 94 }] }
  ]
});

export default level;
