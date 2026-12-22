/** The two ways to build the 3D board. Independent of the color theme. */
export type StyleId = 'lowPoly' | 'voxel';
/** Picker order. */
export const STYLE_IDS: readonly StyleId[] = ['lowPoly', 'voxel'];
export const DEFAULT_STYLE: StyleId = 'lowPoly';

/** Names from before the board became 3D, still found in saved settings. */
const OLD_NAMES: Readonly<Record<string, StyleId>> = { vector: 'lowPoly', halfPixel: 'voxel' };

/** Reads a saved style; anything unknown gives the default. */
export function parseStyle(value: unknown): StyleId {
  if (typeof value !== 'string') return DEFAULT_STYLE;
  if (Object.hasOwn(OLD_NAMES, value)) return OLD_NAMES[value]!;
  return STYLE_IDS.find((id) => id === value) ?? DEFAULT_STYLE;
}
