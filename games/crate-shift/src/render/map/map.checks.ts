import { createRng } from '@web-games/core';
import { MeshStandardMaterial, Vector3, type Mesh } from 'three';
import type { StyleId } from '../../styles.ts';
import { THEMES } from '../../theme.ts';
import { put } from '../place/parts.ts';
import { Sculpture } from '../sculpture.ts';
import { Worker } from '../worker.ts';
import { ARMS, home, ISLANDS, MINER } from './map-view.ts';
import { bridge, EDGES, STATIONS } from './route.ts';

/** Width of a cell of space in which two things count as touching. */
const GRAIN = 0.04;
/** What is lower than this he steps over. */
const FLAT = 0.1;
const cell = (v: number) => Math.round(v / GRAIN) + 1000;
const key = (x: number, y: number, z: number) => (cell(x) * 4000 + cell(y)) * 4000 + cell(z);

/** Fills space with the surfaces of everything that stands on the islands. */
function occupied(style: StyleId): Map<number, string> {
  const cells = new Map<number, string>();
  ISLANDS.forEach(({ things }, i) => {
    const { id, at: middle } = STATIONS[i]!;
    things.forEach(({ parts, x, z, scale, turn }, n) => {
      const out = { matte: new Sculpture(), glow: new Sculpture() };
      const spot = { at: [x + middle[0], 0, z + middle[1]] as const, scale, turn };
      put(parts, { ...spot, at: [...spot.at] }, style, createRng(3), out);
      for (const shape of [out.matte.build(), out.glow.build()]) {
        const at = shape.getAttribute('position');
        const corner = (k: number) => new Vector3().fromBufferAttribute(at, k);
        for (let k = 0; k < at.count; k += 3) {
          const [a, b, c] = [corner(k), corner(k + 1), corner(k + 2)];
          if (Math.max(a.y, b.y, c.y) < FLAT) continue;
          const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
          const steps = Math.max(1, Math.ceil(longest / (GRAIN * 0.8)));
          for (let u = 0; u <= steps; u++) {
            for (let v = 0; v <= steps - u; v++) {
              const [p, q, r] = [1 - (u + v) / steps, u / steps, v / steps];
              const y = a.y * p + b.y * q + c.y * r;
              if (y <= FLAT) continue;
              const px = a.x * p + b.x * q + c.x * r;
              const pz = a.z * p + b.z * q + c.z * r;
              cells.set(key(px, y, pz), `${id} #${n}`);
            }
          }
        }
        shape.dispose();
      }
    });
  });
  return cells;
}

/** Walks every way in both directions, with his real shape, and tells where he touches something. */
export function collisions(style: StyleId): string[] {
  const cells = occupied(style);
  const worker = new Worker(THEMES.night, style, new MeshStandardMaterial());
  worker.root.scale.setScalar(MINER);
  const found = new Set<string>();
  const point = new Vector3();
  for (const [a, b] of EDGES) {
    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as const) {
      const line = [home(from), ...bridge(from, to), home(to)];
      let phase = 0;
      line.slice(1).forEach(([ex, ez], i) => {
        const [sx, sz] = line[i]!;
        const length = Math.hypot(ex - sx, ez - sz);
        const steps = Math.max(1, Math.ceil(length / 0.08));
        worker.root.rotation.y = Math.atan2(ex - sx, ez - sz);
        for (let k = 0; k < steps; k++) {
          const part = k / steps;
          worker.root.position.set(sx + (ex - sx) * part, 0, sz + (ez - sz) * part);
          phase += (length / steps) * Math.PI;
          worker.pose({
            now: 0,
            phase,
            walk: 1,
            push: 0,
            bumpAt: -Infinity,
            refuseAt: -Infinity,
            cheerAt: -Infinity,
            calm: false,
            seenFrom: 0,
            arms: ARMS,
          });
          worker.root.updateMatrixWorld(true);
          worker.root.traverse((o) => {
            if (!(o as Mesh).isMesh) return;
            const at = (o as Mesh).geometry.getAttribute('position');
            for (let n = 0; n < at.count; n++) {
              point.fromBufferAttribute(at, n).applyMatrix4(o.matrixWorld);
              const name = point.y > FLAT && cells.get(key(point.x, point.y, point.z));
              if (name) found.add(`${from} to ${to}: ${name}`);
            }
          });
        }
      });
    }
  }
  worker.dispose();
  return [...found];
}
