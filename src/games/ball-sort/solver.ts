import { isCompleteTube, isSolved, stateKey, cloneTubeState } from './tube-system';
import { canMoveBall } from './move-validator';
import type { BallSortMove, TubeState } from './types';

interface SearchNode {
  state: TubeState;
  g: number;
  f: number;
  firstMove: BallSortMove | null;
  previousMove: BallSortMove | null;
}

class MinHeap<T extends { f: number }> {
  private items: T[] = [];
  push(item: T): void {
    this.items.push(item);
    let index = this.items.length - 1;
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.items[parent]!.f <= item.f) break;
      this.items[index] = this.items[parent]!;
      index = parent;
    }
    this.items[index] = item;
  }
  pop(): T | null {
    if (!this.items.length) return null;
    const root = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length) {
      let index = 0;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        if (left >= this.items.length) break;
        let child = left;
        if (right < this.items.length && this.items[right]!.f < this.items[left]!.f) child = right;
        if (this.items[child]!.f >= last.f) break;
        this.items[index] = this.items[child]!;
        index = child;
      }
      this.items[index] = last;
    }
    return root;
  }
  get length(): number { return this.items.length; }
}

function heuristic(tubes: TubeState): number {
  let misplaced = 0;
  for (const tube of tubes) {
    if (tube.length <= 1 || isCompleteTube(tube, 4)) continue;
    const counts = new Map<number, number>();
    tube.forEach(color => counts.set(color, (counts.get(color) ?? 0) + 1));
    const keep = Math.max(...counts.values());
    misplaced += tube.length - keep;
  }
  return misplaced;
}

function nextMoves(state: TubeState, capacity: number, previous: BallSortMove | null): BallSortMove[] {
  const moves: BallSortMove[] = [];
  for (let from = 0; from < state.length; from++) {
    const source = state[from]!;
    if (!source.length || isCompleteTube(source, capacity)) continue;
    const color = source[source.length - 1]!;
    const seenTargets = new Set<string>();
    for (let to = 0; to < state.length; to++) {
      if (to === from || !canMoveBall(state, from, to, capacity)) continue;
      if (previous && previous.from === to && previous.to === from) continue;
      const targetKey = state[to]!.join(',');
      if (seenTargets.has(targetKey)) continue;
      seenTargets.add(targetKey);
      moves.push({ from, to, color });
    }
  }
  return moves;
}

export function findSolutionMove(
  initial: TubeState,
  colors: number,
  capacity = 4,
  maxExpanded = 45_000
): BallSortMove | null {
  if (isSolved(initial, colors, capacity)) return null;
  const start = cloneTubeState(initial);
  const open = new MinHeap<SearchNode>();
  const bestG = new Map<string, number>();
  open.push({ state: start, g: 0, f: heuristic(start), firstMove: null, previousMove: null });
  bestG.set(stateKey(start), 0);
  let expanded = 0;

  while (open.length && expanded < maxExpanded) {
    const node = open.pop();
    if (!node) break;
    const key = stateKey(node.state);
    if (node.g !== bestG.get(key)) continue;
    if (isSolved(node.state, colors, capacity)) return node.firstMove;
    expanded++;

    const moves = nextMoves(node.state, capacity, node.previousMove);
    for (const move of moves) {
      const next = cloneTubeState(node.state);
      next[move.from]!.pop();
      next[move.to]!.push(move.color);
      const g = node.g + 1;
      const nextKey = stateKey(next);
      const existing = bestG.get(nextKey);
      if (existing !== undefined && existing <= g) continue;
      bestG.set(nextKey, g);
      open.push({
        state: next,
        g,
        f: g + heuristic(next),
        firstMove: node.firstMove ?? move,
        previousMove: move
      });
    }
  }
  return null;
}
