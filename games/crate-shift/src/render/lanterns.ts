import type { StyleId } from '../styles.ts';
import { CAMP, PIT, type Decor, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { fir, LANTERN_LIGHT, lantern, owl } from './place/camp-things.ts';
import { ore, pickaxe } from './place/mine-things.ts';
import type { Part } from './place/parts.ts';
import { shineOn, type Lamp } from './place/place.ts';
import type { Plan } from './plan.ts';
import { choose as pick, stand, TOP, type Often } from './wall-things.ts';

const SCALE = 1.15;
type Kind = 'lantern' | 'fir' | 'owl' | 'ore' | 'pickaxe';

/** What stands on walls that have lanterns, and the color of their light. */
const LIT: Partial<Record<Decor, { readonly often: Often<Kind>; readonly light: string }>> = {
  lanterns: {
    often: [
      ['lantern', 3],
      ['fir', 4],
      ['owl', 1],
    ],
    light: CAMP.light,
  },
  diggings: {
    // No carts: up here they would look like crates.
    often: [
      ['lantern', 3],
      ['ore', 3],
      ['pickaxe', 2],
    ],
    light: PIT.light,
  },
};
const SHARE = 0.48;

/** The lamps on the walls. They light the stones and the floor around them. */
export function wallLamps(plan: Plan, { scene }: Theme, style: StyleId): Lamp[] {
  const lit = LIT[scene.decor];
  if (!lit) return [];
  const [x, y] = LANTERN_LIGHT;
  return pick(plan, lit.often, SHARE)
    .filter(({ kind }) => kind === 'lantern')
    .map(({ cell }) => ({
      x: cell.x + x * SCALE,
      y: TOP[style] + y * SCALE,
      z: cell.z,
      reach: 2.7,
      power: 0.95,
      shine: 1.7,
    }));
}

/** Lanterns and what goes with them on the outer walls, and the light they give. */
export function hangLanterns(plan: Plan, theme: Theme, style: StyleId, out: Surfaces): void {
  const lit = LIT[theme.scene.decor];
  if (!lit) return;
  const [low, middle, high] = theme.scene.decorColors;
  const things: Readonly<Record<Kind, () => Part[]>> = {
    lantern,
    fir: () => fir([low, middle, high]),
    owl,
    ore,
    pickaxe,
  };
  stand(pick(plan, lit.often, SHARE), things, SCALE, style, out);
  shineOn(out.matte, wallLamps(plan, theme, style), lit.light);
}
