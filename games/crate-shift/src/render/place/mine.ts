import { createRng } from '@web-games/core';
import { PIT } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import { boulder, lantern, LANTERN_LIGHT } from './camp-things.ts';
import { cart, ore, pickaxe, rail, spire, timber } from './mine-things.ts';
import type { Part } from './parts.ts';
import { GROUND, type Item, type Lamp, type Place } from './place.ts';
import { scatter } from './scatter.ts';

const LAMP_SCALE = 1.6;

/** Deep below: a track with carts of gold, timber, lanterns and pointed rocks all around. */
export function mine(plan: Plan): Place {
  const rng = createRng(41);
  // The board floats and covers a little more than its own ground.
  const size = { width: plan.width + 1.6, height: plan.height + 1.6 };
  const [w, h] = [size.width / 2, size.height / 2];
  const radius = Math.max(size.width, size.height) * 1.9 + 6;
  const track = -h - 1.9;

  const item = (parts: Part[], x: number, z: number, scale: number, turn = 0): Item => ({
    parts,
    x,
    z,
    scale,
    turn,
  });
  const items: Item[] = [
    ...[-w * 0.95, w * 0.95].map((x) => item(timber(), x, track, 1.8)),
    item(cart(), w * 0.1, track, 1.7),
    item(cart(), -w - 3.4, track, 1.7),
    item(ore(), -w - 1.5, h * 0.55, 1.6, 0.6),
    item(ore(), w * 0.05, h + 1.6, 1.4),
    item(ore(), w + 1.6, -h * 0.5, 1.5, -0.5),
    item(pickaxe(), -w * 0.5, h + 1.8, 1.6, 0.3),
    item(pickaxe(), w + 1.5, h * 0.7, 1.5, -0.3),
  ];
  const lamps: Lamp[] = [];
  const lights = [
    [-w - 1.3, -h * 0.35],
    [w + 1.3, h * 0.12],
    [w * 0.65, h + 1.6],
    [-w * 0.35, track - 1.3],
  ] as const;
  for (const [x, z] of lights) {
    items.push({ ...item(lantern(), x, z, LAMP_SCALE), bright: true });
    const [lampX, lampY] = LANTERN_LIGHT;
    const light = { x: x + lampX * LAMP_SCALE, y: GROUND + lampY * LAMP_SCALE, z };
    lamps.push({ ...light, reach: 4, power: 1.05, shine: 2.2 });
  }
  const step = 1.7;
  const end = Math.floor((radius * 0.85) / step);
  for (let i = -end; i <= end; i++) {
    items.push({ ...item(rail(), i * step, track, step), bright: true });
  }

  const land = { size, radius, items, shore: () => Infinity };
  const stones = () => boulder(PIT.rock);
  scatter(land, rng, { parts: spire, count: 22, scale: [1.4, 2.7], gap: 1.8, room: 1.6 });
  scatter(land, rng, { parts: stones, count: 8, scale: [0.8, 1.5], gap: 1, room: 1.3 });

  // Gold dust in the light, beside the board and not above it.
  const dust = Array.from({ length: 12 }, (): Triple => {
    const angle = rng.next() * Math.PI * 2;
    const [far, high] = [1.3 + rng.next() * 0.4, 0.3 + rng.next() * 1.1];
    return [Math.cos(angle) * (w + 1) * far, GROUND + high, Math.sin(angle) * (h + 1) * far];
  });
  return {
    radius,
    ground: PIT.ground,
    worn: PIT.worn,
    haze: PIT.haze,
    sight: 1.1,
    hills: 0.35,
    shade: 0.7,
    lampColor: PIT.light,
    stripeColor: PIT.worn,
    items,
    lamps,
    stripes: [],
    pond: null,
    river: null,
    glints: { places: dust, color: PIT.gold[0], size: 0.36, drift: 0.4, pace: 0.6 },
  };
}
