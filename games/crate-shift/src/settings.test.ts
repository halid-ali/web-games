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
      style: 'voxel',
      sound: false,
      music: false,
      soundSet: 'crystal',
      unlockAll: true,
    } as const;
    await saveSettings(storage, settings);
    expect(await loadSettings(storage)).toEqual(settings);
  });

  it('keeps the theme of a save from before styles and sound existed', async () => {
    const storage = createMemoryStorage();
    await storage.set('settings.v1', '{"theme":"day"}');
    expect(await loadSettings(storage)).toEqual({ ...DEFAULT_SETTINGS, theme: 'day' });
  });

  it('sends players on the journey who never chose a theme', async () => {
    const storage = createMemoryStorage();
    // The old default was saved together with any other setting.
    await storage.set('settings.v1', '{"theme":"night","sound":false}');
    expect(await loadSettings(storage)).toEqual({ ...DEFAULT_SETTINGS, sound: false });
    // Whoever chooses it now keeps it.
    await saveSettings(storage, { ...DEFAULT_SETTINGS, theme: 'night' });
    expect((await loadSettings(storage)).theme).toBe('night');
    await saveSettings(storage, DEFAULT_SETTINGS);
    expect((await loadSettings(storage)).theme).toBe('journey');
  });

  it('reads style names from before the board was 3D', async () => {
    const storage = createMemoryStorage();
    await storage.set('settings.v1', '{"style":"halfPixel"}');
    expect((await loadSettings(storage)).style).toBe('voxel');
    await storage.set('settings.v1', '{"style":"vector"}');
    expect((await loadSettings(storage)).style).toBe('lowPoly');
  });

  it('ignores unknown values and broken data', async () => {
    const storage = createMemoryStorage();
    for (const raw of [
      '{"theme":"purple","style":"pixel"}',
      '{"theme":3,"style":null,"sound":"no","music":1,"soundSet":"jazz","unlockAll":"yes"}',
      'null',
      '[]',
      '{not json',
    ]) {
      await storage.set('settings.v1', raw);
      expect(await loadSettings(storage), raw).toEqual(DEFAULT_SETTINGS);
    }
  });
});
