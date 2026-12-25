import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  Fog,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Sprite,
  type Camera,
  type Texture,
} from 'three';
import { createRng, type Rng } from '@web-games/core';
import { reducedMotion } from '../../motion.ts';
import type { StyleId } from '../../styles.ts';
import type { PlaceId } from '../../theme.ts';
import { blend, vary } from '../colors.ts';
import { chance, mist, smooth } from '../noise.ts';
import type { Plan } from '../plan.ts';
import { Sculpture, type Triple } from '../sculpture.ts';
import { shineMaterial, spot } from '../spot.ts';
import { ANGLE } from '../view.ts';
import { camp } from './camp.ts';
import { depot } from './depot.ts';
import { forest } from './forest.ts';
import { meadow } from './meadow.ts';
import { mine } from './mine.ts';
import { put, type Out } from './parts.ts';
import { gapTo, GROUND, shineOn, type Glints, type Place, type Pond, type River } from './place.ts';
import { farFrom } from './river.ts';
import { snowfield } from './snowfield.ts';

export const PLACES: Readonly<Record<PlaceId, (plan: Plan) => Place>> = {
  camp,
  depot,
  forest,
  meadow,
  snowfield,
  mine,
};

/** Width of a tile of the ground around the board, in cells. */
const TILE = 0.85;
/** So far from the board the tiles are all the same; further out they get wider and wider. */
const EVEN = 3.5;
/**
 * Seen from high above, things get smaller. By this share they are enlarged again, or the board
 * would cover everything that lies around it.
 */
const REGROW = 0.42;

/** Lines of a net from one end to the other, close together only where somebody looks. */
function netLines(even: number, end: number): number[] {
  const half = [0];
  let [at, wide] = [0, TILE];
  while (at < end - 0.01) {
    if (at > even) wide *= 1.3;
    at = at + wide * 1.4 > end ? end : at + wide;
    half.push(at);
  }
  return [...half.slice(1).reverse(), 0, ...half.slice(1)].map((v, i) =>
    i < half.length - 1 ? -v : v,
  );
}

/** How far a point lies from the shore; negative in the water. */
function shore({ pond, river }: Place, x: number, z: number): number {
  if (river) return farFrom(river.path, x, z) - river.reach;
  return pond ? Math.hypot(x - pond.x, (z - pond.z) * 1.25) - pond.reach : Infinity;
}

/** The height of the ground: flat around the board, uneven further out, hollow below water. */
function groundAt(place: Place, plan: Plan, x: number, z: number): number {
  if (!place.hills && !place.pond && !place.river) return GROUND;
  const rise = smooth(0.8, 5, gapTo(plan, x, z)) * place.hills;
  const hill = (mist(x * 0.32, z * 0.32, 0) * 1.6 - 0.5) * rise;
  const dip = 1 - smooth(-0.35, 0.45, shore(place, x, z));
  return GROUND + hill * (1 - dip) - dip * 0.42;
}

/** All shapes of a place that stand still, as two meshes: one that is lit and one that shines. */
export function buildLand(place: Place, plan: Plan, style: StyleId) {
  const rng = createRng(57);
  const out: Out = { matte: new Sculpture(), glow: new Sculpture() };
  pave(place, plan, style, rng, out.matte);
  // In voxel the water is made of tiles already.
  if (place.river && style === 'lowPoly') stream(place.river, rng, out.matte);
  for (const { parts, x, z, scale, turn, cube } of place.items) {
    const at = [x, groundAt(place, plan, x, z) - 0.03, z] as const;
    put(parts, { at, scale, turn }, style, rng, out, cube);
  }
  shineOn(out.matte, place.lamps, place.lampColor);
  return { matte: out.matte.build(), glow: out.glow.build() };
}

/** Steps between the tiles of uneven ground in voxel. */
const STEP = 0.12;

