import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { planLevel } from '../plan.ts';
import { forest } from './forest.ts';
import { buildLand } from './land.ts';
import { gapTo } from './place.ts';

describe('forest', () => {
  it('keeps everything beside the board, fireflies too', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const { items, glints } = forest(plan);
      // Logs, a stump, mushrooms and enough firs and stones around them.
      expect(items.length, id).toBeGreaterThan(30);
      for (const { x, z } of items) expect(gapTo(plan, x, z), id).toBeGreaterThan(0.8);
      // The ring they fly in cuts the corners of the board, but stays out of its middle.
      for (const [x, , z] of glints.places) {
        const inside = Math.hypot(x / (plan.width / 2), z / (plan.height / 2));
        expect(inside, id).toBeGreaterThan(1.3);
      }
    }
  });

  it.each(STYLE_IDS)('is light and sound in %s', (style) => {
    const plan = planLevel(LEVELS[98]!.level);
    const { matte } = buildLand(forest(plan), plan, style);
    expect(matte.getAttribute('position').count / 3).toBeLessThan(80_000);
    for (const name of ['position', 'color', 'normal']) {
      expect(matte.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
    }
  });
});
