import { createRng } from '@web-games/core';
import { SNOW } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import { GROUND, type Item, type Place } from './place.ts';
import { curve, farFrom } from './river.ts';
import { scatter } from './scatter.ts';
import { igloo, shards, snowyFir, snowyRock } from './snow-things.ts';

/** A wide field of snow with a frozen river, two igloos, firs and pieces of ice. */
export function snowfield(plan: Plan): Place {
  const rng = createRng(41);
  // The board floats and covers a little more than its own ground.
  const size = { width: plan.width + 1.6, height: plan.height + 1.6 };
  const [w, h] = [size.width / 2, size.height / 2];
  const radius = Math.max(size.width, size.height) * 1.9 + 6;
  const river = {
    path: curve([
      [-w - 16, -h - 12],
      [-w - 5, -h - 5.4],
      [-w * 0.2, -h - 4.6],
      [w + 1.6, -h - 2.4],
      [w + 3, h * 0.2],
      [w + 2.2, h + 2.6],
      [w * 0.4, h + 5],
      [-w * 0.2, h + 18],
    ]),
    reach: 0.95,
    water: SNOW.frozen,
    bank: SNOW.white,
  };
  const items: Item[] = [
    { parts: igloo(), x: w * 0.05, z: -h - 2.1, scale: 2, turn: 0.15 },
    { parts: igloo(), x: -w - 2.1, z: h * 0.4, scale: 1.7, turn: 0.5 },
  ];
  const land = {
    size,
    radius,
    items,
    shore: (x: number, z: number) => farFrom(river.path, x, z) - river.reach,
  };
  const firs = () => snowyFir();
  scatter(land, rng, { parts: firs, count: 20, scale: [1.6, 2.5], gap: 1.7, room: 1.6 });
  scatter(land, rng, { parts: shards, count: 9, scale: [1.1, 1.9], gap: 1.1, room: 1.3 });
  scatter(land, rng, { parts: snowyRock, count: 6, scale: [0.8, 1.3], gap: 1, room: 1.2 });

  // Snow in the air, beside the board and not above it.
  const flakes = Array.from({ length: 14 }, (): Triple => {
    const angle = rng.next() * Math.PI * 2;
    const [far, high] = [1.3 + rng.next() * 0.5, 0.4 + rng.next() * 1.4];
    return [Math.cos(angle) * (w + 1) * far, GROUND + high, Math.sin(angle) * (h + 1) * far];
  });
  return {
    radius,
    ground: SNOW.ground,
    worn: SNOW.worn,
    haze: SNOW.haze,
    sight: 1,
    hills: 0.4,
    shade: 0.32,
    lampColor: SNOW.white,
    stripeColor: SNOW.worn,
    items,
    lamps: [],
    stripes: [],
    pond: null,
    river,
    glints: { places: flakes, color: SNOW.white, size: 0.42, drift: 1, pace: 0.45 },
  };
}
