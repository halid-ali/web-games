import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { planLevel } from '../plan.ts';
import { buildLand } from './land.ts';
import { mine } from './mine.ts';
import { gapTo } from './place.ts';

describe('mine', () => {
  it('keeps everything beside the board, with a track behind it', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const { items, lamps, glints } = mine(plan);
      // Track, carts, timber, gold, tools, lanterns and enough rock around them.
      expect(items.length, id).toBeGreaterThan(40);
      for (const { x, z } of items) expect(gapTo(plan, x, z), id).toBeGreaterThan(0.8);
      expect(lamps.filter(({ shine }) => shine).length, id).toBe(4);
      for (const [x, , z] of glints.places) {
        const inside = Math.hypot(x / (plan.width / 2), z / (plan.height / 2));
        expect(inside, id).toBeGreaterThan(1.3);
      }
    }
  });

  it.each(STYLE_IDS)('is light and sound in %s, with parts that shine', (style) => {
    const plan = planLevel(LEVELS[98]!.level);
    const { matte, glow } = buildLand(mine(plan), plan, style);
    const count = [matte, glow].map((shape) => shape.getAttribute('position').count / 3);
    expect(count[0]! + count[1]!).toBeLessThan(80_000);
    expect(count[1]).toBeGreaterThan(0);
    for (const shape of [matte, glow]) {
      for (const name of ['position', 'color', 'normal']) {
        expect(shape.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
      }
    }
  });
});
