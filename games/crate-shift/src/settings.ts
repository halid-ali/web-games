import type { KeyValueStorage } from '@web-games/core';
import { DEFAULT_SOUND_SET, isSoundSetId, type SoundSetId } from './audio/sound-sets.ts';
import { DEFAULT_STYLE, parseStyle, type StyleId } from './styles.ts';
import { DEFAULT_THEME, isThemeId, type ThemeId } from './theme.ts';

/** Player preferences. Kept apart from progress so either can change on its own. */
export interface Settings {
  readonly theme: ThemeId;
  readonly style: StyleId;
  readonly sound: boolean;
  /** Only heard while `sound` is on. */
  readonly music: boolean;
  readonly soundSet: SoundSetId;
  /** For testing: every level can be played. Switched by tapping the title of the level list. */
  readonly unlockAll: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: DEFAULT_THEME,
  style: DEFAULT_STYLE,
  sound: true,
  music: true,
  soundSet: DEFAULT_SOUND_SET,
  unlockAll: false,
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
      music?: unknown;
      soundSet?: unknown;
      unlockAll?: unknown;
    } | null;
    return {
      theme: isThemeId(parsed?.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
      style: parseStyle(parsed?.style),
      sound: typeof parsed?.sound === 'boolean' ? parsed.sound : DEFAULT_SETTINGS.sound,
      music: typeof parsed?.music === 'boolean' ? parsed.music : DEFAULT_SETTINGS.music,
      soundSet: isSoundSetId(parsed?.soundSet) ? parsed.soundSet : DEFAULT_SETTINGS.soundSet,
      unlockAll: parsed?.unlockAll === true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(storage: KeyValueStorage, settings: Settings): Promise<void> {
  await storage.set(STORAGE_KEY, JSON.stringify(settings));
}
