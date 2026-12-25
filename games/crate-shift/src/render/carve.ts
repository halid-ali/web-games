import type { Rng } from '@web-games/core';
import { vary } from './colors.ts';
import { Voxels, type Triple } from './sculpture.ts';

/** A simple body that is turned into cubes. */
export interface Solid {
  readonly color: string;
  readonly at: Triple;
  /** From the middle to the edge, along x, y and z. */
  readonly size: Triple;
  /** Default is a ball. Tubes stand upright. */
  readonly kind?: 'ball' | 'box' | 'tube';
  /** Only colors cubes that are there already. */
  readonly paint?: boolean;
  /** Lit from inside. */
  readonly glow?: boolean;
  /** Cuts off everything below this height. */
  readonly floor?: number;
  /** Cuts off everything further than this to the left and right. */
  readonly width?: number;
}

/** Where a carved shape stands, and how much bigger than described. */
export interface Stand {
  readonly at: Triple;
  readonly scale: number;
}

/**
 * Fills solids with cubes on one shared grid, so that round shapes stay round and all edges
 * line up. Later solids win over earlier ones.
 */
export function carve(
  cube: number,
  rng: Rng,
  solids: readonly Solid[],
  { at: origin, scale }: Stand = { at: [0, 0, 0], scale: 1 },
): Voxels {
  const cubes = new Map<string, { at: Triple; color: string; glow: boolean }>();
  for (const {
    color,
    at,
    size,
    kind = 'ball',
    paint,
    glow = false,
    floor = -Infinity,
    width,
  } of solids) {
    // A little bigger, or thin parts would slip between the middles of two cubes.
    const [rx, ry, rz] = size.map((s) => s + cube * 0.12) as [number, number, number];
    // Cubes lie to both sides of the middle, never on it, so left and right are the same.
    const first = (axis: 0 | 1 | 2, r: number) => Math.ceil((at[axis] - r) / cube - 0.5) + 0.5;
    for (let x = first(0, rx); x * cube <= at[0] + rx; x++) {
      if (width !== undefined && Math.abs(x * cube) > width) continue;
      const dx = (x * cube - at[0]) / rx;
      for (let y = first(1, ry); y * cube <= at[1] + ry; y++) {
        if (y * cube < floor) continue;
        const dy = (y * cube - at[1]) / ry;
        for (let z = first(2, rz); z * cube <= at[2] + rz; z++) {
          const dz = (z * cube - at[2]) / rz;
          if (kind === 'ball' && dx * dx + dy * dy + dz * dz > 1) continue;
          if (kind === 'tube' && dx * dx + dz * dz > 1) continue;
          const key = `${x},${y},${z}`;
          if (!paint || cubes.has(key)) cubes.set(key, { at: [x, y, z], color, glow });
        }
      }
    }
  }
  const voxels = new Voxels(cube * scale, origin);
  for (const { at, color, glow } of cubes.values()) {
    voxels.set(...at, vary(color, rng, 0.008), glow);
  }
  return voxels;
}
