import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  type BufferGeometry,
  type Color,
} from 'three';
import { createRng } from '@web-games/core';
import { HALL, type Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { blend, vary } from './colors.ts';
import { floorLine, hallPlan } from './hall.ts';
import type { Cell, Plan } from './plan.ts';
import type { PartOptions } from './sculpture.ts';
import { WALL_HEIGHT } from './view.ts';

const SIDES = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
] as const;
/** Bricks of one row, as place and width. Every other row is moved by half a brick. */
const ROWS = [
  [
    [-0.385, 0.23],
    [0, 0.46],
    [0.385, 0.23],
  ],
  [
    [-0.25, 0.46],
    [0.25, 0.46],
  ],
] as const;
/** How far the wall at the back rises above the others. */
const BACK = 0.72;
/** Above the highest bump of the floor, so that nothing interrupts the line. */
const LINE_TOP = 0.0245;

/** Brick walls with chipped corners, and what stands on them. */
export function brickHall(plan: Plan, theme: Theme, { matte, glow }: Surfaces): void {
  const { board, scene } = theme;
  const rng = createRng(21);
  const hall = hallPlan(plan, theme);
  floorLine(plan, hall, matte, LINE_TOP);

  /** Adds a shape with moved corners, thin parts less than thick ones. */
  const put = (shape: BufferGeometry, color: Color | string, options: PartOptions) =>
    matte.add(shape, color, { rough: 0.05, shades: 0.26, rng, ...options });
  const block = (w: number, h: number, d: number, color: Color | string, options: PartOptions) =>
    put(new BoxGeometry(w, h, d), color, {
      rough: Math.min(0.085, Math.min(w, h, d) * 0.42),
      ...options,
    });
  const clay = () => vary(board.wall, rng, 0.1, 0.02);

  for (const cell of plan.walls) {
    const { x, z, row } = cell;
    matte.startCell(x, z);
    glow.startCell(x, z);
    const core = WALL_HEIGHT - 0.04;
    block(1, core, 1, board.mortar, { at: [x, core / 2, z] });
    for (const r of [0, 1, 2]) {
      for (const [dx, width] of ROWS[(row * 3 + r) % 2]!) {
        const [px, pz] = [x + dx, z + (r - 1) / 3];
        block(width, 0.12, 0.295, hall.chilled(clay(), px, pz), {
          at: [px, WALL_HEIGHT - 0.03 + (rng.next() - 0.5) * 0.07, pz],
          rotate: [0, (rng.next() - 0.5) * 0.12, 0],
        });
      }
    }
    for (const [dx, dz] of SIDES) {
      if (hall.isWall(cell, dx, dz)) continue;
      for (const r of [0, 1, 2]) {
        for (const [along, width] of ROWS[r % 2]!) {
          const [px, pz] = [x + (dx ? dx * 0.49 : along), z + (dz ? dz * 0.49 : along)];
          block(dx ? 0.05 : width, 0.085, dx ? width : 0.05, hall.chilled(clay(), px, pz), {
            at: [px, 0.055 + r * 0.105, pz],
          });
        }
      }
    }
    if (hall.isBack(cell)) back(cell);
    const goods = hall.goods(cell);
    if (goods === 'sacks') sacks(cell);
    if (goods === 'barrels') barrels(cell);
  }

  function back(cell: Cell): void {
    const { x, z } = cell;
    const y = WALL_HEIGHT;
    block(1, BACK, 0.42, board.mortar, { at: [x, y + BACK / 2, z - 0.24], rough: 0.04 });
    for (let r = 0; r < 6; r++) {
      for (const [along, width] of ROWS[r % 2]!) {
        // Inside and outside: the player can turn the board around.
        for (const dz of [-0.03, -0.45]) {
          block(width, 0.1, 0.05, clay(), { at: [x + along, y + 0.06 + r * 0.12, z + dz] });
        }
      }
    }
    // Bricks laid across close the wall at the top.
    for (const along of [-0.375, -0.125, 0.125, 0.375]) {
      block(0.225, 0.1, 0.5, clay(), { at: [x + along, y + BACK + 0.04, z - 0.23] });
    }
    if (hall.isDoor(cell)) {
      for (let r = 0; r < 6; r++) {
        block(0.82, 0.085, 0.05, r % 2 ? HALL.shutter : HALL.shutterLight, {
          at: [x, y + 0.13 + r * 0.09, z + 0.01],
        });
      }
      for (let i = 0; i < 6; i++) {
        block(0.82 / 6, 0.08, 0.06, i % 2 ? HALL.hazardDark : HALL.hazard, {
          at: [x + (0.82 / 6) * (i - 2.5), y + 0.05, z + 0.02],
        });
      }
      return;
    }
    glow.add(new BoxGeometry(0.56, 0.44, 0.03), HALL.glass, { at: [x, y + 0.38, z + 0.005] });
    for (const along of [-0.29, -0.095, 0.095, 0.29]) {
      block(0.035, 0.48, 0.05, HALL.frame, { at: [x + along, y + 0.38, z + 0.01] });
    }
    for (const up of [0.14, 0.38, 0.62]) {
      block(0.61, 0.035, 0.05, HALL.frame, { at: [x, y + up, z + 0.01] });
    }
  }

  /** Three sacks on a pallet, each tied at the top. */
  function sacks({ x, z }: Cell): void {
    const y = WALL_HEIGHT;
    block(0.6, 0.05, 0.6, HALL.boardDark, { at: [x, y + 0.04, z] });
    for (const dz of [-0.24, 0, 0.24]) {
      block(0.72, 0.05, 0.16, HALL.board, { at: [x, y + 0.09, z + dz] });
    }
    for (const [dx, dz] of [
      [-0.19, -0.17],
      [0.19, -0.14],
      [-0.02, 0.18],
    ] as const) {
      const cloth = vary(HALL.sack, rng, 0.05);
      const rotate = [0, rng.next() * 3, 0] as const;
      const part = (shape: BufferGeometry, color: Color | string, up: number, rough: number) =>
        put(shape, color, { at: [x + dx, y + 0.11 + up, z + dz], rotate, rough, shades: 0.14 });
      part(new SphereGeometry(0.17, 8, 6), cloth, 0.14, 0.02);
      part(new ConeGeometry(0.12, 0.14, 7), cloth, 0.31, 0.01);
      part(new CylinderGeometry(0.05, 0.05, 0.035, 7), HALL.rope, 0.355, 0);
      part(new CylinderGeometry(0.095, 0.035, 0.08, 7), blend(cloth, 'white', 0.12), 0.405, 0.014);
    }
  }

  function barrels({ x, z }: Cell): void {
    const [band, steel, lid] = scene.decorColors;
    const y = WALL_HEIGHT;
    const places =
      rng.next() < 0.65
        ? ([
            [-0.2, -0.1],
            [0.2, 0.08],
          ] as const)
        : ([[0, 0]] as const);
    for (const [dx, dz] of places) {
      const part = (radius: number, height: number, color: string, up: number) =>
        put(new CylinderGeometry(radius, radius, height, 10), color, {
          at: [x + dx, y + up, z + dz],
          rough: Math.min(0.03, height * 0.4),
        });
      part(0.17, 0.44, steel, 0.24);
      for (const up of [0.12, 0.34]) part(0.184, 0.035, band, up);
      part(0.15, 0.03, lid, 0.465);
    }
  }
}
