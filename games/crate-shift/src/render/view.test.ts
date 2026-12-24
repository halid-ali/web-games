import { PerspectiveCamera, Vector2, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { cellAt, planLevel, type Cell } from './plan.ts';
import { CRATE_SIZE, pickCell, View, WALL_HEIGHT } from './view.ts';

/** Phone upright, square, wide screen. */
const SHAPES = [0.55, 1, 1.9];

function look(index: number, aspect: number) {
  const { level } = LEVELS[index]!;
  const plan = planLevel(level);
  const { camera } = new View(new PerspectiveCamera(26, 1, 0.1, 300));
  const view = new View(camera);
  view.fit(plan, aspect);
  const crates = level.crates.map((i) => cellAt(level, i));
  const see = (x: number, y: number, z: number) => {
    const p = new Vector3(x, y, z).project(camera);
    return new Vector2(p.x, p.y);
  };
  return { plan, camera, crates, see, pick: (p: Vector2) => pickCell(camera, p, plan, crates) };
}

describe('View', () => {
  it('keeps every level inside the picture and uses most of it', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      for (const aspect of SHAPES) {
        const { plan, see } = look(i, aspect);
        const corners = [...plan.floor, ...plan.walls].flatMap(({ x, z }) =>
          [-0.5, 0.5].flatMap((a) => [-0.5, 0.5].map((b) => see(x + a, WALL_HEIGHT, z + b))),
        );
        const side = Math.max(...corners.map((p) => Math.abs(p.x)));
        const high = Math.max(...corners.map((p) => Math.abs(p.y)));
        expect(Math.max(side, high), `level ${i + 1} at ${aspect}`).toBeLessThanOrEqual(1);
        expect(Math.max(side, high), `level ${i + 1} at ${aspect}`).toBeGreaterThan(0.75);
      }
    }
  });
});

describe('View in a wide window', () => {
  it('uses no more than its share of the width', () => {
    const plan = planLevel(LEVELS[2]!.level);
    const side = (share: number) => {
      const view = new View(new PerspectiveCamera(26, 1, 0.1, 300));
      view.fit(plan, 2, share);
      return Math.max(
        ...plan.walls.map((w) => Math.abs(new Vector3(w.x, 0, w.z).project(view.camera).x)),
      );
    };
    expect(side(0.4)).toBeLessThan(0.4);
    expect(side(0.4)).toBeLessThan(side(1));
  });
});

describe('View from other sides', () => {
  // Wide, deep and big boards.
  it.each([1, 21, 23, 25, 100])('keeps level %i in the picture all the way around', (level) => {
    const plan = planLevel(LEVELS[level - 1]!.level);
    for (const aspect of SHAPES) {
      const view = new View(new PerspectiveCamera(26, 1, 0.1, 300));
      view.fit(plan, aspect);
      const reach = (spin: number) => {
        view.place(spin);
        const points = [...plan.floor, ...plan.walls].flatMap(({ x, z }) =>
          [-0.5, 0.5].flatMap((a) =>
            [-0.5, 0.5].map((b) => new Vector3(x + a, WALL_HEIGHT, z + b).project(view.camera)),
          ),
        );
        return Math.max(...points.map((p) => Math.max(Math.abs(p.x), Math.abs(p.y))));
      };
      for (let degrees = -360; degrees <= 360; degrees += 7) {
        expect(reach((degrees * Math.PI) / 180), `${degrees} at ${aspect}`).toBeLessThanOrEqual(1);
      }
      // Once around is the front again.
      const front = (view.place(0), view.camera.position.clone());
      view.place(Math.PI * 2);
      expect(view.camera.position.distanceTo(front)).toBeLessThan(1e-6);
    }
  });
});

describe('pickCell', () => {
  it('finds what the player sees at a point', () => {
    for (const index of [0, 8, 21, 29]) {
      for (const aspect of SHAPES) {
        const { plan, crates, see, pick } = look(index, aspect);
        const taken = new Set(crates.map((c) => c.index));
        const test = (cells: readonly Cell[], height: number) => {
          for (const { x, z, index: cell } of cells) {
            expect(pick(see(x, height, z)), `level ${index + 1}, cell ${cell}`).toBe(cell);
          }
        };
        test(crates, CRATE_SIZE);
        test(
          plan.walls.filter((w) => !taken.has(w.index + plan.width)),
          WALL_HEIGHT,
        );
        // Cells right behind a crate are covered by it, so a tap there means the crate.
        test(
          plan.floor.filter((f) => !taken.has(f.index) && !taken.has(f.index + plan.width)),
          0,
        );
      }
    }
  });

  it('gives nothing beside the board', () => {
    const { pick } = look(0, 0.55);
    expect(pick(new Vector2(0, 0.95))).toBeNull();
  });
});
