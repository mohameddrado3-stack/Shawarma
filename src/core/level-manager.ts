export interface LevelDefinition<T> {
  id: number;
  data: T;
}

export class LevelManager<T> {
  private readonly levels: Map<number, T>;
  private unlocked = 1;

  constructor(definitions: LevelDefinition<T>[]) {
    this.levels = new Map();
    for (const level of definitions) {
      if (!Number.isInteger(level.id) || level.id < 1 || this.levels.has(level.id)) {
        throw new Error(`Invalid or duplicate level id: ${level.id}`);
      }
      this.levels.set(level.id, level.data);
    }
    if (this.levels.size === 0) throw new Error('At least one level is required');
  }

  get count(): number {
    return this.levels.size;
  }

  get unlockedStage(): number {
    return this.unlocked;
  }

  getLevel(id: number): T | null {
    return this.levels.get(id) ?? null;
  }

  isUnlocked(id: number): boolean {
    return this.levels.has(id) && id <= this.unlocked;
  }

  unlockNext(completedId: number): number {
    if (!this.levels.has(completedId)) throw new Error(`Unknown level: ${completedId}`);
    this.unlocked = Math.min(this.count + 1, Math.max(this.unlocked, completedId + 1));
    return this.unlocked;
  }

  restoreUnlocked(id: number): void {
    if (!Number.isInteger(id) || id < 1) throw new Error('Unlocked stage must be a positive integer');
    this.unlocked = Math.min(this.count + 1, id);
  }
}