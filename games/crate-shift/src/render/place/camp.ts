import { createRng } from '@web-games/core';
import { CAMP } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import { boulder, campfire, fir, LANTERN_LIGHT, lantern, log, tent } from './camp-things.ts';
import type { Part } from './parts.ts';
import { gapTo, GROUND, type Item, type Lamp, type Place } from './place.ts';

/** Big simple shapes, many of them: large cubes are enough. */
const COARSE = 1 / 8;

/** A clearing at night: two tents at a fire, firs all around and the moon in a pond. */
export function camp(plan: Plan): Place {
  const rng = createRng(41);
  // The board floats and covers a little more than its own ground.
  const size = { width: plan.width + 1.6, height: plan.height + 1.6 };
  const [w, h] = [size.width / 2, size.height / 2];
  const radius = Math.max(size.width, size.height) * 1.9 + 6;
  const [fireX, fireZ] = [w * 0.05, -h - 1.9];
  const pond = { x: -w * 0.3, z: h + 2.9, reach: 2, water: CAMP.water, moon: CAMP.moon };

  const item = (parts: Part[], x: number, z: number, scale: number, turn = 0): Item => ({
    parts,
    x,
    z,
    scale,
    turn,
  });
  const items: Item[] = [
    { ...item(campfire(), fireX, fireZ, 1.5), bright: true },
    item(tent(), fireX - 2.6, fireZ - 0.9, 1.9, 0.45),
    item(tent(), fireX + 2.7, fireZ - 0.7, 1.7, -0.5),
    item(log(), fireX - 0.1, fireZ - 1.5, 1.4, 0.1),
    item(log(), w + 1.6, h * 0.2, 1.2, 1.3),
  ];
  const lamps: Lamp[] = [
    { x: fireX, y: GROUND + 0.9, z: fireZ, reach: 5.2, power: 1.25, shine: 4.2 },
    // Light that falls out of the tents.
    ...[fireX - 2.4, fireX + 2.4].map((x) => ({
      x,
      y: GROUND + 0.4,
      z: fireZ + 0.45,
      reach: 1.7,
      power: 0.6,
      shine: 0,
    })),
  ];
  const [lampX, lampY] = LANTERN_LIGHT;
  for (const [x, z] of [
    [-w - 1.3, h * 0.5],
    [w + 1.3, h + 0.9],
  ] as const) {
    items.push({ ...item(lantern(), x, z, 1.5), bright: true });
    const light = { x: x + lampX * 1.5, y: GROUND + lampY * 1.5, z };
    lamps.push({ ...light, reach: 2.8, power: 0.8, shine: 1.9 });
  }

  /** Spreads things around the board, where nothing else stands yet. */
  const scatter = (
    parts: () => Part[],
    count: number,
    [small, big]: readonly [number, number],
    gap: number,
    room: number,
  ) => {
    for (let placed = 0, tries = 0; placed < count && tries < count * 25; tries++) {
      // Most of it where the player looks, some far away.
      const wide = placed % 4 === 3 ? 10 : 6;
      const x = (rng.next() * 2 - 1) * (w + wide);
      const z = (rng.next() * 2 - 1) * (h + wide);
      const scale = small + rng.next() * (big - small);
      if (Math.hypot(x, z) > radius * 0.93 || gapTo(size, x, z) < gap) continue;
      if (Math.hypot(pond.x - x, pond.z - z) < pond.reach + scale * 0.4) continue;
      const near = items.some(
        (o) => Math.hypot(o.x - x, o.z - z) < room * 0.5 * scale + o.scale * 0.45,
      );
      if (near) continue;
      items.push({ ...item(parts(), x, z, scale, rng.next() * Math.PI * 2), cube: COARSE });
      placed++;
    }
  };
  scatter(() => fir(CAMP.fir), 25, [1.6, 2.6], 1.7, 1.5);
  scatter(boulder, 7, [0.8, 1.3], 1, 1.2);

  const stars = Array.from({ length: 11 }, (): Triple => {
    const angle = rng.next() * Math.PI * 2;
    const far = (0.3 + rng.next() * 0.6) * pond.reach;
    return [pond.x + Math.cos(angle) * far, GROUND, pond.z + Math.sin(angle) * far * 0.75];
  });
  return {
    radius,
    ground: CAMP.ground,
    worn: CAMP.worn,
    haze: CAMP.haze,
    sight: 1,
    hills: 0.35,
    shade: 0.77,
    lampColor: CAMP.light,
    stripeColor: CAMP.worn,
    items,
    lamps,
    stripes: [],
    pond,
    glints: { places: stars, color: CAMP.star, size: 0.42, drift: 0, pace: 0.8 },
  };
}
