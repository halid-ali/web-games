import { Box3, Mesh, MeshBasicMaterial, Raycaster, Vector3, type BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { STYLE_IDS } from '../styles.ts';
import { THEMES, THEME_IDS } from '../theme.ts';
import { planLevel } from './plan.ts';
import { CRATE_SIZE } from './view.ts';
import { Worker, type Motion } from './worker.ts';
import { builderFor, HALO_HEIGHT, surfaces, World } from './world.ts';

const looks = STYLE_IDS.flatMap((style) => THEME_IDS.map((theme) => [style, theme] as const));
/** Rays per side of a crate, in both directions. */
const SAMPLES = 24;
const REST: Motion = {
  now: 0,
  phase: 0,
  walk: 0,
  push: 0,
  bumpAt: -Infinity,
  refuseAt: -Infinity,
  cheerAt: -Infinity,
  calm: false,
  seenFrom: 0,
};

function size(shape: BufferGeometry): Box3 {
  const values = shape.getAttribute('position').array;
  expect(values.length).toBeGreaterThan(0);
  expect(values.every(Number.isFinite)).toBe(true);
  shape.computeBoundingBox();
  return shape.boundingBox!;
}

describe('models', () => {
  it.each(looks)('%s in %s builds crates that fill their cell and stay in it', (style, theme) => {
    const world = new World(planLevel(LEVELS[0]!.level), THEMES[theme], style);
    for (const shape of Object.values(world.crateShapes)) {
      const { min, max } = size(shape);
      expect(min.y).toBeGreaterThan(-0.03);
      expect(Math.max(max.x, max.z, -min.x, -min.z)).toBeLessThan(0.5);
      expect(max.y).toBeGreaterThan(CRATE_SIZE * 0.95);
      expect(max.y).toBeLessThan(CRATE_SIZE * 1.1);
    }
    world.dispose();
  });

  it.each(looks)('%s in %s builds crates without surfaces that flicker', (style, theme) => {
    const world = new World(planLevel(LEVELS[0]!.level), THEMES[theme], style);
    const ray = new Raycaster();
    const views = [
      [0, 1, 0],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 0, 1],
      [0, 0, -1],
    ] as const;
    for (const shape of Object.values(world.crateShapes)) {
      const crate = new Mesh(shape, new MeshBasicMaterial());
      const middle = new Vector3(0, CRATE_SIZE / 2, 0);
      let flicker = 0;
      for (const view of views) {
        const out = new Vector3(...view);
        const [u, v] = [new Vector3(out.y, out.z, out.x), new Vector3(out.z, out.x, out.y)];
        for (let i = 0; i < SAMPLES; i++) {
          for (let j = 0; j < SAMPLES; j++) {
            // Off the middle, so that no ray runs along the edge between two triangles.
            const a = ((i + 0.37) / SAMPLES - 0.5) * CRATE_SIZE;
            const b = ((j + 0.61) / SAMPLES - 0.5) * CRATE_SIZE;
            const from = middle.clone().addScaledVector(out, 2);
            ray.set(from.addScaledVector(u, a).addScaledVector(v, b), out.clone().negate());
            // Only surfaces that face the viewer; the ends of rough beams are seen edge-on.
            const [first, second] = ray
              .intersectObject(crate)
              .filter((hit) => hit.face!.normal.dot(out) > 0.8);
            if (first && second && second.distance - first.distance < 0.003) flicker++;
          }
        }
      }
      expect(flicker).toBe(0);
    }
    world.dispose();
  });

  it.each(STYLE_IDS)('%s marks goals in the middle of their cell, hidden by a crate', (style) => {
    const { level } = LEVELS[0]!;
    const plan = planLevel(level);
    const world = new World(plan, THEMES.night, style);
    const out = surfaces();
    builderFor(style).ground(plan, THEMES.night, out);
    const glow = out.glow.build().getAttribute('position');
    for (const goal of plan.goals) {
      const [xs, zs]: [number[], number[]] = [[], []];
      for (let i = 0; i < glow.count; i++) {
        const [x, z] = [glow.getX(i) - goal.x, glow.getZ(i) - goal.z];
        if (Math.max(Math.abs(x), Math.abs(z)) > 0.5) continue;
        xs.push(x);
        zs.push(z);
      }
      for (const values of [xs, zs]) {
        const [low, high] = [Math.min(...values), Math.max(...values)];
        expect(low + high).toBeCloseTo(0, 3);
        // The frame of a crate is this much deeper than its outermost corners.
        expect(high).toBeLessThan(CRATE_SIZE / 2 - 0.05);
      }
      const shine = world.root.children.filter(
        (o) =>
          o.position.y === HALO_HEIGHT &&
          Math.hypot(o.position.x - goal.x, o.position.z - goal.z) < 0.5,
      );
      expect(shine).toHaveLength(1);
      expect(shine[0]!.position.z).toBeCloseTo(goal.z, 5);
    }
    world.dispose();
  });

  // One test per level, so the time limit of a test does not depend on the number of levels.
  it.each(LEVELS.map((l) => [l.id, l.level] as const))('%s has a sound ground', (_, level) => {
    const plan = planLevel(level);
    for (const style of STYLE_IDS) {
      const out = surfaces();
      builderFor(style).ground(plan, THEMES.forest, out);
      const matte = out.matte.build().getAttribute('position');
      const glow = out.glow.build().getAttribute('position');
      const ice = out.ice.build().getAttribute('position');
      // Light enough for phones.
      expect((matte.count + glow.count + ice.count) / 3, style).toBeLessThan(40_000);

      // The floor stays below the shine of the goals, with a little air between the two, or
      // they flicker into each other. Rough walls lean over the edge of a cell, so only the
      // middle of it counts.
      const inside = 0.4;
      let top = -Infinity;
      for (const { x, z } of plan.floor) {
        for (const part of [matte, ice]) {
          for (let i = 0; i < part.count; i++) {
            const away = Math.max(Math.abs(part.getX(i) - x), Math.abs(part.getZ(i) - z));
            if (away < inside) top = Math.max(top, part.getY(i));
          }
        }
      }
      expect(top, style).toBeGreaterThan(-0.1);
      expect(top, style).toBeLessThan(HALO_HEIGHT - 0.005);
    }
  });

  it.each(looks)('%s in %s gives the worker a body for every move', (style, theme) => {
    const worker = new Worker(THEMES[theme], style, new MeshBasicMaterial());
    const moves: Partial<Motion>[] = [
      {},
      { walk: 1, phase: 2 },
      { push: 1, phase: 1 },
      { bumpAt: 0, now: 200 },
      { refuseAt: 0, now: 300 },
      { cheerAt: 0, now: 700 },
    ];
    for (const move of moves) {
      worker.pose({ ...REST, ...move });
      worker.root.updateMatrixWorld(true);
      const { min, max } = new Box3().setFromObject(worker.root);
      const all = [min.x, min.y, min.z, max.x, max.y, max.z];
      expect(all.every(Number.isFinite), JSON.stringify(move)).toBe(true);
      expect(min.y, JSON.stringify(move)).toBeGreaterThan(-0.15);
      expect(max.y - min.y, JSON.stringify(move)).toBeGreaterThan(0.8);
    }
    worker.dispose();
  });

  it.each(STYLE_IDS)(
    '%s lets the worker reach the crate he pushes without going into it',
    (style) => {
      const worker = new Worker(THEMES.night, style, new MeshBasicMaterial());
      // The crate stands one cell ahead of him.
      const crate = 1 - CRATE_SIZE / 2;
      // Every direction, because he leans back from the camera and not from the crate.
      for (const turn of [0, 1, 2, 3]) {
        worker.root.rotation.y = (turn * Math.PI) / 2;
        for (let phase = 0; phase < Math.PI * 2; phase += 0.5) {
          worker.pose({ ...REST, push: 1, phase });
          worker.root.updateMatrixWorld(true);
          const { min, max } = new Box3().setFromObject(worker.root, true);
          const ahead = [max.z, max.x, -min.z, -min.x][turn]!;
          const aside = turn % 2 ? Math.max(max.z, -min.z) : Math.max(max.x, -min.x);
          expect(Math.abs(ahead - crate), `turn ${turn}`).toBeLessThan(0.06);
          // And he fits between two walls.
          expect(aside, `turn ${turn}`).toBeLessThan(0.5);
        }
      }
      worker.dispose();
    },
  );

  it.each(looks)('%s in %s has only sound shapes in the worker', (style, theme) => {
    const worker = new Worker(THEMES[theme], style, new MeshBasicMaterial());
    worker.root.traverse((o) => {
      if (o instanceof Mesh) size(o.geometry as BufferGeometry);
    });
  });
});
