import { createRng } from '@web-games/core';
import { reducedMotion } from '../motion.ts';
import type { BackdropColors } from '../theme.ts';

/** One star, dust grain, cloud or firefly. All values from 0 to 1. */
interface Spot {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly pace: number;
  readonly phase: number;
}

type Pen = CanvasRenderingContext2D;

/** Slow things need few pictures; the rest of the time belongs to the 3D board. */
const FRAME_MS = 50;
const FULL = Math.PI * 2;

function spots(count: number): Spot[] {
  const rng = createRng(9);
  return Array.from({ length: count }, () => ({
    x: rng.next(),
    y: rng.next(),
    size: rng.next(),
    pace: rng.next(),
    phase: rng.next() * FULL,
  }));
}

/** 0 to 1 and back, `speed` in radians per second. */
const pulse = (t: number, speed: number, phase: number) => 0.5 + 0.5 * Math.sin(t * speed + phase);
/** The same color, invisible. Fading to `transparent` would pass through gray. */
const clear = (color: string) => `${color}00`;
/** Keeps running values within 0 to 1. */
const wrap = (value: number) => ((value % 1) + 1) % 1;

/**
 * A quiet, living sky behind the whole game. What stands still is painted once; every
 * picture only adds the few things that move.
 */
export class Backdrop {
  readonly element = document.createElement('canvas');
  private readonly still = document.createElement('canvas');
  private readonly glow = document.createElement('canvas');
  private readonly spots = spots(70);
  private colors: BackdropColors | null = null;
  private frame = 0;
  private last = 0;
  private width = 0;
  private height = 0;

  constructor() {
    this.element.className = 'backdrop';
    this.element.setAttribute('aria-hidden', 'true');
    window.addEventListener('resize', () => this.prepare());
  }

  setColors(colors: BackdropColors): void {
    this.colors = colors;
    this.prepare();
  }

