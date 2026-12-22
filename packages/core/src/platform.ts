import { createWebAudio, type AudioOutput } from './audio.ts';

/**
 * Everything that differs between the web and a native app shell lives behind
 * this interface. Games never call localStorage or navigator directly, so a
 * Capacitor-based platform can be swapped in later without touching game code.
 * Storage is async because native storage APIs are async.
 */
export interface KeyValueStorage {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface Haptics {
  /** Short tap feedback. Does nothing where unsupported. */
  tap(): void;
  /** Stronger, two-part feedback for reaching a goal. */
  success(): void;
}

export interface Platform {
  readonly storage: KeyValueStorage;
  readonly haptics: Haptics;
  readonly audio: AudioOutput;
}

export function createMemoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    get: async (key) => data.get(key) ?? null,
    set: async (key, value) => {
      data.set(key, value);
    },
    remove: async (key) => {
      data.delete(key);
    },
  };
}

/** Uses localStorage when it works (it can throw in private mode), memory otherwise. */
export function createWebStorage(prefix: string): KeyValueStorage {
  let ls: Storage | undefined;
  try {
    ls = globalThis.localStorage;
    const probe = `${prefix}__probe`;
    ls.setItem(probe, '1');
    ls.removeItem(probe);
  } catch {
    ls = undefined;
  }
  if (!ls) return createMemoryStorage();
  const store = ls;
  return {
    get: async (key) => store.getItem(prefix + key),
    set: async (key, value) => store.setItem(prefix + key, value),
    remove: async (key) => store.removeItem(prefix + key),
  };
}

export function createWebPlatform(storagePrefix: string): Platform {
  return {
    storage: createWebStorage(storagePrefix),
    haptics: {
      tap() {
        globalThis.navigator?.vibrate?.(10);
      },
      success() {
        globalThis.navigator?.vibrate?.([14, 40, 24]);
      },
    },
    audio: createWebAudio(),
  };
}
