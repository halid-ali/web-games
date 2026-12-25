import { createRng } from '@web-games/core';
import { WOODS } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import { fir } from './camp-things.ts';
import { mossyLog, mossyRock, mushrooms, stump } from './forest-things.ts';
import { tuft } from './meadow-things.ts';
import type { Part } from './parts.ts';
import { GROUND, type Item, type Lamp, type Place } from './place.ts';
import { scatter } from './scatter.ts';

/** An old forest: firs, mossy stones and fallen logs, with a little sun between the trees. */
export function forest(plan: Plan): Place {
  const rng = createRng(41);
  // The board floats and covers a little more than its own ground.
  const size = { width: plan.width + 1.6, height: plan.height + 1.6 };
  const [w, h] = [size.width / 2, size.height / 2];
  const radius = Math.max(size.width, size.height) * 1.9 + 6;

  const item = (parts: Part[], x: number, z: number, scale: number, turn = 0): Item => ({
    parts,
    x,
    z,
    scale,
    turn,
  });
  const items: Item[] = [
    item(mossyLog(), -w - 1.6, h * 0.35, 2, 1.1),
    item(mossyLog(), w * 0.35, -h - 1.8, 2.2, 0.25),
    item(mossyLog(), w * 0.3, h + 2.2, 1.9, -0.3),
    item(stump(), w + 1.4, -h * 0.35, 1.7),
    item(mushrooms(WOODS.redCaps), w + 1.4, h * 0.45, 1.7),
    item(mushrooms(WOODS.redCaps), -w * 0.55, -h - 1.4, 1.5),
  ];
  // Where the sun finds its way through the trees.
  const lamps = [
    [-w - 1.6, -h * 0.4],
    [w * 0.5, -h - 1.8],
    [w + 1.7, h * 0.6],
    [-w * 0.4, h + 2],
  ].map(([x, z]): Lamp => {
    return { x: x!, y: GROUND + 2.2, z: z!, reach: 3.7, power: 0.5, shine: 0 };
  });

  const land = { size, radius, items, shore: () => Infinity };
  const firs = () => fir(WOODS.fir);
  const caps = () => mushrooms(WOODS.redCaps);
  scatter(land, rng, { parts: firs, count: 25, scale: [1.7, 2.8], gap: 1.8, room: 1.5 });
  scatter(land, rng, { parts: mossyRock, count: 9, scale: [0.9, 1.6], gap: 1, room: 1.3 });
  scatter(land, rng, {
    parts: (dice) => tuft(WOODS.fern, dice),
    count: 9,
    scale: [1, 1.6],
    gap: 0.8,
    room: 1,
  });
  scatter(land, rng, { parts: caps, count: 6, scale: [1.1, 1.6], gap: 0.9, room: 1.1 });

  const fireflies = Array.from({ length: 16 }, (): Triple => {
    const angle = rng.next() * Math.PI * 2;
    const away = 1 + rng.next() * 3.2;
    const [x, z] = [w * 1.3 + away, h * 1.3 + away];
    return [Math.cos(angle) * x, 0.1 + rng.next(), Math.sin(angle) * z];
  });
  return {
    radius,
    ground: WOODS.ground,
    worn: WOODS.worn,
    haze: WOODS.haze,
    sight: 1,
    hills: 0.4,
    shade: 0.77,
    lampColor: WOODS.sun,
    stripeColor: WOODS.worn,
    items,
    lamps,
    stripes: [],
    pond: null,
    river: null,
    glints: { places: fireflies, color: WOODS.firefly, size: 0.72, drift: 0.8, pace: 0.6 },
  };
}
