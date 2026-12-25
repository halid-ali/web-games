import { Box3, MathUtils, Plane, Ray, Vector2, Vector3, type PerspectiveCamera } from 'three';
import type { Plan } from './plan.ts';

/** Height of the walls and crates, shared by the models and by tapping. */
export const WALL_HEIGHT = 0.36;
export const CRATE_SIZE = 0.8;
/** From the middle of a goal to the edge of its mark. A crate on it hides the whole mark. */
export const GOAL_REACH = 0.3;
/** The camera looks down at this angle: steep enough to see behind walls. */
export const ANGLE = MathUtils.degToRad(58);
/** Share of the picture the board may fill. */
const FILL = 0.96;

/** How far away the camera is, and the point it looks at, along its own depth. */
interface Shot {
  readonly distance: number;
  readonly target: number;
}

/**
 * A picture that is bigger than the space of the board: its size, and where that space begins in
 * it. In CSS pixels.
 */
export interface Outlook {
  readonly width: number;
  readonly height: number;
  readonly left: number;
  readonly top: number;
}

/** Shots are worked out for every so many degrees; the ones between are blended. */
const SHOTS_PER_QUARTER = 6;
const QUARTER = Math.PI / 2;

/** Keeps the whole board in the picture and centered, for any screen shape and direction. */
export class View {
  private plan: Pick<Plan, 'width' | 'height'> = { width: 1, height: 1 };
  private share = 1;
  /** From the front to one side. All other directions see a mirror image of these. */
  private shots: (Shot | undefined)[] = [];
  private outlook: { readonly space: Vector2; readonly picture: Outlook } | null = null;

  constructor(readonly camera: PerspectiveCamera) {}

  /** `share` is how much of the width the board may use; the rest stays empty. */
  fit(plan: Pick<Plan, 'width' | 'height'>, aspect: number, share = 1): void {
    this.plan = plan;
    this.share = share;
    this.camera.aspect = aspect;
    this.shots = [];
    this.place();
  }

  /** Shows more than the space of the board, which has this size. The board stays where it is. */
  widen(width: number, height: number, picture: Outlook | null): void {
    this.outlook = picture && { space: new Vector2(width, height), picture };
    this.place();
  }

  /**
   * Puts the camera in its place. `spin` is how far the player has turned the board; `sway`
   * and `tilt` are small angles for a sense of depth.
   */
  place(spin = 0, sway = 0, tilt = 0): void {
    // The board is measured in its own space.
    if (this.camera.view?.enabled) this.camera.clearViewOffset();
    const half = ((spin % Math.PI) + Math.PI) % Math.PI;
    const part = (Math.min(half, Math.PI - half) / QUARTER) * SHOTS_PER_QUARTER;
    const before = Math.floor(part);
    const a = this.shot(before);
    const b = part > before ? this.shot(before + 1) : a;
    const mix = part - before;
    this.aim(spin, sway, tilt, {
      distance: MathUtils.lerp(a.distance, b.distance, mix),
      target: MathUtils.lerp(a.target, b.target, mix),
    });
    if (!this.outlook) return;
    const { space, picture } = this.outlook;
    const { width, height, left, top } = picture;
    this.camera.setViewOffset(space.x, space.y, -left, -top, width, height);
  }

  private aim(spin: number, sway: number, tilt: number, { distance, target }: Shot): void {
    const angle = ANGLE + tilt;
    const flat = Math.cos(angle) * distance;
    const [x, z] = [Math.sin(spin) * target, Math.cos(spin) * target];
    this.camera.position.set(
      Math.sin(spin + sway) * flat + x,
      Math.sin(angle) * distance,
      Math.cos(spin + sway) * flat + z,
    );
    this.camera.lookAt(x, 0, z);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
  }

  /** Worked out when it is needed first: most players look from the front most of the time. */
  private shot(index: number): Shot {
    return (this.shots[index] ??= this.findShot((index / SHOTS_PER_QUARTER) * QUARTER));
  }

  private findShot(spin: number): Shot {
    let near = 2;
    let far = 200;
    let best: Shot = { distance: far, target: 0 };
    for (let i = 0; i < 28; i++) {
      const distance = (near + far) / 2;
      let target = 0;
      this.aim(spin, 0, 0, { distance, target });
      let span = this.measure(this.plan);
      // Nearer rows look bigger, so the middle of the board is not the middle of the picture.
      for (let j = 0; j < 5; j++) {
        target -= ((span.low + span.high) / 2) * distance * 0.23;
        this.aim(spin, 0, 0, { distance, target });
        span = this.measure(this.plan);
      }
      if (span.side > FILL * this.share || span.high - span.low > FILL * 2) {
        near = distance;
      } else {
        far = distance;
        best = { distance, target };
      }
    }
    return best;
  }

  private measure({ width, height }: Pick<Plan, 'width' | 'height'>) {
    const p = new Vector3();
    let side = 0;
    let low = Infinity;
    let high = -Infinity;
    for (const x of [-width / 2, width / 2]) {
      for (const y of [-0.62, WALL_HEIGHT + 0.1]) {
        for (const z of [-height / 2, height / 2]) {
          p.set(x, y, z).project(this.camera);
          side = Math.max(side, Math.abs(p.x));
          low = Math.min(low, p.y);
          high = Math.max(high, p.y);
        }
      }
    }
    return { side, low, high };
  }
}

const FLOOR = new Plane(new Vector3(0, 1, 0), 0);

/**
 * The cell under a point of the picture, from -1 to 1 in both directions. Crates and walls
 * are hit where they are seen, not where the floor behind them would be.
 */
export function pickCell(
  camera: PerspectiveCamera,
  point: Vector2,
  plan: Plan,
  crates: readonly { readonly x: number; readonly z: number; readonly index: number }[],
): number | null {
  const near = new Vector3(point.x, point.y, -1).unproject(camera);
  const ray = new Ray(camera.position.clone(), near.sub(camera.position).normalize());
  const hit = new Vector3();
  let best: number | null = null;
  let distance = Infinity;
  const test = (x: number, z: number, half: number, height: number, index: number) => {
    const box = new Box3(
      new Vector3(x - half, 0, z - half),
      new Vector3(x + half, height, z + half),
    );
    if (!ray.intersectBox(box, hit)) return;
    const d = hit.distanceTo(camera.position);
    if (d < distance) [best, distance] = [index, d];
  };
  for (const c of crates) test(c.x, c.z, CRATE_SIZE / 2, CRATE_SIZE, c.index);
  for (const w of plan.walls) test(w.x, w.z, 0.5, WALL_HEIGHT, w.index);
  if (best !== null) return best;
  if (!ray.intersectPlane(FLOOR, hit)) return null;
  const col = Math.round(hit.x + (plan.width - 1) / 2);
  const row = Math.round(hit.z + (plan.height - 1) / 2);
  const inside = col >= 0 && col < plan.width && row >= 0 && row < plan.height;
  return inside ? row * plan.width + col : null;
}
