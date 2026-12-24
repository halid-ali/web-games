import type { Theme } from '../theme.ts';
import type { Plan } from './plan.ts';
import type { Sculpture, Triple } from './sculpture.ts';

/** Sculptures with different surfaces; each one becomes a single mesh. */
export interface Surfaces {
  readonly matte: Sculpture;
  /** Lit from inside: goals and crystals. */
  readonly glow: Sculpture;
  /** Smooth and shiny. */
  readonly ice: Sculpture;
}

/** Where the parts of the worker are attached. Limbs hang down from their joint. */
export interface WorkerParts {
  readonly torso: Sculpture;
  readonly head: Sculpture;
  readonly helmet: Sculpture;
  readonly eyes: readonly [Sculpture, Sculpture];
  readonly arms: readonly [Sculpture, Sculpture];
  readonly forearms: readonly [Sculpture, Sculpture];
  readonly legs: readonly [Sculpture, Sculpture];
  readonly shins: readonly [Sculpture, Sculpture];
  /** The glass of the lamp on his helmet. It shines by itself. */
  readonly lamp: Sculpture;
}

/** Where the joints of the worker are. Each style has its own proportions. */
export interface WorkerRig {
  /** Height of the hips above the floor. */
  readonly hip: number;
  /** Height and depth of the neck above the hips. */
  readonly neck: readonly [number, number];
  /** Sideways and up, from the hips. */
  readonly shoulder: readonly [number, number];
  /** Below the shoulder. */
  readonly elbow: number;
  readonly hipWidth: number;
  /** Below the hips. */
  readonly knee: number;
  /** The helmet on the head; tilted back it leaves the face open. */
  readonly helmet: { readonly y: number; readonly z: number; readonly tilt: number };
  /** The right eye, from the neck. */
  readonly eye: Triple;
  /** How far the arms hang away from the body. */
  readonly arms: number;
}

/** One way to build the scene out of shapes. */
export interface Builder {
  ground(plan: Plan, theme: Theme, out: Surfaces): void;
  crate(theme: Theme, done: boolean, out: Sculpture): void;
  readonly rig: WorkerRig;
  worker(theme: Theme, out: WorkerParts): void;
}
