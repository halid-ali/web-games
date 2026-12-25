import type { BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import type { StyleId } from '../styles.ts';
import { THEMES, type ThemeId } from '../theme.ts';
import { planLevel } from './plan.ts';
import { WALL_HEIGHT } from './view.ts';
import { builderFor, HALO_HEIGHT, surfaces } from './world.ts';

/** The floor in the middle of a cell; rough walls lean over its edge. */
const INSIDE = 0.4;
/** Stones and bricks are uneven, so a wall may be this much higher than planned. */
const UNEVEN = 0.25;

/**
 * Builds every level in one style. Each style has its own test file, because files run at the
 * same time and this is the slowest part of all tests.
 */
export function checkGround(style: StyleId, themes: readonly ThemeId[]): void {
  describe.each(themes)(`ground in ${style}, %s`, (theme) => {
    // One test per level, so the time limit of a test does not depend on how many there are.
    it.each(LEVELS.map((l) => [l.id, l.level] as const))('%s is sound', (_, level) => {
      const plan = planLevel(level);
      const out = surfaces();
      builderFor(style).ground(plan, THEMES[theme], out);
      const [matte, glow, ice] = [out.matte.build(), out.glow.build(), out.ice.build()];
      const count = (shape: BufferGeometry) => shape.getAttribute('position').count;
      // Light enough for phones.
      expect((count(matte) + count(glow) + count(ice)) / 3).toBeLessThan(40_000);

      const place = (x: number, z: number) => `${x},${z}`;
      const floor = new Set(plan.floor.map((c) => place(c.x, c.z)));
      const quiet = new Set(plan.quiet.map((c) => place(c.x, c.z)));
      let top = -Infinity;
      const inTheWay = new Set<string>();
      for (const shape of [matte, glow, ice]) {
        const [at, cells] = [shape.getAttribute('position'), shape.getAttribute('cell')];
        for (let i = 0; i < at.count; i++) {
          // Every part knows the cell it belongs to, also where it reaches into the next one.
          const [x, z] = [cells.getX(i), cells.getY(i)];
          const y = at.getY(i);
          if (y > WALL_HEIGHT + UNEVEN && !quiet.has(place(x, z))) inTheWay.add(place(x, z));
          const away = Math.max(Math.abs(at.getX(i) - x), Math.abs(at.getZ(i) - z));
          if (shape !== glow && away < INSIDE && floor.has(place(x, z))) top = Math.max(top, y);
        }
      }
      // The floor stays below the shine of the goals, with a little air between the two, or
      // they flicker into each other.
      expect(top).toBeGreaterThan(-0.1);
      expect(top).toBeLessThan(HALO_HEIGHT - 0.005);
      // Tall things stand only where they hide no part of the board.
      expect([...inTheWay]).toEqual([]);
    });
  });
}
