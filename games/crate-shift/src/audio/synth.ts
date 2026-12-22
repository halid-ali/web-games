/**
 * Small offline synthesizer: every sound is computed as an array of samples, so the game
 * ships no audio files and the sounds are our own. No browser APIs, so it runs in tests.
 */
import { createRng } from '@web-games/core';

export const SAMPLE_RATE = 44100;
export type Samples = Float32Array<ArrayBuffer>;

/** One sine wave of a tone. `decay` is the time in seconds to fall to about a third. */
export interface Partial {
  /** Multiple of the tone's frequency. */
  readonly ratio: number;
  readonly gain: number;
  readonly decay: number;
}

const silence = (seconds: number): Samples =>
  new Float32Array(Math.max(1, Math.round(seconds * SAMPLE_RATE)));

/** Short linear fade-in, so a sound never starts with a click. */
const fadeIn = (t: number, attack: number) => Math.min(1, t / attack);

/** A struck tone: decaying sine waves. `glide` is the end frequency as a multiple of `freq`. */
export function tone(options: {
  freq: number;
  seconds: number;
  partials: readonly Partial[];
  attack?: number;
  glide?: number;
}): Samples {
  const { freq, seconds, partials, attack = 0.002, glide = 1 } = options;
  const out = silence(seconds);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    let sum = 0;
    for (const p of partials) {
      // Skip what lies above the hearing range; it would only fold back as noise.
      if (freq * p.ratio > 16000) continue;
      sum += p.gain * Math.exp(-t / p.decay) * Math.sin(2 * Math.PI * phase * p.ratio);
    }
    out[i] = sum * fadeIn(t, attack);
    phase += (freq * glide ** (t / seconds)) / SAMPLE_RATE;
  }
  return out;
}

/** Game console style pulse wave, slightly softened. */
export function pulse(options: {
  freq: number;
  seconds: number;
  decay: number;
  /** Share of each cycle that is high: 0.5 is a square wave, 0.25 sounds thinner. */
  duty?: number;
  glide?: number;
}): Samples {
  const { freq, seconds, decay, duty = 0.5, glide = 1 } = options;
  const out = silence(seconds);
  let phase = 0;
  let smooth = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    // Minus the average, so uneven waves stay centered around zero.
    const raw = (phase % 1 < duty ? 1 : -1) - (2 * duty - 1);
    smooth += (raw - smooth) * 0.45;
    out[i] = smooth * Math.exp(-t / decay) * fadeIn(t, 0.002);
    phase += (freq * glide ** (t / seconds)) / SAMPLE_RATE;
  }
  return out;
}

/** Noise through a band-pass filter: thuds, scrapes and puffs. */
export function noise(options: {
  seconds: number;
  decay: number;
  /** Center of the band in Hz. */
  freq: number;
  /** Center at the end; default the same as `freq`. */
  endFreq?: number;
  /** Higher is narrower and more tonal. */
  q?: number;
  attack?: number;
  /** Rough, grainy texture for scraping: grains per second. */
  grain?: number;
  seed?: number;
}): Samples {
  const { seconds, decay, freq, endFreq = freq, q = 1, attack = 0.002, grain, seed = 1 } = options;
  const rng = createRng(seed);
  const out = silence(seconds);
  let low = 0;
  let band = 0;
  let level = 1;
  let target = 1;
  let nextGrain = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    if (grain && i >= nextGrain) {
      target = 0.25 + 0.75 * rng.next();
      nextGrain = i + (SAMPLE_RATE / grain) * (0.5 + rng.next());
    }
    level += (target - level) * 0.01;
    // Topology-preserving state variable filter; stable at every frequency used here.
    const g = Math.tan((Math.PI * freq * (endFreq / freq) ** (t / seconds)) / SAMPLE_RATE);
    const k = 1 / q;
    const input = rng.next() * 2 - 1;
    const v1 = (band + g * (input - low)) / (1 + g * (g + k));
    const v2 = low + g * v1;
    band = 2 * v1 - band;
    low = 2 * v2 - low;
    out[i] = v1 * k * level * Math.exp(-t / decay) * fadeIn(t, attack);
  }
  return out;
}

export interface Layer {
  readonly sound: Samples;
  readonly gain?: number;
  /** Seconds. */
  readonly at?: number;
}

/** Adds sounds together. The result is as long as the last one to end. */
export function mix(...layers: Layer[]): Samples {
  const start = (l: Layer) => Math.round((l.at ?? 0) * SAMPLE_RATE);
  const out = new Float32Array(Math.max(...layers.map((l) => start(l) + l.sound.length)));
  for (const layer of layers) {
    const offset = start(layer);
    const gain = layer.gain ?? 1;
    layer.sound.forEach((s, i) => (out[offset + i]! += s * gain));
  }
  return out;
}

/** Puts a sound in a small room (Schroeder reverb). `wet` is the share of the echo. */
export function room(dry: Samples, wet: number, tail: number): Samples {
  const out = new Float32Array(dry.length + Math.round(tail * SAMPLE_RATE));
  for (const ms of [29.7, 37.1, 41.1, 43.7]) {
    const length = Math.round((ms / 1000) * SAMPLE_RATE);
    // Each echo path fades by 60 dB over the tail.
    const feedback = 10 ** ((-3 * ms) / 1000 / tail);
    const line = new Float32Array(length);
    let damp = 0;
    for (let i = 0; i < out.length; i++) {
      const echo = line[i % length]!;
      damp += (echo - damp) * 0.5;
      line[i % length] = (dry[i] ?? 0) + damp * feedback;
      out[i]! += echo / 4;
    }
  }
  for (const ms of [5, 1.7]) {
    const length = Math.round((ms / 1000) * SAMPLE_RATE);
    const line = new Float32Array(length);
    for (let i = 0; i < out.length; i++) {
      const delayed = line[i % length]!;
      const input = out[i]! + delayed * 0.7;
      line[i % length] = input;
      out[i] = delayed - input * 0.7;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = (dry[i] ?? 0) * (1 - wet) + out[i]! * wet;
  return out;
}

/** Scales the loudest point to `peak` and fades the last few milliseconds to silence. */
export function finish(sound: Samples, peak: number): Samples {
  const loudest = sound.reduce((max, s) => Math.max(max, Math.abs(s)), 0) || 1;
  const fade = Math.min(sound.length, Math.round(0.012 * SAMPLE_RATE));
  return sound.map((s, i) => (s / loudest) * peak * Math.min(1, (sound.length - 1 - i) / fade));
}
