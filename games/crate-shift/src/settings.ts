import type { KeyValueStorage } from '@web-games/core';
import { DEFAULT_SOUND_SET, isSoundSetId, type SoundSetId } from './audio/sound-sets.ts';
import { DEFAULT_STYLE, parseStyle, type StyleId } from './styles.ts';
import type { ThemeChoice } from './journey.ts';
import { DEFAULT_THEME, isThemeId } from './theme.ts';

/** Player preferences. Kept apart from progress so either can change on its own. */
export interface Settings {
  readonly theme: ThemeChoice;
  readonly style: StyleId;
  readonly sound: boolean;
  /** Only heard while `sound` is on. */
  readonly music: boolean;
  readonly soundSet: SoundSetId;
  /** For testing: every level can be played. Switched by tapping the title of the level list. */
  readonly unlockAll: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'journey',
  style: DEFAULT_STYLE,
  sound: true,
  music: true,
  soundSet: DEFAULT_SOUND_SET,
  unlockAll: false,
};
const STORAGE_KEY = 'settings.v1';
/** Saves have this number since every chapter has a place of its own. */
const JOURNEY_VERSION = 2;

/**
 * Before the journey every save named a theme, also when nobody had chosen one. So the old default
 * means "not chosen", and all others were picked by the player.
 */
function parseTheme(theme: unknown, version: unknown): ThemeChoice {
  const chosen = version === JOURNEY_VERSION || theme !== DEFAULT_THEME;
  return isThemeId(theme) && chosen ? theme : 'journey';
}

/**
 * Unknown or broken values fall back to the defaults, one field at a time, so older
 * saves (written before a field existed) keep the fields they have.
 */
export async function loadSettings(storage: KeyValueStorage): Promise<Settings> {
  try {
    const raw = await storage.get(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as {
      version?: unknown;
      theme?: unknown;
      style?: unknown;
      sound?: unknown;
      music?: unknown;
      soundSet?: unknown;
      unlockAll?: unknown;
    } | null;
    return {
      theme: parseTheme(parsed?.theme, parsed?.version),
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
  await storage.set(STORAGE_KEY, JSON.stringify({ version: JOURNEY_VERSION, ...settings }));
}
