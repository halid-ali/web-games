import { createRng, type Rng } from '@web-games/core';
import { DEPOT, HALL } from '../../theme.ts';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import { apart, ball, box, rod, tube, type Part } from './parts.ts';
import { GROUND, type Item, type Lamp, type Place, type Stripe } from './place.ts';

const barrel = (x: number, z: number): Part[] => {
  const [band, steel, lid] = DEPOT.barrel;
  return [
    tube(steel, [x, 0.27, z], [0.21, 0.27, 0.21]),
    tube(band, [x, 0.27, z], [0.225, 0.03, 0.225]),
    tube(lid, [x, 0.55, z], [0.18, 0.015, 0.18]),
  ];
};
const pallet = (y: number): Part[] => [
  ...[-0.3, 0, 0.3].map((x) => box(HALL.boardDark, [x, y + 0.035, 0], [0.05, 0.035, 0.38])),
  ...[-0.29, 0, 0.29].map((z) => box(HALL.board, [0, y + 0.09, z], [0.4, 0.02, 0.11])),
];

/** Everything stands on 0, about one cell wide, with its front towards the player. */
export const barrels = () => [barrel(-0.24, -0.08), barrel(0.25, -0.14), barrel(0.04, 0.27)].flat();
const pallets = () => [0, 1, 2, 3].flatMap((i) => pallet(i * 0.13));
const sacks = () => [
  ...pallet(0),
  ...(
    [
      [-0.19, 0.22, -0.16],
      [0.19, 0.22, -0.13],
      [-0.15, 0.22, 0.19],
      [0.2, 0.22, 0.2],
      [0.01, 0.38, 0.02],
    ] as const
  ).map((at, i) => ball(DEPOT.sacks[i % 2 ? 1 : 0], at, [0.21, 0.12, 0.18])),
];

/** Two wheels, a plate to stand things on and a tall handle that leans back. */
function handcart(): Part[] {
  const { black, post } = DEPOT;
  return [
    rod(black, [-0.26, 0.12, 0], [-0.18, 0.12, 0], 0.12),
    rod(black, [0.18, 0.12, 0], [0.26, 0.12, 0], 0.12),
    box(post, [0, 0.06, 0.2], [0.24, 0.025, 0.17]),
    ...[-0.17, 0.17].map((x) => rod(post, [x, 0.08, 0.04], [x, 0.98, -0.42], 0.035)),
    ...[0.35, 0.65, 0.98].map((y) => {
      const z = 0.04 - (y - 0.08) * 0.51;
      return rod(post, [-0.17, y, z], [0.17, y, z], 0.03);
    }),
  ];
}

/** Seen from the side, with its forks to the right. */
export function forklift(): Part[] {
  const { black, cabin, forklift: paint, iron, steel } = DEPOT;
  return apart([
    ...[-0.38, 0.3].flatMap((x) => [
      rod(black, [x, 0.15, -0.34], [x, 0.15, -0.24], 0.15),
      rod(black, [x, 0.15, 0.24], [x, 0.15, 0.34], 0.15),
    ]),
    box(paint, [-0.1, 0.32, 0], [0.42, 0.13, 0.25]),
    box(cabin, [-0.42, 0.42, 0], [0.13, 0.2, 0.25]),
    box(black, [-0.12, 0.5, 0], [0.12, 0.05, 0.14]),
    ...[-0.24, 0.24].flatMap((z) => [
      rod(cabin, [-0.36, 0.55, z], [-0.32, 1.1, z], 0.03),
      rod(cabin, [0.26, 0.42, z], [0.16, 1.1, z], 0.03),
    ]),
    box(paint, [-0.08, 1.12, 0], [0.28, 0.025, 0.28]),
    ...[-0.15, 0.15].flatMap((z) => [
      box(iron, [0.42, 0.62, z], [0.03, 0.6, 0.035]),
      box(steel, [0.72, 0.1, z], [0.28, 0.02, 0.05]),
    ]),
  ]);
}

const RACK_WIDTH = 1.96;
/** Two bays wide, with three shelves. The upper beams show from above how it runs. */
export function rack(rng: Rng): Part[] {
  const { beam, goods, post, shelf } = DEPOT;
  return [
    ...[-0.95, 0, 0.95].flatMap((x) =>
      [-0.36, 0.36].map((z) => box(post, [x, 0.95, z], [0.045, 0.95, 0.045])),
    ),
    ...[-0.36, 0.36].map((z) => box(beam, [0, 1.36, z], [0.986, 0.05, 0.035])),
    ...[0.12, 0.72, 1.32].flatMap((y) => [
      box(shelf, [0, y, 0], [0.98, 0.03, 0.36]),
      ...[-0.71, -0.24, 0.24, 0.71].flatMap((x) => {
        if (rng.next() < 0.16) return [];
        const tall = 0.13 + rng.next() * 0.09;
        const color = goods[rng.int(0, goods.length - 1)]!;
        return [box(color, [x, y + 0.03 + tall, 0], [0.19, tall, 0.27])];
      }),
    ]),
  ];
}

