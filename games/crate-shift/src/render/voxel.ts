import { createRng, type Rng } from '@web-games/core';
import type { Color } from 'three';
import { WORKER, type Theme } from '../theme.ts';
import type { Builder } from './builder.ts';
import { blend, darker, vary } from './colors.ts';
import type { Cell } from './plan.ts';
import { Voxels, type Sculpture, type Triple } from './sculpture.ts';
import { CRATE_SIZE } from './view.ts';

/** Five cubes per cell. */
const CUBE = 0.2;
const SPAN = [-2, -1, 0, 1, 2] as const;
/** The cubes of the worker: about as big as those of a crate, so both look alike. */
const UNIT = 0.066;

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
          const line = x === -2 || z === -2;
          const [cx, cz] = at(cell, x, z);
          if (plan.ice.has(cell.index)) {
            // Slanted streaks of light that run on from cell to cell.
            const shine = !goals.has(cell.index) && Math.round(cx + cz) % 7 === 0;
            const plain = vary(board.ice, rng, 0.02, line ? -0.05 : 0.01);
            frozen.set(cx, -0.5, cz, shine && rng.next() < 0.6 ? board.iceShine : plain);
            continue;
          }
          cubes.set(cx, -0.5, cz, vary(floor, rng, line ? 0.01 : 0.03, line ? -0.022 : 0.012));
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

    for (const { x, z } of plan.goals) {
      glow.startCell(x, z);
      const ring = new Voxels(0.12, [x, 0.03, z - 0.02]);
      for (const i of SPAN) {
        for (const j of SPAN) {
          const rim = Math.max(Math.abs(i), Math.abs(j)) === 2 && Math.abs(i) !== Math.abs(j);
          if (rim) ring.set(i, 0, j, board.goal);
        }
      }
      ring.addTo(glow);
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
    neck: [0.265, 0.01],
    shoulder: [0.268, 0.215],
    elbow: -0.125,
    hipWidth: 0.105,
    knee: -0.07,
    helmet: { y: 0.255, z: -UNIT, tilt: -0.1 },
    eye: [UNIT * 1.5, UNIT * 2.5, UNIT * 2.75],
    arms: 0.08,
  },

  worker({ board, scene }, parts) {
    const { torso, head, helmet, eyes, arms, forearms, legs, shins, lamp } = parts;
    const rng = createRng(7);
    const u = UNIT;
    /** Centered on x and z, with its lower edge at y. */
    const block = (
      out: Sculpture,
      size: Triple,
      [x, y, z]: Triple,
      paint: string | ((x: number, y: number, z: number) => string | null),
      cube = u,
    ) => {
      const v = new Voxels(cube, [x, y + cube / 2, z]);
      v.block(size, (cx, cy, cz): Color | null => {
        const color = typeof paint === 'string' ? paint : paint(cx, cy, cz);
        return color ? vary(color, rng, 0.025) : null;
      });
      v.addTo(out);
    };

    block(torso, [6, 4, 4], [0, 0, 0], (x, y) => {
      if (y === 0) return scene.denim;
      if (y === 1) return WORKER.leather;
      if (y === 3 && (x === 0 || x === 5)) return null;
      return x === 1 || x === 4 ? WORKER.leather : board.playerShirt;
    });

    block(head, [6, 4, 5], [0, 0, 0], (_x, y, z) => (y < 2 || z < 2 ? WORKER.beard : WORKER.skin));
    block(head, [6, 2, 1], [0, 0, 3 * u], (x, y) =>
      y === 1 && (x === 2 || x === 3) ? WORKER.moustache : WORKER.beard,
    );
    block(head, [4, 1, 2], [0, -u, 2.5 * u], WORKER.beard);
    block(head, [2, 1, 1], [0, -2 * u, 3 * u], WORKER.beard);
    block(head, [2, 1, 1], [0, 2 * u, 3 * u], WORKER.nose);
    ([-1, 1] as const).forEach((side, i) => {
      block(head, [2, 1, 1], [side * 1.5 * u, 1.35 * u, 4 * u], WORKER.moustache, u * 0.95);
      block(head, [2, 1, 1], [side * 1.6 * u, 3.05 * u, 2.6 * u], WORKER.beard, u * 0.9);
      block(eyes[i]!, [1, 1, 1], [0, -u / 2, -0.015], WORKER.eye, u * 0.92);
    });

    const corner = (x: number, z: number, low: number, highX: number, highZ: number) =>
      (x === low || x === highX) && (z === low || z === highZ);
    block(helmet, [9, 1, 8], [0, 0, 0], (x, _y, z) =>
      corner(x, z, 0, 8, 7) ? null : scene.helmet,
    );
    block(helmet, [7, 3, 6], [0, u, 0], (x, y, z) => {
      const low = y === 2 ? 1 : 0;
      const [highX, highZ] = [6 - low, 5 - low];
      if (x < low || x > highX || z < low || z > highZ) return null;
      return corner(x, z, low, highX, highZ) ? null : scene.helmet;
    });
    block(helmet, [3, 2, 1], [0, 1.2 * u, 3.4 * u], WORKER.boot);
    block(lamp, [2, 1, 1], [0, 1.65 * u, 4.05 * u], WORKER.lamp, u * 0.95);

    for (const i of [0, 1] as const) {
      block(arms[i], [2, 2, 2], [0, -0.09, 0], board.playerShirt, u * 1.02);
      block(forearms[i], [2, 3, 2], [0, -0.16, 0], (_x, y) =>
        y === 2 ? WORKER.skin : WORKER.glove,
      );
      block(legs[i], [2, 1, 2], [0, -u, 0], scene.denim);
      block(shins[i], [2, 2, 3], [0, -0.12, u / 2], (_x, y, z) => {
        if (y === 1 && z === 2) return null;
        return y === 0 ? WORKER.sole : WORKER.boot;
      });
    }
  },
};
