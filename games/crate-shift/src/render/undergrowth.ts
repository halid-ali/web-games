import type { StyleId } from '../styles.ts';
import { WOODS, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { mossyLog, mushrooms, stump } from './place/forest-things.ts';
import { tuft } from './place/meadow-things.ts';
import type { Plan } from './plan.ts';
import { choose, overgrow, stand, type Often } from './wall-things.ts';

type Kind = 'mushrooms' | 'fern' | 'log' | 'stump';
const OFTEN: Often<Kind> = [
  ['mushrooms', 2],
  ['fern', 2],
  ['log', 2],
  ['stump', 1],
];

/** Moss on the stones, and mushrooms, ferns and old wood on the outer walls. */
export function growForest(plan: Plan, { scene }: Theme, style: StyleId, out: Surfaces): void {
  const [fern, , moss] = scene.decorColors;
  overgrow(out.matte, moss, 0.62, style);
  const things = {
    mushrooms: () => mushrooms(WOODS.brownCaps),
    fern: (rng) => tuft(fern, rng),
    log: mossyLog,
    stump,
  } satisfies Parameters<typeof stand<Kind>>[1];
  stand(choose(plan, OFTEN, 0.4), things, 1.15, style, out);
}
