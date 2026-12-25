import { Color, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { planLevel } from './plan.ts';
import { Sculpture } from './sculpture.ts';
import { choose, overgrow } from './wall-things.ts';

describe('things on walls', () => {
  it('leave space between them and show every kind before one comes again', () => {
    for (const { id, level } of LEVELS) {
      const chosen = choose(
        planLevel(level),
        [
          ['a', 2],
          ['b', 1],
        ],
        0.5,
      );
      expect(
        chosen.slice(0, 2).map(({ kind }) => kind),
        id,
      ).toEqual(['a', 'b'].slice(0, chosen.length));
      chosen.forEach(({ cell }, i) => {
        for (const other of chosen.slice(i + 1)) {
          const far = Math.hypot(cell.x - other.cell.x, cell.z - other.cell.z);
          expect(far, id).toBeGreaterThanOrEqual(1.2);
        }
      });
    }
  });
});

describe('overgrow', () => {
  it('covers whole facets on top of the stones and nothing below', () => {
    const [stone, count] = [new Color(0.5, 0.5, 0.5), 200];
    const shape = new Sculpture();
    for (const y of [0, 0.3]) {
      const corners = Array.from({ length: count }, (_, i) => {
        const [x, z] = [(i % 20) * 0.4, Math.floor(i / 20) * 0.4];
        return [x, y, z, x, y, z + 0.3, x + 0.3, y, z];
      }).flat();
      shape.addTriangles(corners, Array(count).fill(stone));
    }
    overgrow(shape, `#${new Color(0, 1, 0).getHexString()}`, 0.34, 'lowPoly');
    const green = Array.from({ length: count * 2 }, () => 0);
    shape.recolor((color, at: Vector3) => {
      const row = Math.round(at.z / 0.4 - 0.25);
      const index = (at.y ? count : 0) + row * 20 + Math.round(at.x / 0.4 - 0.25);
      if (color.r < 0.4) green[index]!++;
    }, 3);
    expect(green.slice(0, count).every((n) => n === 0)).toBe(true);
    // All three corners or none, or the grass would fade out inside a facet.
    expect(green.every((n) => n === 0 || n === 3)).toBe(true);
    const covered = green.filter((n) => n === 3).length / count;
    expect(covered).toBeGreaterThan(0.05);
    expect(covered).toBeLessThan(0.6);
  });
});
