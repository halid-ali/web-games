import Phaser from 'phaser';
import type { GameState } from '../logic/index.ts';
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

  constructor() {
    super('board');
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

    const { width, height, walls, goals } = state.level;
    const viewW = this.scale.width;
    const viewH = this.scale.height;
    const dpr = window.devicePixelRatio || 1;
    let cell = Math.floor(Math.min(viewW / width, viewH / height, 72 * dpr));
    // Multiples of 10 keep the 10-unit pixel figure on whole device pixels.
    if (cell >= 20) cell -= cell % 10;
    this.cell = Math.max(cell, 4);
    this.originX = Math.floor((viewW - width * this.cell) / 2);
    this.originY = Math.floor((viewH - height * this.cell) / 2);
    createTextures(this, this.cell);

    const add = (key: string, index: number) => {
      const { x, y } = this.toScreen(index);
      const img = this.add.image(x, y, key).setOrigin(0, 0);
      this.shown.push(img);
      return img;
    };

    const inside = playableCells(state);
    for (let i = 0; i < walls.length; i++) {
      if (walls[i]) {
        if (touchesPlayable(i, width, height, inside)) add(TEXTURE.wall, i);
      } else if (inside.has(i)) {
        add(TEXTURE.floor, i);
      }
    }
    for (const g of goals) add(TEXTURE.goal, g);
    for (const at of state.position.crates) {
      const sprite = add(goals.includes(at) ? TEXTURE.crateDone : TEXTURE.crate, at);
      this.crates.push({ sprite, at });
    }
    this.player = add(TEXTURE.player, state.position.player);
  }
}

/** Floor cells the player can reach when crates are ignored. */
function playableCells(state: GameState): Set<number> {
  const { width, walls } = state.level;
  const seen = new Set([state.level.player]);
  const stack = [state.level.player];
  while (stack.length) {
    const i = stack.pop()!;
    for (const n of [i - 1, i + 1, i - width, i + width]) {
      if (!walls[n] && !seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return seen;
}

/** Only draw walls next to the playable area (including diagonals), not the empty outside. */
function touchesPlayable(i: number, width: number, height: number, inside: Set<number>): boolean {
  const x = i % width;
  const y = (i - x) / width;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < width && ny < height && inside.has(ny * width + nx))
        return true;
    }
  }
  return false;
}

/**
 * Phaser canvas that only draws the board. All input and UI live in the DOM.
 * The canvas renders at device resolution so tiles stay sharp on phones.
 */
export class BoardView {
  private readonly game: Phaser.Game;
  private readonly scene = new BoardScene();
  private readonly observer: ResizeObserver;

  constructor(parent: HTMLElement) {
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
}
