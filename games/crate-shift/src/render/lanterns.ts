import type { StyleId } from '../styles.ts';
import { CAMP, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { fir, LANTERN_LIGHT, lantern, owl } from './place/camp-things.ts';
import type { Part } from './place/parts.ts';
import { shineOn, type Lamp } from './place/place.ts';
import type { Plan } from './plan.ts';
import { choose as pick, stand, TOP, type Often } from './wall-things.ts';

const SCALE = 1.15;
type Kind = 'lantern' | 'fir' | 'owl';
const OFTEN: Often<Kind> = [
  ['lantern', 3],
  ['fir', 4],
  ['owl', 1],
];

const choose = (plan: Plan) => pick(plan, OFTEN, 0.48);

/** The lamps on the walls. They light the stones and the floor around them. */
export function wallLamps(plan: Plan, { scene }: Theme, style: StyleId): Lamp[] {
  if (scene.decor !== 'lanterns') return [];
  const [x, y] = LANTERN_LIGHT;
  return choose(plan)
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

/** Lanterns, firs and an owl on the outer walls, and the light of the lanterns. */
export function hangLanterns(plan: Plan, theme: Theme, style: StyleId, out: Surfaces): void {
  const [low, middle, high] = theme.scene.decorColors;
  const things: Readonly<Record<Kind, () => Part[]>> = {
    lantern,
    fir: () => fir([low, middle, high]),
    owl,
  };
  stand(choose(plan), things, SCALE, style, out);
  shineOn(out.matte, wallLamps(plan, theme, style), CAMP.light);
}
