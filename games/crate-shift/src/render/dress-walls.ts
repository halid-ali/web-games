import type { StyleId } from '../styles.ts';
import type { Decor, Theme } from '../theme.ts';
import type { Surfaces } from './builder.ts';
import { plantFlowers } from './flowers.ts';
import { letItSnow } from './frost.ts';
import { hangLanterns } from './lanterns.ts';
import type { Plan } from './plan.ts';
import { growForest } from './undergrowth.ts';

type Dress = (plan: Plan, theme: Theme, style: StyleId, out: Surfaces) => void;

const DRESSES: Readonly<Record<Decor, Dress | null>> = {
  lanterns: hangLanterns,
  diggings: hangLanterns,
  flowers: plantFlowers,
  undergrowth: growForest,
  frost: letItSnow,
  // Brick walls bring their own things, see hall.ts.
  barrels: null,
};

/**
 * Puts the things of a theme on its walls, once the walls themselves are built: whatever grows
 * on the stones needs them.
 */
export const dressWalls: Dress = (plan, theme, style, out) =>
  DRESSES[theme.scene.decor]?.(plan, theme, style, out);
