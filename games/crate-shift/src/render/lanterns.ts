import { createRng, type Rng } from '@web-games/core';
import type { StyleId } from '../styles.ts';
import { CAMP, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { fir, LANTERN_LIGHT, lantern, owl } from './place/camp-things.ts';
import { put, type Part } from './place/parts.ts';
import { shineOn, type Lamp } from './place/place.ts';
import type { Cell, Plan } from './plan.ts';

const SCALE = 1.15;
/** Where things stand on the uneven stones of low-poly and on the cubes of voxel. */
const TOP: Readonly<Record<StyleId, number>> = { lowPoly: 0.31, voxel: 0.4 };
/** Finer cubes than far below, because these things are seen up close. */
const CUBE = 1 / 14;
/** Things keep this distance, so that each one can be recognized on a phone. */
const APART = 1.2;

type Kind = 'lantern' | 'fir' | 'owl';
const OFTEN: readonly (readonly [Kind, number])[] = [
  ['lantern', 3],
  ['fir', 4],
  ['owl', 1],
];

/** Every kind gets its turn before one comes again, so small levels show all of them. */
function* deal(rng: Rng): Generator<Kind, never> {
  for (;;) {
    yield* OFTEN.map(([kind]) => kind);
    const bag = OFTEN.flatMap(([kind, count]) => Array<Kind>(count - 1).fill(kind));
    while (bag.length) yield bag.splice(rng.int(0, bag.length - 1), 1)[0]!;
  }
}

/** What stands on the walls at night, the same for every style. */
function choose(plan: Plan): { cell: Cell; kind: Kind; turn: number }[] {
  const rng = createRng(23);
  const next = deal(rng);
  const chosen: { cell: Cell; kind: Kind; turn: number }[] = [];
  for (const cell of plan.quiet) {
    if (chosen.some((c) => Math.hypot(c.cell.x - cell.x, c.cell.z - cell.z) < APART)) continue;
    if (rng.next() > 0.48) continue;
    chosen.push({ cell, kind: next.next().value, turn: (rng.next() - 0.5) * 0.5 });
  }
  return chosen;
}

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
  const rng = createRng(29);
  for (const { cell, kind, turn } of choose(plan)) {
    const { x, z } = cell;
    out.matte.startCell(x, z);
    out.glow.startCell(x, z);
    put(things[kind](), { at: [x, TOP[style], z], scale: SCALE, turn }, style, rng, out, CUBE);
  }
  shineOn(out.matte, wallLamps(plan, theme, style), CAMP.light);
}
