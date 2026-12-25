import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { STYLE_IDS } from '../styles.ts';
import { CAMP, contrast, difference, PIT, THEMES } from '../theme.ts';
import { wallLamps } from './lanterns.ts';
import { shineOn } from './place/place.ts';
import { planLevel } from './plan.ts';
import { Sculpture } from './sculpture.ts';

const LIT = [
  ['night', THEMES.night, CAMP.light],
  ['mine', THEMES.mine, PIT.light],
] as const;

describe('lanterns', () => {
  it.each(LIT)('stand in every level of %s, on the same walls in both styles', (_, theme) => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const [a, b] = STYLE_IDS.map((style) => wallLamps(plan, theme, style));
      expect(a!.length, id).toBeGreaterThan(0);
      expect(a!.map(({ x, z }) => [x, z])).toEqual(b!.map(({ x, z }) => [x, z]));
    }
  });

  it('are only lit in the theme they belong to', () => {
    expect(wallLamps(planLevel(LEVELS[0]!.level), THEMES.forest, 'lowPoly')).toEqual([]);
  });

  // Orange light made brown walls look exactly like crates.
  it.each(LIT)('do not turn walls into the color of crates in %s', (_, theme, light) => {
    let nearest = Infinity;
    for (const { level } of LEVELS) {
      const plan = planLevel(level);
      const tops = new Sculpture();
      for (const { x, z } of plan.walls) {
        tops.addTriangles(
          [x, 0.36, z, x, 0.36, z + 0.1, x + 0.1, 0.36, z],
          [new Color(theme.board.wall)],
        );
      }
      shineOn(tops, wallLamps(plan, theme, 'lowPoly'), light);
      const colors = tops.build().getAttribute('color');
      for (let i = 0; i < colors.count; i++) {
        const lit = new Color(colors.getX(i), colors.getY(i), colors.getZ(i));
        for (const part of ['r', 'g', 'b'] as const) lit[part] = Math.min(1, lit[part]);
        nearest = Math.min(nearest, difference(theme.board.crate, `#${lit.getHexString()}`));
      }
    }
    expect(nearest).toBeGreaterThan(25);
  });

  // theme.test.ts checks the plain floor; next to a lantern it is brighter.
  it.each(LIT)('leave goals easy to see on the lit floor of %s', (_, theme, light) => {
    let brightest = Infinity;
    for (const { level } of LEVELS) {
      const plan = planLevel(level);
      const floor = new Sculpture();
      for (const { x, z } of plan.goals) {
        floor.addTriangles([x, 0, z, x, 0, z + 0.1, x + 0.1, 0, z], [new Color(theme.board.floor)]);
      }
      shineOn(floor, wallLamps(plan, theme, 'lowPoly'), light);
      const colors = floor.build().getAttribute('color');
      for (let i = 0; i < colors.count; i++) {
        const lit = new Color(colors.getX(i), colors.getY(i), colors.getZ(i));
        brightest = Math.min(brightest, contrast(theme.board.goal, `#${lit.getHexString()}`));
      }
    }
    expect(brightest).toBeGreaterThanOrEqual(3);
  });
});