const RACK_SCALE = 1.28;
/** From one rack to the next in a row, and from one row to the next. */
const RACK_STEP = RACK_WIDTH * RACK_SCALE + 0.04;
const ROW_STEP = 5;
/** No rack comes closer to the board than this, at its sides and at its front and back. */
export const RACK_GAP = [4.6, 3] as const;

/** An open depot: long rows of racks on all sides, with goods lying around the board. */
export function depot(plan: Plan): Place {
  const rng = createRng(83);
  // The board floats and covers a little more than its own ground.
  const [width, height] = [plan.width + 1.6, plan.height + 1.6];
  const [w, h] = [width / 2, height / 2];
  const radius = Math.max(width, height) * 1.9 + 6;
  const edge = radius * 0.92;

  const item = (parts: Part[], x: number, z: number, scale: number, turn = 0): Item => ({
    parts,
    x,
    z,
    scale,
    turn,
  });
  const items = [
    item(barrels(), -w - 1.7, -h * 0.55, 1.25, 0.3),
    item(sacks(), -w - 1.8, h * 0.45, 1.35, 0.1),
    item(pallets(), w + 1.8, h * 0.62, 1.35, -0.12),
    item(barrels(), w + 1.8, -h * 0.35, 1.25, 1.4),
    item(handcart(), -w * 0.45, h + 1.75, 1.3, 0.5),
    item(sacks(), w * 0.35, h + 2, 1.3, -0.2),
    item(forklift(), w * 0.3, -h - 1.9, 1.45, 0.12),
    item(barrels(), -w * 0.6, -h - 1.7, 1.2, 2),
  ];

  const stripe = (x: number, z: number, wide: number, deep: number, opacity: number): Stripe => ({
    x,
    z,
    width: wide,
    depth: deep,
    opacity,
  });
  // A painted frame below the board.
  const [fx, fz] = [w + 0.55, h + 0.55];
  const stripes = [-1, 1].flatMap((side) => [
    stripe(0, side * fz, fx * 2 + 0.12, 0.12, 0.85),
    stripe(side * fx, 0, 0.12, fz * 2 - 0.12, 0.85),
  ]);

  const [sideGap, frontGap] = RACK_GAP;
  const first = h + 4.6;
  for (let z = first - ROW_STEP * Math.floor((first + edge) / ROW_STEP); z < edge; z += ROW_STEP) {
    const beside = Math.abs(z) < h + frontGap;
    const count = Math.floor(edge / RACK_STEP);
    for (let i = -count; i <= count; i++) {
      const x = i * RACK_STEP;
      if (beside && Math.abs(x) < w + sideGap) continue;
      // Every fifth place stays free to walk through.
      if (((i % 5) + 5) % 5 === 2 || Math.hypot(x, z) > edge) continue;
      const kind = rng.next();
      if (kind < 0.78) items.push(item(rack(rng), x, z, RACK_SCALE));
      else if (kind < 0.86) items.push(item(sacks(), x, z, 1.4, rng.next() - 0.5));
      else if (kind < 0.93) items.push(item(barrels(), x, z, 1.3, rng.next() * 6));
    }
    // One line along each side of the row.
    const clear = beside ? w + 3.4 : 0;
    for (const at of [z - 0.95, z + 0.95]) {
      const end = Math.sqrt(Math.max(0, edge * edge - at * at));
      if (end <= clear) continue;
      for (const side of [-1, 1]) {
        stripes.push(stripe((side * (end + clear)) / 2, at, end - clear, 0.07, 0.5));
      }
    }
  }

  const lamps: Lamp[] = [];
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      const [x, z] = [i * (w + 3), j * (h + 3.4)];
      lamps.push({ x, y: GROUND + 3, z, reach: 5.4, power: 0.7, shine: 0 });
    }
  }

  const dust = Array.from({ length: 14 }, (): Triple => [
    (rng.next() * 2 - 1) * (w + 2),
    rng.next() * 1.4,
    -h - 1.4 - rng.next() * 2.6,
  ]);
  return {
    radius,
    ground: DEPOT.floor,
    worn: DEPOT.worn,
    haze: DEPOT.haze,
    sight: 1.5,
    hills: 0,
    shade: 0.66,
    lampColor: DEPOT.lamp,
    stripeColor: HALL.floorLine,
    items,
    lamps,
    stripes,
    pond: null,
    river: null,
    glints: { places: dust, color: DEPOT.dust, size: 0.34, drift: 0.5, pace: 0.45 },
  };
}
