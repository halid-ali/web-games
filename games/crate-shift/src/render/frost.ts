import type { StyleId } from '../styles.ts';
import { SNOW, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { shards, snowyFir, snowyRock } from './place/snow-things.ts';
import type { Plan } from './plan.ts';
import { choose, overgrow, stand, type Often } from './wall-things.ts';

type Kind = 'fir' | 'shards' | 'rock';
const OFTEN: Often<Kind> = [
  ['fir', 3],
  ['shards', 3],
  ['rock', 1],
];

/** Snow on the stones, and firs, pieces of ice and a few rocks on the outer walls. */
export function letItSnow(plan: Plan, { scene }: Theme, style: StyleId, out: Surfaces): void {
  overgrow(out.matte, SNOW.white, 0.42, style);
  const things = {
    fir: () => snowyFir(scene.decorColors),
    shards,
    rock: snowyRock,
  } satisfies Parameters<typeof stand<Kind>>[1];
  stand(choose(plan, OFTEN, 0.38), things, 1.12, style, out);
}
