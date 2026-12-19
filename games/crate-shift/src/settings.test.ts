import { createMemoryStorage } from '@web-games/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './settings.ts';

describe('settings', () => {
  it('uses the defaults when nothing is saved', async () => {
    expect(await loadSettings(createMemoryStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it('saves and loads the theme', async () => {
    const storage = createMemoryStorage();
    await saveSettings(storage, { theme: 'forest' });
    expect(await loadSettings(storage)).toEqual({ theme: 'forest' });
  });

  it('ignores unknown themes and broken data', async () => {
    const storage = createMemoryStorage();
    for (const raw of ['{"theme":"purple"}', '{"theme":3}', 'null', '[]', '{not json']) {
      await storage.set('settings.v1', raw);
      expect(await loadSettings(storage), raw).toEqual(DEFAULT_SETTINGS);
    }
  });
});
