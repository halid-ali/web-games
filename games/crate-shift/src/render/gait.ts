/**
 * Faster feet would only blur, so he takes longer strides instead. A bit below the shortest
 * step of a walk, which leaves room to catch up after a late picture.
 */
export const FASTEST_FOOT_MS = 100;

/** The feet of the worker while he walks, and the moments when one of them lands. */
export class Gait {
  /** Grows by pi with every footstep. The feet pass each other at whole multiples of pi. */
  phase = 0;

  /** Moves the feet along with the way he went, in cells. Returns whether one landed. */
  advance(cells: number, ms: number): boolean {
    const before = this.landings;
    this.phase += Math.min(cells, ms / FASTEST_FOOT_MS) * Math.PI;
    return this.landings > before;
  }

  /** Puts the feet side by side while he stands, so that every walk begins the same way. */
  rest(): void {
    this.phase = Math.round(this.phase / Math.PI) * Math.PI;
  }

  /** A leg is furthest forward, and its foot lands, halfway between two passings. */
  private get landings(): number {
    return Math.floor(this.phase / Math.PI + 0.5);
  }
}
