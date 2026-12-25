import { BufferAttribute, BufferGeometry, Color } from 'three';
import { createRng, type Rng } from '@web-games/core';
import type { Theme } from '../theme.ts';
import { blend, darker, vary } from './colors.ts';
import type { Plan } from './plan.ts';
import { Voxels, type Sculpture } from './sculpture.ts';

/** A place on the ground: x and z. */
type Point = readonly [number, number];

/**
 * How dark the deep places get and how white the clouds and the light on top. On dark floors
 * crates are lighter than ice, on light floors darker, so the ice changes the other way.
 */
const DEPTH = {
  dark: { deep: 0.3, cloud: 0.13, light: 0.1 },
  light: { deep: 0.03, cloud: 0.45, light: 0.3 },
} as const;
/** Around a goal the ice stays plain, or its mark would get lost between the cracks. */
const CALM = 0.4;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** From 0 to 1, always the same for the same place. */
const chance = (x: number, z: number, seed: number) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Like `chance`, but near places get similar values. */
function mist(x: number, z: number, seed: number): number {
  const [col, row] = [Math.floor(x), Math.floor(z)];
  const [dx, dz] = [smooth(0, 1, x - col), smooth(0, 1, z - row)];
  const along = (r: number) =>
    chance(col, row + r, seed) * (1 - dx) + chance(col + 1, row + r, seed) * dx;
  return along(0) * (1 - dz) + along(1) * dz;
}

/** The colors of the ice in a theme. All of it, apart from the frost, lies between these. */
export function iceTones({ board, colorScheme }: Theme) {
  const { deep, cloud, light } = DEPTH[colorScheme];
  const frost = blend(board.iceShine, 'white', 0.3);
  return {
    plain: new Color(board.ice),
    darkest: darker(board.ice, deep),
    lightest: blend(board.ice, frost, Math.max(cloud, light)),
    frost,
  };
}

/** All ice of a level as one sheet of frozen water: where it ends and how it looks inside. */
function pond(plan: Plan, theme: Theme) {
  const { cloud, light } = DEPTH[theme.colorScheme];
  const { plain, darkest, frost } = iceTones(theme);
  const [left, top] = [(plan.width - 1) / 2, (plan.height - 1) / 2];
  const frozen = (col: number, row: number) =>
    col >= 0 && col < plan.width && plan.ice.has(row * plan.width + col);
  const inside = (x: number, z: number) => frozen(Math.round(x + left), Math.round(z + top));
  /** Distance to the shore, up to one cell. */
  const depth = (x: number, z: number) => {
    const [col, row] = [Math.round(x + left), Math.round(z + top)];
    let near = 1;
    for (const c of [col - 1, col, col + 1]) {
      for (const r of [row - 1, row, row + 1]) {
        if (frozen(c, r)) continue;
        const dx = Math.max(0, Math.abs(x - (c - left)) - 0.5);
        const dz = Math.max(0, Math.abs(z - (r - top)) - 0.5);
        near = Math.min(near, Math.hypot(dx, dz));
      }
    }
    return near;
  };
  const calm = (x: number, z: number) =>
    plan.goals.some((g) => Math.max(Math.abs(g.x - x), Math.abs(g.z - z)) < CALM);

  /** Dark where the water is deep, white in clouds and where light lies on it. */
  const water = (x: number, z: number): Color => {
    const color = blend(plain, darkest, smooth(0.25, 0.8, mist(x * 0.9, z * 0.9, 3)));
    if (calm(x, z)) return color;
    const clouds = smooth(0.5, 0.95, mist(x * 1.7 + 9, z * 1.7, 5)) * cloud;
    // The light runs across the whole sheet in wide bands, not over every cell alike.
    const band = (x * 0.8 - z + mist(x, z, 8) * 0.5 + 40) % 2.6;
    const shine = (1 - smooth(0.1, 0.32, Math.abs(band - 1.3))) * light;
    return blend(color, frost, Math.max(clouds, shine));
  };
  return { plain, frost, inside, depth, calm, water };
}
type Pond = ReturnType<typeof pond>;

/** Frost that creeps from the ice onto what lies next to it, or null without any ice. */
export function frostNear(plan: Plan, theme: Theme) {
  if (!plan.ice.size) return null;
  const cells = plan.floor.filter((cell) => plan.ice.has(cell.index));
  const { plain, frost } = iceTones(theme);
  return {
    // Pure white would turn pink on bricks.
    color: blend(frost, plain, 0.35),
    /** How much of it lies here, from 0 to 1. */
    at(x: number, z: number): number {
      const gaps = cells.map((c) =>
        Math.hypot(Math.max(0, Math.abs(x - c.x) - 0.5), Math.max(0, Math.abs(z - c.z) - 0.5)),
      );
      return (1 - smooth(0, 0.45, Math.min(...gaps))) * smooth(0.3, 0.8, mist(x * 4, z * 4, 12));
    },
  };
}

