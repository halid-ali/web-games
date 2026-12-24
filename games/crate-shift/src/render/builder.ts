import type { Theme } from '../theme.ts';
import type { Plan } from './plan.ts';
import type { Sculpture } from './sculpture.ts';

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
}

/** One way to build the scene out of shapes. */
export interface Builder {
  ground(plan: Plan, theme: Theme, out: Surfaces): void;
  crate(theme: Theme, done: boolean, out: Sculpture): void;
  worker(theme: Theme, out: WorkerParts): void;
}
