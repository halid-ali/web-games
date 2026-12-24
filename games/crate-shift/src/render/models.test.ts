import { Box3, Mesh, MeshBasicMaterial, type BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { STYLE_IDS } from '../styles.ts';
import { THEMES, THEME_IDS } from '../theme.ts';
import { planLevel } from './plan.ts';
import { CRATE_SIZE } from './view.ts';
import { Worker, type Motion } from './worker.ts';
import { builderFor, HALO_HEIGHT, surfaces, World } from './world.ts';

const looks = STYLE_IDS.flatMap((style) => THEME_IDS.map((theme) => [style, theme] as const));
const REST: Motion = {
  now: 0,
  phase: 0,
  walk: 0,
  push: 0,
  bumpAt: -Infinity,
  refuseAt: -Infinity,
  cheerAt: -Infinity,
  calm: false,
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

  it.each(STYLE_IDS)('%s keeps the floor below the shine of the goals', (style) => {
    // Rough walls lean over the edge of a cell, so only the middle of it counts.
    const inside = 0.4;
    for (const { id, level } of LEVELS) {
      const plan = planLevel(level);
      const out = surfaces();
      builderFor(style).ground(plan, THEMES.forest, out);
      const points = out.matte.build().getAttribute('position');
      let top = -Infinity;
      for (const { x, z } of plan.floor) {
        for (let i = 0; i < points.count; i++) {
          const away = Math.max(Math.abs(points.getX(i) - x), Math.abs(points.getZ(i) - z));
          if (away < inside) top = Math.max(top, points.getY(i));
        }
      }
      expect(top, id).toBeGreaterThan(-0.1);
      // A little air between the two, or they flicker into each other.
      expect(top, id).toBeLessThan(HALO_HEIGHT - 0.005);
    }
  });

  it('stays light enough for phones on every level', () => {
    for (const { id, level } of LEVELS) {
      for (const style of STYLE_IDS) {
        const out = surfaces();
        builderFor(style).ground(planLevel(level), THEMES.forest, out);
        const triangles =
          (out.matte.build().getAttribute('position').count +
            out.glow.build().getAttribute('position').count) /
          3;
        expect(triangles, `${id} ${style}`).toBeLessThan(40_000);
      }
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
    worker.root.traverse((o) => {
      if (o instanceof Mesh) size(o.geometry as BufferGeometry);
    });
  });
});
