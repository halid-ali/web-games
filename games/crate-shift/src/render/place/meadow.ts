import { createRng } from '@web-games/core';
import { MEADOW } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import { boulder } from './camp-things.ts';
import { bridge, bush, flowers, oak } from './meadow-things.ts';
import { GROUND, type Item, type Place } from './place.ts';
import { curve, farFrom } from './river.ts';
import { scatter } from './scatter.ts';

/** A meadow by day: a river winds around the board, with a bridge, oaks and a few flowers. */
export function meadow(plan: Plan): Place {
  const rng = createRng(41);
  // The board floats and covers a little more than its own ground.
  const size = { width: plan.width + 1.6, height: plan.height + 1.6 };
  const [w, h] = [size.width / 2, size.height / 2];
  const radius = Math.max(size.width, size.height) * 1.9 + 6;
  const river = {
    path: curve([
      [w + 16, -h - 15],
      [w * 0.75 + 3, -h - 6],
      [-w * 0.1, -h - 3.1],
      [-w - 2.6, -h * 0.55 - 0.6],
      [-w - 2.7, h * 0.7],
      [-w * 0.7, h + 3],
      [w * 0.2, h + 6],
      [w * 0.5, h + 18],
    ]),
    reach: 1.05,
    water: MEADOW.water,
    bank: MEADOW.bank,
  };

  const items: Item[] = [
    { parts: bridge(), x: -w - 2.75, z: h * 0.15, scale: 3.3, turn: 0 },
    { parts: oak(rng), x: w + 2.3, z: -h * 0.3, scale: 2, turn: 0 },
  ];
  const land = {
    size,
    radius,
    items,
    shore: (x: number, z: number) => farFrom(river.path, x, z) - river.reach,
  };
  const bushes = () => bush(MEADOW.bush);
  const stones = () => boulder(MEADOW.boulder);
  scatter(land, rng, { parts: oak, count: 15, scale: [1.5, 2.2], gap: 1.7, room: 2 });
  scatter(land, rng, { parts: bushes, count: 11, scale: [1, 1.6], gap: 1.1, room: 1.4 });
  scatter(land, rng, { parts: stones, count: 5, scale: [0.7, 1.1], gap: 1, room: 1.2 });
  scatter(land, rng, {
    parts: (dice) => flowers(MEADOW.daisy, dice),
    count: 9,
    scale: [1, 1.3],
    gap: 0.8,
    room: 1,
  });

  // Seeds on the wind, beside the board and not above it.
  const seeds = Array.from({ length: 12 }, (): Triple => {
    const angle = rng.next() * Math.PI * 2;
    const [far, high] = [1.3 + rng.next() * 0.5, 0.4 + rng.next() * 1.4];
    return [Math.cos(angle) * (w + 1) * far, GROUND + high, Math.sin(angle) * (h + 1) * far];
  });
  return {
    radius,
    ground: MEADOW.ground,
    worn: MEADOW.worn,
    haze: MEADOW.haze,
    sight: 1,
    hills: 0.3,
    shade: 0.35,
    lampColor: MEADOW.seed,
    stripeColor: MEADOW.worn,
    items,
    lamps: [],
    stripes: [],
    pond: null,
    river,
    glints: { places: seeds, color: MEADOW.seed, size: 0.42, drift: 1.1, pace: 0.4 },
  };
}
