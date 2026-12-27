import { cloneTubeState } from './tube-system';
import type { TubeState } from './types';

export interface BallSortSnapshot {
  tubes: TubeState;
  movesCount: number;
}

export class UndoSystem {
  private snapshots: BallSortSnapshot[] = [];

  push(tubes: TubeState, movesCount: number): void {
    this.snapshots.push({ tubes: cloneTubeState(tubes), movesCount });
  }

  undo(): BallSortSnapshot | null {
    const snapshot = this.snapshots.pop();
    return snapshot ? { tubes: cloneTubeState(snapshot.tubes), movesCount: snapshot.movesCount } : null;
  }

  clear(): void {
    this.snapshots = [];
  }

  serialize(): BallSortSnapshot[] {
    return this.snapshots.map(snapshot => ({
      tubes: cloneTubeState(snapshot.tubes),
      movesCount: snapshot.movesCount
    }));
  }

  restore(snapshots: BallSortSnapshot[]): void {
    this.snapshots = snapshots.map(snapshot => ({
      tubes: cloneTubeState(snapshot.tubes),
      movesCount: snapshot.movesCount
    }));
  }

  get length(): number {
    return this.snapshots.length;
  }
}
