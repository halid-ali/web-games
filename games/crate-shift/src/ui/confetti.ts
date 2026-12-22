import { createRng } from '@web-games/core';

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  readonly size: number;
  readonly color: string;
  /** Turning over while falling: phase and speed in radians. */
  flip: number;
  readonly flipSpeed: number;
  angle: number;
  readonly spin: number;
}

export interface ConfettiLook {
  readonly colors: readonly string[];
  /** Square pieces that do not rotate, for the pixel style. */
  readonly square: boolean;
}

/** Light gravity and strong air drag: paper floats down instead of dropping. */
const GRAVITY = 700;
const DRAG = 2.2;
const PIECES_PER_BURST = 70;
/** Longest frame to simulate; a paused tab must not make the pieces jump. */
const MAX_STEP = 1 / 30;

/**
 * Paper confetti over the whole screen, shot up from both bottom corners. It has its own
 * canvas because it falls in front of the result panel, which covers the game board.
 */
export class Confetti {
  readonly element = document.createElement('canvas');
  private readonly rng = createRng(7);
  private pieces: Piece[] = [];
  private frame = 0;
  private last = 0;
  private square = false;

  constructor() {
    this.element.className = 'confetti';
    this.element.setAttribute('aria-hidden', 'true');
    this.element.hidden = true;
  }

  burst({ colors, square }: ConfettiLook, strength = 1): void {
    this.square = square;
    const { innerWidth: w, innerHeight: h } = window;
    const between = (min: number, max: number) => min + this.rng.next() * (max - min);
    // Drag stops a piece after about speed / DRAG pixels, so this reaches the upper screen.
    const lift = h * DRAG * 1.1;
    for (let i = 0; i < PIECES_PER_BURST * strength; i++) {
      const left = i % 2 === 0;
      this.pieces.push({
        x: left ? -10 : w + 10,
        y: h * between(0.75, 1),
        vx: (left ? 1 : -1) * between(0.1, 2.1) * Math.max(w, 320),
        vy: -lift * between(0.5, 1),
        size: between(6, 11),
        color: colors[this.rng.int(0, colors.length - 1)]!,
        flip: between(0, Math.PI * 2),
        flipSpeed: between(4, 11),
        angle: between(0, Math.PI * 2),
        spin: between(-5, 5),
      });
    }
    if (this.frame) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.element.width = Math.round(w * dpr);
    this.element.height = Math.round(h * dpr);
    this.element.hidden = false;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.draw);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.pieces = [];
    this.element.hidden = true;
  }

  private readonly draw = (now: number): void => {
    const ctx = this.element.getContext('2d');
    if (!ctx) {
      this.stop();
      return;
    }
    const dt = Math.min(MAX_STEP, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const scale = this.element.width / window.innerWidth;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.element.width, this.element.height);
    const drag = Math.exp(-DRAG * dt);
    for (const p of this.pieces) {
      p.vx *= drag;
      p.vy = p.vy * drag + GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.flip += p.flipSpeed * dt;
      p.angle += p.spin * dt;
      // Seen from the side a piece of paper is thin, so it glitters while it turns over.
      const thin = Math.max(0.15, Math.abs(Math.cos(p.flip)));
      ctx.setTransform(scale, 0, 0, scale, p.x * scale, p.y * scale);
      if (!this.square) ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, (-p.size * thin) / 2, p.size, p.size * thin);
    }
    this.pieces = this.pieces.filter((p) => p.y < window.innerHeight + 20);
    if (this.pieces.length) this.frame = requestAnimationFrame(this.draw);
    else this.stop();
  };
}
