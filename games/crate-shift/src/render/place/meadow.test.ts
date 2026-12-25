import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { planLevel } from '../plan.ts';
import { buildLand } from './land.ts';
import { meadow } from './meadow.ts';
import { gapTo } from './place.ts';
import { farFrom } from './river.ts';

describe('meadow', () => {
  it('keeps the river and everything else beside the board', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const { items, river, radius } = meadow(plan);
      const { path, reach } = river!;
      for (const [x, z] of path) expect(gapTo(plan, x, z), id).toBeGreaterThan(reach);
      // It comes from outside the picture and leaves it again.
      for (const [x, z] of [path[0]!, path.at(-1)!]) {
        expect(Math.hypot(x, z), id).toBeGreaterThan(radius * 0.7);
      }
      expect(items.length, id).toBeGreaterThan(20);
      const [bridge, ...others] = items;
      expect(farFrom(path, bridge!.x, bridge!.z), id).toBeLessThan(reach);
      for (const { x, z } of others) {
        expect(gapTo(plan, x, z), id).toBeGreaterThan(0.8);
        expect(farFrom(path, x, z), id).toBeGreaterThan(reach);
      }
    }
  });

  it.each(STYLE_IDS)('is light and sound in %s', (style) => {
    const plan = planLevel(LEVELS[98]!.level);
    const { matte } = buildLand(meadow(plan), plan, style);
    expect(matte.getAttribute('position').count / 3).toBeLessThan(80_000);
    for (const name of ['position', 'color', 'normal']) {
      expect(matte.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
    }
  });
});
