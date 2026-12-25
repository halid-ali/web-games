import type { Rng } from '@web-games/core';
import { MEADOW } from '../../theme.ts';
import { ball, box, rod, spike, type Part } from './parts.ts';

/** Everything stands on 0, about one cell wide, with its front towards the player. */

const { bark, wood } = MEADOW;

export function oak(rng: Rng): Part[] {
  const [dark, light] = MEADOW.crowns[rng.int(0, MEADOW.crowns.length - 1)]!;
  return [
    rod(bark, [0, 0, 0], [0, 0.42, 0], 0.075),
    ball(dark, [0, 0.66, 0], [0.4, 0.34, 0.38]),
    ball(light, [0.2, 0.84, 0.1], [0.25, 0.22, 0.25]),
    ball(dark, [-0.24, 0.62, 0.16], [0.24, 0.2, 0.22]),
  ];
}

export function bush([dark, light]: readonly string[]): Part[] {
  return [
    ball(dark!, [0, 0.15, 0], [0.29, 0.23, 0.26]),
    ball(light!, [0.2, 0.11, 0.1], [0.18, 0.16, 0.18]),
  ];
}

export function tuft(color: string, rng: Rng): Part[] {
  return [0, 1, 2, 3, 4].map((i) => {
    const tall = 0.16 + rng.next() * 0.14;
    const [x, z] = [Math.cos(i * 1.3) * 0.14, Math.sin(i * 1.3) * 0.12];
    return spike(color, [x, tall, z], [0.06, tall, 0.06]);
  });
}

/** Three flowers with flat blossoms, because they are seen from above. */
export function flowers([petal, heart]: readonly [string, string], rng: Rng): Part[] {
  const spots = [
    [-0.18, 0.06],
    [0.05, 0.17],
    [0.17, -0.06],
  ] as const;
  return spots.flatMap(([x, z]) => {
    const y = 0.13 + rng.next() * 0.08;
    return [
      rod(MEADOW.stem, [x * 0.6, 0, z * 0.6], [x, y, z], 0.014),
      ball(petal, [x, y, z], [0.1, 0.035, 0.1]),
      ball(heart, [x, y + 0.035, z], [0.045, 0.035, 0.045]),
    ];
  });
}

/** Leads from left to right over the river. */
export function bridge(): Part[] {
  return [
    ...[-3, -2, -1, 0, 1, 2, 3].map((i) =>
      box(wood[i & 1]!, [i * 0.14, 0.2 - i * i * 0.012, 0], [0.062, 0.03, 0.34]),
    ),
    ...[-0.34, 0.34].flatMap((z) => [
      rod(bark, [-0.45, 0.1, z], [-0.45, 0.42, z], 0.035),
      rod(bark, [0.45, 0.1, z], [0.45, 0.42, z], 0.035),
      rod(bark, [-0.45, 0.38, z], [0, 0.48, z], 0.03),
      rod(bark, [0, 0.48, z], [0.45, 0.38, z], 0.03),
    ]),
  ];
}