/** The floor: uneven triangles in low-poly, square tiles in voxel. */
function pave(place: Place, plan: Plan, style: StyleId, rng: Rng, out: Sculpture): void {
  const xs = netLines(plan.width / 2 + EVEN, place.radius);
  const zs = netLines(plan.height / 2 + EVEN, place.radius);
  const tone = (x: number, z: number) => {
    const color = blend(place.ground[0], place.ground[1], mist(x * 0.55 + 7, z * 0.55, 0));
    const near = 1 - smooth(0.2, 1.5, gapTo(plan, x, z) + mist(x, z, 0) * 0.7);
    color.lerp(new Color(place.worn), near * 0.85);
    if (place.river) {
      color.lerp(new Color(place.river.bank), 1 - smooth(0.1, 0.55, shore(place, x, z)));
    }
    return vary(color, rng, 0.03);
  };
  const corners: number[] = [];
  const colors: Color[] = [];
  const middle = (line: readonly number[], n: number) => {
    const k = Math.min(line.length - 2, Math.max(0, n));
    return (line[k]! + line[k + 1]!) / 2;
  };

  /** A corner of the net, moved a little unless it lies on the edge. */
  const corner = (i: number, j: number): Triple => {
    const shift = (line: readonly number[], n: number, dice: number) => {
      const [before, here, after] = [line[n - 1], line[n]!, line[n + 1]];
      if (before === undefined || after === undefined) return here;
      return here + (dice - 0.5) * Math.min(here - before, after - here) * 0.55;
    };
    const [x, z] = [shift(xs, i, chance(i, j, 1)), shift(zs, j, chance(i, j, 2))];
    return [x, groundAt(place, plan, x, z), z];
  };
  const facet = (i: number, j: number) => {
    const [a, b, c, d] = [corner(i, j), corner(i, j + 1), corner(i + 1, j), corner(i + 1, j + 1)];
    const [x, z] = [middle(xs, i), middle(zs, j)];
    corners.push(...a, ...b, ...c, ...c, ...b, ...d);
    colors.push(tone(x, z), tone(x, z));
  };

  const water = (place.river ?? place.pond)?.water;
  // Every tile asks its neighbors too, and the way to the river is long to measure.
  const levels = new Map<number, number>();
  const level = (i: number, j: number) => {
    const key = i * 1000 + j;
    let y = levels.get(key);
    if (y === undefined) {
      const [x, z] = [middle(xs, i), middle(zs, j)];
      const steps = Math.round((groundAt(place, plan, x, z) - GROUND) / STEP);
      y = GROUND + (shore(place, x, z) < 0 ? -0.2 : steps * STEP);
      levels.set(key, y);
    }
    return y;
  };
  const tile = (i: number, j: number) => {
    const [x, z, y] = [middle(xs, i), middle(zs, j), level(i, j)];
    const [l, r, b, f] = [xs[i]!, xs[i + 1]!, zs[j]!, zs[j + 1]!];
    const wet = water && shore(place, x, z) < 0;
    const color = wet ? vary(water, rng, 0.02) : tone(x, z);
    const quad = (p: Triple, q: Triple, s: Triple, t: Triple) => {
      corners.push(...p, ...q, ...s, ...p, ...s, ...t);
      colors.push(color, color);
    };
    quad([l, y, b], [l, y, f], [r, y, f], [r, y, b]);
    // Sides where the next tile lies lower.
    const [yl, yr, yb, yf] = [level(i - 1, j), level(i + 1, j), level(i, j - 1), level(i, j + 1)];
    if (yf < y) quad([l, yf, f], [r, yf, f], [r, y, f], [l, y, f]);
    if (yr < y) quad([r, yr, f], [r, yr, b], [r, y, b], [r, y, f]);
    if (yl < y) quad([l, yl, b], [l, yl, f], [l, y, f], [l, y, b]);
    if (yb < y) quad([r, yb, b], [l, yb, b], [l, y, b], [r, y, b]);
  };

  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      if (Math.hypot(middle(xs, i), middle(zs, j)) > place.radius) continue;
      if (style === 'voxel') tile(i, j);
      else facet(i, j);
    }
  }
  out.addTriangles(corners, colors);
}

