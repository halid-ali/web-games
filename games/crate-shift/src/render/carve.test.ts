import { createRng } from '@web-games/core';
import { describe, expect, it } from 'vitest';
import { carve, type Solid } from './carve.ts';
import { Sculpture } from './sculpture.ts';

const shape = (...solids: Solid[]) => {
  const out = new Sculpture();
  carve(0.1, createRng(1), solids).addTo(out);
  const geometry = out.build();
  geometry.computeBoundingBox();
  return { faces: geometry.getAttribute('position').count / 6, box: geometry.boundingBox! };
};
const cube: Solid = { color: '#ffffff', at: [0, 0, 0], size: [0.2, 0.2, 0.2], kind: 'box' };

describe('carve', () => {
  it('fills a box with cubes and leaves out the faces inside', () => {
    const { faces, box } = shape(cube);
    // Four cubes along each edge.
    expect(faces).toBe(6 * 16);
    expect(box.max.x).toBeCloseTo(0.2);
    expect(box.min.x).toBeCloseTo(-0.2);
  });

  it('makes balls rounder than boxes, and the same on both sides', () => {
    const { box } = shape({ ...cube, kind: 'ball', size: [0.35, 0.35, 0.35] });
    expect(box.max.x).toBeCloseTo(-box.min.x);
    expect(shape({ ...cube, kind: 'ball' }).faces).toBeLessThan(shape(cube).faces);
  });

  it('cuts at the floor and at the sides, and paints without adding cubes', () => {
    expect(shape({ ...cube, floor: 0 }).box.min.y).toBeCloseTo(0);
    expect(shape({ ...cube, width: 0.1 }).box.max.x).toBeCloseTo(0.1);
    const painted = shape(cube, { ...cube, size: [1, 1, 1], paint: true });
    expect(painted.faces).toBe(shape(cube).faces);
  });
});
