import { createMemoryStorage } from '@web-games/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './settings.ts';

describe('settings', () => {
  it('uses the defaults when nothing is saved', async () => {
    expect(await loadSettings(createMemoryStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it('saves and loads the theme and style', async () => {
    const storage = createMemoryStorage();
    await saveSettings(storage, { theme: 'forest', style: 'halfPixel' });
    expect(await loadSettings(storage)).toEqual({ theme: 'forest', style: 'halfPixel' });
  });

  it('keeps the theme of a save from before styles existed', async () => {
    const storage = createMemoryStorage();
    await storage.set('settings.v1', '{"theme":"day"}');
    expect(await loadSettings(storage)).toEqual({ theme: 'day', style: DEFAULT_SETTINGS.style });
  });

  it('ignores unknown values and broken data', async () => {
    const storage = createMemoryStorage();
    for (const raw of [
      '{"theme":"purple","style":"pixel"}',
      '{"theme":3,"style":null}',
      'null',
      '[]',
      '{not json',
    ]) {
      await storage.set('settings.v1', raw);
      expect(await loadSettings(storage), raw).toEqual(DEFAULT_SETTINGS);
    }
  });
});
