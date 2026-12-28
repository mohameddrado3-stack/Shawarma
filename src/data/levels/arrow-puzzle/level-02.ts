import { defineArrowPuzzleLevel } from './shared';

const level = defineArrowPuzzleLevel({
  id: 2, chapter: 'بداية الخيط', title: 'تقاطع بسيط',
  difficulty: 'easy', accent: '#82d5cf',
  arrows: [
    { direction: 'down', points: [{ x: 14, y: 7 }, { x: 14, y: 26 }] },
    { direction: 'right', points: [{ x: 7, y: 42 }, { x: 14.04, y: 43.2 }, { x: 22.36, y: 40.8 }, { x: 27, y: 42 }, { x: 39, y: 42 }, { x: 44, y: 42 }] },
    { direction: 'up', points: [{ x: 75, y: 55 }, { x: 75, y: 27 }] },
    { direction: 'left', points: [{ x: 92, y: 83 }, { x: 69, y: 83 }] },
    { direction: 'up', points: [{ x: 55, y: 96 }, { x: 55, y: 66 }] }
  ]
});

export default level;
