import Phaser from 'phaser';
import {
  offset,
  playableCells,
  visibleWalls,
  type Direction,
  type GameEvent,
  type GameState,
} from '../logic/index.ts';
import { reducedMotion } from '../motion.ts';
import type { Facing, Pose, StyleId } from '../sprites.ts';
import type { BoardColors } from '../theme.ts';
import { PUSH_MS, WALK_MS } from '../timing.ts';
import { createTextures, EFFECT, playerTexture, TEXTURE } from './textures.ts';

type Image = Phaser.GameObjects.Image;
type Emitter = Phaser.GameObjects.Particles.ParticleEmitter;

interface Crate {
  readonly sprite: Image;
  /** The cell it is drawn on. */
  at: number;
}

const STEP: Readonly<Record<Direction, { x: number; y: number }>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
/** Drawing order above the tiles. Effects burst out from behind crates instead of covering them. */
const DEPTH = { effects: 1, crates: 2, player: 3, hint: 4 } as const;
const BLINK_EVERY_MS = 3200;
const BLINK_MS = 130;

/** The light wave of a solved level: delay per cell of distance, and time per cell. */
const WAVE_STEP_MS = 55;
const WAVE_MS = 420;

class BoardScene extends Phaser.Scene {
  private state: GameState | null = null;
  private ready = false;
  private cell = 0;
  private originX = 0;
  private originY = 0;
  /**
   * The container moves between cells and the figure inside it hops, leans and turns, so
   * the two never fight over the same position.
   */
  private player: Phaser.GameObjects.Container | null = null;
  private figure: Image | null = null;
  private facing: Facing = 'down';
  private foot: Pose = 'left';
  private crates: Crate[] = [];
  private dust: Emitter | null = null;
  private sparks: Emitter | null = null;
  /** The push a hint points at, until the player acts on it. */
  private hint: { crate: number; dir: Direction } | null = null;
  private hintObjects: Image[] = [];
  private shown: Phaser.GameObjects.GameObject[] = [];

  constructor(
    private colors: BoardColors,
    private style: StyleId,
  ) {
    super('board');
  }

  /** Redraws every tile in new colors or a new style, keeping the current position. */
  setLook(colors: BoardColors, style: StyleId): void {
    this.colors = colors;
    this.style = style;
    if (this.ready) this.rebuild();
  }