/** The river as a band. It is wider than it looks, its edges lie below the banks. */
function stream({ path, reach, water }: River, rng: Rng, out: Sculpture): void {
  const y = GROUND - 0.13;
  const wide = reach + 0.55;
  const rows = path.map(([x, z], i): Triple[] => {
    const [ax, az] = path[Math.max(0, i - 1)]!;
    const [bx, bz] = path[Math.min(path.length - 1, i + 1)]!;
    const long = Math.hypot(bx - ax, bz - az) || 1;
    const [nx, nz] = [-(bz - az) / long, (bx - ax) / long];
    return [-wide, 0, wide].map((s): Triple => [x + nx * s, y, z + nz * s]);
  });
  const corners: number[] = [];
  const colors: Color[] = [];
  const triangle = (a: Triple, b: Triple, c: Triple) => {
    // Whichever way the river runs, it is seen from above.
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    corners.push(...a, ...(up ? b : c), ...(up ? c : b));
    colors.push(vary(water, rng, 0.05));
  };
  for (let i = 1; i < rows.length; i++) {
    for (const k of [0, 1]) {
      const [a, b] = [rows[i - 1]![k]!, rows[i - 1]![k + 1]!];
      const [c, d] = [rows[i]![k]!, rows[i]![k + 1]!];
      triangle(a, b, c);
      triangle(c, b, d);
    }
  }
  out.addTriangles(corners, colors);
}

/** The place around the board, far below it. */
export class Land {
  /** Stands still, so a picture of it is enough. */
  readonly root = new Group();
  /** The few small lights that move, for the scene of the board. */
  readonly air = new Group();
  readonly fog: Fog;
  private readonly used: { dispose(): void }[] = [];
  private readonly soft: Texture = this.keep(spot());
  private readonly place: Place;
  /** From the world to what the camera of the picture sees. */
  private readonly front = new Matrix4();

