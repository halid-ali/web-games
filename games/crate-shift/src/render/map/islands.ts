import { createRng } from '@web-games/core';
import { CAMP, ISLES, MEADOW, WOODS, type ThemeId } from '../../theme.ts';
import { boulder, campfire, fir, lantern, LANTERN_LIGHT, tent } from '../place/camp-things.ts';
import { barrels, forklift, rack } from '../place/depot.ts';
import { mossyLog, mossyRock, mushrooms, stump } from '../place/forest-things.ts';
import { bush, flowers, oak } from '../place/meadow-things.ts';
import { cart, ore, rail, spire, timber } from '../place/mine-things.ts';
import { apart, box, type Part } from '../place/parts.ts';
import { igloo, shards, snowyFir } from '../place/snow-things.ts';
import type { Point } from './route.ts';

/** The islands are designed for a radius of 1.62 and then made smaller. */
const SIZE = 0.8;

export interface Thing {
  readonly parts: readonly Part[];
  /** From the middle of the island. */
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly turn: number;
  /** Where its light is, from its foot: to the side, up, how far it reaches, how big it shines. */
  readonly light?: readonly [number, number, number, number];
}

export interface Island {
  /** The color of the ground and of the earth below it. */
  readonly colors: readonly [string, string];
  /** Where the miner stands. All ways to the bridges begin here and stay free. */
  readonly stand: Point;
  readonly things: readonly Thing[];
}

const thing = (
  parts: readonly Part[],
  x: number,
  z: number,
  scale: number,
  turn = 0,
  light?: Thing['light'],
): Thing => ({
  parts,
  x: x * SIZE,
  z: z * SIZE,
  scale: scale * SIZE,
  turn,
  ...(light && { light: [light[0], light[1], light[2] * SIZE, light[3] * SIZE] }),
});

const lamp = (reach: number, shine: number): Thing['light'] => [
  LANTERN_LIGHT[0],
  LANTERN_LIGHT[1],
  reach,
  shine,
];

/** Blocks cut out of a frozen lake. Only here: next to a board they would look like crates. */
function iceBlocks(): Part[] {
  const [low, side, top] = ISLES.iceBlocks;
  return apart([
    box(low, [-0.2, 0.18, 0], [0.2, 0.18, 0.2]),
    box(side, [0.24, 0.16, 0.06], [0.18, 0.16, 0.18]),
    box(top, [0, 0.5, 0.02], [0.18, 0.15, 0.18]),
  ]);
}

/** Every place of the game, small enough for the map. */
export function island(id: ThemeId): Island {
  const rng = createRng(12);
  const make = (stand: Point, things: readonly Thing[]): Island => ({
    colors: ISLES[id],
    stand: [stand[0] * SIZE, stand[1] * SIZE],
    things,
  });
  switch (id) {
    case 'day':
      return make(
        [0, 0.3],
        [
          thing(oak(rng), -0.75, -0.6, 1.15),
          thing(oak(rng), 1.08, -0.02, 0.9),
          thing(bush(MEADOW.bush), 1, 0.75, 0.7),
          thing(flowers(MEADOW.daisy, rng), -1.1, 0.45, 0.8),
          thing(boulder(MEADOW.boulder), -0.2, -1.2, 0.6),
        ],
      );
    case 'warehouse':
      return make(
        [-0.02, 0.14],
        [
          // Along the shore between the bridges at ten and three o'clock.
          thing(rack(createRng(7)), 0.3, -1.35, 1.05, -0.26),
          // Between the bridges at ten and seven.
          thing(barrels(), -1.48, 0.34, 0.85),
          // At five o'clock.
          thing(forklift(), 0.55, 1.22, 0.85, 0.4),
        ],
      );
    case 'forest':
      return make(
        [0.1, 0.1],
        [
          thing(fir(WOODS.fir), -0.7, 0.8, 1.25),
          thing(fir(WOODS.fir), -1, -0.15, 1.5),
          thing(fir(WOODS.fir), -0.72, -0.95, 1.1),
          thing(mossyLog(), 0.1, 1.24, 0.8, 0.1),
          thing(mushrooms(WOODS.redCaps), -0.24, -1.3, 0.75),
          thing(stump(), -0.36, -0.55, 0.6),
          thing(mossyRock(), -0.55, 0.3, 0.45),
        ],
      );
    case 'night':
      return make(
        [0.05, 0.42],
        [
          thing(tent(), -0.9, -0.62, 1.1, 0.35),
          thing(campfire(), 0.94, 0.48, 0.9, 0, [0, 0.5, 2.4, 2.2]),
          thing(fir(CAMP.fir), -0.12, -1.25, 1.1),
          thing(fir(CAMP.fir), 1.33, 0.1, 1.2),
          thing(lantern(), 0.55, 1.05, 0.9, 0, lamp(1.4, 1.1)),
        ],
      );
    case 'mine':
      return make(
        [0, 0.72],
        [
          thing(timber(), 0, -0.75, 1.15, 0, [0, 1, 1.8, 1.2]),
          ...[-0.9, 0, 0.9].map((x) => thing(rail(), x, -0.3, 0.9)),
          thing(cart(), 0.25, -0.3, 1),
          thing(spire(rng), -1.1, -0.8, 0.9),
          thing(spire(rng), 1.1, -0.85, 1),
          thing(ore(), -1.24, 0.1, 0.8),
          thing(lantern(), 1.1, 0.4, 0.9, 0, lamp(2, 1.3)),
        ],
      );
    case 'ice':
      return make(
        [0.1, 0.9],
        [
          thing(igloo(), 0.22, -0.66, 1.25),
          thing(snowyFir(), -0.98, -0.95, 1.1),
          thing(snowyFir(), 1.1, -0.75, 1),
          thing(iceBlocks(), 1.1, 0.25, 0.8),
          thing(shards(rng), -0.62, 1.12, 0.7),
        ],
      );
  }
}
