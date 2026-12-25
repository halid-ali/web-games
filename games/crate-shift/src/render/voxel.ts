import { PlaneGeometry } from 'three';
import { createRng, type Rng } from '@web-games/core';
import { WORKER, type Theme } from '../theme.ts';
import type { Builder } from './builder.ts';
import { carve, type Solid } from './carve.ts';
import { blend, darker, vary } from './colors.ts';
import type { Cell } from './plan.ts';
import { Voxels, type Sculpture } from './sculpture.ts';
import { CRATE_SIZE, GOAL_REACH } from './view.ts';

/** Five cubes per cell. */
const CUBE = 0.2;
const SPAN = [-2, -1, 0, 1, 2] as const;
/** The cubes of the worker: small, because his face needs them. */
const UNIT = 0.034;
/** Thin lines between the cells: the player counts them. */
const JOINT = 0.035;
const JOINT_HEIGHT = 0.004;

function decorate({ scene }: Theme, cell: Cell, rng: Rng, matte: Sculpture, glow: Sculpture): void {
  const [dark, middle, light] = scene.decorColors;
  const put = (out: Sculpture, size: number, fill: (v: Voxels) => void) => {
    const v = new Voxels(size, [cell.x, 0.4 + size / 2, cell.z]);
    fill(v);
    v.addTo(out);
  };
  switch (scene.decor) {
    case 'pines':
    case 'bushes':
      put(matte, CUBE, (v) => {
        const stem = scene.decor === 'pines' ? 2 : 0;
        for (let y = 0; y < stem; y++) v.set(0, y, 0, WORKER.boot);
        [3, 2, 1].slice(scene.decor === 'pines' ? 0 : 1).forEach((reach, y) => {
          for (const x of SPAN) {
            for (const z of SPAN) {
              if (Math.abs(x) + Math.abs(z) >= reach) continue;
              v.set(x, stem + y, z, vary(y ? middle : dark, rng, 0.08));
            }
          }
        });
      });
      return;
    case 'crystals':
      put(glow, 0.1, (v) => {
        for (const [x, z, height] of [
          [0, 0, 5],
          [1, 0, 3],
          [0, 1, 2],
          [-1, 0, 2],
          [2, 1, 1],
        ] as const) {
          for (let y = 0; y < height; y++) v.set(x, y, z, y === height - 1 ? light : middle);
        }
      });
      return;
    case 'barrels':
      put(matte, 0.1, (v) =>
        v.block([4, 5, 4], (x, y, z) => {
          if ((x === 0 || x === 3) && (z === 0 || z === 3)) return null;
          return y === 1 || y === 3 ? dark : vary(middle, rng, 0.05);
        }),
      );
  }
}

