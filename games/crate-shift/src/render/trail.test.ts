import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { PUSH_MS, SLIDE_MS } from '../timing.ts';
import { shares, Trail, type Step } from './trail.ts';

const step = (x: number, more: Partial<Step<string>> = {}): Step<string> => ({
  from: new Vector3(x, 0, 0),
  to: new Vector3(x + 1, 0, 0),
  ms: 100,
  ...more,
});

describe('Trail', () => {
  it('walks one step in its time', () => {
    const trail = new Trail<string>();
    trail.push(step(0));
    expect(trail.advance(25)).toBeCloseTo(0.25);
    expect(trail.part).toBeCloseTo(0.25);
    expect(trail.advance(75)).toBeCloseTo(0.75);
    expect(trail.current).toBeNull();
    expect(trail.advance(50)).toBe(0);
  });

  it('hurries when steps are waiting, but visits every cell in order', () => {
    const trail = new Trail<string>();
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) trail.push(step(i, { onArrive: () => seen.push(i) }));
    let time = 0;
    for (; trail.length; time += 5) trail.advance(5);
    expect(seen).toEqual([0, 1, 2, 3, 4]);
    expect(time).toBeLessThan(350);
  });

  it('knows which crates still have to move and forgets everything when cleared', () => {
    const trail = new Trail<string>();
    let arrived = false;
    const [from, to] = [new Vector3(), new Vector3()];
    trail.push(step(0, { crate: { crate: 'a', from, to }, onArrive: () => (arrived = true) }));
    expect([trail.has('a'), trail.has('b')]).toEqual([true, false]);
    trail.clear();
    trail.advance(500);
    expect([trail.has('a'), arrived]).toEqual([false, false]);
  });
});

describe('shares', () => {
  it('keeps worker and crate together on a normal push', () => {
    expect(shares({ ms: PUSH_MS }, 0.4)).toEqual({ worker: 0.4, crate: 0.4 });
  });

  it('lets the crate go on alone over ice', () => {
    const slide = 3;
    const step = { ms: PUSH_MS + slide * SLIDE_MS, slide };
    const stop = PUSH_MS / step.ms;
    // Until he stops, both have gone the same way: one of the four cells of the crate.
    expect(shares(step, stop / 2).worker).toBeCloseTo(0.5);
    expect(shares(step, stop / 2).crate).toBeCloseTo(0.5 / 4);
    expect(shares(step, stop).worker).toBeCloseTo(1);
    expect(shares(step, stop).crate).toBeCloseTo(1 / 4);
    expect(shares(step, (1 + stop) / 2)).toEqual({ worker: 1, crate: expect.closeTo(2.5 / 4) });
    expect(shares(step, 1)).toEqual({ worker: 1, crate: expect.closeTo(1) });
  });
});
