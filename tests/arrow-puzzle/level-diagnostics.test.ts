import { describe, expect, it } from 'vitest';
import { getArrowExitDecision } from '../../src/games/arrow-puzzle/collision-engine';
import type { ArrowEntity } from '../../src/games/arrow-puzzle/types';

const arrows: ArrowEntity[] = [
  { id: 1, direction: 'right', points: [{x:10,y:30},{x:16,y:26},{x:23,y:34},{x:30,y:30}], color: '#f5c77f', width: 3.2 },
  { id: 2, direction: 'up', points: [{x:50,y:40},{x:54,y:34},{x:46,y:27},{x:50,y:20}], color: '#ef9db8', width: 3.2 },
  { id: 3, direction: 'left', points: [{x:72,y:10},{x:64,y:13},{x:57,y:7},{x:50,y:10}], color: '#82d5cf', width: 3.2 },
  { id: 4, direction: 'down', points: [{x:30,y:8},{x:33,y:14},{x:27,y:20},{x:30,y:25}], color: '#b9a3e8', width: 3.2 },
  { id: 5, direction: 'right', points: [{x:8,y:50},{x:19,y:54},{x:30,y:46},{x:40,y:50}], color: '#b9d8f0', width: 3.2 }
];

describe('temporary arrow dependency diagnostics', () => {
  it('prints the blocker graph for the authored cross-lane level', () => {
    const graph = arrows.map(arrow => ({
      id: arrow.id,
      blockers: getArrowExitDecision(arrow, arrows, 100, 100).blockingArrowIds
    }));
    console.log('ARROW_BLOCKER_GRAPH', JSON.stringify(graph));
    expect(graph).toHaveLength(5);
  });
});
