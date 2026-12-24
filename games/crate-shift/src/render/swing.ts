/** From close by, and from right behind. In milliseconds. */
const SHORTEST_MS = 450;
const LONGEST_MS = 1300;
/** Nearer to the front than this (in radians), left and right look like left and right again. */
const NEARLY_FRONT = 0.6;

/** The way of a turned board back to the front. It starts and stops softly. */
export class Swing {
  /** The further it has to go, the longer it takes, or it would whirl around from behind. */
  readonly ms: number;
  private age = 0;

  /** `from` is between -pi and pi. */
  constructor(private readonly from: number) {
    this.ms = SHORTEST_MS + (LONGEST_MS - SHORTEST_MS) * (Math.abs(from) / Math.PI);
  }

  get done(): boolean {
    return this.age >= this.ms;
  }

  /** Moves on by some milliseconds and returns the angle that is left. */
  advance(ms: number): number {
    this.age += ms;
    return this.done ? 0 : (this.from * (1 + Math.cos((this.age / this.ms) * Math.PI))) / 2;
  }

  /** Milliseconds until the board shows its front well enough to watch a move. */
  get wait(): number {
    const start = Math.abs(this.from);
    if (start <= NEARLY_FRONT) return 0;
    const part = Math.acos((2 * NEARLY_FRONT) / start - 1) / Math.PI;
    return Math.max(0, part * this.ms - this.age);
  }
}
