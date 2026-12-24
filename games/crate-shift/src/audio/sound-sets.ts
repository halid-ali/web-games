/**
 * The sounds of the game, in three characters. Each set brings its own instrument and
 * percussion; the melodies are shared, so every set plays the same tune.
 */
import { finish, mix, noise, pulse, room, tone, type Layer, type Samples } from './synth.ts';

export type SoundSetId = 'wood' | 'crystal' | 'retro';
/** Picker order. */
export const SOUND_SET_IDS: readonly SoundSetId[] = ['retro', 'wood', 'crystal'];
export const DEFAULT_SOUND_SET: SoundSetId = 'retro';

export function isSoundSetId(value: unknown): value is SoundSetId {
  return typeof value === 'string' && (SOUND_SET_IDS as readonly string[]).includes(value);
}

/** Notes for crates landing on goals, in order. The last crate plays the `solved` tune. */
export const DOCK_NOTES = 6;

export const SOUND_IDS = [
  'step1',
  'step2',
  'push',
  'slide',
  'bump',
  'nope',
  'hint',
  'dock1',
  'dock2',
  'dock3',
  'dock4',
  'dock5',
  'dock6',
  'undock',
  'solved',
  'star1',
  'star2',
  'star3',
  'record',
  'undo',
  'restart',
  'tap',
] as const;
export type SoundId = (typeof SOUND_IDS)[number];

// C major pentatonic: any order of these notes sounds good together.
const [G3, B3, G4, C5, D5, E5, G5, A5, C6, D6, E6, G6] = [
  196, 246.94, 392, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98,
] as const;
const DOCK_FREQS = [C5, D5, E5, G5, A5, C6] as const;

interface Instrument {
  /** A melody note. `length` scales how long it rings: 1 is a full note. */
  note(freq: number, length: number): Samples;
  step(variant: 0 | 1): Samples;
  push(): Samples;
  /** A crate gliding away over ice. */
  slide(): Samples;
  bump(): Samples;
  /** Percussion under a crate landing on a goal. */
  land(): Samples;
  /** Seconds of room echo on melodies; 0 for none. */
  readonly tail: number;
}

/** Marimba and wooden knocks. */
const wood: Instrument = {
  tail: 0.7,
  note: (freq, length) =>
    mix(
      {
        sound: tone({
          freq,
          seconds: 0.9 * length,
          partials: [
            { ratio: 1, gain: 1, decay: 0.26 * length },
            { ratio: 3.93, gain: 0.28, decay: 0.07 * length },
            { ratio: 9.2, gain: 0.08, decay: 0.02 },
          ],
        }),
      },
      // The soft mallet hitting the bar.
      { sound: noise({ seconds: 0.03, decay: 0.006, freq: 1400, q: 0.8, seed: 5 }), gain: 0.35 },
    ),
  step: (variant) =>
    mix(
      {
        sound: tone({
          freq: variant ? 172 : 150,
          seconds: 0.08,
          glide: 0.6,
          partials: [{ ratio: 1, gain: 1, decay: 0.018 }],
        }),
      },
      {
        sound: noise({
          seconds: 0.06,
          decay: 0.012,
          freq: variant ? 900 : 760,
          seed: 11 + variant,
        }),
        gain: 0.7,
      },
    ),
  push: () =>
    mix(
      // The crate scraping over the floor.
      {
        sound: noise({
          seconds: 0.19,
          decay: 0.075,
          freq: 620,
          endFreq: 380,
          q: 1.4,
          attack: 0.015,
          grain: 170,
          seed: 21,
        }),
        gain: 1.5,
      },
      { sound: knock(196, 0.03), gain: 0.55 },
      { sound: knock(147, 0.03), gain: 0.4, at: 0.095 },
    ),
  slide: () =>
    mix(
      {
        sound: noise({
          seconds: 0.42,
          decay: 0.16,
          freq: 2100,
          endFreq: 1100,
          q: 1.6,
          attack: 0.05,
          seed: 51,
        }),
      },
      { sound: knock(330, 0.02), gain: 0.18, at: 0.05 },
    ),
  bump: () =>
    mix(
      { sound: knock(138, 0.035) },
      { sound: noise({ seconds: 0.06, decay: 0.012, freq: 420, seed: 31 }), gain: 0.6 },
    ),
  land: () => knock(262, 0.04),
};