/** Everything out of small cubes. */
export const voxel: Builder = {
  ground(plan, theme, { matte, glow, ice }) {
    const { board, scene, colorScheme } = theme;
    const rng = createRng(11);
    const night = colorScheme === 'dark';
    // Grid lines run through the middle of a cube, so cells share one set of coordinates.
    const cubes = new Voxels(CUBE);
    const frozen = new Voxels(CUBE);
    const goals = new Set(plan.goals.map((goal) => goal.index));
    const at = (cell: Cell, x: number, z: number): [number, number] => [
      cell.x / CUBE + x,
      cell.z / CUBE + z,
    ];
    const floor = night ? blend(board.floor, 'white', 0.05) : board.floor;
    for (const cell of [...plan.floor, ...plan.walls]) {
      for (const x of SPAN) {
        for (const z of SPAN) {
          const [cx, cz] = at(cell, x, z);
          for (const y of [-1.5, -2.5]) {
            // A ragged lower edge, like earth broken out of the ground.
            if (y < -2 && rng.next() < 0.35) continue;
            cubes.set(cx, y, cz, vary(darker(scene.soil, night ? 0.15 : 0), rng, 0.05));
          }
        }
      }
    }
    for (const cell of plan.floor) {
      for (const x of SPAN) {
        for (const z of SPAN) {
          const [cx, cz] = at(cell, x, z);
          if (plan.ice.has(cell.index)) {
            // Slanted streaks of light that run on from cell to cell.
            const shine = !goals.has(cell.index) && Math.round(cx + cz) % 7 === 0;
            const plain = vary(board.ice, rng, 0.02);
            frozen.set(cx, -0.5, cz, shine && rng.next() < 0.6 ? board.iceShine : plain);
            continue;
          }
          cubes.set(cx, -0.5, cz, vary(floor, rng, 0.03, 0.012));
        }
      }
    }
    for (const cell of plan.walls) {
      const across = (cell.col + cell.row) % 2 === 1;
      for (const x of SPAN) {
        for (const z of SPAN) {
          const [cx, cz] = at(cell, x, z);
          const seam = across ? z === 0 : x === 0;
          cubes.set(cx, -0.5, cz, board.mortar);
          cubes.set(cx, 0.5, cz, vary(board.wall, rng, 0.06));
          cubes.set(cx, 1.5, cz, vary(board.wall, rng, 0.06, seam ? -0.05 : 0.03));
          const plants = scene.decor === 'pines' || scene.decor === 'bushes';
          if (rng.next() < 0.05) {
            const loose = plants ? scene.decorColors[2] : board.wall;
            cubes.set(cx, 2.5, cz, vary(loose, rng, 0.05, 0.03));
          }
        }
      }
    }
    const shift = [(plan.width - 1) / 2, (plan.height - 1) / 2] as const;
    cubes.cellOf = frozen.cellOf = (x, z) => [
      Math.round(x + shift[0]) - shift[0],
      Math.round(z + shift[1]) - shift[1],
    ];
    cubes.addTo(matte);
    frozen.addTo(ice);

    // Joints lie exactly between two cells. A row of dark cubes would belong to one of them,
    // and a goal in the middle of a cell would look off center.
    const inside = new Set(plan.floor.map((cell) => cell.index));
    for (const cell of plan.floor) {
      const frozenHere = plan.ice.has(cell.index);
      const to = frozenHere ? ice : matte;
      const color = frozenHere ? vary(board.ice, rng, 0, -0.07) : vary(floor, rng, 0, -0.03);
      to.startCell(cell.x, cell.z);
      const joint = (width: number, depth: number, dx: number, dz: number) =>
        to.add(new PlaneGeometry(width, depth), color, {
          at: [cell.x + dx, JOINT_HEIGHT, cell.z + dz],
          rotate: [-Math.PI / 2, 0, 0],
        });
      if (inside.has(cell.index - 1)) joint(JOINT, 1, -0.5, 0);
      if (inside.has(cell.index - plan.width)) joint(1, JOINT, 0, -0.5);
    }

    for (const { x, z } of plan.goals) {
      glow.startCell(x, z);
      // Seven cubes across, sunk into the floor so that only a thin edge shows.
      const size = (GOAL_REACH * 2) / 7;
      const mark = new Voxels(size, [x, 0.04 - size / 2, z]);
      mark.block([7, 1, 7], (i, _y, j) => {
        const [a, b] = [Math.abs(i - 3), Math.abs(j - 3)];
        const corner = Math.max(a, b) === 3 && Math.min(a, b) >= 2;
        return corner || a + b < 2 ? board.goal : null;
      });
      mark.addTo(glow);
    }
    for (const cell of plan.quiet) {
      matte.startCell(cell.x, cell.z);
      glow.startCell(cell.x, cell.z);
      if (rng.next() < 0.3) decorate(theme, cell, rng, matte, glow);
    }
  },

  crate({ board }, done, out) {
    const rng = createRng(done ? 61 : 60);
    const wood = done ? board.crateDone : board.crate;
    const panel = blend(wood, done ? board.crateDoneEdge : board.crateEdge, 0.6);
    const count = 9;
    const size = CRATE_SIZE / count;
    const last = count - 1;
    const frame = new Voxels(size, [0, size / 2, 0]);
    const inside = new Voxels(size, [0, size / 2, 0]);
    // The panels lie one cube deeper than the frame and the crossed braces.
    inside.block([count - 2, count, count - 2], (_x, y) =>
      y === 0 || y === last ? null : vary(panel, rng, 0.05),
    );
    frame.block([count, count, count], (x, y, z) => {
      const free = [x, y, z].filter((v) => v > 0 && v < last);
      if (free.length === 3) return null;
      const [a, b] = free;
      const brace = free.length === 2 && (a === b || a! + b! === last);
      return free.length < 2 || brace ? vary(wood, rng, 0.05) : null;
    });
    inside.addTo(out);
    frame.addTo(out);
  },

  rig: {
    hip: 0.18,
    neck: [0.275, 0.005],
    shoulder: [0.238, 0.215],
    elbow: -0.125,
    hipWidth: 0.105,
    knee: -0.07,
    helmet: { y: 0.238, z: -0.045, tilt: -0.2 },
    eye: [0.092, 0.168, 0.219],
    arms: 0.2,
  },

  // The same round figure as in low-poly, filled with cubes.
  worker({ board, scene }, parts) {
    const { torso, head, helmet, eyes, arms, forearms, legs, shins, lamp } = parts;
    const rng = createRng(7);
    const u = UNIT;
    const sides = [-1, 1] as const;
    const shirt = board.playerShirt;
    const { denim } = scene;
    const { skin, nose, beard, moustache, leather, glove, boot, sole } = WORKER;
    const put = (out: Sculpture, ...solids: Solid[]) => carve(u, rng, solids).addTo(out);

    put(
      torso,
      { color: shirt, at: [0, 0.135, -0.005], size: [0.245, 0.206, 0.205] },
      { color: denim, at: [0, 0.03, 0], size: [0.235, 0.05, 0.205], kind: 'tube' },
      { color: leather, at: [0, 0.09, 0], size: [0.25, u / 2, 0.215], kind: 'tube' },
      // Braces, painted onto the shirt in front and behind.
      ...sides.map((x): Solid => {
        return {
          color: leather,
          at: [x * 0.12, 0.23, 0],
          size: [0.024, 0.135, 0.4],
          kind: 'box',
          paint: true,
        };
      }),
    );

    put(
      head,
      { color: skin, at: [0, 0.14, 0], size: [0.232, 0.185, 0.204] },
      // The beard: around the chin, down over his chest, and hair at the back of his head.
      { color: beard, at: [0, 0.052, 0.045], size: [0.25, 0.15, 0.19] },
      { color: beard, at: [0, -0.05, 0.1], size: [0.155, 0.12, 0.11] },
      { color: beard, at: [0, -0.125, 0.13], size: [0.08, 0.07, 0.07] },
      { color: beard, at: [0, 0.14, -0.09], size: [0.225, 0.13, 0.12] },
      ...sides.flatMap((x): Solid[] => [
        { color: moustache, at: [x * 0.066, 0.092, 0.232], size: [0.05, 0.034, 0.04] },
        { color: moustache, at: [x * 0.13, 0.066, 0.222], size: [0.044, 0.034, 0.04] },
        // Free space around the eyes.
        { color: skin, at: [x * 0.1, 0.165, 0.1], size: [0.095, 0.05, 0.16] },
        { color: beard, at: [x * 0.1, 0.24, 0.185], size: [0.05, 0.016, 0.04], kind: 'box' },
        { color: nose, at: [x * 0.238, 0.15, 0], size: [0.03, 0.045, 0.036] },
      ]),
      { color: nose, at: [0, 0.132, 0.236], size: [0.058, 0.046, 0.05] },
    );
    for (const out of eyes) {
      new Voxels(u, [0, -u, 0]).block([2, 3, 2], () => WORKER.eye).addTo(out);
      // A spark of light, much smaller than the other cubes.
      new Voxels(u * 0.45, [u * 0.3, u * 1.08, u * 1.38]).set(0, 0, 0, WORKER.spark).addTo(out);
    }

    put(
      helmet,
      { color: scene.helmet, at: [0, 0, 0], size: [0.258, 0.212, 0.265], floor: 0 },
      { color: scene.helmet, at: [0, u / 2, 0], size: [0.285, u / 2, 0.29], kind: 'tube' },
      { color: scene.helmet, at: [0, u / 2, 0.19], size: [0.2, u / 2, 0.135], kind: 'tube' },
      // The ridge along the top.
      { color: scene.helmet, at: [0, 0.02, 0], size: [0.24, 0.225, 0.275], floor: 0, width: 0.035 },
      { color: boot, at: [0, 0.118, 0.225], size: [0.089, 0.081, 0.05], kind: 'box' },
    );
    put(lamp, {
      color: WORKER.lamp,
      at: [0, 0.118, 0.278],
      size: [0.05, 0.046, u / 2],
      kind: 'box',
    });

    for (const i of [0, 1] as const) {
      put(
        arms[i],
        { color: shirt, at: [0, -0.02, 0], size: [0.088, 0.105, 0.088] },
        { color: shirt, at: [0, -0.09, 0], size: [0.078, 0.045, 0.078], kind: 'tube' },
      );
      put(
        forearms[i],
        { color: skin, at: [0, -0.035, 0], size: [0.058, 0.045, 0.058], kind: 'tube' },
        { color: glove, at: [0, -0.12, 0.006], size: [0.076, 0.085, 0.084] },
      );
      put(legs[i], {
        color: denim,
        at: [0, -0.035, 0],
        size: [0.086, 0.05, 0.086],
        kind: 'tube',
      });
      put(
        shins[i],
        { color: denim, at: [0, -0.01, 0], size: [0.088, 0.03, 0.088], kind: 'tube' },
        { color: boot, at: [0, -0.06, 0.035], size: [0.092, 0.074, 0.135], floor: -0.12 },
        { color: sole, at: [0, -0.103, 0.035], size: [0.09, 0.015, 0.13], kind: 'tube' },
      );
    }
  },
};
