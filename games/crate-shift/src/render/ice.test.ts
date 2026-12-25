import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { STYLE_IDS } from '../styles.ts';
import { contrast, THEMES, THEME_IDS } from '../theme.ts';
import { iceTones } from './ice.ts';
import { planLevel } from './plan.ts';
import { builderFor, surfaces } from './world.ts';

const frozen = LEVELS.filter(({ level }) => level.ice.some(Boolean));

describe('ice', () => {
  // theme.test.ts checks the plain color; the ice also has darker and lighter places.
  it.each(THEME_IDS)('keeps crates and goals easy to see everywhere in %s', (id) => {
    const { board } = THEMES[id];
    const { plain, darkest, lightest } = iceTones(THEMES[id]);
    for (const tone of [plain, darkest, lightest]) {
      expect(contrast(board.crate, `#${tone.getHexString()}`)).toBeGreaterThanOrEqual(1.5);
    }
    // Around goals there are no clouds and no light on the ice.
    for (const tone of [plain, darkest]) {
      expect(contrast(board.goal, `#${tone.getHexString()}`)).toBeGreaterThanOrEqual(2);
    }
  });

  it.each(STYLE_IDS)('covers all of its cells in %s and nothing else', (style) => {
    for (const { level } of frozen) {
      const plan = planLevel(level);
      const out = surfaces();
      builderFor(style).ground(plan, THEMES.night, out);
      const ice = out.ice.build().getAttribute('position');
      const cells = plan.floor.filter((cell) => plan.ice.has(cell.index));
      const seen = new Set<number>();
      for (let i = 0; i < ice.count; i++) {
        const [x, z] = [ice.getX(i), ice.getZ(i)];
        // The frost may reach a little over the edge.
        const near = cells.filter((c) => Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) < 0.58);
        expect(near.length).toBeGreaterThan(0);
        for (const c of near) {
          if (Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) < 0.3) seen.add(c.index);
        }
      }
      expect(seen.size).toBe(cells.length);
    }
  });

  it.each(STYLE_IDS)('looks the same every time a level is built in %s', (style) => {
    const { level } = frozen.at(-1)!;
    const build = () => {
      const out = surfaces();
      builderFor(style).ground(planLevel(level), THEMES.night, out);
      const shape = out.ice.build();
      return ['position', 'color'].map((name) => [...shape.getAttribute(name).array]);
    };
    expect(build()).toEqual(build());
  });
});
