import { Color } from 'three';
import type { Rng } from '@web-games/core';

/** Between two colors, `amount` from 0 to 1. */
export function blend(from: Color | string, to: Color | string, amount: number): Color {
  return new Color(from).lerp(new Color(to), amount);
}

export function darker(color: Color | string, amount: number): Color {
  return new Color(color).multiplyScalar(1 - amount);
}

/** Lightens or darkens by `lift`, plus a random bit within `spread`. */
export function vary(color: Color | string, rng: Rng, spread: number, lift = 0): Color {
  const hsl = { h: 0, s: 0, l: 0 };
  const result = new Color(color);
  result.getHSL(hsl);
  const light = hsl.l + lift + (rng.next() - 0.5) * spread;
  return result.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, light)));
}