/** A flat shape at one height or at one height per corner. Corners in order, any direction. */
function flat(corners: readonly Point[], y: number | readonly number[]): BufferGeometry {
  const positions: number[] = [];
  const put = (i: number) =>
    positions.push(corners[i]![0], typeof y === 'number' ? y : y[i]!, corners[i]![1]);
  for (let i = 1; i + 1 < corners.length; i++) {
    const [a, b, c] = [corners[0]!, corners[i]!, corners[i + 1]!];
    const up = (b[1] - a[1]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[1] - a[1]);
    for (const k of up ? [0, i, i + 1] : [0, i + 1, i]) put(k);
  }
  const shape = new BufferGeometry();
  const normals = positions.map((_, i) => (i % 3 === 1 ? 1 : 0));
  shape.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  shape.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  return shape;
}

/** The corners of a line, as wide as `from` at its start and `to` at its end. */
function line(a: Point, b: Point, from: number, to = from): Point[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, nz] = [(a[1] - b[1]) / length / 2, (b[0] - a[0]) / length / 2];
  return [
    [a[0] + nx * from, a[1] + nz * from],
    [b[0] + nx * to, b[1] + nz * to],
    [b[0] - nx * to, b[1] - nz * to],
    [a[0] - nx * from, a[1] - nz * from],
  ];
}

/** Fine lines between the cells: the player has to count how far a crate will slide. */
function joints(plan: Plan, { plain }: Pond, ice: Sculpture, y: number): void {
  const color = blend(plain, 'white', 0.3);
  for (const { x, z, index } of plan.floor) {
    if (!plan.ice.has(index)) continue;
    ice.startCell(x, z);
    const corner: Point = [x - 0.5, z - 0.5];
    if (plan.ice.has(index - 1)) ice.add(flat(line(corner, [x - 0.5, z + 0.5], 0.015), y), color);
    if (plan.ice.has(index - plan.width)) {
      ice.add(flat(line(corner, [x + 0.5, z - 0.5], 0.015), y), color);
    }
  }
}

/** Cracks that wander through the whole sheet and branch. `draw` gets one piece at a time. */
function cracks(
  plan: Plan,
  { inside, calm }: Pond,
  ice: Sculpture,
  rng: Rng,
  draw: (a: Point, b: Point, from: number, to: number) => void,
): void {
  const run = (start: Point, angle: number, steps: number, width: number, branches: boolean) => {
    let [at, heading, wide] = [start, angle, width];
    for (let i = 0; i < steps; i++) {
      const length = 0.14 + rng.next() * 0.2;
      const next: Point = [at[0] + Math.cos(heading) * length, at[1] + Math.sin(heading) * length];
      if (!inside(...next) || calm(...next)) return;
      const thin = Math.max(0.01, wide * 0.8);
      draw(at, next, wide, thin);
      if (branches && rng.next() < 0.45) {
        const side = rng.next() < 0.5 ? 0.9 : -0.9;
        run(next, heading + side, rng.int(1, 3), thin * 0.75, false);
      }
      [at, wide] = [next, thin];
      heading += (rng.next() - 0.5) * 0.9;
    }
  };
  for (const { x, z, index } of plan.floor) {
    if (!plan.ice.has(index) || rng.next() < 0.45) continue;
    const start: Point = [x + (rng.next() - 0.5) * 0.6, z + (rng.next() - 0.5) * 0.6];
    if (calm(...start)) continue;
    ice.startCell(x, z);
    const angle = rng.next() * Math.PI * 2;
    run(start, angle, rng.int(3, 6), 0.034, true);
    run(start, angle + Math.PI + 0.4, rng.int(2, 4), 0.03, true);
  }
}

/** Facets per side of a cell. */
const PARTS = 4;
/** Teeth of frost per side of a cell. */
const TEETH = 6;
/** Above the highest bump of the floor next to the ice. */
const RIM_HEIGHT = 0.0245;

