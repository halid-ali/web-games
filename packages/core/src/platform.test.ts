import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createWebStorage } from './platform.ts';

describe('storage', () => {
  it('stores, reads and removes values', async () => {
    const s = createMemoryStorage();
    expect(await s.get('k')).toBeNull();
    await s.set('k', 'v');
    expect(await s.get('k')).toBe('v');
    await s.remove('k');
    expect(await s.get('k')).toBeNull();
  });

  it('falls back to memory when localStorage is missing', async () => {
    const s = createWebStorage('test:');
    await s.set('k', 'v');
    expect(await s.get('k')).toBe('v');
  });
});