  /** Moves while a level is played. */
  start(): void {
    if (this.frame || reducedMotion()) return;
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      if (now - this.last < FRAME_MS) return;
      this.last = now;
      this.draw(now / 1000);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private prepare(): void {
    const { colors } = this;
    if (!colors) return;
    // Soft shapes do not need every pixel of a phone.
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    for (const canvas of [this.element, this.still]) {
      canvas.width = Math.round(this.width * ratio);
      canvas.height = Math.round(this.height * ratio);
      canvas.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    this.paintGlow(colors.light);
    this.paintStill(colors);
    this.draw(this.last / 1000);
  }

  /** A soft round light, painted once and stamped wherever it is needed. */
  private paintGlow(color: string): void {
    const size = 128;
    this.glow.width = this.glow.height = size;
    const pen = this.glow.getContext('2d');
    if (!pen) return;
    const light = pen.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    light.addColorStop(0, color);
    light.addColorStop(1, clear(color));
    pen.fillStyle = light;
    pen.fillRect(0, 0, size, size);
  }

  private paintStill({ kind, top, bottom, glow, shape }: BackdropColors): void {
    const pen = this.still.getContext('2d');
    if (!pen) return;
    const { width: w, height: h } = this;
    const sky = pen.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, top);
    sky.addColorStop(1, bottom);
    pen.fillStyle = sky;
    pen.fillRect(0, 0, w, h);

    if (kind === 'hall') {
      this.paintHall(pen, top, glow, shape);
      return;
    }
    const reach = Math.max(w, h) * 0.55;
    const x = kind === 'clouds' ? w * 0.12 : w * 0.8;
    const light = pen.createRadialGradient(x, h * 0.06, 0, x, h * 0.06, reach);
    light.addColorStop(0, glow);
    light.addColorStop(1, clear(glow));
    pen.globalAlpha = kind === 'clouds' ? 0.5 : 0.28;
    pen.fillStyle = light;
    pen.fillRect(0, 0, w, h);
    pen.globalAlpha = 1;
    if (kind === 'fireflies') this.paintTrees(pen, shape);
    if (kind === 'snow') this.paintHills(pen, shape);
    if (kind === 'cave') this.paintRock(pen, shape);
  }

  /** High windows, the light that falls in through them and the beams under the roof. */
  private paintHall(pen: Pen, wall: string, light: string, beams: string): void {
    const { width: w, height: h } = this;
    const step = Math.max(130, w / 6);
    const [wide, sill, tall] = [step * 0.56, h * 0.33, h * 0.2];
    const ray = pen.createLinearGradient(0, h * 0.2, 0, h);
    ray.addColorStop(0, light);
    ray.addColorStop(1, clear(light));
    for (let x = -step * 0.3; x < w + step; x += step) {
      pen.fillStyle = light;
      pen.globalAlpha = 0.16;
      pen.beginPath();
      pen.moveTo(x, sill);
      pen.arc(x + wide / 2, sill - tall + wide / 2, wide / 2, Math.PI, 0);
      pen.lineTo(x + wide, sill);
      pen.fill();
      pen.globalAlpha = 1;
      pen.strokeStyle = wall;
      pen.lineWidth = 3;
      pen.beginPath();
      for (const part of [0.25, 0.5, 0.75]) {
        pen.moveTo(x + wide * part, sill - tall);
        pen.lineTo(x + wide * part, sill);
      }
      for (const part of [0.28, 0.55]) {
        pen.moveTo(x, sill - tall * part);
        pen.lineTo(x + wide, sill - tall * part);
      }
      pen.stroke();
      pen.fillStyle = ray;
      pen.globalAlpha = 0.07;
      pen.beginPath();
      pen.moveTo(x, sill);
      pen.lineTo(x + wide, sill);
      pen.lineTo(x + step * 1.5, h);
      pen.lineTo(x + step * 0.7, h);
      pen.fill();
    }
    pen.strokeStyle = beams;
    pen.lineWidth = 5;
    pen.globalAlpha = 0.55;
    pen.beginPath();
    const [high, low] = [h * 0.02, h * 0.1];
    for (const y of [high, low]) {
      pen.moveTo(0, y);
      pen.lineTo(w, y);
    }
    for (let x = 0, up = false; x < w; x += 46, up = !up) {
      pen.moveTo(x, up ? high : low);
      pen.lineTo(x + 46, up ? low : high);
    }
    pen.stroke();
    pen.globalAlpha = 1;
  }

  /** Two rows of fir trees at the bottom, the farther one fainter. */
  private paintTrees(pen: Pen, color: string): void {
    const { width: w, height: h } = this;
    pen.fillStyle = color;
    for (const row of [0, 1]) {
      pen.globalAlpha = row ? 1 : 0.45;
      for (let i = 0; i < 12; i++) {
        const { x, size, pace } = this.spots[i + row * 12]!;
        const center = ((i + x * 0.6) * w) / 11 - 20;
        const tall = h * (0.13 + size * 0.11) * (row ? 0.75 : 1.15);
        const wide = 24 + pace * 24;
        pen.beginPath();
        pen.moveTo(center, h - tall);
        pen.lineTo(center + wide, h);
        pen.lineTo(center - wide, h);
        pen.fill();
      }
    }
    pen.globalAlpha = 1;
  }

  /** Pointed rock that hangs from the roof and grows from the ground, darker than the dark. */
  private paintRock(pen: Pen, color: string): void {
    const { width: w, height: h } = this;
    pen.fillStyle = color;
    const count = Math.max(9, Math.round(w / 90));
    for (const row of [0, 1]) {
      pen.globalAlpha = row ? 0.9 : 0.5;
      for (let i = 0; i <= count; i++) {
        const { x, size, pace } = this.spots[(i + row * 23) % this.spots.length]!;
        const center = ((i + x * 0.7 - 0.3) * w) / count;
        const wide = (w / count) * (0.5 + pace * 0.4);
        const tall = h * (0.05 + size * 0.13) * (row ? 0.8 : 1.3);
        pen.beginPath();
        pen.moveTo(center - wide, 0);
        pen.lineTo(center + wide * 0.1, tall);
        pen.lineTo(center + wide, 0);
        pen.fill();
      }
    }
    pen.globalAlpha = 1;
  }

  /** Two soft hills in the distance, the farther one fainter. */
  private paintHills(pen: Pen, color: string): void {
    const { width: w, height: h } = this;
    pen.fillStyle = color;
    for (const row of [0, 1]) {
      pen.globalAlpha = row ? 0.8 : 0.45;
      const [base, tall, shift] = row
        ? ([h * 0.66, h * 0.05, 1.1] as const)
        : ([h * 0.6, h * 0.08, 3.4] as const);
      pen.beginPath();
      pen.moveTo(0, h);
      for (let x = 0; x <= w + 20; x += 20) {
        const part = (x / Math.max(w, 700)) * FULL;
        pen.lineTo(x, base - (Math.sin(part + shift) + Math.sin(part * 2.3 + shift) * 0.4) * tall);
      }
      pen.lineTo(w + 20, h);
      pen.fill();
    }
    pen.globalAlpha = 1;
  }

  private draw(t: number): void {
    const pen = this.element.getContext('2d');
    const { colors, width: w, height: h } = this;
    if (!pen || !colors) return;
    pen.globalAlpha = 1;
    pen.drawImage(this.still, 0, 0, w, h);
    pen.fillStyle = colors.light;
    const dot = (x: number, y: number, r: number, alpha: number) => {
      pen.globalAlpha = alpha;
      pen.beginPath();
      pen.arc(x, y, r, 0, FULL);
      pen.fill();
    };
    const shine = (x: number, y: number, r: number, alpha: number) => {
      pen.globalAlpha = alpha;
      pen.drawImage(this.glow, x - r, y - r, r * 2, r * 2);
    };
    switch (colors.kind) {
      case 'stars':
        for (const s of this.spots) {
          const alpha = (0.25 + 0.55 * pulse(t, 0.4 + s.pace, s.phase)) * (0.4 + s.size * 0.6);
          dot(s.x * w, s.y * h, 0.6 + s.size * 1.3, alpha);
        }
        this.shootingStar(pen, t, colors.light);
        break;
      case 'hall':
        for (const s of this.spots) {
          const x = s.x + Math.sin(t * 0.25 + s.phase) * 0.02;
          const y = wrap(s.y - t * 0.006 * (0.4 + s.pace));
          dot(x * w, y * h, 0.8 + s.size * 1.4, 0.16 + 0.34 * s.size * pulse(t, 0.6, s.phase));
        }
        break;
      case 'clouds': {
        const span = w + 520;
        for (let i = 0; i < 5; i++) {
          const s = this.spots[i]!;
          const x = wrap(s.x + (t * (7 + s.pace * 6)) / span) * span - 260;
          const y = h * (0.06 + i * 0.21);
          shine(x - 80, y + 12, 80, 0.17);
          shine(x, y - 8, 110, 0.17);
          shine(x + 95, y + 10, 90, 0.17);
        }
        break;
      }
      case 'cave':
        for (const s of this.spots.slice(0, 40)) {
          const x = s.x + Math.sin(t * 0.2 + s.phase) * 0.015;
          const y = wrap(s.y - t * 0.004 * (0.4 + s.pace));
          dot(x * w, y * h, 0.7 + s.size * 1.2, 0.12 + 0.5 * pulse(t, 0.5 + s.pace, s.phase) ** 3);
        }
        break;
      case 'snow':
        for (const s of this.spots) {
          const x = wrap(s.x + Math.sin(t * 0.35 * (0.5 + s.pace) + s.phase) * 0.03);
          const y = wrap(s.y + t * 0.022 * (0.5 + s.pace));
          dot(x * w, y * h, 1.2 + s.size * 2, 0.45 + s.size * 0.45);
        }
        break;
      case 'fireflies':
        for (const s of this.spots.slice(0, 26)) {
          const x = (s.x + Math.sin(t * 0.17 * (0.5 + s.pace) + s.phase) * 0.05) * w;
          const y = (s.y + Math.cos(t * 0.13 + s.phase * 2) * 0.04) * h;
          const alpha = Math.max(0, Math.sin(t * (0.5 + s.pace * 0.5) + s.phase)) ** 2;
          shine(x, y, 13 + s.size * 9, alpha * 0.5);
          dot(x, y, 1.5, alpha);
        }
    }
    pen.globalAlpha = 1;
  }

  /** Crosses the sky for a second, every nine seconds. */
  private shootingStar(pen: Pen, t: number, color: string): void {
    const part = (t % 9) / 1.1;
    if (part >= 1) return;
    const x = this.width * (0.15 + part * 0.6);
    const y = this.height * (0.06 + part * 0.2);
    const tail = pen.createLinearGradient(x, y, x - 90, y - 30);
    tail.addColorStop(0, color);
    tail.addColorStop(1, clear(color));
    pen.globalAlpha = Math.sin(part * Math.PI) * 0.8;
    pen.strokeStyle = tail;
    pen.lineWidth = 1.6;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x - 90, y - 30);
    pen.stroke();
  }
}
