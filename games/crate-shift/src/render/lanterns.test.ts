import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { STYLE_IDS } from '../styles.ts';
import { CAMP, contrast, THEMES } from '../theme.ts';
import { wallLamps } from './lanterns.ts';
import { shineOn } from './place/place.ts';
import { planLevel } from './plan.ts';
import { Sculpture } from './sculpture.ts';

const { night } = THEMES;

describe('lanterns', () => {
  it('stand in every level, on the same walls in both styles', () => {
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const [a, b] = STYLE_IDS.map((style) => wallLamps(plan, night, style));
      expect(a!.length, id).toBeGreaterThan(0);
      expect(a!.map(({ x, z }) => [x, z])).toEqual(b!.map(({ x, z }) => [x, z]));
    }
  });

  it('are only lit in the theme they belong to', () => {
    expect(wallLamps(planLevel(LEVELS[0]!.level), THEMES.forest, 'lowPoly')).toEqual([]);
  });

  // theme.test.ts checks the plain floor; next to a lantern it is brighter.
  it('leave goals easy to see on the lit floor', () => {
    let brightest = Infinity;
    for (const { level } of LEVELS) {
      const plan = planLevel(level);
      const floor = new Sculpture();
      for (const { x, z } of plan.goals) {
        floor.addTriangles([x, 0, z, x, 0, z + 0.1, x + 0.1, 0, z], [new Color(night.board.floor)]);
      }
      shineOn(floor, wallLamps(plan, night, 'lowPoly'), CAMP.light);
      const colors = floor.build().getAttribute('color');
      for (let i = 0; i < colors.count; i++) {
        const lit = new Color(colors.getX(i), colors.getY(i), colors.getZ(i));
        brightest = Math.min(brightest, contrast(night.board.goal, `#${lit.getHexString()}`));
      }
    }
    expect(brightest).toBeGreaterThanOrEqual(3);
  });
});
