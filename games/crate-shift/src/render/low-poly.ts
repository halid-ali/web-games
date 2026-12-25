import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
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
import { CRATE_SIZE, GOAL_REACH, WALL_HEIGHT } from './view.ts';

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

/** A parking bay for one crate: four corners and a diamond in the middle. */
function markGoal(glow: Sculpture, color: string, x: number, z: number): void {
  const [wide, arm, thick] = [0.06, 0.19, 0.03];
  // Low, or seen from the front it would seem to lie behind the middle.
  const y = 0.025;
  const [rim, along] = [GOAL_REACH - wide / 2, GOAL_REACH - arm / 2];
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      glow.add(box(arm, thick, wide), color, { at: [x + a * along, y, z + b * rim] });
      glow.add(box(wide, thick, arm), color, { at: [x + a * rim, y, z + b * along] });
    }
  }
  glow.add(box(0.18, thick, 0.18), color, { at: [x, y, z], rotate: [0, QUARTER / 2, 0] });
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
      markGoal(glow, board.goal, x, z);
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
    const middle = CRATE_SIZE / 2;
    const beam = 0.13;
    const edge = middle - beam / 2;
    const open = CRATE_SIZE - 2 * beam;
    const add = (shape: BufferGeometry, at: Triple, rotate: Triple = [0, 0, 0], rough = 0.006) =>
      out.add(shape, wood, { at, rotate, rough, shades: 0.12, rng });
    // Built like a real crate: each layer lies deeper than the one before, by more than the
    // rough corners move. Two surfaces in the same place would flicker into each other.
    const [POST, RAIL] = [0.018, 0.034];
    const [thickPost, thickRail] = [beam - POST, beam - RAIL];
    out.add(box(CRATE_SIZE - 0.13, CRATE_SIZE - 0.13, CRATE_SIZE - 0.13), panel, {
      at: [0, middle, 0],
      shades: 0.1,
      rng,
    });
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) {
        // Long beams at the front and back, then the posts, then the rails to the sides.
        add(box(CRATE_SIZE, beam, beam), [0, middle + a * edge, b * edge], [0, 0, 0], 0.012);
        const post = middle - POST - thickPost / 2;
        add(box(thickPost, open + 0.03, thickPost), [a * post, middle, b * post], [0, 0, 0], 0.01);
        const rail = middle - RAIL - thickRail / 2;
        add(
          box(thickRail, thickRail, open + 0.03),
          [a * rail, middle + b * rail, 0],
          [0, 0, 0],
          0.01,
        );
      }
    }
    // Two crossed braces on every visible side, one a little deeper than the other.
    for (const [turn, depth] of [
      [-QUARTER / 2, 0.042],
      [QUARTER / 2, 0.054],
    ] as const) {
      const thick = 0.04;
      const at = middle - depth - thick / 2;
      add(box(0.655, thick, 0.1), [0, middle + at, 0], [0, turn, 0]);
      for (const side of [-1, 1]) {
        // Laid flat against each upright side, then turned within it.
        add(box(0.655, 0.1, thick), [0, middle, side * at], [0, 0, turn]);
        add(box(thick, 0.1, 0.655), [side * at, middle, 0], [turn, 0, 0]);
      }
    }
  },

  rig: {
    hip: 0.18,
    neck: [0.275, 0.005],
    shoulder: [0.235, 0.215],
    elbow: -0.125,
    hipWidth: 0.105,
    knee: -0.07,
    helmet: { y: 0.24, z: -0.045, tilt: -0.22 },
    eye: [0.083, 0.165, 0.212],
    arms: 0.26,
  },

  worker({ board, scene }, parts) {
    const { torso, head, helmet, eyes, arms, forearms, legs, shins, lamp } = parts;
    const EIGHTH = Math.PI / 8;
    const sides = [-1, 1] as const;

    // A barrel of a man, with braces over his shirt.
    torso.add(stone(0.24, 1), board.playerShirt, {
      at: [0, 0.135, -0.005],
      scale: [1.02, 0.86, 0.86],
    });
    torso.add(pillar(0.232, 0.2, 0.1, 8), scene.denim, {
      at: [0, 0.03, 0],
      rotate: [0, EIGHTH, 0],
      scale: [1.04, 1, 0.9],
    });
    torso.add(pillar(0.24, 0.238, 0.034, 8), WORKER.leather, {
      at: [0, 0.075, 0],
      rotate: [0, EIGHTH, 0],
      scale: [1.04, 1, 0.9],
    });
    for (const x of sides) {
      // Down his back and over the shoulder; the beard covers the front.
      torso.add(box(0.05, 0.17, 0.026), WORKER.leather, {
        at: [x * 0.085, 0.155, -0.186],
        rotate: [0.16, 0, x * 0.22],
      });
      torso.add(box(0.05, 0.2, 0.026), WORKER.leather, {
        at: [x * 0.13, 0.165, 0.165],
        rotate: [-0.3, x * 0.4, 0],
      });
    }

    head.add(stone(0.215, 1), WORKER.skin, { at: [0, 0.14, 0], scale: [1.08, 0.86, 0.95] });
    // The beard is one big wedge from ear to ear, down over his chest.
    head.add(stone(0.225, 1), WORKER.beard, { at: [0, 0.052, 0.045], scale: [1.12, 0.74, 0.86] });
    head.add(new ConeGeometry(0.19, 0.24, 7), WORKER.beard, {
      at: [0, -0.068, 0.1],
      rotate: [Math.PI - 0.1, 0, 0],
      scale: [1, 1, 0.66],
    });
    head.add(stone(0.056), WORKER.nose, { at: [0, 0.128, 0.232], scale: [1.12, 0.92, 0.9] });
    sides.forEach((x, i) => {
      head.add(stone(0.076), WORKER.moustache, {
        at: [x * 0.074, 0.088, 0.216],
        rotate: [0, 0, x * -0.38],
        scale: [1.25, 0.56, 0.6],
      });
      head.add(box(0.1, 0.034, 0.04), WORKER.beard, {
        at: [x * 0.09, 0.224, 0.192],
        rotate: [0, 0, x * -0.14],
      });
      head.add(stone(0.045), WORKER.nose, { at: [x * 0.232, 0.15, 0], scale: [0.6, 1, 0.8] });
      eyes[i]!.add(stone(0.034, 1), WORKER.eye, { scale: [0.9, 1.2, 0.5] });
      eyes[i]!.add(stone(0.011), WORKER.spark, { at: [0.01, 0.016, 0.016] });
    });

    const dome = new SphereGeometry(0.255, 10, 4, 0, Math.PI * 2, 0, QUARTER);
    helmet.add(dome, scene.helmet, { scale: [1, 0.82, 1.03] });
    helmet.add(pillar(0.27, 0.28, 0.034, 12), scene.helmet, { at: [0, 0.004, 0] });
    helmet.add(pillar(0.158, 0.178, 0.03, 8), scene.helmet, {
      at: [0, 0, 0.19],
      scale: [1.15, 1, 0.72],
    });
    helmet.add(new TorusGeometry(0.23, 0.03, 4, 10, Math.PI), scene.helmet, {
      at: [0, 0.008, 0],
      rotate: [0, QUARTER, 0],
      scale: [1.04, 0.9, 1.3],
    });
    helmet.add(pillar(0.078, 0.088, 0.06, 8), WORKER.boot, {
      at: [0, 0.112, 0.232],
      rotate: [1.25, 0, 0],
    });
    lamp.add(pillar(0.06, 0.06, 0.02, 8), WORKER.lamp, {
      at: [0, 0.124, 0.266],
      rotate: [1.25, 0, 0],
    });

    for (const i of [0, 1] as const) {
      arms[i].add(stone(0.092, 1), board.playerShirt, {
        at: [0, -0.02, 0],
        scale: [0.96, 1.15, 0.96],
      });
      arms[i].add(pillar(0.078, 0.076, 0.075, 7), board.playerShirt, { at: [0, -0.085, 0] });
      // Rolled up sleeves, bare forearms and big gloves.
      forearms[i].add(pillar(0.084, 0.084, 0.028, 7), board.playerShirt, { at: [0, 0, 0] });
      forearms[i].add(pillar(0.06, 0.056, 0.07, 7), WORKER.skin, { at: [0, -0.04, 0] });
      forearms[i].add(pillar(0.076, 0.07, 0.035, 7), WORKER.glove, { at: [0, -0.08, 0] });
      forearms[i].add(stone(0.082, 1), WORKER.glove, {
        at: [0, -0.125, 0.006],
        scale: [0.88, 1.02, 1],
      });
      legs[i].add(pillar(0.088, 0.084, 0.09, 7), scene.denim, { at: [0, -0.035, 0] });
      const shin = shins[i];
      shin.add(pillar(0.084, 0.09, 0.05, 7), scene.denim, { at: [0, -0.01, 0] });
      shin.add(stone(0.1, 1), WORKER.boot, { at: [0, -0.06, 0.035], scale: [0.95, 0.72, 1.35] });
      shin.add(box(0.178, 0.026, 0.255), WORKER.sole, { at: [0, -0.108, 0.035] });
    }
  },
};
