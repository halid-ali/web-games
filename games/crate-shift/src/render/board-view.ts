import Phaser from 'phaser';
import { playableCells, visibleWalls, type GameState } from '../logic/index.ts';
import type { StyleId } from '../sprites.ts';
import type { BoardColors } from '../theme.ts';
import { createTextures, TEXTURE } from './textures.ts';

const MOVE_MS = 90;

class BoardScene extends Phaser.Scene {
  private state: GameState | null = null;
  private ready = false;
  private cell = 0;
  private originX = 0;
  private originY = 0;
  private player: Phaser.GameObjects.Image | null = null;
  /** Crate sprites with the cell each one is drawn on. */
  private crates: { sprite: Phaser.GameObjects.Image; at: number }[] = [];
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
    this.rebuild();
  }

  /** Draws a new level from scratch. */
  show(state: GameState): void {
    this.state = state;
    if (this.ready) this.rebuild();
  }

  /** Animates from the current picture to the given state. */
  sync(state: GameState): void {
    const previous = this.state;
    this.state = state;
    if (!this.ready || !this.player || !previous || previous.level !== state.level) {
      this.rebuild();
      return;
    }
    const { width } = state.level;
    const animate = (obj: Phaser.GameObjects.Image, index: number, tween: boolean) => {
      const { x, y } = this.toScreen(index);
      this.tweens.killTweensOf(obj);
      if (tween) this.tweens.add({ targets: obj, x, y, duration: MOVE_MS, ease: 'Quad.easeOut' });
      else obj.setPosition(x, y);
    };

    const next = state.position.crates;
    const gone = this.crates.filter((c) => !next.includes(c.at));
    const added = next.filter((i) => !this.crates.some((c) => c.at === i));
    if (gone.length === 1 && added.length === 1) {
      gone[0]!.at = added[0]!;
      animate(gone[0]!.sprite, added[0]!, true);
    } else if (gone.length) {
      // Several crates changed at once (restart): place them without animation.
      this.crates.forEach((c, i) => {
        c.at = next[i]!;
        animate(c.sprite, c.at, false);
      });
    }
    for (const c of this.crates) {
      c.sprite.setTexture(state.level.goals.includes(c.at) ? TEXTURE.crateDone : TEXTURE.crate);
    }

    const from = previous.position.player;
    const to = state.position.player;
    const step = Math.abs(to - from) === 1 || Math.abs(to - from) === width;
    animate(this.player, to, step);
  }

  private toScreen(index: number): { x: number; y: number } {
    const { width } = this.state!.level;
    const x = index % width;
    const y = (index - x) / width;
    return { x: this.originX + x * this.cell, y: this.originY + y * this.cell };
  }

  private rebuild(): void {
    for (const obj of this.shown) obj.destroy();
    this.shown = [];
    this.crates = [];
    this.player = null;
    const state = this.state;
    if (!state) return;

    const { width, height, goals } = state.level;
    const viewW = this.scale.width;
    const viewH = this.scale.height;
    const dpr = window.devicePixelRatio || 1;
    let cell = Math.floor(Math.min(viewW / width, viewH / height, 72 * dpr));
    // Multiples of 10 keep the 10-unit pixel figure on whole device pixels.
    if (cell >= 20) cell -= cell % 10;
    this.cell = Math.max(cell, 4);
    this.originX = Math.floor((viewW - width * this.cell) / 2);
    this.originY = Math.floor((viewH - height * this.cell) / 2);
    createTextures(this, this.cell, this.colors, this.style);

    const add = (key: string, index: number) => {
      const { x, y } = this.toScreen(index);
      const img = this.add.image(x, y, key).setOrigin(0, 0);
      this.shown.push(img);
      return img;
    };

    const inside = playableCells(state.level);
    for (const i of visibleWalls(state.level, inside)) add(TEXTURE.wall, i);
    for (const i of inside) add(TEXTURE.floor, i);
    for (const g of goals) add(TEXTURE.goal, g);
    for (const at of state.position.crates) {
      const sprite = add(goals.includes(at) ? TEXTURE.crateDone : TEXTURE.crate, at);
      this.crates.push({ sprite, at });
    }
    this.player = add(TEXTURE.player, state.position.player);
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

  sync(state: GameState): void {
    this.scene.sync(state);
  }

  setLook(colors: BoardColors, style: StyleId): void {
    this.scene.setLook(colors, style);
  }
}
