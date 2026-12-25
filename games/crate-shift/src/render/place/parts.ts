import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  IcosahedronGeometry,
  Quaternion,
  Vector3,
} from 'three';
import type { Rng } from '@web-games/core';
import type { StyleId } from '../../styles.ts';
import { carve, type Solid } from '../carve.ts';
import type { Sculpture, Triple } from '../sculpture.ts';

/** A simple body. Both styles turn the same list of them into their own look. */
type Body = 'ball' | 'box' | 'tube' | 'cone' | 'spike' | 'ridge';
export type Part = { readonly color: string; readonly glow?: boolean } & (
  | {
      /** A spike has four sides. A ridge is a roof that runs from the back to the front. */
      readonly kind: Body;
      readonly at: Triple;
      /** From the middle to the edge. */
      readonly size: Triple;
    }
  | { readonly kind: 'rod'; readonly from: Triple; readonly to: Triple; readonly thick: number }
);

const body =
  (kind: Body) =>
  (color: string, at: Triple, size: Triple): Part => ({ kind, color, at, size });
export const ball = body('ball');
export const box = body('box');
export const tube = body('tube');
export const cone = body('cone');
export const spike = body('spike');
export const ridge = body('ridge');
export const rod = (color: string, from: Triple, to: Triple, thick: number): Part => ({
  kind: 'rod',
  color,
  from,
  to,
  thick,
});

/** The same part, lit from inside. */
export const lit = (part: Part): Part => ({ ...part, glow: true });

/**
 * Pairs of boxes with faces that lie in the same plane and cover each other. The graphics chip
 * cannot say which one is in front, so such a place flickers in stripes.
 */
export function sharedFaces(parts: readonly Part[]): [number, number][] {
  const boxes = parts.flatMap((part, n) => (part.kind === 'box' ? [{ ...part, n }] : []));
  const found: [number, number][] = [];
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) {
      if (a.color === b.color) continue;
      const shared = [0, 1, 2].map(
        (k) =>
          Math.min(a.at[k]! + a.size[k]!, b.at[k]! + b.size[k]!) -
          Math.max(a.at[k]! - a.size[k]!, b.at[k]! - b.size[k]!),
      );
      const same = [0, 1, 2].some(
        (k) =>
          shared[(k + 1) % 3]! > 0.005 &&
          shared[(k + 2) % 3]! > 0.005 &&
          [-1, 1].some(
            (side) => Math.abs(a.at[k]! + side * a.size[k]! - b.at[k]! - side * b.size[k]!) < 0.004,
          ),
      );
      if (same) found.push([a.n, b.n]);
    }
  }
  return found;
}

/** Makes the later one of two such boxes a hair bigger, until no faces are shared. */
export function apart(parts: readonly Part[]): Part[] {
  const fixed = [...parts];
  for (let round = 0; round < 8; round++) {
    const pairs = sharedFaces(fixed);
    if (!pairs.length) break;
    for (const n of new Set(pairs.map(([, later]) => later))) {
      const part = fixed[n]!;
      if (part.kind !== 'box') continue;
      const [w, h, d] = part.size;
      fixed[n] = { ...part, size: [w + 0.008, h + 0.008, d + 0.008] };
    }
  }
  return fixed;
}

/** Where a thing stands, how big it is and how far it is turned. */
export interface Spot {
  readonly at: Triple;
  readonly scale: number;
  readonly turn: number;
}

/** Matte and shining shapes become meshes of their own. */
export interface Out {
  readonly matte: Sculpture;
  readonly glow: Sculpture;
}

/** Width of a cube, before scaling. Fine enough to recognize things from far above. */
const CUBE = 1 / 11;
const UP = new Vector3(0, 1, 0);

