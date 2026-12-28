import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 19, chapter: 'قلب المتاهة', title: 'الممر الأخير',
  difficulty: 'expert', accent: '#ef9db8',
  arrows: [
    { direction: 'right', points: [{ x: 8, y: 12 }, { x: 22, y: 12 }] },
    { direction: 'down', points: [{ x: 35, y: 5 }, { x: 35, y: 30 }] },
    { direction: 'right', points: [{ x: 10, y: 45 }, { x: 20.56, y: 46.3 }, { x: 33.04, y: 43.7 }, { x: 46, y: 45 }, { x: 58, y: 45 }, { x: 63, y: 45 }] },
    { direction: 'up', points: [{ x: 74, y: 63 }, { x: 74, y: 30 }] },
    { direction: 'right', points: [{ x: 61, y: 16 }, { x: 91, y: 16 }] },
    { direction: 'up', points: [{ x: 12, y: 92 }, { x: 12, y: 68 }] },
    { direction: 'right', points: [{ x: 7, y: 60 }, { x: 28, y: 60 }] },
    { direction: 'down', points: [{ x: 43, y: 52 }, { x: 43, y: 77 }] },
    { direction: 'right', points: [{ x: 20, y: 95 }, { x: 57, y: 95 }] }
  ]
});

export default level;
