import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 14, chapter: 'شبكة المتاهة', title: 'الممر المعكوس',
  difficulty: 'hard', accent: '#b9a3e8',
  arrows: [
    { direction: 'down', points: [{ x: 88, y: 7 }, { x: 88, y: 27 }] },
    { direction: 'left', points: [{ x: 88, y: 42 }, { x: 65, y: 42 }] },
    { direction: 'up', points: [{ x: 45, y: 60 }, { x: 45, y: 29 }] },
    { direction: 'left', points: [{ x: 65, y: 15 }, { x: 35, y: 15 }] },
    { direction: 'right', points: [{ x: 5, y: 75 }, { x: 18, y: 75 }] },
    { direction: 'down', points: [{ x: 34, y: 63 }, { x: 34, y: 85 }] },
    { direction: 'right', points: [{ x: 20, y: 94 }, { x: 57, y: 94 }] },
    { direction: 'down', points: [{ x: 75, y: 80 }, { x: 75, y: 96 }] }
  ]
});

export default level;
