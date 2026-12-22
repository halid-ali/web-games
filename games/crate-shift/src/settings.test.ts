import { createMemoryStorage } from '@web-games/core';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from './settings.ts';

describe('settings', () => {
  it('uses the defaults when nothing is saved', async () => {
    expect(await loadSettings(createMemoryStorage())).toEqual(DEFAULT_SETTINGS);
  });

  it('saves and loads every setting', async () => {
    const storage = createMemoryStorage();
    const settings = {
      theme: 'forest',
      style: 'halfPixel',
      sound: false,
      soundSet: 'crystal',
    } as const;
    await saveSettings(storage, settings);
    expect(await loadSettings(storage)).toEqual(settings);
  });

  it('keeps the theme of a save from before styles and sound existed', async () => {
    const storage = createMemoryStorage();
    await storage.set('settings.v1', '{"theme":"day"}');
    expect(await loadSettings(storage)).toEqual({ ...DEFAULT_SETTINGS, theme: 'day' });
  });

  it('ignores unknown values and broken data', async () => {
    const storage = createMemoryStorage();
    for (const raw of [
      '{"theme":"purple","style":"pixel"}',
      '{"theme":3,"style":null,"sound":"no","soundSet":"jazz"}',
      'null',
      '[]',
      '{not json',
    ]) {
      await storage.set('settings.v1', raw);
      expect(await loadSettings(storage), raw).toEqual(DEFAULT_SETTINGS);
    }
  });
});
