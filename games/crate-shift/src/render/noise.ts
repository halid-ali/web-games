/** From 0 to 1 while the value goes from one limit to the other, gently at both ends. */
export const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
/** From 0 to 1, always the same for the same place. */
export const chance = (x: number, z: number, seed: number) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Like `chance`, but near places get similar values. */
export function mist(x: number, z: number, seed: number): number {
  const [col, row] = [Math.floor(x), Math.floor(z)];
  const [dx, dz] = [smooth(0, 1, x - col), smooth(0, 1, z - row)];
  const along = (r: number) =>
    chance(col, row + r, seed) * (1 - dx) + chance(col + 1, row + r, seed) * dx;
  return along(0) * (1 - dz) + along(1) * dz;
}