/** Low-poly: one uneven sheet of facets with a jagged rim of frost. */
export function facetIce(plan: Plan, theme: Theme, ice: Sculpture): void {
  if (!plan.ice.size) return;
  const sheet = pond(plan, theme);
  const { frost, inside, depth, water } = sheet;
  const rng = createRng(91);
  /** Neighbors share their corners, so the sheet has no gaps. Along the shore it is straight. */
  const corner = (x: number, z: number) => {
    const shore = [-0.01, 0.01].some((dx) => [-0.01, 0.01].some((dz) => !inside(x + dx, z + dz)));
    const [kx, kz] = [Math.round(x * 8), Math.round(z * 8)];
    const shift = (seed: number, reach: number) =>
      shore ? 0 : (chance(kx, kz, seed) - 0.5) * reach;
    return { at: [x + shift(1, 0.15), z + shift(2, 0.15)] as const, y: shift(4, 0.014) };
  };
  for (const { x, z, col, row, index } of plan.floor) {
    if (!plan.ice.has(index)) continue;
    ice.startCell(x, z);
    for (let i = 0; i < PARTS; i++) {
      for (let j = 0; j < PARTS; j++) {
        const [a, b, c, d] = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ].map(([di, dj]) => corner(x - 0.5 + (i + di!) / PARTS, z - 0.5 + (j + dj!) / PARTS)) as [
          Corner,
          Corner,
          Corner,
          Corner,
        ];
        const falling = chance(col * PARTS + i, row * PARTS + j, 7) < 0.5;
        for (const facet of falling
          ? [[a, b, c] as const, [a, c, d] as const]
          : [[a, b, d] as const, [b, c, d] as const]) {
          const [mx, mz] = [0, 1].map((k) => facet.reduce((sum, p) => sum + p.at[k]!, 0) / 3) as [
            number,
            number,
          ];
          const edge = 0.2 + mist(mx * 4, mz * 4, 6) * 0.1;
          const shore = 1 - smooth(0.02, edge, depth(mx, mz));
          ice.add(
            flat(
              facet.map((p) => p.at),
              facet.map((p) => p.y),
            ),
            vary(blend(water(mx, mz), frost, shore * 0.72), rng, 0.04),
          );
        }
      }
    }
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      if (inside(x + dx, z + dz)) continue;
      const spot = (tooth: number, out: number): Point => {
        const along = tooth / TEETH - 0.5;
        return [x + (dx ? dx * (0.5 + out) : along), z + (dz ? dz * (0.5 + out) : along)];
      };
      // The place along the shore decides, so the teeth of two cells meet.
      const size = (tooth: number, seed: number) => {
        const [px, pz] = spot(tooth, 0);
        return chance(Math.round(px * 12), Math.round(pz * 12), seed);
      };
      const inner = (tooth: number) => spot(tooth, -0.02 - size(tooth, 21) * 0.1);
      const outer = (tooth: number) => spot(tooth, 0.015 + size(tooth, 22) * 0.055);
      for (let t = 0; t < TEETH; t++) {
        ice.add(
          flat([outer(t), outer(t + 1), inner(t + 1), inner(t)], RIM_HEIGHT),
          vary(frost, rng, 0.07, -0.03),
        );
      }
    }
  }
  joints(plan, sheet, ice, 0.011);
  const color = blend(frost, sheet.plain, 0.15);
  cracks(plan, sheet, ice, rng, (a, b, from, to) =>
    ice.add(flat(line(a, b, from, to), 0.013), color),
  );
}
type Corner = { readonly at: Point; readonly y: number };

/** Ten cubes per cell: with the big cubes of the floor the shore would be a straight frame. */
const CUBE = 0.1;
const DOT = 0.05;

/** Voxel: small cubes, an uneven shore and cracks made of dots. */
export function cubeIce(
  plan: Plan,
  theme: Theme,
  ice: Sculpture,
  cellOf: NonNullable<Voxels['cellOf']>,
): void {
  if (!plan.ice.size) return;
  const sheet = pond(plan, theme);
  const { frost, depth, calm, water } = sheet;
  const rng = createRng(91);
  const cubes = new Voxels(CUBE);
  cubes.cellOf = cellOf;
  for (const cell of plan.floor) {
    if (!plan.ice.has(cell.index)) continue;
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j < 10; j++) {
        const [x, z] = [cell.x + (i - 4.5) * CUBE, cell.z + (j - 4.5) * CUBE];
        const shore = depth(x, z);
        // A cube is either frost or water. A few near the shore are only dusted with it.
        const frosted = !calm(x, z) && shore < 0.05 + mist(x * 5.3, z * 5.3, 6) ** 2 * 0.3;
        const dust = shore < 0.3 ? chance(Math.round(x * 20), Math.round(z * 20), 9) * 0.08 : 0;
        const color = frosted ? frost : blend(water(x, z), frost, dust);
        cubes.set(x / CUBE, -0.5, z / CUBE, vary(color, rng, 0.02));
      }
    }
  }
  cubes.addTo(ice);
  joints(plan, sheet, ice, 0.004);

  const color = blend(frost, sheet.plain, 0.15);
  const dots = new Set<string>();
  cracks(plan, sheet, ice, rng, (a, b) => {
    const count = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / DOT);
    for (let i = 0; i <= count; i++) {
      const [col, row] = [
        Math.floor((a[0] + ((b[0] - a[0]) * i) / count) / DOT),
        Math.floor((a[1] + ((b[1] - a[1]) * i) / count) / DOT),
      ];
      const key = `${col},${row}`;
      if (dots.has(key)) continue;
      dots.add(key);
      const [x, z] = [col * DOT, row * DOT];
      const dot: Point[] = [
        [x, z],
        [x + DOT, z],
        [x + DOT, z + DOT],
        [x, z + DOT],
      ];
      ice.add(flat(dot, 0.007), color);
    }
  });
}
