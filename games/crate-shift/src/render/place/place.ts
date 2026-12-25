import type { Color, Vector3 } from 'three';
import type { Plan } from '../plan.ts';
import type { Triple } from '../sculpture.ts';
import type { Part } from './parts.ts';

/** The height of the ground, right below the lowest stones of a board that lies on it. */
export const GROUND = -0.6;

export interface Item {
  readonly parts: readonly Part[];
  readonly x: number;
  readonly z: number;
  readonly scale: number;
  readonly turn: number;
}

export interface Lamp {
  readonly x: number;
  readonly z: number;
  /** Above the ground. */
  readonly height: number;
  /** How far its light falls, in cells. */
  readonly reach: number;
  readonly power: number;
}

/** A painted line on the floor: its middle and its size. */
export interface Stripe {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly opacity: number;
}

/** A few small lights, the only things that move. */
export interface Glints {
  readonly places: readonly Triple[];
  readonly color: string;
  readonly size: number;
  /** How far each one drifts, in cells. */
  readonly drift: number;
  /** How often they light up. */
  readonly pace: number;
}

/** What lies around the board. It is the same every time a level is opened. */
export interface Place {
  /** How far the ground runs. */
  readonly radius: number;
  readonly ground: readonly [string, string];
  /** Close to the board. */
  readonly worn: string;
  /** What the distance fades into. */
  readonly haze: string;
  readonly lampColor: string;
  readonly stripeColor: string;
  readonly items: readonly Item[];
  readonly lamps: readonly Lamp[];
  readonly stripes: readonly Stripe[];
  readonly glints: Glints;
}

type Size = Pick<Plan, 'width' | 'height'>;

/** Distance from the edge of the board; negative on it. */
export function gapTo({ width, height }: Size, x: number, z: number): number {
  const [dx, dz] = [Math.abs(x) - width / 2, Math.abs(z) - height / 2];
  return dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz);
}

/**
 * How strongly the lamps light a corner. The light is painted onto the shapes: real lamps would
 * cost time in every picture, and a phone can only take a few of them.
 */
export function lightAt(lamps: readonly Lamp[], at: Vector3, normal: Vector3): number {
  let light = 0;
  for (const { x, z, height, reach, power } of lamps) {
    const [dx, dz] = [x - at.x, z - at.z];
    // Asked for every corner of the ground, and almost all lamps are far away.
    if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
    const dy = GROUND + height - at.y;
    const far = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (far >= reach) continue;
    const toward = (dx * normal.x + dy * normal.y + dz * normal.z) / Math.max(far, 0.2);
    light += power * (1 - far / reach) ** 1.6 * (0.45 + 0.55 * Math.max(0, toward));
  }
  return Math.min(light, 1.5);
}

export function lightUp(color: Color, lamp: Color, light: number): void {
  const lit = (part: number, tint: number) =>
    part * (1 + light * 3.4 * tint) + light * 0.075 * tint;
  color.setRGB(lit(color.r, lamp.r), lit(color.g, lamp.g), lit(color.b, lamp.b));
}