/** A hit on a hollow wooden box. */
function knock(freq: number, decay: number): Samples {
  return tone({
    freq,
    seconds: decay * 6,
    glide: 0.92,
    partials: [
      { ratio: 1, gain: 1, decay },
      { ratio: 2.57, gain: 0.45, decay: decay * 0.55 },
      { ratio: 4.95, gain: 0.2, decay: decay * 0.3 },
    ],
  });
}

/** Glass bells with a long shine, everything else airy and soft. */
const crystal: Instrument = {
  tail: 1.4,
  note: (freq, length) =>
    tone({
      freq,
      seconds: 1.5 * length,
      attack: 0.004,
      partials: [
        { ratio: 1, gain: 1, decay: 0.42 * length },
        { ratio: 2.003, gain: 0.4, decay: 0.3 * length },
        { ratio: 3.01, gain: 0.16, decay: 0.16 * length },
        { ratio: 5.43, gain: 0.1, decay: 0.07 * length },
      ],
    }),
  step: (variant) =>
    mix(
      {
        sound: tone({
          freq: variant ? 740 : 660,
          seconds: 0.07,
          partials: [{ ratio: 1, gain: 1, decay: 0.014 }],
        }),
        gain: 0.5,
      },
      {
        sound: noise({ seconds: 0.06, decay: 0.012, freq: 2300, q: 0.9, seed: 12 + variant }),
        gain: 0.5,
      },
    ),
  push: () =>
    mix(
      {
        sound: noise({
          seconds: 0.22,
          decay: 0.09,
          freq: 700,
          endFreq: 1500,
          q: 1.1,
          attack: 0.04,
          seed: 22,
        }),
      },
      {
        sound: tone({
          freq: 220,
          seconds: 0.2,
          attack: 0.01,
          partials: [{ ratio: 1, gain: 1, decay: 0.06 }],
        }),
        gain: 0.45,
      },
    ),
  slide: () =>
    mix(
      {
        sound: noise({
          seconds: 0.45,
          decay: 0.18,
          freq: 3400,
          endFreq: 5200,
          q: 2,
          attack: 0.06,
          seed: 52,
        }),
      },
      {
        sound: tone({
          freq: 1320,
          seconds: 0.4,
          attack: 0.05,
          glide: 1.25,
          partials: [{ ratio: 1, gain: 1, decay: 0.12 }],
        }),
        gain: 0.12,
      },
    ),
  bump: () =>
    tone({
      freq: 175,
      seconds: 0.18,
      attack: 0.004,
      glide: 0.8,
      partials: [
        { ratio: 1, gain: 1, decay: 0.045 },
        { ratio: 2, gain: 0.25, decay: 0.02 },
      ],
    }),
  land: () => noise({ seconds: 0.12, decay: 0.03, freq: 5200, q: 0.8, seed: 41 }),
};

/** Pulse waves and noise bursts, like an 8-bit console. */
const retro: Instrument = {
  tail: 0,
  note: (freq, length) =>
    mix(
      { sound: pulse({ freq, seconds: 0.4 * length, decay: 0.12 * length, duty: 0.25 }) },
      { sound: pulse({ freq: freq / 2, seconds: 0.4 * length, decay: 0.1 * length }), gain: 0.3 },
    ),
  step: (variant) => pulse({ freq: variant ? 262 : 220, seconds: 0.045, decay: 0.015, glide: 0.7 }),
  push: () =>
    mix(
      { sound: noise({ seconds: 0.13, decay: 0.05, freq: 900, endFreq: 420, q: 0.7, seed: 23 }) },
      { sound: pulse({ freq: 110, seconds: 0.12, decay: 0.05, glide: 0.75 }), gain: 0.4 },
    ),
  slide: () =>
    mix(
      { sound: noise({ seconds: 0.34, decay: 0.13, freq: 2600, endFreq: 1500, q: 0.9, seed: 53 }) },
      { sound: pulse({ freq: 660, seconds: 0.3, decay: 0.1, duty: 0.25, glide: 0.55 }), gain: 0.2 },
    ),
  bump: () => pulse({ freq: 130, seconds: 0.1, decay: 0.04, glide: 0.55 }),
  land: () => pulse({ freq: 330, seconds: 0.05, decay: 0.02, glide: 2 }),
};

