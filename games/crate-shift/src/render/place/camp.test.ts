import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { planLevel } from '../plan.ts';
import { camp } from './camp.ts';
import { buildLand } from './land.ts';
import { gapTo } from './place.ts';

describe('camp', () => {
  it('keeps everything beside the board and out of the pond', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const { items, lamps, pond, glints } = camp(plan);
      // Fire, tents, logs, lanterns and enough firs and stones around them.
      expect(items.length, id).toBeGreaterThan(25);
      for (const { x, z } of items) {
        expect(gapTo(plan, x, z), id).toBeGreaterThan(0.8);
        expect(Math.hypot(x - pond!.x, z - pond!.z), id).toBeGreaterThan(pond!.reach);
      }
      for (const [x, , z] of glints.places) {
        expect(Math.hypot(x - pond!.x, z - pond!.z), id).toBeLessThan(pond!.reach);
      }
      expect(lamps.filter(({ shine }) => shine).length, id).toBe(3);
    }
  });

  it.each(STYLE_IDS)('is light and sound in %s, with parts that shine', (style) => {
    const plan = planLevel(LEVELS[98]!.level);
    const { matte, glow } = buildLand(camp(plan), plan, style);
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
