import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { planLevel } from '../plan.ts';
import { buildLand } from './land.ts';
import { gapTo } from './place.ts';
import { farFrom } from './river.ts';
import { snowfield } from './snowfield.ts';

describe('snowfield', () => {
  it('keeps everything beside the board and off the frozen river', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const { items, river, glints } = snowfield(plan);
      // Two igloos and enough firs, ice and stones around them.
      expect(items.length, id).toBeGreaterThan(25);
      for (const { x, z } of items) {
        expect(gapTo(plan, x, z), id).toBeGreaterThan(0.8);
        expect(farFrom(river!.path, x, z), id).toBeGreaterThan(river!.reach);
      }
      for (const [x, z] of river!.path) expect(gapTo(plan, x, z), id).toBeGreaterThan(1.8);
      for (const [x, , z] of glints.places) {
        const inside = Math.hypot(x / (plan.width / 2), z / (plan.height / 2));
        expect(inside, id).toBeGreaterThan(1.3);
      }
    }
  });

  // A block of ice would look like a crate of the game.
  it('has nothing that looks like a crate', () => {
    const { items } = snowfield(planLevel(LEVELS[0]!.level));
    expect(items.flatMap(({ parts }) => parts).some(({ kind }) => kind === 'box')).toBe(false);
  });

  it.each(STYLE_IDS)('is light and sound in %s', (style) => {
    const plan = planLevel(LEVELS[98]!.level);
    const { matte } = buildLand(snowfield(plan), plan, style);
    expect(matte.getAttribute('position').count / 3).toBeLessThan(80_000);
    for (const name of ['position', 'color', 'normal']) {
      expect(matte.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
    }
  });
});
