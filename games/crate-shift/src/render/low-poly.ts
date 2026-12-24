import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';
import { createRng, type Rng } from '@web-games/core';
import { WORKER, type Theme } from '../theme.ts';
import type { Builder } from './builder.ts';
import { blend, darker, vary } from './colors.ts';
import type { Cell } from './plan.ts';
import type { PartOptions, Sculpture, Triple } from './sculpture.ts';
import { CRATE_SIZE, WALL_HEIGHT } from './view.ts';

const box = (w: number, h: number, d: number, parts = 1) =>
  new BoxGeometry(w, h, d, parts, parts, parts);
const pillar = (top: number, bottom: number, height: number, sides: number) =>
  new CylinderGeometry(top, bottom, height, sides);
const stone = (radius: number, detail = 0) => new IcosahedronGeometry(radius, detail);
const QUARTER = Math.PI / 2;

/** Something growing or standing on an outer wall. */
function decorate({ scene }: Theme, cell: Cell, rng: Rng, matte: Sculpture, glow: Sculpture): void {
  const [dark, middle, light] = scene.decorColors;
  const size = 0.8 + rng.next() * 0.5;
  const x = cell.x + (rng.next() - 0.5) * 0.3;
  const z = cell.z + (rng.next() - 0.5) * 0.2;
  const turn = rng.next() * 6;
  const put = (
    to: Sculpture,
    shape: BufferGeometry,
    color: string,
    y: number,
    more?: PartOptions,
  ) => {
    const [dx, , dz] = more?.at ?? [0, 0, 0];
    to.add(shape, color, {
      rotate: [0, turn, 0],
      ...more,
      at: [x + dx * size, WALL_HEIGHT - 0.05 + y * size, z + dz * size],
      scale: size,
    });
  };
  switch (scene.decor) {
    case 'pines':
      put(matte, pillar(0.05, 0.07, 0.2, 5), WORKER.boot, 0.08);
      put(matte, new ConeGeometry(0.34, 0.42, 6), dark, 0.32);
      put(matte, new ConeGeometry(0.26, 0.36, 6), middle, 0.56);
      put(matte, new ConeGeometry(0.17, 0.3, 6), light, 0.78);
      return;
    case 'crystals':
      put(glow, new ConeGeometry(0.12, 0.62, 5), middle, 0.27, { shades: 0.5, rng });
      put(glow, new ConeGeometry(0.09, 0.38, 5), dark, 0.15, {
        at: [0.16, 0, 0.08],
        rotate: [0, 0, -0.25],
        shades: 0.5,
        rng,
      });
      put(glow, new ConeGeometry(0.08, 0.3, 5), light, 0.11, {
        at: [-0.15, 0, -0.05],
        rotate: [0, 0, 0.22],
        shades: 0.5,
        rng,
      });
      return;
    case 'bushes':
      put(matte, stone(0.27), middle, 0.18);
      put(matte, stone(0.19), light, 0.13, { at: [0.2, 0, 0.08] });
      return;
    case 'barrels':
      put(matte, pillar(0.19, 0.17, 0.46, 8), middle, 0.2);
      put(matte, pillar(0.205, 0.205, 0.05, 8), dark, 0.07);
      put(matte, pillar(0.205, 0.205, 0.05, 8), dark, 0.34);
  }
}

/** Two or three thin slanted lines of light, on most cells of the ice. */
function streaks(ice: Sculpture, color: string, x: number, z: number, rng: Rng): void {
  if (rng.next() < 0.3) return;
  const dx = (rng.next() - 0.5) * 0.3;
  const dz = (rng.next() - 0.5) * 0.3;
  [0.42, 0.26, 0.14].slice(0, rng.int(2, 3)).forEach((length, i) => {
    ice.add(box(length, 0.006, 0.03), color, {
      at: [x + dx + i * 0.05, 0, z + dz + i * 0.1],
      rotate: [0, Math.PI / 4, 0],
    });
  });
}