function facets(parts: readonly Part[], { at, scale, turn }: Spot, rng: Rng, out: Out): void {
  const spin = new Quaternion().setFromAxisAngle(UP, turn);
  const place = (p: Triple) =>
    new Vector3(...p)
      .multiplyScalar(scale)
      .applyQuaternion(spin)
      .add(new Vector3(...at));
  for (const part of parts) {
    const target = part.glow ? out.glow : out.matte;
    const shades = part.glow ? 0.06 : 0.16;
    if (part.kind === 'rod') {
      const [from, to] = [place(part.from), place(part.to)];
      const along = to.clone().sub(from);
      const tilt = new Quaternion().setFromUnitVectors(UP, along.clone().normalize());
      const { x, y, z } = new Euler().setFromQuaternion(tilt);
      const thick = part.thick * scale;
      target.add(new CylinderGeometry(thick, thick, along.length(), 7), part.color, {
        at: from.add(to).multiplyScalar(0.5).toArray(),
        rotate: [x, y, z],
        shades,
        rng,
      });
      continue;
    }
    const shape = {
      ball: () => new IcosahedronGeometry(1, 0),
      box: () => new BoxGeometry(2, 2, 2),
      tube: () => new CylinderGeometry(1, 1, 2, 9),
      cone: () => new ConeGeometry(1, 2, 7),
      spike: () => new ConeGeometry(1, 2, 4).rotateY(Math.PI / 4),
      ridge: () =>
        new CylinderGeometry(1, 1, 2, 3)
          .rotateX(-Math.PI / 2)
          .scale(1 / Math.sin(Math.PI / 3), 4 / 3, 1)
          .translate(0, -1 / 3, 0),
    }[part.kind]();
    const [w, h, d] = part.size;
    target.add(shape, part.color, {
      at: place(part.at).toArray(),
      rotate: [0, turn, 0],
      scale: [w * scale, h * scale, d * scale],
      shades,
      rng,
    });
  }
}

function cubes(
  parts: readonly Part[],
  { at, scale, turn }: Spot,
  rng: Rng,
  out: Out,
  cube: number,
): void {
  // Cubes only turn by quarters.
  const quarters = Math.round(turn / (Math.PI / 2));
  const cos = Math.round(Math.cos((quarters * Math.PI) / 2));
  const sin = Math.round(Math.sin((quarters * Math.PI) / 2));
  const spin = ([x, y, z]: Triple): Triple => [x * cos + z * sin, y, z * cos - x * sin];
  const solids = parts.flatMap((part): Solid[] => {
    const look = { color: part.color, glow: part.glow === true, floor: 0 };
    if (part.kind === 'rod') {
      const [from, to] = [new Vector3(...spin(part.from)), new Vector3(...spin(part.to))];
      const steps = Math.ceil((from.distanceTo(to) / cube) * 2);
      const r = Math.max(part.thick, cube * 0.62);
      return Array.from({ length: steps + 1 }, (_, i) => {
        const p = from.clone().lerp(to, i / steps);
        return { ...look, at: [p.x, p.y, p.z], size: [r, r, r] };
      });
    }
    const [w, h, d] = part.size.map((s) => Math.max(s, cube * 0.5)) as [number, number, number];
    const size = (across: number, tall: number, deep: number): Triple =>
      sin ? [deep, tall, across] : [across, tall, deep];
    const [x, y, z] = spin(part.at);
    const { kind } = part;
    if (kind === 'ball' || kind === 'box' || kind === 'tube') {
      return [{ ...look, kind, at: [x, y, z], size: size(w, h, d) }];
    }
    // Pointed shapes are built in layers. A roof only gets narrower across.
    const layers = Math.max(2, Math.round((h * 2) / cube));
    return Array.from({ length: layers }, (_, i) => {
      const left = 1 - i / layers;
      return {
        ...look,
        kind: kind === 'cone' ? 'tube' : 'box',
        at: [x, y - h + (i + 0.5) * cube, z],
        size: size(w * left, cube / 2, kind === 'ridge' ? d : d * left),
      };
    });
  });
  carve(cube, rng, solids, { at, scale }).addTo(out.matte, out.glow);
}

/** Builds a thing in the style of the board. */
export function put(
  parts: readonly Part[],
  spot: Spot,
  style: StyleId,
  rng: Rng,
  out: Out,
  cube = CUBE,
): void {
  // What is made of boxes only looks the same without cutting it into cubes.
  const plain = parts.every(({ kind }) => kind === 'box');
  if (style === 'voxel' && !plain) cubes(parts, spot, rng, out, cube);
  else facets(parts, spot, rng, out);
}
