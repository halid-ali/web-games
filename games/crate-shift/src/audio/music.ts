/**
 * The background music: one calm loop, played by the instrument of the chosen sound set.
 * Computed like the other sounds, so there is no music file to download.
 */
import type { SoundSetId } from './sound-sets.ts';
import { SAMPLE_RATE, mix, pulse, tone, type Samples } from './synth.ts';

type Voice = 'bass' | 'pad' | 'pluck' | 'lead';

interface Note {
  readonly voice: Voice;
  /** Start and length in beats. */
  readonly at: number;
  readonly beats: number;
  /** MIDI number: 60 is middle C, 69 is A at 440 Hz. */
  readonly key: number;
  readonly gain: number;
}

const TEMPO = 72;
const BEATS = 32;
/** The loudest point of the loop. How loud it plays is up to the player's device and `volume`. */
const PEAK = 0.6;

/** One bar each: bass note, then three notes of a soft chord with an added color. */
const CHORDS = [
  [48, 64, 67, 71],
  [45, 64, 67, 72],
  [41, 64, 69, 72],
  [43, 62, 67, 71],
  [48, 64, 67, 74],
  [40, 62, 67, 71],
  [41, 60, 69, 72],
  [43, 62, 65, 71],
] as const;
/** Order in which a bar plucks its chord, half a beat apart. */
const PATTERN = [1, 2, 3, 2, 1, 3, 2] as const;
/** The melody only enters in the second half, so the loop does not tire. */
const MELODY = [
  [16, 79, 1.5],
  [17.5, 76, 0.5],
  [18, 74, 2],
  [20.5, 71, 0.5],
  [21, 74, 1],
  [22, 76, 2],
  [24, 81, 1.5],
  [25.5, 79, 0.5],
  [26, 76, 2],
  [28.5, 74, 0.5],
  [29, 71, 1],
  [30, 74, 2],
] as const;

function score(): Note[] {
  const notes: Note[] = [];
  CHORDS.forEach((chord, bar) => {
    const start = bar * 4;
    const [root, ...upper] = chord;
    notes.push({ voice: 'bass', at: start, beats: 3.4, key: root, gain: 0.5 });
    for (const key of upper) {
      notes.push({ voice: 'pad', at: start, beats: 4, key: key - 12, gain: 0.16 });
    }
    PATTERN.forEach((which, i) => {
      // Every other bar leaves one note out, like taking a breath.
      if (bar % 2 === 1 && i === 5) return;
      const gain = i % 2 ? 0.15 : 0.2;
      const at = start + 0.5 + i * 0.5;
      notes.push({ voice: 'pluck', at, beats: 0.5, key: chord[which], gain });
    });
  });
  for (const [at, key, beats] of MELODY) {
    notes.push({ voice: 'lead', at, beats, key, gain: 0.3 });
  }
  return notes;
}

const louder = (sound: Samples, gain: number): Samples => sound.map((s) => s * gain);

function play(set: SoundSetId, voice: Voice, freq: number, seconds: number): Samples {
  if (voice === 'bass') {
    return tone({
      freq,
      seconds: seconds + 0.15,
      attack: 0.012,
      partials: [
        { ratio: 1, gain: 1, decay: seconds * 0.9 },
        { ratio: 2, gain: 0.25, decay: seconds * 0.4 },
        { ratio: 3, gain: 0.1, decay: seconds * 0.25 },
      ],
    });
  }
  if (voice === 'pad') {
    // Two slightly different pitches make a slow shimmer.
    const half = (detune: number) =>
      tone({
        freq: freq * detune,
        seconds: seconds * 1.35,
        attack: seconds * 0.3,
        partials: [
          { ratio: 1, gain: 1, decay: seconds * 0.8 },
          { ratio: 2, gain: set === 'crystal' ? 0.3 : 0.12, decay: seconds * 0.6 },
        ],
      });
    return mix({ sound: half(0.998) }, { sound: half(1.002) });
  }
  switch (set) {
    case 'retro':
      return voice === 'lead'
        ? louder(pulse({ freq, seconds: seconds + 0.2, decay: seconds * 0.7, duty: 0.25 }), 0.42)
        : louder(pulse({ freq, seconds: seconds * 0.8 + 0.08, decay: seconds * 0.35 }), 0.38);
    case 'wood':
      return tone({
        freq,
        seconds: Math.max(0.5, seconds * 1.4),
        attack: 0.003,
        partials: [
          { ratio: 1, gain: 1, decay: 0.3 },
          { ratio: 3.93, gain: 0.14, decay: 0.06 },
          { ratio: 9.2, gain: 0.03, decay: 0.02 },
        ],
      });
    case 'crystal':
      return tone({
        freq,
        seconds: Math.max(1.1, seconds * 2),
        attack: 0.006,
        partials: [
          { ratio: 1, gain: 1, decay: 0.55 },
          { ratio: 2.003, gain: 0.26, decay: 0.35 },
          { ratio: 3.01, gain: 0.08, decay: 0.18 },
        ],
      });
  }
}

/** Takes a moment to compute, so the game does it in a worker. */
export function renderMusic(set: SoundSetId): Samples {
  const beat = 60 / TEMPO;
  const loop = new Float32Array(Math.round(BEATS * beat * SAMPLE_RATE));
  const known = new Map<string, Samples>();
  for (const { voice, at, beats, key, gain } of score()) {
    const name = `${voice} ${key} ${beats}`;
    let sound = known.get(name);
    if (!sound) {
      sound = play(set, voice, 440 * 2 ** ((key - 69) / 12), beats * beat);
      known.set(name, sound);
    }
    const start = Math.round(at * beat * SAMPLE_RATE);
    const fade = Math.min(400, sound.length);
    for (let i = 0; i < sound.length; i++) {
      // What rings past the end is added to the beginning, so the loop has no seam.
      const end = Math.min(1, (sound.length - i) / fade);
      loop[(start + i) % loop.length]! += sound[i]! * gain * end;
    }
  }
  const loudest = loop.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
  return louder(loop, PEAK / loudest);
}
