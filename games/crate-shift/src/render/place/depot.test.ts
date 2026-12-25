import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { DEPOT } from '../../theme.ts';
import { planLevel } from '../plan.ts';
import { depot, RACK_GAP } from './depot.ts';
import { buildLand } from './land.ts';
import { gapTo, GROUND } from './place.ts';

describe('depot', () => {
  it('surrounds every board with racks that keep their distance', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const { items, radius } = depot(plan);
      // Nothing else has orange beams.
      const racks = items.filter(({ parts }) => parts.some((p) => p.color === DEPOT.beam));
      expect(racks.length, id).toBeGreaterThan(20);
      for (const { x, z } of racks) {
        expect(gapTo(plan, x, z), id).toBeGreaterThan(Math.min(...RACK_GAP));
        expect(Math.hypot(x, z), id).toBeLessThan(radius);
      }
      // On all four sides, because the board can be turned.
      for (const side of [racks.map((r) => r.x), racks.map((r) => r.z)]) {
        expect(Math.min(...side), id).toBeLessThan(0);
        expect(Math.max(...side), id).toBeGreaterThan(0);
      }
      for (const [i, a] of racks.entries()) {
        for (const b of racks.slice(i + 1)) {
          expect(Math.abs(a.x - b.x) > 2.4 || Math.abs(a.z - b.z) > 2, id).toBe(true);
        }
      }
    }
  });

  it.each(STYLE_IDS)('is light and sound in %s, also around the biggest board', (style) => {
    const plans = LEVELS.map(({ level }) => planLevel(level));
    const biggest = plans.reduce((a, b) =>
      Math.max(b.width, b.height) > Math.max(a.width, a.height) ? b : a,
    );
    for (const plan of [plans[0]!, biggest]) {
      const shape = buildLand(depot(plan), plan, style).matte;
      const at = shape.getAttribute('position');
      // Drawn once for each picture, and in every picture while the board turns.
      expect(at.count / 3).toBeLessThan(80_000);
      for (const name of ['position', 'color', 'normal']) {
        expect(shape.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
      }
      let low = Infinity;
      for (let i = 0; i < at.count; i++) low = Math.min(low, at.getY(i));
      expect(low).toBeGreaterThan(GROUND - 0.1);
    }
  });

  it('looks the same every time a level is opened', () => {
    const plan = planLevel(LEVELS[0]!.level);
    const build = () => [
      ...buildLand(depot(plan), plan, 'lowPoly').matte.getAttribute('position').array,
    ];
    expect(build()).toEqual(build());
  });
});
