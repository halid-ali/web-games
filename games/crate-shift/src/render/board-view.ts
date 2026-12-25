import {
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import type { Direction, GameEvent, GameState } from '../logic/index.ts';
import { reducedMotion } from '../motion.ts';
import type { StyleId } from '../styles.ts';
import { THEMES, type ThemeId } from '../theme.ts';
import { BUMP_LEAD_MS, CHEER_MS, PUSH_MS, SLIDE_MS, WALK_MS } from '../timing.ts';
import { Effects } from './effects.ts';
import { Picture } from './place/picture.ts';
import { cellAt, planLevel, toVector, type Plan } from './plan.ts';
import { Swing } from './swing.ts';
import { Gait } from './gait.ts';
import { shares, Trail } from './trail.ts';
import { pickCell, View } from './view.ts';
import { Worker } from './worker.ts';
import { World } from './world.ts';

interface Crate {
  readonly mesh: Mesh;
  /** The cell it stands on in the game state; the picture may still be catching up. */
  at: number;
}

/** A small timed change of one object, like a hop. `run` gets 0 to 1. */
interface Job {
  readonly ms: number;
  readonly run: (part: number) => void;
  /** Negative while waiting to start. */
  age: number;
}

const ALONG: Readonly<Record<Direction, Vector3>> = {
  up: new Vector3(0, 0, -1),
  down: new Vector3(0, 0, 1),
  left: new Vector3(-1, 0, 0),
  right: new Vector3(1, 0, 0),
};
const FRONT = 0;
const UNDO_MS = 120;
/** The board never gets wider than this, however wide the window is. In CSS pixels. */
const MAX_WIDTH = 696;
/** While nothing happens the worker only breathes; fewer pictures save battery. */
const IDLE_FRAME_MS = 33;
const NEVER = -Infinity;
/** In front of a picture that stands still the board sways less, or the two would drift apart. */
const CALM_SWAY = 0.3;

/**
 * The 3D board. It only draws: all input and UI live in the DOM. The game state is shown
 * at once by the counters and most sounds, and the picture follows through a `Trail` of steps.
 */
export class BoardView {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly view = new View(new PerspectiveCamera(26, 1, 0.1, 300));
  private readonly trail = new Trail<Crate>();
  private readonly pointer = { x: 0, y: 0, shownX: 0, shownY: 0 };
  private state: GameState | null = null;
  private plan: Plan | null = null;
  private world: World | null = null;
  private worker: Worker | null = null;
  private effects: Effects | null = null;
  /** The place far below the board, for themes that have one. */
  private picture: Picture | null = null;
  private crates: Crate[] = [];
  private jobs: Job[] = [];
  private hint: { crate: number; dir: Direction } | null = null;

  /** How far the player has turned the board, and whether he still holds it. */
  private spin = 0;
  private holding = false;
  /** The way back to the front. */
  private swing: Swing | null = null;
  private shownSpin = 0;
  /** Told the angle while the board turns, and 0 once it is back at the front. */
  onTurn: (angle: number) => void = () => undefined;
  /** A foot of the worker lands while he walks. Pushing and undo have their own sounds. */
  onFootstep: () => void = () => undefined;
  private spinStart = 0;

  private introducing = false;
  private heading = FRONT;
  private readonly gait = new Gait();
  private walk = 0;
  private push = 0;
  private bumpAt = NEVER;
  private refuseAt = NEVER;
  private cheerAt = NEVER;

  private frame = 0;
  private lastTime = 0;
  private lastDrawn = 0;
  private drawn = 0;

  /** Throws where WebGL is missing. */
  constructor(
    private readonly parent: HTMLElement,
    private theme: ThemeId,
    private style: StyleId,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    parent.append(this.renderer.domElement);
    new ResizeObserver(() => this.resize()).observe(parent);
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }

  /** Builds a level and starts drawing. */
  show(state: GameState, theme = this.theme, style = this.style): void {
    this.state = state;
    this.theme = theme;
    this.style = style;
    this.hint = null;
    this.heading = FRONT;
    this.spin = 0;
    this.swing = null;
    this.holding = false;
    this.build();
    if (!reducedMotion()) this.playIntro();
    this.resume();
  }

  /** Stops drawing while the board is hidden. */
  pause(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  setLook(theme: ThemeId, style: StyleId): void {
    this.theme = theme;
    this.style = style;
    if (this.state) this.build();
  }

  /**
   * Shows what happened on the way to the given state. `pace` is the time per step inside
   * a longer walk.
   */
  sync(state: GameState, events: readonly GameEvent[], pace?: number): void {
    const before = this.state;
    this.state = state;
    if (!before || before.level !== state.level) {
      this.show(state);
      return;
    }
    this.endIntro();
    const find = <T extends GameEvent['type']>(type: T) =>
      events.find((e): e is Extract<GameEvent, { type: T }> => e.type === type);

    const blocked = find('blocked');
    if (blocked) {
      this.bump(blocked.dir, blocked.crate);
      return;
    }
    const push = find('push');
    if (push || find('undo') || find('restart')) this.clearHint();

    const from = this.floor(before.position.player);
    const to = this.floor(state.position.player);
    if (push) {
      this.pushCrate(from, to, push, {
        slide: find('slide')?.cells ?? 0,
        docks: find('dock') !== undefined,
        solves: find('solved') !== undefined,
      });
    } else if (find('step')) {
      this.trail.push({ from, to, ms: pace ?? WALK_MS });
    } else if (find('undo') && from.distanceTo(to) < 1.01) {
      this.stepBack(from, to);
    } else {
      this.settle();
      this.popIn(this.worker?.root);
      if (find('restart')) for (const { mesh } of this.crates) this.popIn(mesh);
    }
  }

  /** The board cell at a point in the browser window, or null. */
  cellAt(clientX: number, clientY: number): number | null {
    if (!this.plan || !this.state) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const point = new Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((clientY - rect.top) / rect.height) * 2,
    );
    const { level, position } = this.state;
    const crates = position.crates.map((i) => cellAt(level, i));
    return pickCell(this.view.camera, point, this.plan, crates);
  }

  /** Whether the board shows another side than its front right now. */
  get turned(): boolean {
    return Math.abs(this.spin) > 0.5;
  }

  /** Turns the board by this angle since the player took hold of it. */
  look(angle: number): void {
    this.swing = null;
    // Taken hold of again on its way back, it goes on from there.
    if (!this.holding) this.spinStart = this.spin;
    this.holding = true;
    this.spin = this.spinStart + angle;
  }

  /** Lets go of the board: it swings back to the front the short way. */
  lookAhead(): void {
    this.holding = false;
    this.spin = Math.atan2(Math.sin(this.spin), Math.cos(this.spin));
    if (reducedMotion()) this.spin = 0;
    this.swing = this.spin ? new Swing(this.spin) : null;
  }

  /**
   * Milliseconds until moves are shown. Seen from behind, he would walk to the left on a swipe
   * to the right, so they wait for the front.
   */
  get wait(): number {
    return this.swing?.wait ?? 0;
  }

  private swingBack(ms: number): void {
    if (this.swing) this.spin = this.swing.advance(ms);
    if (this.swing?.done) this.swing = null;
    if (this.spin === this.shownSpin) return;
    this.shownSpin = this.spin;
    this.onTurn(this.spin);
  }

  /** Lights up the cell the worker is walking to. */
  mark(cell: number): void {
    this.effects?.mark(this.floor(cell));
  }

  /** The worker shakes his head: that cell cannot be reached. A tapped crate trembles. */
  refuse(cell: number): void {
    this.endIntro();
    this.refuseAt = this.lastTime;
    this.heading = FRONT;
    this.tremble(cell, 'right');
  }

  /** Marks a crate and the way to push it, until the player acts on it. */
  showHint(crate: number, dir: Direction): void {
    this.hint = { crate, dir };
    this.effects?.showHint(this.floor(crate), ALONG[dir]);
  }

  private clearHint(): void {
    this.hint = null;
    this.effects?.clearHint();
  }

  // Building

  private build(): void {
    const { state } = this;
    if (!state) return;
    this.clear();
    const theme = THEMES[this.theme];
    this.plan = planLevel(state.level);
    this.world = new World(this.plan, theme, this.style);
    this.worker = new Worker(theme, this.style, this.world.solid);
    this.effects = new Effects(theme, this.style);
    this.crates = state.position.crates.map((at) => {
      const mesh = new Mesh(this.world!.crateShapes.plain, this.world!.solid);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return { at, mesh };
    });
    this.scene.add(this.world.root, this.worker.root, this.effects.root);
    this.scene.add(...this.crates.map((c) => c.mesh));
    const { place } = theme.scene;
    if (place) {
      this.picture = new Picture(this.renderer, place, this.plan, theme, this.style);
      this.scene.add(this.picture.air);
    }
    this.scene.background = this.picture?.texture ?? null;
    this.parent.classList.toggle('open', this.picture !== null);
    this.settle();
    if (this.hint) this.showHint(this.hint.crate, this.hint.dir);
    this.resize();
  }

  private clear(): void {
    this.scene.clear();
    this.world?.dispose();
    this.worker?.dispose();
    this.effects?.dispose();
    this.picture?.dispose();
    this.picture = null;
    this.trail.clear();
    this.jobs = [];
    this.introducing = false;
    this.walk = this.push = 0;
    this.bumpAt = this.refuseAt = this.cheerAt = NEVER;
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.parent;
    if (!clientWidth || !clientHeight || !this.plan) return;
    const share = Math.min(1, MAX_WIDTH / clientWidth);
    this.view.fit(this.plan, clientWidth / clientHeight, share);
    // A place fills the whole window, also behind the buttons.
    const { left, top } = this.parent.getBoundingClientRect();
    const picture = this.picture && {
      width: window.innerWidth,
      height: window.innerHeight,
      left,
      top,
    };
    this.view.widen(clientWidth, clientHeight, picture);
    this.renderer.setSize(picture?.width ?? clientWidth, picture?.height ?? clientHeight);
    const { style } = this.renderer.domElement;
    style.left = `${picture ? -left : 0}px`;
    style.top = `${picture ? -top : 0}px`;
    this.lastDrawn = 0;
  }

  private floor(cell: number): Vector3 {
    return toVector(cellAt(this.state!.level, cell));
  }

  /** The ground assembles itself around the worker, then he and the crates drop in. */
  private playIntro(): void {
    const { world, worker } = this;
    if (!world || !worker) return;
    const center = worker.root.position.clone();
    world.startIntro(center.x, center.z);
    this.introducing = true;
    const drop = (object: Object3D, delay: number, height: number) => {
      object.visible = false;
      const fall = (t: number) => {
        object.visible = true;
        // One small bounce after the landing.
        const y = t < 0.6 ? 1 - (t / 0.6) ** 2 : Math.sin(((t - 0.6) / 0.4) * Math.PI) * 0.09;
        object.position.y = Math.max(0, y * height);
      };
      this.animate(360, fall, delay);
    };
    drop(worker.root, World.introDelay(0) - 160, 3.2);
    for (const { mesh } of this.crates) {
      drop(mesh, World.introDelay(mesh.position.distanceTo(center)) - 40, 3.6);
    }
  }

  /** The first move ends the intro: everything is in place at once. */
  private endIntro(): void {
    if (!this.introducing) return;
    this.introducing = false;
    this.world?.endIntro();
    this.jobs = [];
    for (const object of [this.worker!.root, ...this.crates.map((c) => c.mesh)]) {
      object.visible = true;
      object.position.y = 0;
    }
  }

  // Moves

  private pushCrate(
    from: Vector3,
    to: Vector3,
    push: Extract<GameEvent, { type: 'push' }>,
    { slide, docks, solves }: { slide: number; docks: boolean; solves: boolean },
  ): void {
    const crate = this.crates.find((c) => c.at === push.from);
    if (!crate) {
      this.settle();
      return;
    }
    crate.at = push.to;
    if (!docks) this.dress(crate);
    this.trail.push({
      from,
      to,
      ms: PUSH_MS + slide * SLIDE_MS,
      slide,
      crate: { crate, from: this.floor(push.from), to: this.floor(push.to) },
      onArrive: () => {
        if (docks) this.land(crate);
        if (solves) this.celebrate(crate);
      },
    });
    if (reducedMotion()) return;
    const kick = () => this.effects?.kickDust(this.floor(push.from), ALONG[push.dir]);
    if (this.wait) this.animate(1, (part) => part === 1 && kick(), this.wait);
    else kick();
  }

  /** Undo of a single step: walks backwards, and takes the crate along if it was pushed. */
  private stepBack(from: Vector3, to: Vector3): void {
    const next = this.state!.position.crates;
    const moved = this.crates.find((c) => !next.includes(c.at));
    const home = next.find((i) => !this.crates.some((c) => c.at === i));
    const start = moved && this.floor(moved.at);
    this.settle();
    this.worker?.root.position.copy(from);
    const heading = this.heading;
    if (moved && start && home !== undefined) {
      moved.at = home;
      this.dress(moved);
      moved.mesh.position.copy(start);
    }
    this.trail.push({
      from,
      to,
      ms: UNDO_MS,
      back: true,
      ...(moved && start && home !== undefined
        ? { crate: { crate: moved, from: start, to: this.floor(home) } }
        : {}),
    });
    this.heading = heading;
  }

  /** Puts everything where the game state says, ending all moves. */
  private settle(): void {
    const { state, worker } = this;
    if (!state || !worker) return;
    this.trail.clear();
    this.jobs = [];
    this.cheerAt = NEVER;
    worker.root.position.copy(this.floor(state.position.player));
    worker.root.scale.setScalar(1);
    const missing = state.position.crates.filter((i) => !this.crates.some((c) => c.at === i));
    for (const crate of this.crates) {
      if (!state.position.crates.includes(crate.at)) crate.at = missing.pop()!;
      crate.mesh.position.copy(this.floor(crate.at));
      crate.mesh.scale.setScalar(1);
      this.dress(crate);
    }
  }

  private dress(crate: Crate): void {
    const done = this.state!.level.goals.includes(crate.at);
    crate.mesh.geometry = this.world!.crateShapes[done ? 'done' : 'plain'];
  }

  private bump(dir: Direction, crate: number | null): void {
    this.heading = Math.atan2(ALONG[dir].x, ALONG[dir].z);
    this.bumpAt = this.lastTime + this.wait;
    if (crate !== null) this.tremble(crate, dir);
  }

  // Effects

  private land(crate: Crate): void {
    this.dress(crate);
    if (reducedMotion()) return;
    this.effects?.land(crate.mesh.position);
    const { scale } = crate.mesh;
    this.animate(420, (t) => {
      const wobble = Math.sin(t * Math.PI * 2.2) * 0.13 * (1 - t);
      scale.set(1 + wobble, 1 - wobble, 1 + wobble);
    });
  }

  /** Light runs out from the last crate, crates hop one after the other, the worker cheers. */
  private celebrate(last: Crate): void {
    if (reducedMotion()) return;
    const center = last.mesh.position;
    this.world?.startWave(center.x, center.z);
    this.heading = FRONT;
    this.cheerAt = this.lastTime + 120;
    const order = [...this.crates].sort(
      (a, b) => a.mesh.position.distanceTo(center) - b.mesh.position.distanceTo(center),
    );
    order.forEach(({ mesh }, i) => {
      const hop = (t: number) => {
        mesh.position.y = Math.sin(t * Math.PI) * 0.4;
        mesh.rotation.y = t * Math.PI * 0.5;
        if (t === 1) mesh.rotation.y = 0;
      };
      this.animate(420, hop, 420 + i * 130);
    });
  }

  private tremble(cell: number, dir: Direction): void {
    const crate = this.crates.find((c) => c.at === cell);
    if (!crate || this.trail.length || reducedMotion()) return;
    const home = this.floor(cell);
    const along = ALONG[dir];
    const shake = (t: number) =>
      crate.mesh.position
        .copy(home)
        .addScaledVector(along, Math.sin(t * Math.PI * 4) * 0.035 * (1 - t));
    this.animate(240, shake, BUMP_LEAD_MS + this.wait);
  }

  /** Softens a jump to another cell. */
  private popIn(object: Object3D | undefined): void {
    if (!object || reducedMotion()) return;
    this.animate(240, (t) => object.scale.setScalar(1 - 0.35 * (1 - t) ** 2 * Math.cos(t * 5)));
  }

  private animate(ms: number, run: (part: number) => unknown, delay = 0): void {
    this.jobs.push({ ms, run, age: -delay });
  }

  // Drawing

  private resume(): void {
    if (this.frame) return;
    this.lastTime = performance.now();
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      this.tick(now);
    };
    this.frame = requestAnimationFrame(loop);
  }

  private tick(now: number): void {
    const { worker, world, effects } = this;
    if (!worker || !world || !effects) return;
    const calm = reducedMotion();
    const acting =
      now - Math.max(this.bumpAt, this.refuseAt) < 700 || now - this.cheerAt < CHEER_MS + 200;
    const busy =
      this.introducing ||
      this.trail.length > 0 ||
      this.jobs.length > 0 ||
      effects.busy ||
      acting ||
      this.spin !== 0 ||
      this.walk + this.push > 0.01;
    if (!busy && now - this.lastDrawn < IDLE_FRAME_MS) return;

    const ms = Math.min(100, Math.max(0, now - this.lastTime));
    this.lastTime = now;
    this.swingBack(ms);
    this.moveAlong(this.wait ? 0 : ms, now, calm);
    this.runJobs(ms);
    const waving = world.moveWave(ms);
    if (!world.moveIntro(ms) && this.jobs.length === 0) this.introducing = false;
    effects.update(ms, now, calm);
    this.moveCamera(now, calm);

    // The shadows of a breathing man hardly change, so they are redrawn less often.
    this.drawn++;
    if (busy || waving || this.drawn % 4 === 0 || this.lastDrawn === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.view.camera);
    this.lastDrawn = now;
  }

  private moveAlong(ms: number, now: number, calm: boolean): void {
    const worker = this.worker!;
    const step = this.trail.current;
    if (step && !step.back) {
      this.heading = Math.atan2(step.to.x - step.from.x, step.to.z - step.from.z);
    }
    const begun = step ? shares(step, this.trail.part).worker : 0;
    const walked = this.trail.advance(ms);
    const current = this.trail.current;
    const share = current && shares(current, this.trail.part);
    if (current && share) {
      worker.root.position.lerpVectors(current.from, current.to, share.worker);
      current.crate?.crate.mesh.position.lerpVectors(
        current.crate.from,
        current.crate.to,
        share.crate,
      );
    } else if (walked && this.state) {
      worker.root.position.copy(this.floor(this.state.position.player));
    }
    // A step that just ended leaves its crate exactly on the cell.
    for (const crate of this.crates) {
      const waiting = this.trail.has(crate);
      if (walked && !waiting) crate.mesh.position.copy(this.floor(crate.at));
    }

    // His feet stand still while a crate slides away from him.
    const strides = step?.slide ? (current === step ? share!.worker : 1) - begun : walked;
    if (!step && this.walk + this.push < 0.01) this.gait.rest();
    if (this.gait.advance(strides, ms) && step && !step.crate && !step.back) this.onFootstep();
    // The weights follow a little late, so single steps join into one walk.
    const pushing = step?.crate !== undefined && !step.back && begun < 1;
    const follow = 1 - Math.exp(-ms / (step ? 45 : 90));
    this.push += ((pushing ? 1 : 0) - this.push) * follow;
    this.walk += ((step && !pushing && begun < 1 ? 1 : 0) - this.walk) * follow;

    const turn = this.heading - worker.root.rotation.y;
    const shortest = Math.atan2(Math.sin(turn), Math.cos(turn));
    worker.root.rotation.y += shortest * (calm ? 1 : 1 - Math.exp(-ms / 45));
    worker.pose({
      now,
      phase: this.gait.phase,
      walk: this.walk,
      push: this.push,
      bumpAt: calm ? NEVER : this.bumpAt,
      refuseAt: calm ? NEVER : this.refuseAt,
      cheerAt: this.cheerAt,
      calm,
      seenFrom: this.spin,
    });
  }

  private runJobs(ms: number): void {
    for (const job of [...this.jobs]) {
      job.age += ms;
      if (job.age >= 0) job.run(Math.min(1, job.age / job.ms));
    }
    this.jobs = this.jobs.filter((job) => job.age < job.ms);
  }

  /** A slow sway, and with a mouse a slight turn towards it, make the depth visible. */
  private moveCamera(now: number, calm: boolean): void {
    if (this.picture?.isStale(this.spin)) {
      this.view.place();
      this.picture.take(this.view.camera, this.spin);
      this.view.place(this.spin);
      this.picture.follow(this.view.camera);
    }
    if (calm) {
      this.view.place(this.spin);
      return;
    }
    const p = this.pointer;
    p.shownX += (p.x - p.shownX) * 0.05;
    p.shownY += (p.y - p.shownY) * 0.05;
    const share = this.picture ? CALM_SWAY : 1;
    this.view.place(
      this.spin,
      (p.shownX * 0.055 + Math.sin(now / 3100) * 0.025) * share,
      (-p.shownY * 0.03 + Math.cos(now / 3900) * 0.01) * share,
    );
  }
}