/** Rough stones, facets instead of curves. */
export const lowPoly: Builder = {
  ground(plan, theme, { matte, glow, ice }) {
    const { board, scene, colorScheme } = theme;
    const rng = createRng(11);
    const night = colorScheme === 'dark';
    const turned = () => rng.int(0, 3) * QUARTER;
    const goals = new Set(plan.goals.map((goal) => goal.index));
    for (const { x, z } of [...plan.floor, ...plan.walls]) {
      matte.startCell(x, z);
      const soil = darker(scene.soil, night ? 0.2 : 0.05);
      matte.add(box(1, 0.55, 1), soil, { at: [x, -0.37, z], rough: 0.04, shades: 0.2, rng });
    }
    for (const { x, z, index } of plan.floor) {
      if (plan.ice.has(index)) {
        ice.startCell(x, z);
        // Smooth, but with thin gaps: the player has to count how far a crate will slide.
        ice.add(box(0.97, 0.1, 0.97), board.ice, { at: [x, -0.055, z], shades: 0.05, rng });
        if (!goals.has(index)) streaks(ice, board.iceShine, x, z, rng);
        continue;
      }
      matte.startCell(x, z);
      const color = vary(night ? blend(board.floor, 'white', 0.05) : board.floor, rng, 0.02);
      matte.add(box(1, 0.1, 1, 2), color, {
        at: [x, -0.05, z],
        rotate: [0, turned(), 0],
        rough: 0.045,
        shades: 0.13,
        rng,
      });
    }
    for (const { x, z } of plan.walls) {
      matte.startCell(x, z);
      matte.add(box(1.05, WALL_HEIGHT + 0.04, 1.05, 2), vary(board.wall, rng, 0.05, 0.05), {
        at: [x, WALL_HEIGHT / 2 - 0.02, z],
        rotate: [0, turned(), 0],
        scale: [1, 0.9 + rng.next() * 0.25, 1],
        rough: 0.15,
        shades: 0.26,
        rng,
      });
    }
    for (const { x, z } of plan.goals) {
      glow.startCell(x, z);
      const ring = new TorusGeometry(0.27, 0.055, 4, 6);
      glow.add(ring, board.goal, { at: [x, 0.05, z - 0.04], rotate: [-QUARTER, 0, 0] });
    }
    for (const cell of plan.quiet) {
      matte.startCell(cell.x, cell.z);
      glow.startCell(cell.x, cell.z);
      if (rng.next() < 0.55) decorate(theme, cell, rng, matte, glow);
    }
  },

  crate({ board }, done, out) {
    const rng = createRng(done ? 61 : 60);
    const wood = done ? board.crateDone : board.crate;
    const panel = blend(wood, done ? board.crateDoneEdge : board.crateEdge, 0.62);
    const beam = 0.15;
    const edge = (CRATE_SIZE - beam) / 2;
    const middle = CRATE_SIZE / 2;
    const add = (shape: BufferGeometry, at: Triple, rotate: Triple = [0, 0, 0]) =>
      out.add(shape, wood, { at, rotate, rough: 0.025, shades: 0.12, rng });
    out.add(box(CRATE_SIZE - 0.09, CRATE_SIZE - 0.09, CRATE_SIZE - 0.09), panel, {
      at: [0, middle, 0],
      shades: 0.1,
      rng,
    });
    for (const a of [-edge, edge]) {
      for (const b of [-edge, edge]) {
        add(box(CRATE_SIZE, beam, beam), [0, middle + a, b]);
        add(box(beam, CRATE_SIZE, beam), [a, middle, b]);
        add(box(beam, beam, CRATE_SIZE), [a, middle + b, 0]);
      }
    }
    for (const turn of [-QUARTER / 2, QUARTER / 2]) {
      const brace = () => box(0.83, 0.05, 0.1);
      const out1 = CRATE_SIZE / 2 - 0.03;
      add(brace(), [0, CRATE_SIZE - 0.03, 0], [0, turn, 0]);
      for (const side of [-1, 1]) {
        // Laid flat against each upright side, then turned within it.
        add(box(0.83, 0.1, 0.05), [0, middle, side * out1], [0, 0, turn]);
        add(box(0.05, 0.1, 0.83), [side * out1, middle, 0], [turn, 0, 0]);
      }
    }
  },

  worker({ board, scene }, parts) {
    const { torso, head, helmet, eyes, arms, forearms, legs, shins } = parts;
    const { denim, denimDark } = scene;
    const shirt = board.playerShirt;
    const EIGHTH = Math.PI / 8;
    const front = (z: number): PartOptions => ({ rotate: [z, 0, 0] });

    // Dungarees over a shirt.
    const body = torso;
    body.add(pillar(0.155, 0.2, 0.2, 8), denim, {
      at: [0, 0.08, 0],
      rotate: [0, EIGHTH, 0],
      scale: [1, 1, 0.82],
    });
    body.add(pillar(0.135, 0.178, 0.19, 8), shirt, {
      at: [0, 0.245, 0],
      rotate: [0, EIGHTH, 0],
      scale: [1.12, 1, 0.84],
    });
    body.add(box(0.2, 0.15, 0.04), denim, { at: [0, 0.215, 0.135], ...front(-0.14) });
    body.add(box(0.1, 0.06, 0.02), denimDark, { at: [0, 0.21, 0.162], ...front(-0.14) });
    for (const x of [-0.085, 0.085]) {
      body.add(box(0.045, 0.17, 0.03), denimDark, { at: [x, 0.29, 0.1], ...front(-0.5) });
      body.add(box(0.045, 0.24, 0.03), denimDark, { at: [x * 0.9, 0.23, -0.142], ...front(0.14) });
      body.add(stone(0.02), WORKER.metal, { at: [x, 0.262, 0.156] });
    }
    // Tool belt with a pouch and a hammer.
    body.add(pillar(0.205, 0.21, 0.055, 8), WORKER.belt, {
      at: [0, 0.03, 0],
      rotate: [0, EIGHTH, 0],
      scale: [1, 1, 0.84],
    });
    body.add(box(0.06, 0.05, 0.02), WORKER.metal, { at: [0, 0.03, 0.18] });
    body.add(box(0.06, 0.11, 0.09), WORKER.belt, { at: [0.205, 0, 0.03] });
    body.add(pillar(0.014, 0.014, 0.12, 5), WORKER.wood, { at: [0.21, 0.06, 0.03] });
    body.add(box(0.035, 0.035, 0.085), WORKER.metal, { at: [0.21, 0.125, 0.03] });

    const face = head;
    face.add(new DodecahedronGeometry(0.215), WORKER.skin, {
      at: [0, 0.155, 0],
      rotate: [0, 0.32, 0],
      scale: [1.02, 0.88, 0.9],
    });
    face.add(box(0.27, 0.14, 0.24), WORKER.skin, { at: [0, 0.09, 0.005] });
    face.add(box(0.33, 0.09, 0.12), WORKER.hair, { at: [0, 0.13, -0.125] });
    face.add(stone(0.046), WORKER.nose, { at: [0, 0.112, 0.205], scale: [1, 0.9, 1] });
    ([-1, 1] as const).forEach((side, i) => {
      face.add(stone(0.05), WORKER.nose, { at: [side * 0.215, 0.135, 0], scale: [0.6, 1, 0.8] });
      face.add(box(0.075, 0.02, 0.02), WORKER.hair, {
        at: [side * 0.08, 0.213, 0.19],
        rotate: [0, 0, -side * 0.14],
      });
      // The moustache: two cones pointing outwards.
      face.add(new ConeGeometry(0.036, 0.135, 5), WORKER.hair, {
        at: [side * 0.058, 0.066, 0.192],
        rotate: [0, 0, -side * (QUARTER + 0.32)],
        scale: [1, 1, 0.75],
      });
      eyes[i]!.add(stone(0.033, 1), WORKER.eye, { scale: [0.95, 1.25, 0.6] });
    });

    const hat = helmet;
    const dome = new SphereGeometry(0.245, 10, 4, 0, Math.PI * 2, 0, QUARTER);
    hat.add(dome, scene.helmet, { scale: [1, 0.86, 1.04] });
    hat.add(pillar(0.272, 0.285, 0.035, 10), scene.helmet, {
      at: [0, 0.005, 0],
      scale: [1, 1, 1.04],
    });
    hat.add(pillar(0.17, 0.2, 0.03, 7), scene.helmet, {
      at: [0, -0.002, 0.19],
      scale: [1.1, 1, 0.8],
    });
    hat.add(new TorusGeometry(0.222, 0.026, 4, 10, Math.PI), WORKER.stripe, {
      at: [0, 0.012, 0],
      rotate: [0, QUARTER, 0],
      scale: [1.03, 0.9, 1.5],
    });
    hat.add(pillar(0.042, 0.05, 0.03, 6), WORKER.stripe, { at: [0, 0.09, 0.225], ...front(1.15) });

    for (const i of [0, 1] as const) {
      arms[i].add(stone(0.075), shirt, { at: [0, -0.01, 0] });
      arms[i].add(pillar(0.058, 0.052, 0.14, 6), shirt, { at: [0, -0.075, 0] });
      forearms[i].add(pillar(0.046, 0.04, 0.1, 6), WORKER.skin, { at: [0, -0.045, 0] });
      forearms[i].add(pillar(0.056, 0.05, 0.035, 6), WORKER.glove, { at: [0, -0.095, 0] });
      forearms[i].add(stone(0.066), WORKER.glove, {
        at: [0, -0.14, 0.01],
        scale: [0.9, 1, 1.05],
      });
      legs[i].add(pillar(0.09, 0.076, 0.17, 6), denim, { at: [0, -0.07, 0] });
      const shin = shins[i];
      shin.add(pillar(0.074, 0.07, 0.08, 6), denim, { at: [0, -0.03, 0] });
      shin.add(pillar(0.082, 0.082, 0.03, 6), denimDark, { at: [0, -0.07, 0] });
      shin.add(box(0.125, 0.075, 0.2), WORKER.boot, { at: [0, -0.118, 0.035] });
      shin.add(stone(0.066), WORKER.boot, { at: [0, -0.118, 0.12], scale: [0.95, 0.6, 0.8] });
      shin.add(box(0.135, 0.025, 0.235), WORKER.sole, { at: [0, -0.162, 0.045] });
    }
  },
};
