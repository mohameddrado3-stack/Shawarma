import { describe, expect, it } from 'vitest';
import { SafeStorage } from '../../src/core/storage';

function createMemoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key: string) => values.get(key) ?? null,
    key: (index: number) => [...values.keys()][index] ?? null,
    removeItem: (key: string) => { values.delete(key); },
    setItem: (key: string, value: string) => { values.set(key, String(value)); }
  } as Storage;
}

describe('SafeStorage', () => {
  it('stores and reads structured values using a namespaced key', () => {
    const backend = createMemoryStorage();
    const store = new SafeStorage(backend);
    expect(store.set('settings', { music: 0.4 })).toBe(true);
    expect(store.get('settings', { music: 1 })).toEqual({ music: 0.4 });
    expect(backend.getItem('shawarma:v1:settings')).not.toBeNull();
  });

  it('returns the fallback when stored JSON is damaged', () => {
    const backend = createMemoryStorage();
    backend.setItem('shawarma:v1:progress', '{bad json');
    const store = new SafeStorage(backend);
    expect(store.get('progress', { stage: 1 })).toEqual({ stage: 1 });
  });

  it('removes a namespaced value', () => {
    const backend = createMemoryStorage();
    const store = new SafeStorage(backend);
    store.set('theme', 'midnight');
    store.remove('theme');
    expect(store.get('theme', 'default')).toBe('default');
  });
});