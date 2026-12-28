import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 16, chapter: 'قلب المتاهة', title: 'الطريق المتقاطع',
  difficulty: 'expert', accent: '#ef9db8',
  arrows: [
    { direction: 'left', points: [{ x: 84, y: 4 }, { x: 72, y: 4 }] },
    { direction: 'down', points: [{ x: 58, y: 0 }, { x: 58, y: 20 }] },
    { direction: 'right', points: [{ x: 40, y: 45 }, { x: 80, y: 45 }] },
    { direction: 'up', points: [{ x: 92, y: 61 }, { x: 92, y: 29 }] },
    { direction: 'right', points: [{ x: 81, y: 18 }, { x: 93, y: 18 }] },
    { direction: 'down', points: [{ x: 14, y: 62 }, { x: 14, y: 80 }] },
    { direction: 'right', points: [{ x: 8, y: 91 }, { x: 28, y: 91 }] },
    { direction: 'down', points: [{ x: 45, y: 75 }, { x: 45, y: 94 }] }
  ]
});

export default level;
