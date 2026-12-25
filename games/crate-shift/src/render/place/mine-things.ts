import type { Rng } from '@web-games/core';
import { PIT } from '../../theme.ts';
import { ball, box, cone, rod, type Part } from './parts.ts';

/** Everything stands on 0, about one cell wide, with its front towards the player. */

const { bark, coal, gold, iron, steel, wood } = PIT;

/** A piece of the track, from left to right. */
export function rail(): Part[] {
  return [
    ...[-0.2, 0.2].map((z) => box(steel, [0, 0.065, z], [0.5, 0.025, 0.028])),
    ...[-0.25, 0.25].map((x) => box(bark, [x, 0.02, 0], [0.07, 0.03, 0.33])),
  ];
}

/** A cart full of gold. */
export function cart(): Part[] {
  const [dark, light] = gold;
  return [
    ...[-0.2, 0.2].map((x) => rod(coal, [x, 0.13, -0.25], [x, 0.13, 0.25], 0.1)),
    box(PIT.cart, [0, 0.35, 0], [0.38, 0.16, 0.25]),
    ...[-0.26, 0.26].map((z) => box(iron, [0, 0.5, z], [0.42, 0.04, 0.03])),
    ball(dark, [-0.17, 0.52, 0.02], [0.18, 0.13, 0.18]),
    ball(dark, [0.15, 0.53, -0.04], [0.2, 0.15, 0.18]),
    ball(light, [0.02, 0.6, 0.08], [0.1, 0.1, 0.1]),
  ];
}

/** Timber that holds up the roof. The track runs through below. */
export function timber(): Part[] {
  return [
    ...[-0.55, 0.55].flatMap((x) => [
      rod(bark, [x, 0, 0], [x, 1.2, 0], 0.09),
      rod(bark, [x, 0.85, 0], [x * 0.4, 1.18, 0], 0.05),
    ]),
    rod(wood, [-0.78, 1.24, 0], [0.78, 1.24, 0], 0.1),
  ];
}

/** A stone with gold in it. */
export function ore(): Part[] {
  const [dark, light] = gold;
  return [
    ball(PIT.rock[1], [0, 0.1, -0.03], [0.34, 0.27, 0.28]),
    ball(dark, [-0.12, 0.25, 0.12], [0.12, 0.12, 0.12]),
    ball(light, [0.14, 0.2, 0.17], [0.1, 0.1, 0.1]),
    ball(dark, [0.08, 0.34, -0.03], [0.1, 0.1, 0.1]),
  ];
}

export function pickaxe(): Part[] {
  return [
    ball(PIT.rock[0], [0.1, 0.05, 0], [0.24, 0.13, 0.2]),
    rod(wood, [-0.26, 0.04, 0.05], [0.14, 0.56, 0], 0.036),
    rod(steel, [-0.1, 0.66, 0], [0.14, 0.56, 0], 0.045),
    rod(steel, [0.14, 0.56, 0], [0.32, 0.36, 0], 0.045),
  ];
}

/** Pointed rock that grows out of the ground. */
export function spire(rng: Rng): Part[] {
  const tall = 0.5 + rng.next() * 0.5;
  const [dark, middle, light] = PIT.spire;
  return [
    cone(middle, [0, tall / 2, 0], [0.32, tall / 2, 0.3]),
    cone(light, [0.3, tall * 0.27, 0.12], [0.2, tall * 0.28, 0.2]),
    cone(dark, [-0.26, tall * 0.2, 0.16], [0.18, tall * 0.2, 0.18]),
  ];
}
