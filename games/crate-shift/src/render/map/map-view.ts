import {
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Sprite,
  Vector3,
  WebGLRenderer,
  type DirectionalLight,
} from 'three';
import { createRng } from '@web-games/core';
import { PLACE_OF } from '../../journey.ts';
import { reducedMotion } from '../../motion.ts';
import type { StyleId } from '../../styles.ts';
import { CAMP, ISLES, THEMES } from '../../theme.ts';
import { CHEER_MS } from '../../timing.ts';
import { Gait } from '../gait.ts';
import { box, put, tube, type Out } from '../place/parts.ts';
import { shineOn, type Lamp } from '../place/place.ts';
import { Sculpture } from '../sculpture.ts';
import { shineMaterial, spot } from '../spot.ts';
import { Worker } from '../worker.ts';
import { lights } from '../world.ts';
import { island } from './islands.ts';
import { bridge, EDGES, STATIONS, walkFrom, type Point } from './route.ts';

/** Cells per second. */
const PACE = 4.2;
/** How steeply one looks down. An upright phone has room above and below, so it looks steeper. */
const [FLATTER, STEEPER] = [MathUtils.degToRad(55), MathUtils.degToRad(61)];
/** What has to fit into the picture from side to side, in cells. */
const WIDE = 10.2;
/** Roofs at the top and names at the bottom, besides the islands themselves. */
const BESIDES = 2.6;
/** Smaller than this a cell never gets, in pixels. What does not fit is reached by dragging. */
const SMALLEST = 39;
const edges = (k: 0 | 1): [number, number] => [
  Math.min(...STATIONS.map(({ at, radius }) => at[k] - radius)),
  Math.max(...STATIONS.map(({ at, radius }) => at[k] + radius)),
];
const middle = (k: 0 | 1) => (edges(k)[0] + edges(k)[1]) / 2;
/** The islands around the middle of the picture. Names below count more than roofs above. */
const [CENTER, MIDDLE] = [middle(0), middle(1) + 0.35];
/**
 * The name of the camp lies between a bridge on its left and the racks of the depot on its right.
 * So it begins at a fixed place, this far left of the middle, however long it is.
 */
const CAMP_NAME = 0.58;
/** From the deepest stone of an island to its ground. Nothing in voxel goes below its foot. */
const DEEP = 1.2;
/** How big he is on the map, and how close he holds his arms: he has to fit between the things. */
export const [MINER, ARMS] = [0.76, 0.25];
/** The same number for every bridge. As all are equally long, so are the gaps between them. */
const PLANKS = 5;
/** While he only breathes, fewer pictures save battery. */
const IDLE_FRAME_MS = 32;

/** Where a name hangs, in pixels: its middle, or where it begins. */
export interface NamePoint {
  readonly x: number;
  readonly y: number;
  readonly begins: boolean;
}

/** What stands on every island, in the order of the chapters. */
export const ISLANDS = STATIONS.map(({ id }) => island(PLACE_OF[id]));

/** Where he stands on an island. */
export function home(i: number): Point {
  const { at } = STATIONS[i]!;
  const { stand } = ISLANDS[i]!;
  return [at[0] + stand[0], at[1] + stand[1]];
}

const toVector = ([x, z]: Point) => new Vector3(x, 0, z);

/** All islands in one picture, tied together by bridges. Throws where WebGL is missing. */
export class MapView {
  /** Told where the names belong whenever the picture moves. */
  onMove: (points: readonly NamePoint[]) => void = () => undefined;
  private readonly renderer = new WebGLRenderer({ antialias: true, alpha: true });
  private readonly camera = new PerspectiveCamera(26, 1, 1, 120);
  private readonly watcher = new ResizeObserver(() => this.fit(this.insets));
  private readonly scene = new Scene();
  private readonly gait = new Gait();
  private worker: Worker | null = null;
  private used: { dispose(): void }[] = [];
  private frame = 0;
  private last = 0;
  private drawn = 0;
  /** Something other than time has changed since the last picture. */
  private changed = true;
  private at: number;
  /** The points he still has to pass. In the middle of an island they carry its number. */
  private trail: { readonly to: Vector3; readonly station?: number }[] = [];
  /** The island he left last. */
  private from: number;
  private walk = 0;
  private heading = 0;
  private distance = 30;
  private pitch = FLATTER;
  private look = MIDDLE;
  private wish = MIDDLE;
  private insets = { top: 0, bottom: 0, right: 0 };
  private cheerAt = -Infinity;

