import type { StyleId } from '../styles.ts';
import { MEADOW, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { bush, flowers, tuft } from './place/meadow-things.ts';
import type { Plan } from './plan.ts';
import { choose, overgrow, stand, type Often } from './wall-things.ts';

type Kind = 'bush' | 'daisies' | 'grass' | 'bells';
const OFTEN: Often<Kind> = [
  ['bush', 3],
  ['daisies', 2],
  ['grass', 2],
  ['bells', 1],
];

/** Grass on the stones, and bushes, tufts and a few flowers on the outer walls. Few: the board has to stay calm. */
export function plantFlowers(plan: Plan, { scene }: Theme, style: StyleId, out: Surfaces): void {
  overgrow(out.matte, scene.decorColors[2], 0.34, style);
  const things = {
    bush: () => bush(scene.decorColors),
    daisies: (rng) => flowers(MEADOW.daisy, rng),
    grass: (rng) => tuft(scene.decorColors[1], rng),
    bells: (rng) => flowers(MEADOW.bell, rng),
  } satisfies Parameters<typeof stand<Kind>>[1];
  stand(choose(plan, OFTEN, 0.27), things, 1.1, style, out);
}
