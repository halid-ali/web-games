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
  setEnabled(enabled: boolean): void;
}

/** A sound that could not start within this time would no longer match what it belongs to. */
const MAX_LATE_MS = 250;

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
    } catch {
      context = null;
    }
    return context;
  };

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
      if (!next) void context?.suspend().catch(() => undefined);
    },
  };
}
