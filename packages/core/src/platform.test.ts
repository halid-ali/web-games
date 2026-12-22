import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createWebPlatform, createWebStorage } from './platform.ts';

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

describe('audio', () => {
  it('stays silent instead of failing where Web Audio is missing', () => {
    const { audio } = createWebPlatform('test:');
    audio.load({ tick: { sampleRate: 44100, samples: new Float32Array(10) } });
    expect(() => audio.play('tick')).not.toThrow();
    expect(() => audio.setMusic('tick', 0.2)).not.toThrow();
    expect(() => audio.setEnabled(false)).not.toThrow();
  });
});
