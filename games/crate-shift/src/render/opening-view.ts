import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Fog,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  Sprite,
  WebGLRenderer,
  type Texture,
} from 'three';
import { reducedMotion } from '../motion.ts';
import type { StyleId } from '../styles.ts';
import { THEMES, type ThemeId } from '../theme.ts';
import { CHEER_MS, GREET_MS } from '../timing.ts';
import { closeUp, CRATE_STACK, MINER_SPOT, NO_BOARD } from './place/close-up.ts';
import { buildLand } from './place/land.ts';
import { GROUND, type Glints } from './place/place.ts';
import { Sculpture } from './sculpture.ts';
import { shineMaterial, spot } from './spot.ts';
import { CRATE_SIZE } from './view.ts';
import { Worker } from './worker.ts';
import { builderFor, lights } from './world.ts';

/** What has to be seen between the title and the buttons, in cells. */
const [WIDE, HIGH] = [2.95, 2.35];
/** He greets when the game opens, and then once in a while. */
const FIRST_GREETING_MS = 600;
const GREETING_EVERY_MS = 9000;
/** While he only breathes, fewer pictures save battery. */
const IDLE_FRAME_MS = 32;

/**
 * The first thing a player sees: the miner from close by, at the place of the theme. Only the
 * ground is drawn, the sky shows through from behind. Throws where WebGL is missing.
 */
export class OpeningView {
  private readonly renderer = new WebGLRenderer({ antialias: true, alpha: true });
  private readonly camera = new PerspectiveCamera(28, 1, 0.1, 80);
  private readonly watcher = new ResizeObserver(() => this.fit(...this.taken));
  private readonly listening = new AbortController();
  private scene = new Scene();
  private worker: Worker | null = null;
  private used: { dispose(): void }[] = [];
  private frame = 0;
  private distance = 9;
  private born = 0;
  private cheerAt = -Infinity;
  private lastDrawn = 0;
  private drawn = 0;
  private readonly pointer = { x: 0, shown: 0 };
  /** Pixels at the top and at the bottom that belong to the title and the buttons. */
  private taken: readonly [number, number] = [0, 0];

