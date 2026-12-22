import { Box3, MathUtils, Plane, Ray, Vector2, Vector3, type PerspectiveCamera } from 'three';
import type { Plan } from './plan.ts';

/** Height of the walls and crates, shared by the models and by tapping. */
export const WALL_HEIGHT = 0.36;
export const CRATE_SIZE = 0.8;
/** The camera looks down at this angle: steep enough to see behind walls. */
const ANGLE = MathUtils.degToRad(58);
/** Share of the picture the board may fill. */
const FILL = 0.96;

/** Keeps the whole board in the picture and centered, for any screen shape. */
export class View {
  private distance = 20;
  /** The point the camera looks at, along the board's depth. */
  private target = 0;

  constructor(readonly camera: PerspectiveCamera) {}

  fit(plan: Pick<Plan, 'width' | 'height'>, aspect: number): void {
    this.camera.aspect = aspect;
    let near = 2;
    let far = 200;
    for (let i = 0; i < 28; i++) {
      this.distance = (near + far) / 2;
      this.target = 0;
      this.place();
      let span = this.measure(plan);
      // Nearer rows look bigger, so the middle of the board is not the middle of the picture.
      for (let j = 0; j < 5; j++) {
        this.target -= ((span.low + span.high) / 2) * this.distance * 0.23;
        this.place();
        span = this.measure(plan);
      }
      if (span.side > FILL || span.high - span.low > FILL * 2) near = this.distance;
      else far = this.distance;
    }
    this.distance = far;
    this.place();
  }

  /** Puts the camera in its place, turned by small angles for a sense of depth. */
  place(turn = 0, tilt = 0): void {
    const angle = ANGLE + tilt;
    const flat = Math.cos(angle) * this.distance;
    this.camera.position.set(
      Math.sin(turn) * flat,
      Math.sin(angle) * this.distance,
      Math.cos(turn) * flat + this.target,
    );
    this.camera.lookAt(0, 0, this.target);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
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