const INSTRUMENTS: Readonly<Record<SoundSetId, Instrument>> = { wood, crystal, retro };

/** Notes one after another, `gap` seconds apart. */
function run(play: Instrument, freqs: readonly number[], gap: number, length: number): Layer[] {
  return freqs.map((freq, i) => ({ sound: play.note(freq, length), at: i * gap }));
}

/**
 * One function per sound. Computing a sound takes a few milliseconds, so the game makes
 * them one at a time instead of freezing while it starts.
 */
export function soundMakers(set: SoundSetId): Record<SoundId, () => Samples> {
  const play = INSTRUMENTS[set];
  const echo = (sound: Samples, wet = 0.22) => (play.tail ? room(sound, wet, play.tail) : sound);
  const dock = (freq: number) =>
    finish(echo(mix({ sound: play.note(freq, 1) }, { sound: play.land(), gain: 0.45 })), 0.6);

  const star = (freq: number) =>
    finish(echo(mix({ sound: play.note(freq, 0.7) }, { sound: play.land(), gain: 0.6 })), 0.5);

  return {
    step1: () => finish(play.step(0), 0.16),
    step2: () => finish(play.step(1), 0.16),
    push: () => finish(play.push(), 0.34),
    slide: () => finish(play.slide(), 0.22),
    bump: () => finish(play.bump(), 0.34),
    nope: () => finish(mix(...run(play, [B3, G3], 0.075, 0.25)), 0.24),
    hint: () => finish(echo(mix(...run(play, [E5, A5], 0.09, 0.5))), 0.3),
    dock1: () => dock(DOCK_FREQS[0]),
    dock2: () => dock(DOCK_FREQS[1]),
    dock3: () => dock(DOCK_FREQS[2]),
    dock4: () => dock(DOCK_FREQS[3]),
    dock5: () => dock(DOCK_FREQS[4]),
    dock6: () => dock(DOCK_FREQS[5]),
    undock: () => finish(mix(...run(play, [E5, C5], 0.06, 0.35)), 0.24),
    solved: () =>
      finish(
        echo(
          mix(
            { sound: play.land(), gain: 0.45 },
            ...run(play, [C5, E5, G5, C6], 0.1, 1),
            // The chord the whole level was building up to.
            ...[C5, E5, G5, C6].map((freq) => ({
              sound: play.note(freq, 1.6),
              at: 0.46,
              gain: 0.7,
            })),
            // A few high notes sparkling on top.
            ...[E6, G6, D6, G6].map((freq, i) => ({
              sound: play.note(freq, 0.8),
              at: 0.6 + i * 0.09,
              gain: 0.22,
            })),
          ),
          0.3,
        ),
        0.75,
      ),
    star1: () => star(G5),
    star2: () => star(C6),
    star3: () => star(E6),
    record: () => finish(echo(mix(...run(play, [C6, D6, E6, G6, E6, G6], 0.075, 0.6)), 0.3), 0.5),
    undo: () => finish(mix(...run(play, [D5, G4], 0.045, 0.2)), 0.22),
    restart: () => finish(mix(...run(play, [A5, G5, E5, D5, C5], 0.035, 0.25)), 0.3),
    tap: () => finish(play.note(A5, 0.12), 0.2),
  };
}