  create(): void {
    this.ready = true;
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.rebuild());
    this.time.addEvent({ delay: BLINK_EVERY_MS, loop: true, callback: () => this.blink() });
    this.rebuild();
  }

  /** Draws a new level from scratch. */
  show(state: GameState): void {
    this.state = state;
    this.hint = null;
    this.facing = 'down';
    if (this.ready) this.rebuild();
  }

  /**
   * Animates from the current picture to the given state. `events` say what happened.
   * `pace` is the time per step inside a longer walk, which runs evenly through the cells.
   */
  sync(state: GameState, events: readonly GameEvent[], pace?: number): void {
    const previous = this.state;
    this.state = state;
    if (!this.ready || !this.player || !previous || previous.level !== state.level) {
      this.rebuild();
      return;
    }
    const event = (type: GameEvent['type']) => events.some((e) => e.type === type);
    const blocked = events.find((e) => e.type === 'blocked');
    if (blocked) {
      this.bump(blocked.dir, blocked.crate);
      return;
    }
    const push = events.find((e) => e.type === 'push');
    // Walking to the crate keeps the hint; anything that changes the crates ends it.
    if (push || event('undo') || event('restart')) this.clearHint();
    const walk = push ?? events.find((e) => e.type === 'step');
    const ms = push ? PUSH_MS : (pace ?? WALK_MS);

    this.moveCrates(state, ms, event('dock'), event('solved'));

    const from = previous.position.player;
    const to = state.position.player;
    const near = Math.abs(to - from) === 1 || Math.abs(to - from) === state.level.width;
    this.slide(this.player, to, near ? ms : 0, undefined, pace ? 'Linear' : undefined);
    if (walk) this.walk(walk.dir, ms, push !== undefined);
    if (push) this.kickDust(push.from, push.dir);
    if (event('restart')) this.popIn(this.player, ...this.crates.map((c) => c.sprite));
    // Undoing a whole walk jumps back over several cells.
    else if (!near && to !== from) this.popIn(this.player);
  }

  /** Softens a jump to another cell. */
  private popIn(...targets: (Image | Phaser.GameObjects.Container)[]): void {
    if (reducedMotion()) return;
    for (const target of targets) {
      this.tweens.add({
        targets: target,
        scale: { from: 0.7, to: 1 },
        duration: 220,
        ease: 'Back.easeOut',
      });
    }
  }

  private moveCrates(state: GameState, ms: number, docks: boolean, solved: boolean): void {
    const { goals } = state.level;
    const next = state.position.crates;
    const gone = this.crates.filter((c) => !next.includes(c.at));
    const added = next.filter((i) => !this.crates.some((c) => c.at === i));
    let landing: Crate | null = null;
    if (gone.length === 1 && added.length === 1) {
      const crate = gone[0]!;
      const to = added[0]!;
      crate.at = to;
      if (docks) landing = crate;
      this.slide(crate.sprite, to, ms, () => {
        if (docks) this.land(crate);
        if (solved) this.celebrate(crate);
      });
    } else if (gone.length) {
      // Several crates changed at once (restart): place them without a slide.
      this.crates.forEach((c, i) => {
        c.at = next[i]!;
        this.slide(c.sprite, c.at, 0);
      });
    }
    // A landing crate changes its look when it arrives, not when it sets off.
    for (const c of this.crates) {
      if (c !== landing)
        c.sprite.setTexture(goals.includes(c.at) ? TEXTURE.crateDone : TEXTURE.crate);
    }
  }

  /** Moves to a cell, starting from wherever the object is now. 0 ms jumps there. */
  private slide(
    obj: Image | Phaser.GameObjects.Container,
    index: number,
    ms: number,
    onComplete: () => void = () => undefined,
    ease = 'Quad.easeOut',
  ): void {
    const { x, y } = this.toScreen(index);
    this.tweens.killTweensOf(obj);
    obj.setScale(1);
    if (ms) this.tweens.add({ targets: obj, x, y, duration: ms, ease, onComplete });
    else obj.setPosition(x, y);
  }

  private look(pose: Pose): void {
    this.figure?.setTexture(playerTexture(this.facing, pose));
  }

  private turn(dir: Direction): void {
    this.facing = dir === 'up' || dir === 'down' ? dir : 'side';
    this.figure?.setFlipX(dir === 'left');
  }

  /** Puts the figure back to its resting position, dropping any unfinished hop or bump. */
  private settle(): void {
    if (!this.figure) return;
    this.tweens.killTweensOf(this.figure);
    this.figure.setPosition(0, this.cell / 2).setScale(1);
  }

  private walk(dir: Direction, ms: number, pushing: boolean): void {
    this.turn(dir);
    this.settle();
    this.foot = this.foot === 'left' ? 'right' : 'left';
    this.look(this.foot);
    // Stays in the stride a little longer than the move, so quick steps join into a walk.
    this.tweens.add({
      targets: this.figure,
      // Pushing leans into the crate, walking hops.
      ...(reducedMotion()
        ? { alpha: 1 }
        : pushing
          ? { scaleY: 0.9, yoyo: true }
          : { y: this.cell / 2 - this.cell * 0.09, yoyo: true }),
      duration: ms / 2,
      ease: 'Sine.easeOut',
      completeDelay: 40,
      onComplete: () => this.look('stand'),
    });
  }

  /** The board cell at a point on the page, or null outside the level's rectangle. */
  cellAt(x: number, y: number): number | null {
    if (!this.state || !this.cell) return null;
    const { width, height } = this.state.level;
    const col = Math.floor((x - this.originX) / this.cell);
    const row = Math.floor((y - this.originY) / this.cell);
    return col >= 0 && col < width && row >= 0 && row < height ? row * width + col : null;
  }

  /** Lights up the cell the player is walking to. */
  mark(index: number): void {
    if (!this.ready) return;
    const { x, y } = this.toScreen(index);
    const glow = this.add.image(x, y, EFFECT.glow).setDepth(DEPTH.effects);
    this.shown.push(glow);
    this.tweens.add({
      targets: glow,
      alpha: { from: 0.55, to: 0 },
      ...(reducedMotion() ? {} : { scale: { from: 0.55, to: 1 } }),
      duration: 450,
      ease: 'Quad.easeOut',
      onComplete: () => this.discard(glow),
    });
  }

  /** Marks a crate and the way to push it. */
  showHint(crate: number, dir: Direction): void {
    this.clearHint();
    this.hint = { crate, dir };
    this.drawHint();
  }

  private clearHint(): void {
    this.hint = null;
    for (const obj of this.hintObjects) {
      this.tweens.killTweensOf(obj);
      this.discard(obj);
    }
    this.hintObjects = [];
  }

  private drawHint(): void {
    if (!this.hint || !this.ready || !this.state) return;
    const { crate, dir } = this.hint;
    const from = this.toScreen(crate);
    const to = this.toScreen(crate + offset(this.state.level, dir));
    const { x, y } = STEP[dir];
    const ring = this.add.image(from.x, from.y, EFFECT.ring).setDepth(DEPTH.hint).setScale(0.6);
    const arrow = this.add.image(to.x, to.y, EFFECT.arrow).setDepth(DEPTH.hint);
    arrow.setRotation(Math.atan2(y, x));
    this.hintObjects = [ring, arrow];
    this.shown.push(ring, arrow);
    if (reducedMotion()) return;
    const pulse = { duration: 480, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' };
    this.tweens.add({ targets: ring, scale: 0.7, ...pulse });
    this.tweens.add({
      targets: arrow,
      x: to.x + x * this.cell * 0.14,
      y: to.y + y * this.cell * 0.14,
      ...pulse,
    });
  }

  /** The player shakes their head: that cell cannot be reached. A tapped crate trembles. */
  refuse(index: number): void {
    const { figure } = this;
    if (!figure || reducedMotion()) return;
    this.settle();
    this.turn('down');
    this.look('stand');
    this.tweens.add({
      targets: figure,
      x: { from: -this.cell * 0.07, to: this.cell * 0.07 },
      duration: 55,
      yoyo: true,
      repeat: 1,
      onComplete: () => this.settle(),
    });
    this.tremble(index, 1, 0);
  }

  private discard(obj: Phaser.GameObjects.GameObject): void {
    this.shown = this.shown.filter((o) => o !== obj);
    obj.destroy();
  }

  private bump(dir: Direction, crateCell: number | null): void {
    const { figure } = this;
    if (!figure) return;
    this.turn(dir);
    this.settle();
    this.look('stand');
    if (reducedMotion()) return;
    const { x, y } = STEP[dir];
    const reach = this.cell * 0.12;
    this.tweens.add({
      targets: figure,
      x: x * reach,
      y: this.cell / 2 + y * reach,
      duration: 55,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
    if (crateCell !== null) this.tremble(crateCell, x, y);
  }

  /** A crate that stays put shivers along the given direction. */
  private tremble(cell: number, x: number, y: number): void {
    const crate = this.crates.find((c) => c.at === cell);
    // Leave a crate alone that is still arriving, or its landing would be lost.
    if (!crate || this.tweens.isTweening(crate.sprite)) return;
    const home = this.toScreen(crate.at);
    this.tweens.add({
      targets: crate.sprite,
      x: home.x + x * this.cell * 0.04,
      y: home.y + y * this.cell * 0.04,
      delay: 40,
      duration: 40,
      yoyo: true,
      repeat: 1,
    });
  }

  /** A crate arrives on its goal: it lights up, pops, and sends out a ring and sparks. */
  private land(crate: Crate): void {
    crate.sprite.setTexture(TEXTURE.crateDone);
    if (reducedMotion()) return;
    const { x, y } = crate.sprite;
    this.tweens.add({
      targets: crate.sprite,
      scale: { from: 1.18, to: 1 },
      duration: 320,
      ease: 'Back.easeOut',
    });
    const ring = this.add.image(x, y, EFFECT.ring).setDepth(DEPTH.effects).setScale(0.4);
    this.shown.push(ring);
    this.tweens.add({
      targets: ring,
      scale: 1.1,
      alpha: { from: 0.9, to: 0 },
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => this.discard(ring),
    });
    this.sparks?.explode(18, x, y);
  }

  /** The solved board: light runs out from the last crate, crates hop, the player cheers. */
  private celebrate(last: Crate): void {
    const { state, figure } = this;
    if (!state || !figure) return;
    this.settle();
    this.turn('down');
    this.look('cheer');
    if (reducedMotion()) return;

    const { width } = state.level;
    const distance = (at: number) => {
      const dx = (at % width) - (last.at % width);
      const dy = Math.floor(at / width) - Math.floor(last.at / width);
      return Math.hypot(dx, dy);
    };
    const inside = playableCells(state.level);
    for (const at of [...inside, ...visibleWalls(state.level, inside)]) {
      const { x, y } = this.toScreen(at);
      const glow = this.add.image(x, y, EFFECT.glow).setDepth(DEPTH.effects).setAlpha(0);
      this.shown.push(glow);
      this.tweens.add({
        targets: glow,
        alpha: { from: 0, to: 0.55 },
        scale: { from: 0.6, to: 1 },
        delay: distance(at) * WAVE_STEP_MS,
        duration: WAVE_MS / 2,
        yoyo: true,
        ease: 'Sine.easeOut',
        onComplete: () => glow.setVisible(false),
      });
    }

    const order = [...this.crates].sort((a, b) => distance(a.at) - distance(b.at));
    order.forEach(({ sprite, at }, i) => {
      this.tweens.add({
        targets: sprite,
        y: this.toScreen(at).y - this.cell * 0.3,
        delay: 380 + i * 110,
        duration: 150,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    });
    this.tweens.add({
      targets: figure,
      y: this.cell / 2 - this.cell * 0.32,
      delay: 120,
      duration: 170,
      yoyo: true,
      repeat: 3,
      repeatDelay: 40,
      ease: 'Quad.easeOut',
    });
  }

  /** Dust from under both sides of a pushed crate as it scrapes off its cell. */
  private kickDust(from: number, dir: Direction): void {
    if (!this.dust || reducedMotion()) return;
    const { x, y } = this.toScreen(from);
    const across = STEP[dir].x === 0;
    const half = this.cell / 2;
    for (const side of [-1, 1]) {
      for (const along of [-0.6, 0.1, 0.8]) {
        const [dx, dy] = across ? [side, along * STEP[dir].y] : [along * STEP[dir].x, side];
        this.dust.explode(1, x + dx * half, y + dy * half);
      }
    }
  }

  private blink(): void {
    const { figure } = this;
    if (!figure || reducedMotion() || this.tweens.isTweening(figure)) return;
    this.look('blink');
    this.time.delayedCall(BLINK_MS, () => {
      // A step may have started, or the level may have been redrawn, in the meantime.
      if (this.figure === figure && !this.tweens.isTweening(figure)) this.look('stand');
    });
  }

  /** Center of a cell. */
  private toScreen(index: number): { x: number; y: number } {
    const { width } = this.state!.level;
    const x = index % width;
    const y = (index - x) / width;
    return {
      x: this.originX + (x + 0.5) * this.cell,
      y: this.originY + (y + 0.5) * this.cell,
    };
  }

  private rebuild(): void {
    // Before destroying: a finished tween would otherwise touch a destroyed object.
    this.tweens.killAll();
    for (const obj of this.shown) obj.destroy();
    this.shown = [];
    this.crates = [];
    this.player = null;
    this.figure = null;
    this.dust = null;
    this.sparks = null;
    this.hintObjects = [];
    const state = this.state;
    if (!state) return;

    const { width, height, goals } = state.level;
    const viewW = this.scale.width;
    const viewH = this.scale.height;
    const dpr = window.devicePixelRatio || 1;
    let cell = Math.floor(Math.min(viewW / width, viewH / height, 72 * dpr));
    // Multiples of 10 keep the 10-unit pixel figure and the cell centers on whole pixels.
    if (cell >= 20) cell -= cell % 10;
    this.cell = Math.max(cell, 4);
    this.originX = Math.floor((viewW - width * this.cell) / 2);
    this.originY = Math.floor((viewH - height * this.cell) / 2);
    createTextures(this, this.cell, this.colors, this.style);

    const add = (key: string, index: number) => {
      const { x, y } = this.toScreen(index);
      const img = this.add.image(x, y, key);
      this.shown.push(img);
      return img;
    };

    const inside = playableCells(state.level);
    for (const i of visibleWalls(state.level, inside)) add(TEXTURE.wall, i);
    for (const i of inside) add(TEXTURE.floor, i);
    for (const g of goals) add(TEXTURE.goal, g);
    this.dust = this.add.particles(0, 0, EFFECT.dust, {
      emitting: false,
      speed: { min: this.cell * 0.2, max: this.cell * 0.8 },
      lifespan: { min: 260, max: 460 },
      scale: { start: 1.1, end: 0.3 },
      alpha: { start: 1, end: 0 },
    });
    this.sparks = this.add.particles(0, 0, EFFECT.spark, {
      emitting: false,
      speed: { min: this.cell * 2, max: this.cell * 4.5 },
      lifespan: { min: 320, max: 620 },
      scale: { start: 1, end: 0 },
      gravityY: this.cell * 5,
    });
    this.dust.setDepth(DEPTH.effects);
    this.sparks.setDepth(DEPTH.effects);
    this.shown.push(this.dust, this.sparks);
    for (const at of state.position.crates) {
      const sprite = add(goals.includes(at) ? TEXTURE.crateDone : TEXTURE.crate, at);
      sprite.setDepth(DEPTH.crates);
      this.crates.push({ sprite, at });
    }
    const { x, y } = this.toScreen(state.position.player);
    // Anchored at the feet, so the figure squashes towards the floor.
    this.figure = this.add.image(0, this.cell / 2, playerTexture('down', 'stand'));
    this.figure.setOrigin(0.5, 1);
    this.look('stand');
    this.player = this.add.container(x, y, this.figure);
    this.player.setDepth(DEPTH.player);
    this.shown.push(this.player);
    this.drawHint();
  }
}

/**
 * Phaser canvas that only draws the board. All input and UI live in the DOM.
 * The canvas renders at device resolution so tiles stay sharp on phones.
 */
export class BoardView {
  private readonly game: Phaser.Game;
  private readonly scene: BoardScene;
  private readonly observer: ResizeObserver;

  constructor(parent: HTMLElement, colors: BoardColors, style: StyleId) {
    this.scene = new BoardScene(colors, style);
    const dpr = window.devicePixelRatio || 1;
    const size = () => ({
      w: Math.max(1, Math.round(parent.clientWidth * dpr)),
      h: Math.max(1, Math.round(parent.clientHeight * dpr)),
    });
    const { w, h } = size();
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent,
      transparent: true,
      banner: false,
      roundPixels: true,
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      // Sound goes through the platform layer, so menus have it before Phaser starts.
      audio: { noAudio: true },
      scale: { mode: Phaser.Scale.NONE, width: w, height: h, zoom: 1 / dpr },
      scene: this.scene,
    });
    this.observer = new ResizeObserver(() => {
      const next = size();
      this.game.scale.resize(next.w, next.h);
    });
    this.observer.observe(parent);
  }

  show(state: GameState): void {
    this.scene.show(state);
  }

  sync(state: GameState, events: readonly GameEvent[], pace?: number): void {
    this.scene.sync(state, events, pace);
  }

  /** The board cell at a point in the browser window, or null. */
  cellAt(clientX: number, clientY: number): number | null {
    const { canvas } = this.game;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    return this.scene.cellAt((clientX - rect.left) * scale, (clientY - rect.top) * scale);
  }

  mark(cell: number): void {
    this.scene.mark(cell);
  }

  showHint(crate: number, dir: Direction): void {
    this.scene.showHint(crate, dir);
  }

  refuse(cell: number): void {
    this.scene.refuse(cell);
  }

  setLook(colors: BoardColors, style: StyleId): void {
    this.scene.setLook(colors, style);
  }
}