  constructor(
    private readonly parent: HTMLElement,
    theme: ThemeId,
    style: StyleId,
  ) {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    parent.append(this.renderer.domElement);
    this.watcher.observe(parent);
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      },
      { passive: true, signal: this.listening.signal },
    );
    this.setLook(theme, style);
  }

  /** Puts him into the space between the title and the buttons. */
  fit(top: number, bottom: number): void {
    this.taken = [top, bottom];
    const { clientWidth: width, clientHeight: height } = this.parent;
    if (!width || !height) return;
    this.renderer.setSize(width, height);
    const free = Math.max(1, height - top - bottom);
    const cell = Math.min(width / WIDE, free / HIGH);
    const half = Math.tan(MathUtils.degToRad(this.camera.fov / 2));
    this.distance = height / cell / 2 / half;
    this.camera.aspect = width / height;
    // Shifts the picture like the back of an old camera, so the horizon stays straight.
    this.camera.setViewOffset(width, height, 0, height / 2 - (top + free / 2), width, height);
    this.fadeAway();
    this.lastDrawn = 0;
  }

  setLook(themeId: ThemeId, style: StyleId): void {
    this.clear();
    const theme = THEMES[themeId];
    const place = closeUp(theme.scene.place);
    const scene = new Scene();
    this.scene = scene;
    scene.fog = new Fog(theme.backdrop.bottom);
    this.fadeAway();
    const [sky, key] = lights(theme, 9);
    // From the front and lower than on the board, where the camera looks from above.
    key!.position.set(-5.5, 6, 8);
    scene.add(sky!, key!);
    this.used.push(key!);

    const { matte, glow } = buildLand(place, NO_BOARD, style);
    const solid = this.keep(
      new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }),
    );
    const bright = this.keep(new MeshBasicMaterial({ vertexColors: true }));
    const add = (shape: BufferGeometry) => {
      const mesh = new Mesh(shape, solid);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      return mesh;
    };
    add(this.keep(matte));
    scene.add(new Mesh(this.keep(glow), bright));

    const soft = this.keep(spot());
    const shine = this.keep(shineMaterial(soft, place.lampColor));
    for (const lamp of place.lamps) {
      if (!lamp.shine) continue;
      const sprite = new Sprite(shine);
      sprite.position.set(lamp.x, lamp.y, lamp.z);
      sprite.scale.setScalar(lamp.shine);
      scene.add(sprite);
    }
    if (place.lamps.some(({ shine: size }) => size)) {
      // The light of the lamps is painted onto the ground only, not onto him.
      const lamp = new PointLight(place.lampColor, 7, 6);
      lamp.position.set(2.2, 0.5, 0.5);
      scene.add(lamp);
    }
    // The glints of the camp are stars in the pond, which is not here.
    if (theme.scene.place !== 'camp') scene.add(this.glints(place.glints, soft));

    const crate = (done: boolean) => {
      const shape = new Sculpture();
      builderFor(style).crate(theme, done, shape);
      return this.keep(shape.build());
    };
    const shapes = { plain: crate(false), done: crate(true) };
    for (const { x, level, z, turn, done } of CRATE_STACK) {
      const mesh = add(shapes[done ? 'done' : 'plain']);
      mesh.position.set(x, GROUND + level * CRATE_SIZE, z);
      mesh.rotation.y = turn;
    }
    this.worker = this.keep(new Worker(theme, style, solid));
    this.worker.root.position.set(MINER_SPOT[0], GROUND, MINER_SPOT[1]);
    this.worker.root.rotation.y = -0.18;
    scene.add(this.worker.root);
    this.lastDrawn = 0;
  }

  start(): void {
    if (this.frame) return;
    this.born = performance.now();
    this.cheerAt = -Infinity;
    this.lastDrawn = 0;
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      this.tick(now);
    };
    this.frame = requestAnimationFrame(loop);
  }

  /** Stops drawing while another screen covers it. */
  pause(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** He is glad that it goes on. */
  cheer(): void {
    this.cheerAt = performance.now();
  }

  /** Gives everything back, also the graphics context: phones allow only a few. */
  dispose(): void {
    this.pause();
    this.listening.abort();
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
    this.worker = null;
  }

  /** The ground fades into the sky before it ends. */
  private fadeAway(): void {
    const { fog } = this.scene;
    if (fog instanceof Fog) [fog.near, fog.far] = [this.distance + 3, this.distance + 17];
  }

  /** The same small lights as around the board, but in the air around him. */
  private glints({ places, color }: Glints, soft: Texture): Points {
    const shape = this.keep(new BufferGeometry());
    const spots = new BufferAttribute(new Float32Array(places.length * 3), 3);
    shape.setAttribute('position', spots);
    const material = this.keep(
      new PointsMaterial({
        map: soft,
        size: 0.16,
        color,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    const points = new Points(shape, material);
    points.frustumCulled = false;
    points.onBeforeRender = () => {
      const t = reducedMotion() ? 2 : performance.now() / 1000;
      places.forEach(([x, , z], i) =>
        spots.setXYZ(
          i,
          x * 0.7 + Math.sin(t * 0.21 + i * 2.1) * 0.6,
          0.2 + (i % 5) * 0.4 + Math.sin(t * 0.33 + i * 1.3) * 0.25,
          1 - Math.abs(z) * 0.6,
        ),
      );
      spots.needsUpdate = true;
    };
    return points;
  }

  private tick(now: number): void {
    const { worker, camera, pointer } = this;
    if (!worker) return;
    const calm = reducedMotion();
    // Nothing moves then, so one picture is enough until something changes.
    if (calm && this.lastDrawn) return;
    const age = now - this.born;
    const sinceGreeting = age - FIRST_GREETING_MS;
    const greetAt = sinceGreeting < 0 ? -Infinity : now - (sinceGreeting % GREETING_EVERY_MS);
    const acting =
      now - greetAt < GREET_MS || now - this.cheerAt < CHEER_MS || age < FIRST_GREETING_MS;
    if (!acting && now - this.lastDrawn < IDLE_FRAME_MS) return;

    worker.pose({
      now,
      phase: 0,
      walk: 0,
      push: 0,
      bumpAt: -Infinity,
      refuseAt: -Infinity,
      cheerAt: this.cheerAt,
      greetAt,
      calm,
      seenFrom: 0,
      upright: true,
    });
    pointer.shown += (pointer.x - pointer.shown) * 0.05;
    const far = this.distance * (calm ? 1 : 1 + 0.14 * Math.exp(-age / 700));
    const sway = calm ? 0 : pointer.shown * 0.09 + Math.sin(now / 4200) * 0.05;
    camera.position.set(Math.sin(sway) * far, 0.95, Math.cos(sway) * far);
    camera.lookAt(0, 0.22, 0.4);
    this.drawn++;
    if (acting || this.drawn % 4 === 0 || !this.lastDrawn) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, camera);
    this.lastDrawn = now;
  }
}
