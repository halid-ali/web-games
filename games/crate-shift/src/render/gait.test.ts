import { describe, expect, it } from 'vitest';
import { FASTEST_FOOT_MS, Gait } from './gait.ts';

const FRAME_MS = 1000 / 60;

/** Walks some cells and returns when the feet landed. */
function walk(gait: Gait, cells: number, cellMs: number): number[] {
  const landings: number[] = [];
  const frames = Math.round((cells * cellMs) / FRAME_MS);
  for (let i = 1; i <= frames; i++) {
    if (gait.advance(cells / frames, FRAME_MS)) landings.push(i * FRAME_MS);
  }
  return landings;
}

describe('Gait', () => {
  it('lands one foot in the middle of every cell', () => {
    const landings = walk(new Gait(), 6, 200);
    expect(landings).toHaveLength(6);
    landings.forEach((at, i) => {
      expect(Math.abs(at - (i + 0.5) * 200)).toBeLessThanOrEqual(FRAME_MS + 1e-6);
    });
  });

  it('keeps an even beat when he goes faster than his feet', () => {
    const landings = walk(new Gait(), 40, FASTEST_FOOT_MS / 3);
    expect(landings.length).toBeGreaterThan(8);
    const gaps = landings.slice(1).map((at, i) => at - landings[i]!);
    for (const gap of gaps) {
      expect(Math.abs(gap - FASTEST_FOOT_MS)).toBeLessThanOrEqual(FRAME_MS + 1e-6);
    }
  });

  it('begins every walk the same way after a rest', () => {
    const gait = new Gait();
    // Eleven pictures, so the landing falls between two of them and not on one.
    const first = walk(gait, 1, 183);
    walk(gait, 7, FASTEST_FOOT_MS / 3);
    gait.rest();
    expect(walk(gait, 1, 183)).toEqual(first);
  });

  it('changes feet with every single step', () => {
    const gait = new Gait();
    const side = () => {
      gait.advance(0.5, 1000);
      const forward = Math.sign(Math.sin(gait.phase));
      gait.advance(0.5, 1000);
      gait.rest();
      return forward;
    };
    expect([side(), side(), side()]).toEqual([1, -1, 1]);
  });
});
