import { WOODS } from '../../theme.ts';
import { ball, rod, tube, type Part } from './parts.ts';

/** Everything stands on 0, about one cell wide, with its front towards the player. */

const { bark, cut, moss } = WOODS;

function mushroom(cap: string, x: number, z: number, size: number): Part[] {
  const dots = [
    [0, 0],
    [0.11, 0.06],
    [-0.1, 0.08],
    [0.02, -0.12],
    [0, 0.16],
  ] as const;
  const dot = 0.034 * size;
  return [
    tube(WOODS.stalk, [x, 0.15 * size, z], [0.065 * size, 0.16 * size, 0.065 * size]),
    ball(cap, [x, 0.33 * size, z], [0.22 * size, 0.12 * size, 0.22 * size]),
    ...dots.map(([dx, dz]) => {
      const y = 0.44 - Math.hypot(dx, dz) * 0.36;
      return ball(WOODS.dots, [x + dx * size, y * size, z + dz * size], [dot, dot, dot]);
    }),
  ];
}

/** A big one and a small one. */
export function mushrooms([big, small]: readonly [string, string]): Part[] {
  return [...mushroom(big, -0.09, 0, 1.28), ...mushroom(small, 0.25, 0.14, 0.72)];
}

/** Fell long ago: moss grows on it. */
export function mossyLog(): Part[] {
  return [
    rod(bark, [-0.46, 0.16, 0.05], [0.46, 0.16, -0.05], 0.17),
    rod(cut, [-0.48, 0.16, 0.05], [-0.455, 0.16, 0.05], 0.145),
    rod(cut, [0.455, 0.16, -0.05], [0.48, 0.16, -0.05], 0.145),
    ball(moss, [-0.12, 0.31, 0], [0.24, 0.05, 0.13]),
    ball(moss, [0.24, 0.3, 0], [0.12, 0.045, 0.1]),
    rod(bark, [0.1, 0.25, 0], [0.18, 0.46, 0.04], 0.045),
  ];
}

export function stump(): Part[] {
  return [
    tube(bark, [0, 0.15, 0], [0.27, 0.16, 0.27]),
    tube(cut, [0, 0.32, 0], [0.23, 0.02, 0.23]),
    tube(WOODS.core, [0, 0.345, 0], [0.12, 0.012, 0.12]),
    ball(moss, [-0.2, 0.08, 0.17], [0.14, 0.1, 0.12]),
  ];
}

export function mossyRock(): Part[] {
  const [dark, light] = WOODS.rock;
  return [
    ball(dark, [0, 0.14, 0], [0.42, 0.32, 0.36]),
    ball(moss, [-0.04, 0.34, -0.02], [0.32, 0.14, 0.28]),
    ball(light, [0.34, 0.08, 0.18], [0.2, 0.16, 0.18]),
  ];
}
