import type { Rng } from '@web-games/core';
import type { Plan } from '../plan.ts';
import type { Part } from './parts.ts';
import { gapTo, type Item } from './place.ts';

/** Big simple shapes, many of them: large cubes are enough. */
const COARSE = 1 / 8;

/** Where things may stand. */
export interface Ground {
  readonly size: Pick<Plan, 'width' | 'height'>;
  readonly radius: number;
  /** Everything that stands there already. New things join it. */
  readonly items: Item[];
  /** Distance from the water; negative in it. */
  shore(x: number, z: number): number;
}

export interface Scattered {
  readonly parts: (rng: Rng) => readonly Part[];
  readonly count: number;
  /** The smallest and the biggest one. */
  readonly scale: readonly [number, number];
  /** Space to the board. */
  readonly gap: number;
  /** Space to each other, for a thing of size 1. */
  readonly room: number;
}

/** Spreads things around the board, where nothing else stands yet. */
export function scatter(ground: Ground, rng: Rng, things: Scattered): void {
  const { size, radius, items, shore } = ground;
  const { parts, count, gap, room } = things;
  const [small, big] = things.scale;
  for (let placed = 0, tries = 0; placed < count && tries < count * 25; tries++) {
    // Most of it where the player looks, some far away.
    const wide = placed % 4 === 3 ? 10 : 6;
    const x = (rng.next() * 2 - 1) * (size.width / 2 + wide);
    const z = (rng.next() * 2 - 1) * (size.height / 2 + wide);
    const scale = small + rng.next() * (big - small);
    if (Math.hypot(x, z) > radius * 0.93 || gapTo(size, x, z) < gap) continue;
    if (shore(x, z) < scale * 0.4) continue;
    const near = items.some(
      (o) => Math.hypot(o.x - x, o.z - z) < room * 0.5 * scale + o.scale * 0.45,
    );
    if (near) continue;
    const turn = rng.next() * Math.PI * 2;
    items.push({ parts: parts(rng), x, z, scale, turn, cube: COARSE });
    placed++;
  }
}
