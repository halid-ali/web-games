import {
  BoxGeometry,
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
export type Part = { readonly color: string } & (
  | {
      readonly kind: 'ball' | 'box' | 'tube';
      readonly at: Triple;
      /** From the middle to the edge. */
      readonly size: Triple;
    }
  | { readonly kind: 'rod'; readonly from: Triple; readonly to: Triple; readonly thick: number }
);

const body =
  (kind: 'ball' | 'box' | 'tube') =>
  (color: string, at: Triple, size: Triple): Part => ({ kind, color, at, size });
export const ball = body('ball');
export const box = body('box');
export const tube = body('tube');
export const rod = (color: string, from: Triple, to: Triple, thick: number): Part => ({
  kind: 'rod',
  color,
  from,
  to,
  thick,
});

/** Where a thing stands, how big it is and how far it is turned. */
export interface Spot {
  readonly at: Triple;
  readonly scale: number;
  readonly turn: number;
}

/** Cubes per cell, before scaling. Fine enough to recognize things from far above. */
const CUBE = 1 / 11;
const UP = new Vector3(0, 1, 0);

function facets(parts: readonly Part[], { at, scale, turn }: Spot, rng: Rng, out: Sculpture): void {
  const spin = new Quaternion().setFromAxisAngle(UP, turn);
  const place = (p: Triple) =>
    new Vector3(...p)
      .multiplyScalar(scale)
      .applyQuaternion(spin)
      .add(new Vector3(...at));
  for (const part of parts) {
    if (part.kind === 'rod') {
      const [from, to] = [place(part.from), place(part.to)];
      const along = to.clone().sub(from);
      const tilt = new Quaternion().setFromUnitVectors(UP, along.clone().normalize());
      const { x, y, z } = new Euler().setFromQuaternion(tilt);
      const thick = part.thick * scale;
      out.add(new CylinderGeometry(thick, thick, along.length(), 7), part.color, {
        at: from.add(to).multiplyScalar(0.5).toArray(),
        rotate: [x, y, z],
        shades: 0.16,
        rng,
      });
      continue;
    }
    const shape = {
      ball: () => new IcosahedronGeometry(1, 0),
      box: () => new BoxGeometry(2, 2, 2),
      tube: () => new CylinderGeometry(1, 1, 2, 9),
    }[part.kind]();
    const [w, h, d] = part.size;
    out.add(shape, part.color, {
      at: place(part.at).toArray(),
      rotate: [0, turn, 0],
      scale: [w * scale, h * scale, d * scale],
      shades: 0.16,
      rng,
    });
  }
}

function cubes(parts: readonly Part[], { at, scale, turn }: Spot, rng: Rng, out: Sculpture): void {
  // Cubes only turn by quarters.
  const quarters = Math.round(turn / (Math.PI / 2));
  const [cos, sin] = [
    Math.round(Math.cos((quarters * Math.PI) / 2)),
    Math.round(Math.sin((quarters * Math.PI) / 2)),
  ];
  const spin = ([x, y, z]: Triple): Triple => [x * cos + z * sin, y, z * cos - x * sin];
  const solids = parts.flatMap((part): Solid[] => {
    const { color } = part;
    if (part.kind === 'rod') {
      const [from, to] = [new Vector3(...spin(part.from)), new Vector3(...spin(part.to))];
      const steps = Math.ceil((from.distanceTo(to) / CUBE) * 2);
      const r = Math.max(part.thick, CUBE * 0.62);
      return Array.from({ length: steps + 1 }, (_, i) => {
        const p = from.clone().lerp(to, i / steps);
        return { color, at: [p.x, p.y, p.z], size: [r, r, r], floor: 0 };
      });
    }
    const [w, h, d] = part.size.map((s) => Math.max(s, CUBE * 0.5)) as [number, number, number];
    return [
      { color, kind: part.kind, at: spin(part.at), size: sin ? [d, h, w] : [w, h, d], floor: 0 },
    ];
  });
  carve(CUBE, rng, solids, { at, scale }).addTo(out);
}

/** Builds a thing in the style of the board. */
export function put(
  parts: readonly Part[],
  spot: Spot,
  style: StyleId,
  rng: Rng,
  out: Sculpture,
): void {
  // What is made of boxes only looks the same without cutting it into cubes.
  const plain = parts.every(({ kind }) => kind === 'box');
  (style === 'voxel' && !plain ? cubes : facets)(parts, spot, rng, out);
}
