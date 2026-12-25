import { PlaneGeometry, type Color } from 'three';
import { createRng } from '@web-games/core';
import { HALL, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { vary } from './colors.ts';
import { floorLine, hallPlan } from './hall.ts';
import type { Cell, Plan } from './plan.ts';
import { Voxels } from './sculpture.ts';

/** The big cubes of the ground, five per cell. */
const CUBE = 0.2;
const SPAN = [-2, -1, 0, 1, 2] as const;
/** The upper one of the two layers of cubes in a wall. */
const TOP = 1;
/** Joints between bricks are thinner than any cube, so they are strips just above them. */
const JOINT = 0.024;
const JOINT_LIFT = 0.004;
const LINE_TOP = 0.012;

interface Brick {
  readonly color: Color;
  /** Whether a new brick starts here. */
  readonly joint: boolean;
}

/**
 * Brickwork, laid row by row like a mason does: bricks differ in length, their joints seldom
 * line up with the row before, and none has the tone of the ones it touches.
 */
function lay(wide: number, high: number, wall: string, rng: ReturnType<typeof createRng>) {
  const clays: readonly (readonly [string, number])[] = [[wall, 6], ...HALL.clays];
  const total = clays.reduce((sum, [, weight]) => sum + weight, 0);
  const pick = () => {
    let left = rng.next() * total;
    return Math.max(
      0,
      clays.findIndex(([, weight]) => (left -= weight) < 0),
    );
  };
  const rows: Brick[][] = [];
  let before: { tone: number; joint: boolean }[] = [];
  for (let row = 0; row < high; row++) {
    const now: typeof before = [];
    const bricks: Brick[] = [];
    let last = -1;
    for (let at = -rng.int(0, 2); at < wide;) {
      let length = rng.next() < 0.68 ? 2 : rng.next() < 0.75 ? 3 : 1;
      if (before[at + length]?.joint) length += length === 1 || rng.next() < 0.5 ? 1 : -1;
      const touching = [last, before[Math.max(0, at)]?.tone, before[at + length - 1]?.tone];
      let tone = pick();
      for (let i = 0; i < 8 && touching.includes(tone); i++) tone = pick();
      const color = vary(clays[tone]![0], rng, 0.03);
      for (let i = Math.max(0, -at); i < length; i++) {
        now[at + i] = { tone, joint: i === 0 };
        bricks[at + i] = { color: vary(color, rng, 0.01), joint: i === 0 };
      }
      last = tone;
      at += length;
    }
    rows.push(bricks);
    before = now;
  }
  return rows;
}

/** Brick walls out of cubes, and what stands on them. Whole cubes go into `cubes`. */
export function cubeHall(plan: Plan, theme: Theme, { matte }: Surfaces, cubes: Voxels): void {
  const { board, scene } = theme;
  const rng = createRng(21);
  const hall = hallPlan(plan, theme);
  floorLine(plan, hall, matte, LINE_TOP);

  const set = ({ x, z }: Cell, dx: number, layer: number, dz: number, color: Color | string) =>
    cubes.set(x / CUBE + dx, layer + 0.5, z / CUBE + dz, color);
  const layers = Array.from({ length: TOP + 1 }, () =>
    lay(plan.width * SPAN.length, plan.height * SPAN.length, board.wall, rng),
  );
  const brick = ({ col, row }: Cell, dx: number, layer: number, dz: number) =>
    layers[layer]![row * 5 + dz + 2]![col * 5 + dx + 2]!;

  const strip = (w: number, h: number, x: number, y: number, z: number, lying: boolean) =>
    matte.add(new PlaneGeometry(w, h), HALL.joint, {
      at: [x, y, z],
      rotate: [lying ? -Math.PI / 2 : 0, 0, 0],
    });
  /** On top of a wall. */
  const topJoints = (cell: Cell) => {
    const y = (TOP + 1) * CUBE + JOINT_LIFT;
    for (const dz of SPAN) {
      if (dz > -2 || hall.isWall(cell, 0, -1)) {
        strip(1, JOINT, cell.x, y, cell.z + (dz - 0.5) * CUBE, true);
      }
      for (const dx of SPAN) {
        const open = dx > -2 || hall.isWall(cell, -1, 0);
        if (!open || !brick(cell, dx, TOP, dz).joint) continue;
        strip(JOINT, CUBE, cell.x + (dx - 0.5) * CUBE, y, cell.z + dz * CUBE, true);
      }
    }
  };
  /** On the side that faces the player. */
  const frontJoints = (cell: Cell) => {
    const z = cell.z + 2.5 * CUBE + JOINT_LIFT;
    for (let layer = 0; layer <= TOP; layer++) {
      for (const dx of SPAN) {
        const x = cell.x + dx * CUBE;
        if (layer > 0) strip(CUBE, JOINT, x, layer * CUBE, z, false);
        if (dx > -2 && brick(cell, dx, layer, 2).joint) {
          strip(JOINT, CUBE, x - CUBE / 2, (layer + 0.5) * CUBE, z, false);
        }
      }
    }
  };

  for (const cell of plan.walls) {
    for (const dx of SPAN) {
      for (const dz of SPAN) {
        set(cell, dx, -1, dz, board.mortar);
        for (let layer = 0; layer <= TOP; layer++) {
          const { color } = brick(cell, dx, layer, dz);
          const [x, z] = [cell.x + dx * CUBE, cell.z + dz * CUBE];
          set(cell, dx, layer, dz, hall.chilled(color, x, z));
        }
      }
    }
    matte.startCell(cell.x, cell.z);
    topJoints(cell);
    if (!hall.isWall(cell, 0, 1)) frontJoints(cell);
    const goods = hall.goods(cell);
    if (goods === 'sacks') sacks(cell);
    if (goods === 'barrels') barrels(cell);
  }

  /** Three round sacks on a pallet, each tied at the top. */
  function sacks({ x, z }: Cell): void {
    new Voxels(0.1, [x, 0.45, z])
      .block([7, 1, 7], (_x, _y, dz) => (dz % 2 ? HALL.boardDark : HALL.board))
      .addTo(matte);
    for (const [dx, dz] of [
      [-0.19, -0.17],
      [0.19, -0.15],
      [-0.01, 0.18],
    ] as const) {
      const sack = new Voxels(0.072, [x + dx, 0.536, z + dz]);
      const cloth = vary(HALL.sack, rng, 0.05);
      // Full round slices, without single cubes that stick out.
      for (const [y, reach] of [2.3, 2.3, 2.3, 1.5].entries()) {
        sack.block([5, 1, 5], (i, _y, j) => {
          if (Math.hypot(i - 2, j - 2) > reach) return null;
          sack.set(i - 2, y, j - 2, vary(cloth, rng, 0.012, y === 3 ? 0.035 : 0));
          return null;
        });
      }
      sack.set(0, 4, 0, HALL.rope);
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) sack.set(i, 5, j, HALL.sackTop);
      sack.addTo(matte);
    }
  }

  function barrels({ x, z }: Cell): void {
    const [band, steel, lid] = scene.decorColors;
    const places =
      rng.next() < 0.6
        ? ([
            [-0.25, -0.15],
            [0.25, 0.15],
          ] as const)
        : ([[0, 0]] as const);
    for (const [dx, dz] of places) {
      new Voxels(0.1, [x + dx, 0.45, z + dz])
        .block([4, 5, 4], (i, y, j) => {
          if ((i === 0 || i === 3) && (j === 0 || j === 3)) return null;
          return y === 4 ? lid : y % 2 ? band : vary(steel, rng, 0.04);
        })
        .addTo(matte);
    }
  }
}
