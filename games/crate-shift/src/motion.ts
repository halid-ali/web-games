/** True when the player asked the device for less animation. Read each time: it can change. */
export function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
