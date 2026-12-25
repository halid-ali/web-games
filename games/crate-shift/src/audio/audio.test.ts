import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../logic/index.ts';
import { cuesFor, footstepCue } from './game-sounds.ts';
import { renderMusic } from './music.ts';
import {
  SOUND_IDS,
  SOUND_SET_IDS,
  soundMakers,
  type SoundId,
  type SoundSetId,
} from './sound-sets.ts';
import { SAMPLE_RATE, type Samples } from './synth.ts';

function createSounds(set: SoundSetId): Record<SoundId, Samples> {
  const entries = Object.entries(soundMakers(set)).map(([id, make]) => [id, make()]);
  return Object.fromEntries(entries) as Record<SoundId, Samples>;
}

function loudest(samples: Samples): number {
  return samples.reduce((max, s) => Math.max(max, Math.abs(s)), 0);
}

describe('sound sets', () => {
  it.each(SOUND_SET_IDS)('%s has every sound, without clipping or clicks', (set) => {
    const sounds = createSounds(set);
    expect(Object.keys(sounds).sort()).toEqual([...SOUND_IDS].sort());
    for (const id of SOUND_IDS) {
      const samples = sounds[id];
      const peak = loudest(samples);
      const average = samples.reduce((sum, s) => sum + s, 0) / samples.length;
      expect(samples.every(Number.isFinite), id).toBe(true);
      expect(peak, id).toBeGreaterThan(0.1);
      expect(peak, id).toBeLessThanOrEqual(0.8);
      expect(Math.abs(average), id).toBeLessThan(0.02);
      expect(Math.abs(samples[0]!), id).toBeLessThan(0.01);
      expect(Math.abs(samples.at(-1)!), id).toBeLessThan(0.001);
    }
  });

  it('keeps sounds that repeat a lot short and quieter than rewards', () => {
    for (const set of SOUND_SET_IDS) {
      const sounds = createSounds(set);
      const peak = (id: SoundId) => loudest(sounds[id]);
      for (const id of ['step1', 'step2', 'push', 'slide', 'bump'] as const) {
        const longest = id === 'slide' ? 0.5 : 0.3;
        expect(sounds[id].length / SAMPLE_RATE, `${set} ${id}`).toBeLessThan(longest);
        expect(peak(id), `${set} ${id}`).toBeLessThan(peak('dock1'));
      }
      expect(peak('solved')).toBeGreaterThan(peak('dock1'));
    }
  });
});

describe('cuesFor', () => {
  const push: GameEvent = { type: 'push', dir: 'right', from: 1, to: 2 };
  const dock = (docked: number, total: number): GameEvent => ({
    type: 'dock',
    at: 2,
    docked,
    total,
  });
  const ids = (events: GameEvent[]) => cuesFor(events, 1).map((c) => c.id);

  it('plays a higher note for every crate that lands on a goal', () => {
    expect(ids([push, dock(1, 4)])).toEqual(['push', 'dock1']);
    expect(ids([push, dock(3, 4)])).toEqual(['push', 'dock3']);
    expect(ids([push, dock(9, 12)])).toEqual(['push', 'dock6']);
  });

  it('plays the solved tune instead of the last note', () => {
    expect(ids([push, dock(4, 4), { type: 'solved' }])).toEqual(['push', 'solved']);
  });

  it('lets a crate land later the further it slides', () => {
    const slide = (cells: number): GameEvent => ({ type: 'slide', cells, hit: true });
    expect(ids([push, slide(2)])).toEqual(['push', 'slide', 'bump']);
    expect(ids([push, slide(2), dock(1, 4)])).toEqual(['push', 'slide', 'dock1']);
    const landing = (events: GameEvent[]) => cuesFor(events, 1).at(-1)!.delay!;
    expect(landing([push, slide(3), dock(1, 4)])).toBeGreaterThan(landing([push, dock(1, 4)]));
  });

  it('leaves the sound of a step to the feet', () => {
    expect(ids([{ type: 'step', dir: 'up' }])).toEqual([]);
  });

  it('varies footsteps', () => {
    const cues = [1, 2, 3, 4, 5].map(footstepCue);
    expect(new Set(cues.map((c) => c.id)).size).toBe(2);
    expect(new Set(cues.map((c) => c.rate)).size).toBe(5);
  });
});

describe('music', () => {
  it.each(SOUND_SET_IDS)('%s plays a loop without a seam, clipping or silence', (set) => {
    const loop = renderMusic(set);
    expect(loop.length / SAMPLE_RATE).toBeCloseTo((32 * 60) / 72, 1);
    expect(loop.every(Number.isFinite)).toBe(true);
    expect(loudest(loop)).toBeCloseTo(0.6, 2);
    // The step from the end back to the start is no bigger than between other samples.
    expect(Math.abs(loop[0]! - loop.at(-1)!)).toBeLessThan(0.02);
    const part = Math.round(SAMPLE_RATE / 2);
    for (let i = 0; i + part <= loop.length; i += part) {
      expect(loudest(loop.slice(i, i + part)), `at ${i / SAMPLE_RATE} s`).toBeGreaterThan(0.08);
    }
  });
});
