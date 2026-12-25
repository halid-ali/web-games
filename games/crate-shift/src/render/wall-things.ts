import { Color } from 'three';
import { createRng, type Rng } from '@web-games/core';
import type { StyleId } from '../styles.ts';
import { mist } from './noise.ts';
import { put, type Out, type Part } from './place/parts.ts';
import type { Cell, Plan } from './plan.ts';
import type { Sculpture } from './sculpture.ts';

/** Where things stand on the uneven stones of low-poly and on the cubes of voxel. */
export const TOP: Readonly<Record<StyleId, number>> = { lowPoly: 0.31, voxel: 0.4 };
/** Finer cubes than far below, because these things are seen up close. */
const CUBE = 1 / 14;
/** Things keep this distance, so that each one can be recognized on a phone. */
const APART = 1.2;

/** Which kinds there are, and how often each one comes. */
export type Often<Kind> = readonly (readonly [Kind, number])[];

export interface Chosen<Kind> {
  readonly cell: Cell;
  readonly kind: Kind;
  readonly turn: number;
}

/** Every kind gets its turn before one comes again, so small levels show all of them. */
function* deal<Kind>(often: Often<Kind>, rng: Rng): Generator<Kind, never> {
  for (;;) {
    yield* often.map(([kind]) => kind);
    const bag = often.flatMap(([kind, count]) => Array<Kind>(count - 1).fill(kind));
    while (bag.length) yield bag.splice(rng.int(0, bag.length - 1), 1)[0]!;
  }
}

/** Picks the walls that carry something, the same for every style. `share` of them, at most. */
export function choose<Kind>(plan: Plan, often: Often<Kind>, share: number): Chosen<Kind>[] {
  const rng = createRng(23);
  const next = deal(often, rng);
  const chosen: Chosen<Kind>[] = [];
  for (const cell of plan.quiet) {
    if (chosen.some((c) => Math.hypot(c.cell.x - cell.x, c.cell.z - cell.z) < APART)) continue;
    if (rng.next() > share) continue;
    chosen.push({ cell, kind: next.next().value, turn: (rng.next() - 0.5) * 0.5 });
  }
  return chosen;
}

/** Builds the things on their walls. */
export function stand<Kind extends string>(
  chosen: readonly Chosen<Kind>[],
  things: Readonly<Record<Kind, (rng: Rng) => readonly Part[]>>,
  scale: number,
  style: StyleId,
  out: Out,
): void {
  const rng = createRng(29);
  for (const { cell, kind, turn } of chosen) {
    const { x, z } = cell;
    out.matte.startCell(x, z);
    out.glow.startCell(x, z);
    put(things[kind](rng), { at: [x, TOP[style], z], scale, turn }, style, rng, out, CUBE);
  }
}

/** Lets something green grow in patches on top of the stones, up to this share of them. */
export function overgrow(stones: Sculpture, color: string, share: number, style: StyleId): void {
  const [green, fresh] = [new Color(color), new Color()];
  stones.recolor(
    (stone, { x, y, z }, normal) => {
      if (y < 0.16 || normal.y < 0.35) return;
      const here = mist(x * 1.1 + 20, z * 1.1, 0) * 0.7 + mist(x * 3.3, z * 3.3 + 9, 0) * 0.3;
      if (here > share) return;
      // The shades of the stone stay visible.
      const shade = 0.75 + (stone.r + stone.g + stone.b) * 0.4;
      stone.lerp(fresh.copy(green).multiplyScalar(shade), 0.88);
    },
    style === 'voxel' ? 6 : 3,
  );
}
