export class SafeStorage {
  constructor(private readonly backend: Storage | null = SafeStorage.getBackend()) {}

  private static getBackend(): Storage | null {
    try {
      return typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;
    } catch {
      return null;
    }
  }

  get<T>(key: string, fallback: T): T {
    try {
      const raw = this.backend?.getItem(this.key(key));
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): boolean {
    try {
      if (!this.backend) return false;
      this.backend.setItem(this.key(key), JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string): void {
    try { this.backend?.removeItem(this.key(key)); } catch { /* Storage may be full or disabled. */ }
  }

  private key(key: string): string {
    return `shawarma:v1:${key}`;
  }
}

export const storage = new SafeStorage();