import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 4, chapter: 'بداية الخيط', title: 'ممر جانبي',
  difficulty: 'easy', accent: '#82d5cf',
  arrows: [
    { direction: 'left', points: [{ x: 93, y: 20 }, { x: 80, y: 20 }] },
    { direction: 'down', points: [{ x: 65, y: 7 }, { x: 65, y: 34 }] },
    { direction: 'left', points: [{ x: 86, y: 52 }, { x: 79.18, y: 50.7 }, { x: 71.12, y: 53.3 }, { x: 67, y: 52 }, { x: 55, y: 52 }, { x: 50, y: 52 }] },
    { direction: 'down', points: [{ x: 38, y: 38 }, { x: 38, y: 63 }] },
    { direction: 'up', points: [{ x: 18, y: 91 }, { x: 18, y: 70 }] }
  ]
});

export default level;