  constructor(
    private readonly parent: HTMLElement,
    style: StyleId,
    at: number,
  ) {
    this.at = this.from = at;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    parent.append(this.renderer.domElement);
    this.watcher.observe(parent);
    this.setStyle(style);
  }

  /** Builds everything again. He stands on the island where he was going. */
  setStyle(style: StyleId): void {
    this.clear();
    const { scene } = this;
    const [sky, key] = lights(THEMES.day, 17) as [ReturnType<typeof lights>[0], DirectionalLight];
    key.position.x += CENTER;
    key.position.z += MIDDLE;
    key.target.position.set(CENTER, 0, MIDDLE);
    scene.add(sky, key, key.target);
    const solid = this.keep(
      new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92 }),
    );
    const bright = this.keep(new MeshBasicMaterial({ vertexColors: true }));
    const shine = this.keep(shineMaterial(this.keep(spot()), CAMP.light));
    this.used.push(key);
    const rng = createRng(5);
    const fresh = (): Out => ({ matte: new Sculpture(), glow: new Sculpture() });
    const add = (out: Out, [x, z]: Point): Group => {
      const body = new Mesh(this.keep(out.matte.build()), solid);
      body.castShadow = body.receiveShadow = true;
      const group = new Group();
      group.position.set(x, 0, z);
      group.add(body, new Mesh(this.keep(out.glow.build()), bright));
      scene.add(group);
      return group;
    };

    for (const [i, { at, radius: r }] of STATIONS.entries()) {
      const { colors, things } = ISLANDS[i]!;
      const [ground, soil] = colors;
      const lamps = things.flatMap(({ x, z, scale, light }): Lamp[] => {
        if (!light) return [];
        const [aside, up, reach, size] = light;
        return [{ x: x + aside * scale, y: up * scale, z, reach, power: 1, shine: size }];
      });
      const out = fresh();
      const base = [
        tube(ground, [0, DEEP - 0.12, 0], [r, 0.12, r]),
        tube(soil, [0, DEEP - 0.38, 0], [r * 0.84, 0.16, r * 0.86]),
        tube(soil, [0, DEEP - 0.66, 0], [r * 0.56, 0.14, r * 0.6]),
        tube(soil, [0, DEEP - 0.9, 0], [r * 0.28, 0.12, r * 0.3]),
      ];
      put(base, { at: [0, -DEEP, 0], scale: 1, turn: 0.2 }, style, rng, out, 0.2);
      for (const { parts, x, z, scale, turn } of things) {
        put(parts, { at: [x, 0, z], scale, turn }, style, rng, out);
      }
      shineOn(out.matte, lamps, CAMP.light);
      const group = add(out, at);
      for (const { x, y, z, shine: size } of lamps) {
        const sprite = new Sprite(shine);
        sprite.position.set(x, y, z);
        sprite.scale.setScalar(size);
        group.add(sprite);
      }
    }

    for (const [from, to] of EDGES) {
      const [a, b] = bridge(from, to).map(toVector) as [Vector3, Vector3];
      const turn = Math.atan2(b.x - a.x, b.z - a.z);
      const colors = PLACE_OF[STATIONS[to]!.id] === 'ice' ? ISLES.icyPlanks : ISLES.planks;
      const out = fresh();
      for (let k = 0; k < PLANKS; k++) {
        const { x, z } = a.clone().lerp(b, k / (PLANKS - 1));
        const plank = box(colors[k % 2]!, [0, 0, 0], [0.32, 0.045, 0.13]);
        // Every bridge gets the same dice, so that all planks look the same everywhere.
        put([plank], { at: [x, 0, z], scale: 1, turn }, style, createRng(4), out);
      }
      add(out, [0, 0]);
    }

    this.worker = this.keep(new Worker(THEMES.night, style, solid));
    this.from = this.at;
    this.trail = [];
    this.walk = this.heading = 0;
    this.worker.root.position.copy(toVector(home(this.at)));
    this.worker.root.scale.setScalar(MINER);
    scene.add(this.worker.root);
    this.focus(this.at, true);
  }

  /** The insets are pixels at the edges that belong to the buttons and the panel. */
  fit(insets: { readonly top: number; readonly bottom: number; readonly right: number }): void {
    this.insets = { ...insets };
    const { top, bottom, right } = insets;
    const { clientWidth: w, clientHeight: h } = this.parent;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    const [across, free] = [Math.max(160, w - right), Math.max(120, h - top - bottom)];
    this.pitch = across / free < 0.8 ? STEEPER : FLATTER;
    const cell = Math.min(across / WIDE, Math.max(free / this.high, SMALLEST));
    this.distance = h / cell / 2 / this.half;
    this.camera.aspect = w / h;
    this.camera.setViewOffset(w, h, right / 2, h / 2 - (top + free / 2), w, h);
    // Glides when the panel opens. The first picture is already in the right place.
    this.focus(this.at, this.drawn === 0);
  }

  /** He walks there over the bridges, also when he is on his way to somewhere else. */
  go(to: number): void {
    if (!this.worker) return;
    this.at = to;
    this.focus(to);
    if (reducedMotion()) {
      this.worker.root.position.copy(toVector(home(to)));
      this.from = to;
      return;
    }
    const next = this.trail.find((step) => step.station !== undefined)?.station ?? this.from;
    const stops = walkFrom(next, to);
    let start = this.trail.slice(0, this.trail.findIndex((step) => step.station === next) + 1);
    if (next !== this.from && stops[1] === this.from) {
      // The other way: back over the part of the bridge that lies behind him.
      const gates = bridge(this.from, next).map(toVector);
      const behind = gates.slice(0, Math.max(0, gates.length - (start.length - 1)));
      start = [
        ...behind.reverse().map((point) => ({ to: point })),
        { to: toVector(home(this.from)), station: this.from },
      ];
      stops.shift();
    }
    const rest = stops.slice(1).flatMap((stop, i) => [
      ...bridge(stops[i]!, stop).map((point) => ({ to: toVector(point) })),
      // Always past the place where he stands on an island: that way is kept free.
      { to: toVector(home(stop)), station: stop },
    ]);
    this.trail = [...start, ...rest];
  }

  cheer(): void {
    this.cheerAt = performance.now();
  }

  /** Moves the map along with the finger. */
  drag(pixels: number): void {
    const cells = (pixels / this.parent.clientHeight) * 2 * this.distance * this.half;
    this.wish = this.look = this.keepInside(this.wish - cells / Math.sin(this.pitch));
    this.changed = true;
  }

  /** The island at a point of the picture. */
  pick(x: number, y: number): number | null {
    const near = this.points().map((p) =>
      Math.hypot(p.x + (p.begins ? 20 : 0) - x, (p.y - 50 - y) * 1.2),
    );
    const best = near.indexOf(Math.min(...near));
    return near[best]! < 70 ? best : null;
  }

  start(): void {
    if (this.frame) return;
    this.last = performance.now();
    this.changed = true;
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      this.tick(now);
    };
    this.frame = requestAnimationFrame(loop);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** Gives everything back, also the graphics context: phones allow only a few. */
  dispose(): void {
    this.pause();
    this.watcher.disconnect();
    this.clear();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private keep<T extends { dispose(): void }>(thing: T): T {
    this.used.push(thing);
    return thing;
  }

  private clear(): void {
    for (const thing of this.used) thing.dispose();
    this.used = [];
    this.scene.clear();
    this.worker = null;
  }

  private focus(i: number, now = false): void {
    this.wish = this.keepInside(STATIONS[i]!.at[1]);
    if (now || reducedMotion()) this.look = this.wish;
    this.changed = true;
  }

  /** Half the height of the picture at a distance of 1. */
  private get half(): number {
    return Math.tan(MathUtils.degToRad(this.camera.fov / 2));
  }

  /** The height of the whole map in the picture, in cells. */
  private get high(): number {
    const [back, front] = edges(1);
    return (front - back) * Math.sin(this.pitch) + BESIDES;
  }

  /** The map only moves as far as there is something left to see. */
  private keepInside(z: number): number {
    const { clientHeight: h } = this.parent;
    const cell = h / 2 / this.distance / this.half;
    const seen = (h - this.insets.top - this.insets.bottom) / cell;
    const slack = Math.max(0, (this.high - seen) / Math.sin(this.pitch) / 2);
    return MathUtils.clamp(z, MIDDLE - slack, MIDDLE + slack);
  }

  private points(): NamePoint[] {
    const { clientWidth: w, clientHeight: h } = this.parent;
    return STATIONS.map(({ id, at: [x, z], radius }) => {
      const begins = id === 'master';
      const side = x - (begins ? CAMP_NAME : 0);
      // The lowest edge of the island in the picture, whatever the camera makes of it.
      const low = [
        [0.24, 1],
        [0.54, 0.86],
        [0.8, 0.6],
      ].map(([deep, wide]) => new Vector3(side, -deep!, z + radius * wide!).project(this.camera));
      const y = Math.min(...low.map((p) => p.y));
      return { x: ((low[0]!.x + 1) / 2) * w, y: ((1 - y) / 2) * h, begins };
    });
  }

  private tick(now: number): void {
    const { worker, camera } = this;
    if (!worker) return;
    const calm = reducedMotion();
    if (calm && !this.changed) return;
    const acting =
      this.trail.length > 0 ||
      this.walk > 0.02 ||
      now - this.cheerAt < CHEER_MS ||
      Math.abs(this.wish - this.look) > 0.005;
    if (!acting && !this.changed && now - this.last < IDLE_FRAME_MS) return;
    const ms = Math.min(60, now - this.last);
    this.last = now;

    const { position, rotation } = worker.root;
    const gone = this.advance(position, (PACE * ms) / 1000);
    const soon = 1 - Math.exp(-ms / 70);
    this.walk += ((this.trail.length ? 1 : 0) - this.walk) * soon;
    if (!this.trail.length && this.walk < 0.02) this.gait.rest();
    this.gait.advance(gone, ms);
    const turn = this.heading - rotation.y;
    rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * soon;
    worker.pose({
      now,
      phase: this.gait.phase,
      walk: this.walk,
      push: 0,
      bumpAt: -Infinity,
      refuseAt: -Infinity,
      cheerAt: this.cheerAt,
      calm,
      seenFrom: 0,
      arms: ARMS,
    });

    this.look += (this.wish - this.look) * (1 - Math.exp(-ms / 260));
    const sway = calm ? 0 : Math.sin(now / 4600) * 0.015;
    const flat = Math.cos(this.pitch) * this.distance;
    camera.position.set(
      CENTER + Math.sin(sway) * this.distance,
      Math.sin(this.pitch) * this.distance,
      this.look + flat,
    );
    camera.lookAt(CENTER, 0, this.look);
    camera.updateMatrixWorld();
    if (acting || this.changed || this.drawn % 4 === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, camera);
    this.drawn++;
    this.changed = false;
    this.onMove(this.points());
  }

  /** Moves him along his trail and tells how far he came. */
  private advance(position: Vector3, cells: number): number {
    let left = cells;
    while (this.trail.length && left > 0) {
      const { to, station } = this.trail[0]!;
      const way = to.clone().sub(position);
      const length = way.length();
      if (length < 0.001) {
        this.trail.shift();
        if (station !== undefined) this.from = station;
        continue;
      }
      this.heading = Math.atan2(way.x, way.z);
      const step = Math.min(left, length);
      position.addScaledVector(way, step / length);
      left -= step;
    }
    if (!this.trail.length) this.heading = 0;
    return cells - left;
  }
}
