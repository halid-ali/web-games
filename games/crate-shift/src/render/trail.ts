import type { Vector3 } from 'three';

/** One step of the worker, and of the crate in front of him when he pushes. */
export interface Step<C> {
  readonly from: Vector3;
  readonly to: Vector3;
  readonly ms: number;
  readonly crate?: { readonly crate: C; readonly from: Vector3; readonly to: Vector3 };
  readonly onArrive?: () => void;
  /** Undo: he walks backwards and keeps looking the same way. */
  readonly back?: boolean;
}

/**
 * Steps still to be shown. The game state is always ahead of the picture; when several
 * steps wait, they run faster. That way input never waits for the animation, and the
 * worker still goes through every cell instead of cutting corners through walls.
 */
export class Trail<C> {
  private steps: Step<C>[] = [];
  private progress = 0;

  get current(): Step<C> | null {
    return this.steps[0] ?? null;
  }

  /** How far the current step has come, from 0 to 1. */
  get part(): number {
    return this.progress;
  }

  get length(): number {
    return this.steps.length;
  }

  /** True while a waiting step still moves this crate. */
  has(crate: C): boolean {
    return this.steps.some((step) => step.crate?.crate === crate);
  }

  push(step: Step<C>): void {
    this.steps.push(step);
  }

  /** Moves on by some milliseconds. Returns the distance walked in cells. */
  advance(ms: number): number {
    let left = ms;
    let walked = 0;
    while (this.steps.length && left > 0) {
      const step = this.steps[0]!;
      const speed = (1 + (this.steps.length - 1) * 0.9) / step.ms;
      const part = Math.min(1 - this.progress, left * speed);
      this.progress += part;
      walked += part;
      left -= part / speed;
      if (this.progress < 1 - 1e-6) break;
      this.steps.shift();
      this.progress = 0;
      step.onArrive?.();
    }
    return walked;
  }

  /** Drops everything without arriving. */
  clear(): void {
    this.steps = [];
    this.progress = 0;
  }
}
