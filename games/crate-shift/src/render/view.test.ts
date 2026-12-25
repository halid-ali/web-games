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

describe('View that fills the window', () => {
  it('leaves the board where it was and still finds its cells', () => {
    const { level } = LEVELS[22]!;
    const plan = planLevel(level);
    // The space of the board inside a phone, in CSS pixels.
    const space = { width: 366, height: 560, left: 12, top: 96 };
    const screen = { width: 390, height: 800 };
    const view = new View(new PerspectiveCamera(26, 1, 0.1, 300));
    view.fit(plan, space.width / space.height);
    const place = (x: number, z: number, area: { width: number; height: number }) => {
      const p = new Vector3(x, 0, z).project(view.camera);
      return new Vector2(((p.x + 1) / 2) * area.width, ((1 - p.y) / 2) * area.height);
    };
    for (const spin of [0, 0.7, Math.PI]) {
      view.widen(space.width, space.height, null);
      view.place(spin);
      const before = plan.floor.map(({ x, z }) => place(x, z, space));
      view.widen(space.width, space.height, { ...screen, left: space.left, top: space.top });
      view.place(spin);
      plan.floor.forEach(({ x, z, index }, i) => {
        const now = place(x, z, screen);
        expect(now.x).toBeCloseTo(before[i]!.x + space.left, 3);
        expect(now.y).toBeCloseTo(before[i]!.y + space.top, 3);
        const point = new Vector2((now.x / screen.width) * 2 - 1, 1 - (now.y / screen.height) * 2);
        // Seen from the side a wall may stand in front of a cell.
        if (!spin) expect(pickCell(view.camera, point, plan, [])).toBe(index);
      });
    }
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
