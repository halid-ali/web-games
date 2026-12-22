/** Mono samples in [-1, 1]. Plain data, so clips can be made and tested without a browser. */
export interface SoundClip {
  readonly sampleRate: number;
  readonly samples: Float32Array<ArrayBuffer>;
}

export interface PlayOptions {
  /** 0 to 1, default 1. */
  readonly volume?: number;
  /** Playback speed, which also shifts the pitch. Default 1. */
  readonly rate?: number;
  /** Seconds to wait before the sound starts. Default 0. */
  readonly delay?: number;
}

export interface AudioOutput {
  /** Makes clips playable by id. Can be called again to replace or add clips. */
  load(clips: Readonly<Record<string, SoundClip>>): void;
  /** Does nothing for an unknown id, while disabled or where audio is unsupported. */
  play(id: string, options?: PlayOptions): void;
  /** Turns everything on or off, music included. */
  setEnabled(enabled: boolean): void;
  /**
   * Repeats a clip in the background, fading over from the one before; null stops it.
   * Starts as soon as the clip is loaded and the browser allows sound.
   */
  setMusic(id: string | null, volume?: number): void;
}

/** A sound that could not start within this time would no longer match what it belongs to. */
const MAX_LATE_MS = 250;
/** Seconds. */
const MUSIC_FADE_IN = 1.5;
const MUSIC_FADE_OUT = 0.5;

/**
 * Web Audio output. Browsers only allow sound after a user gesture, so the context is
 * created and resumed from gestures. The listeners stay, because iOS stops the context
 * again when a call comes in or the app goes to the background.
 */
export function createWebAudio(): AudioOutput {
  const buffers = new Map<string, AudioBuffer>();
  let enabled = true;
  let context: AudioContext | null = null;
  let output: AudioNode | null = null;
  let wanted: { readonly id: string; readonly volume: number } | null = null;
  let music: { source: AudioBufferSourceNode; gain: GainNode; buffer: AudioBuffer } | null = null;

  const open = (): AudioContext | null => {
    if (context) return context;
    if (typeof AudioContext === 'undefined') return null;
    try {
      // 'ambient' mixes with the player's own music and follows the iPhone's silent switch.
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'ambient';
      context = new AudioContext({ latencyHint: 'interactive' });
      // Keeps overlapping sounds from clipping.
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;
      limiter.connect(context.destination);
      output = limiter;
      updateMusic();
    } catch {
      context = null;
    }
    return context;
  };

  /** Brings the music that plays in line with the music that is wanted. */
  function updateMusic(): void {
    if (!context || !output) return;
    const buffer = wanted ? buffers.get(wanted.id) : undefined;
    const now = context.currentTime;
    if (music && music.buffer !== buffer) {
      const { source, gain } = music;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, MUSIC_FADE_OUT / 3);
      source.stop(now + MUSIC_FADE_OUT * 2);
      music = null;
    }
    if (!wanted || !buffer) return;
    if (!music) {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = context.createGain();
      gain.gain.value = 0;
      source.connect(gain).connect(output);
      source.start();
      music = { source, gain, buffer };
    }
    music.gain.gain.setTargetAtTime(wanted.volume, now, MUSIC_FADE_IN / 3);
  }

  const resume = async (): Promise<boolean> => {
    const ctx = open();
    if (!ctx) return false;
    try {
      if (ctx.state !== 'running') await ctx.resume();
    } catch {
      return false;
    }
    return ctx.state === 'running';
  };

  const start = (buffer: AudioBuffer, { volume = 1, rate = 1, delay = 0 }: PlayOptions): void => {
    if (!context || !output || !enabled) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(output);
    source.start(context.currentTime + delay);
  };

  if (typeof document !== 'undefined') {
    const wake = () => {
      if (enabled) void resume();
    };
    for (const type of ['touchend', 'click', 'keydown']) {
      document.addEventListener(type, wake, { capture: true, passive: true });
    }
    // A running context keeps the audio hardware on, so pause it in the background.
    document.addEventListener('visibilitychange', () => {
      if (!context) return;
      if (document.hidden) void context.suspend().catch(() => undefined);
      else wake();
    });
  }

  return {
    load(clips) {
      if (typeof AudioBuffer === 'undefined') return;
      for (const [id, { sampleRate, samples }] of Object.entries(clips)) {
        const buffer = new AudioBuffer({ length: samples.length, sampleRate, numberOfChannels: 1 });
        buffer.copyToChannel(samples, 0);
        buffers.set(id, buffer);
      }
      updateMusic();
    },
    play(id, options = {}) {
      const buffer = buffers.get(id);
      if (!enabled || !buffer) return;
      if (context?.state === 'running') {
        start(buffer, options);
        return;
      }
      const asked = performance.now();
      void resume().then((running) => {
        if (running && performance.now() - asked < MAX_LATE_MS) start(buffer, options);
      });
    },
    setEnabled(next) {
      enabled = next;
      if (next && context) void resume();
      if (!next) void context?.suspend().catch(() => undefined);
    },
    setMusic(id, volume = 1) {
      wanted = id === null ? null : { id, volume };
      updateMusic();
    },
  };
}
