import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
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
import { Sculpture } from '../sculpture.ts';
import { spot } from '../spot.ts';
import { ANGLE } from '../view.ts';
import { depot } from './depot.ts';
import { put } from './parts.ts';
import { gapTo, GROUND, lightAt, lightUp, type Glints, type Place } from './place.ts';

const PLACES: Readonly<Record<PlaceId, (plan: Plan) => Place>> = { depot };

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

/** All shapes of a place that stand still, as one mesh. */
export function buildLand(place: Place, plan: Plan, style: StyleId): BufferGeometry {
  const rng = createRng(57);
  const out = new Sculpture();
  pave(place, plan, style, rng, out);
  for (const { parts, x, z, scale, turn } of place.items) {
    put(parts, { at: [x, GROUND - 0.03, z], scale, turn }, style, rng, out);
  }
  const lamp = new Color(place.lampColor);
  out.recolor((color, at, normal) => {
    const light = lightAt(place.lamps, at, normal);
    if (light) lightUp(color, lamp, light);
  });
  return out.build();
}

/** The floor: uneven triangles in low-poly, square tiles in voxel. */
function pave(place: Place, plan: Plan, style: StyleId, rng: Rng, out: Sculpture): void {
  const xs = netLines(plan.width / 2 + EVEN, place.radius);
  const zs = netLines(plan.height / 2 + EVEN, place.radius);
  const tone = (x: number, z: number) => {
    const color = blend(place.ground[0], place.ground[1], mist(x * 0.55 + 7, z * 0.55, 0));
    const near = 1 - smooth(0.2, 1.5, gapTo(plan, x, z) + mist(x, z, 0) * 0.7);
    return vary(color.lerp(new Color(place.worn), near * 0.85), rng, 0.03);
  };
  /** A corner of the net, moved a little unless it lies on the edge. */
  const shift = (line: readonly number[], n: number, dice: number) => {
    const [before, here, after] = [line[n - 1], line[n]!, line[n + 1]];
    if (style === 'voxel' || before === undefined || after === undefined) return here;
    return here + (dice - 0.5) * Math.min(here - before, after - here) * 0.55;
  };
  const corner = (i: number, j: number) =>
    [shift(xs, i, chance(i, j, 1)), GROUND, shift(zs, j, chance(i, j, 2))] as const;
  const corners: number[] = [];
  const colors: Color[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < zs.length - 1; j++) {
      const [x, z] = [(xs[i]! + xs[i + 1]!) / 2, (zs[j]! + zs[j + 1]!) / 2];
      if (Math.hypot(x, z) > place.radius) continue;
      const [a, b, c, d] = [corner(i, j), corner(i, j + 1), corner(i + 1, j), corner(i + 1, j + 1)];
      corners.push(...a, ...b, ...c, ...c, ...b, ...d);
      const first = tone(x, z);
      colors.push(first, style === 'voxel' ? first : tone(x, z));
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

  constructor(
    id: PlaceId,
    private readonly plan: Plan,
    style: StyleId,
  ) {
    this.place = PLACES[id](plan);
    this.fog = new Fog(this.place.haze);
    const ground = new Mesh(
      this.keep(buildLand(this.place, plan, style)),
      this.keep(
        new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }),
      ),
    );
    ground.receiveShadow = true;
    ground.frustumCulled = false;
    this.root.add(ground);
    this.stripes();
    this.shadows();
    this.glints(this.place.glints);
  }

  /**
   * Puts the place below a board that floats this high. The ground moves away along the line of
   * sight, so what lies behind the board stays in the middle of the picture.
   */
  sink(camera: Camera, spin: number, lift: number): void {
    const away = camera.position.length();
    const further = lift / Math.sin(ANGLE);
    const back = lift / Math.tan(ANGLE);
    const scale = 1 + (further / away) * REGROW;
    for (const part of [this.root, this.air]) {
      part.position.set(-Math.sin(spin) * back, -lift, -Math.cos(spin) * back);
      part.scale.setScalar(scale);
      part.updateMatrixWorld(true);
    }
    const size = Math.max(this.plan.width, this.plan.height) * scale;
    this.fog.near = away + further + size * 0.55;
    this.fog.far = away + further + size * 1.75 + 7.5 * scale;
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
        opacity: 0.66,
        depthWrite: false,
      }),
    );
    for (const { x, z, scale } of this.place.items) {
      const mesh = new Mesh(shape, shade);
      mesh.position.set(x + scale * 0.16, GROUND + 0.05, z - scale * 0.03);
      mesh.scale.set(scale * 1.7, 1, scale * 1.35);
      this.root.add(mesh);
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
