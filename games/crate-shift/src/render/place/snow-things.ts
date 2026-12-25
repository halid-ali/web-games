import type { Rng } from '@web-games/core';
import { SNOW } from '../../theme.ts';
import { ball, cone, rod, tube, type Part } from './parts.ts';

/** Everything stands on 0, about one cell wide, with its front towards the player. */

const { bark, white, shade } = SNOW;

/** A fir with snow on every step. */
export function snowyFir([low, high]: readonly string[] = SNOW.fir): Part[] {
  return [
    rod(bark, [0, 0, 0], [0, 0.2, 0], 0.06),
    cone(low!, [0, 0.42, 0], [0.36, 0.28, 0.36]),
    cone(white, [0, 0.53, 0], [0.27, 0.2, 0.27]),
    cone(high!, [0, 0.78, 0], [0.27, 0.26, 0.27]),
    cone(white, [0, 0.98, 0], [0.2, 0.26, 0.2]),
  ];
}

export function igloo(): Part[] {
  return [
    ball(white, [0, 0.05, -0.1], [0.56, 0.5, 0.52]),
    tube(shade, [0, 0.13, 0.36], [0.24, 0.2, 0.16]),
    ball(SNOW.door, [0, 0.12, 0.5], [0.15, 0.17, 0.05]),
  ];
}

/** Sharp pieces of ice that grow out of the ground. Never blocks: those would look like crates. */
export function shards(rng: Rng): Part[] {
  const tall = 0.5 + rng.next() * 0.5;
  const [dark, middle, light] = SNOW.shards;
  return [
    cone(middle, [0, tall / 2, 0], [0.24, tall / 2, 0.22]),
    cone(light, [0.24, tall * 0.27, 0.1], [0.15, tall * 0.28, 0.15]),
    cone(dark, [-0.2, tall * 0.2, 0.12], [0.13, tall * 0.2, 0.13]),
  ];
}

/** Round stones with a cap of snow. */
export function snowyRock(): Part[] {
  const [dark, light] = SNOW.rock;
  return [
    ball(dark, [0, 0.13, 0], [0.4, 0.29, 0.35]),
    ball(white, [-0.02, 0.32, -0.02], [0.31, 0.13, 0.27]),
    ball(light, [0.33, 0.07, 0.17], [0.2, 0.16, 0.18]),
  ];
}