  constructor(
    id: PlaceId,
    private readonly plan: Plan,
    style: StyleId,
  ) {
    this.place = PLACES[id](plan);
    this.air.matrixAutoUpdate = false;
    this.fog = new Fog(this.place.haze);
    const { matte, glow } = buildLand(this.place, plan, style);
    const ground = new Mesh(
      this.keep(matte),
      this.keep(
        new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }),
      ),
    );
    ground.receiveShadow = true;
    ground.frustumCulled = false;
    this.root.add(ground);
    const bright = this.keep(new MeshBasicMaterial({ vertexColors: true }));
    if (this.keep(glow).getAttribute('position').count) this.root.add(new Mesh(glow, bright));
    this.stripes();
    this.shadows();
    if (this.place.pond) this.water(this.place.pond, style);
    this.shine();
    this.glints(this.place.glints);
  }

  /**
   * Puts the place below a board that floats this high. The ground moves away along the line of
   * sight, so what lies behind the board stays in the middle of the picture. The camera has to
   * look from the front.
   */
  sink(camera: Camera, lift: number): void {
    const away = camera.position.length();
    const further = lift / Math.sin(ANGLE);
    const back = lift / Math.tan(ANGLE);
    const scale = 1 + (further / away) * REGROW;
    this.root.position.set(0, -lift, -back);
    this.root.scale.setScalar(scale);
    this.root.updateMatrixWorld(true);
    this.front.copy(camera.matrixWorld).invert();
    this.follow(camera);
    const size = Math.max(this.plan.width, this.plan.height) * scale;
    const { sight } = this.place;
    this.fog.near = away + further + size * 0.35 * sight;
    this.fog.far = away + further + (size * 1.15 + 5 * scale) * sight;
  }

  /**
   * Moves the small lights along with the camera, so they stay on their spot of the picture. The
   * player turns the board by moving the camera around it.
   */
  follow(camera: Camera): void {
    this.air.matrix.multiplyMatrices(camera.matrixWorld, this.front).multiply(this.root.matrix);
    this.air.updateMatrixWorld(true);
  }

  dispose(): void {
    for (const thing of this.used) thing.dispose();
  }

  private keep<T extends { dispose(): void }>(thing: T): T {
    this.used.push(thing);
    return thing;
  }

  private stripes(): void {
    const shape = this.keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    const paints = new Map<number, MeshStandardMaterial>();
    for (const { x, z, width, depth, opacity } of this.place.stripes) {
      const color = this.place.stripeColor;
      const paint =
        paints.get(opacity) ??
        this.keep(
          new MeshStandardMaterial({ color, opacity, transparent: true, depthWrite: false }),
        );
      paints.set(opacity, paint);
      const mesh = new Mesh(shape, paint);
      mesh.position.set(x, GROUND + 0.012, z);
      mesh.scale.set(width, 1, depth);
      mesh.receiveShadow = true;
      this.root.add(mesh);
    }
  }

  /** Soft dark spots below everything that stands here, away from the light. */
  private shadows(): void {
    const shape = this.keep(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
    const shade = this.keep(
      new MeshBasicMaterial({
        map: this.soft,
        color: 'black',
        transparent: true,
        opacity: this.place.shade,
        depthWrite: false,
      }),
    );
    for (const { x, z, scale, bright } of this.place.items) {
      if (bright) continue;
      const mesh = new Mesh(shape, shade);
      const y = groundAt(this.place, this.plan, x, z) + 0.05;
      mesh.position.set(x + scale * 0.16, y, z - scale * 0.03);
      mesh.scale.set(scale * 1.7, 1, scale * 1.35);
      this.root.add(mesh);
    }
  }

  /** The moon in still water. In voxel the water is made of tiles already. */
  private water({ x, z, reach, water, moon }: Pond, style: StyleId): void {
    const disk = (radius: number, sides: number, color: string, y: number, opacity = 1) => {
      const mesh = new Mesh(
        this.keep(new CircleGeometry(radius, sides).rotateX(-Math.PI / 2)),
        this.keep(new MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })),
      );
      mesh.position.set(x, GROUND + y, z);
      this.root.add(mesh);
      return mesh;
    };
    const cubes = style === 'voxel';
    if (!cubes) disk(reach + 0.5, 22, water, -0.17).scale.z = 0.82;
    for (const mesh of [
      disk(0.55, cubes ? 4 : 14, moon, -0.14),
      disk(0.95, 24, moon, -0.15, 0.14),
    ]) {
      mesh.position.x += 0.45;
      mesh.position.z -= 0.45;
      if (cubes) mesh.rotation.y = Math.PI / 4;
    }
  }

  /** A soft shine around every flame and lamp. */
  private shine(): void {
    const glow = this.keep(shineMaterial(this.soft, this.place.lampColor));
    for (const { x, y, z, shine } of this.place.lamps) {
      if (!shine) continue;
      const sprite = new Sprite(glow);
      sprite.position.set(x, y, z);
      sprite.scale.setScalar(shine);
      this.root.add(sprite);
    }
  }

  private glints({ places, color, size, drift, pace }: Glints): void {
    const shape = this.keep(new BufferGeometry());
    const spots = new BufferAttribute(new Float32Array(places.length * 3), 3);
    const lights = new BufferAttribute(new Float32Array(places.length * 3), 3);
    shape.setAttribute('position', spots);
    shape.setAttribute('color', lights);
    const material = new PointsMaterial({
      map: this.soft,
      size,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const points = new Points(shape, this.keep(material));
    points.frustumCulled = false;
    this.air.add(points);
    const tint = new Color(color);
    points.onBeforeRender = () => {
      const t = reducedMotion() ? 2 : performance.now() / 1000;
      places.forEach(([x, y, z], i) => {
        spots.setXYZ(
          i,
          x + Math.sin(t * 0.21 + i * 2.1) * drift,
          y + Math.sin(t * 0.33 + i * 1.3) * drift * 0.25,
          z + Math.cos(t * 0.17 + i * 1.7) * drift,
        );
        const light = Math.max(0, Math.sin(t * pace * (0.7 + (i % 5) * 0.12) + i * 2.4)) ** 2;
        lights.setXYZ(i, tint.r * light, tint.g * light, tint.b * light);
      });
      spots.needsUpdate = lights.needsUpdate = true;
    };
  }
}
