import { CAMP } from '../../theme.ts';
import { ball, box, cone, lit, ridge, rod, spike, tube, type Part } from './parts.ts';

/** Everything stands on 0, about one cell wide, with its front towards the player. */

const { bark, cut, flame, iron, lamp, stone, wood } = CAMP;

/** Where the flame of a lantern is, from its foot. */
export const LANTERN_LIGHT = [0.14, 0.54, 0] as const;
export function lantern(): Part[] {
  const [x, y] = LANTERN_LIGHT;
  return [
    ball(stone, [-x, 0.03, 0], [0.16, 0.09, 0.14]),
    rod(wood, [-x, 0, 0], [-x, 0.82, 0], 0.045),
    rod(wood, [-0.2, 0.78, 0], [0.18, 0.82, 0], 0.036),
    box(iron, [x, y + 0.16, 0], [0.13, 0.03, 0.13]),
    lit(box(lamp, [x, y, 0], [0.105, 0.13, 0.105])),
    box(iron, [x, y - 0.15, 0], [0.13, 0.025, 0.13]),
  ];
}

export function fir([low, middle, high]: readonly [string, string, string]): Part[] {
  return [
    rod(bark, [0, 0, 0], [0, 0.2, 0], 0.06),
    cone(low, [0, 0.42, 0], [0.36, 0.28, 0.36]),
    cone(middle, [0, 0.76, 0], [0.27, 0.26, 0.27]),
    cone(high, [0, 1.08, 0], [0.18, 0.24, 0.18]),
  ];
}

/** Sits on a stump and never sleeps. */
export function owl(): Part[] {
  const [feather, belly] = CAMP.owl;
  return [
    tube(bark, [0, 0.12, 0], [0.19, 0.13, 0.19]),
    ball(feather, [0, 0.45, 0], [0.2, 0.25, 0.18]),
    ball(belly, [0, 0.38, 0.09], [0.13, 0.16, 0.11]),
    ...[-1, 1].flatMap((side) => [
      lit(ball(lamp, [side * 0.085, 0.55, 0.14], [0.07, 0.07, 0.07])),
      spike(feather, [side * 0.13, 0.7, 0], [0.06, 0.08, 0.05]),
    ]),
    spike(flame[0], [0, 0.47, 0.2], [0.03, 0.04, 0.03]),
  ];
}

export function tent(): Part[] {
  const [canvas, edge] = CAMP.tent;
  return [
    ridge(canvas, [0, 0.36, 0], [0.5, 0.36, 0.5]),
    ...[-0.44, 0.44].map((z) => ridge(edge, [0, 0.36, z], [0.53, 0.39, 0.035])),
    lit(ridge(lamp, [0, 0.24, 0.5], [0.24, 0.24, 0.02])),
  ];
}

export function campfire(): Part[] {
  return [
    ...Array.from({ length: 8 }, (_, i) => {
      const angle = (i * Math.PI) / 4;
      return ball(stone, [Math.cos(angle) * 0.34, 0.05, Math.sin(angle) * 0.34], [0.1, 0.1, 0.1]);
    }),
    rod(wood, [-0.24, 0.07, -0.1], [0.24, 0.13, 0.1], 0.055),
    rod(bark, [-0.2, 0.13, 0.14], [0.2, 0.07, -0.14], 0.055),
    ...flame.map((color, i) => {
      const tall = 0.37 - i * 0.09;
      const wide = 0.24 - i * 0.065;
      return lit(cone(color, [(i - 1) * 0.04, 0.08 + tall, i * 0.09], [wide, tall, wide]));
    }),
  ];
}

export function log(): Part[] {
  return [
    rod(bark, [-0.42, 0.13, 0], [0.42, 0.13, 0], 0.13),
    rod(cut, [-0.44, 0.13, 0], [-0.42, 0.13, 0], 0.11),
    rod(cut, [0.42, 0.13, 0], [0.44, 0.13, 0], 0.11),
  ];
}

export function boulder([dark, light]: readonly [string, string]): Part[] {
  return [
    ball(dark, [0, 0.14, 0], [0.42, 0.3, 0.36]),
    ball(light, [0.34, 0.08, 0.16], [0.22, 0.17, 0.2]),
  ];
}
