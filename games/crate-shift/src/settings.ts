import type { KeyValueStorage } from '@web-games/core';
import { DEFAULT_SOUND_SET, isSoundSetId, type SoundSetId } from './audio/sound-sets.ts';
import { DEFAULT_STYLE, isStyleId, type StyleId } from './sprites.ts';
import { DEFAULT_THEME, isThemeId, type ThemeId } from './theme.ts';

/** Player preferences. Kept apart from progress so either can change on its own. */
export interface Settings {
  readonly theme: ThemeId;
  readonly style: StyleId;
  readonly sound: boolean;
  readonly soundSet: SoundSetId;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: DEFAULT_THEME,
  style: DEFAULT_STYLE,
  sound: true,
  soundSet: DEFAULT_SOUND_SET,
};
const STORAGE_KEY = 'settings.v1';

/**
 * Unknown or broken values fall back to the defaults, one field at a time, so older
 * saves (written before a field existed) keep the fields they have.
 */
export async function loadSettings(storage: KeyValueStorage): Promise<Settings> {
  try {
    const raw = await storage.get(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as {
      theme?: unknown;
      style?: unknown;
      sound?: unknown;
      soundSet?: unknown;
    } | null;
    return {
      theme: isThemeId(parsed?.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
      style: isStyleId(parsed?.style) ? parsed.style : DEFAULT_SETTINGS.style,
      sound: typeof parsed?.sound === 'boolean' ? parsed.sound : DEFAULT_SETTINGS.sound,
      soundSet: isSoundSetId(parsed?.soundSet) ? parsed.soundSet : DEFAULT_SETTINGS.soundSet,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(storage: KeyValueStorage, settings: Settings): Promise<void> {
  await storage.set(STORAGE_KEY, JSON.stringify(settings));
}
