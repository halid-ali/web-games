type Point = readonly [number, number];

/** A soft line through all points. */
export function curve(points: readonly Point[], steps = 8): Point[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]!;
  const line: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let step = 0; step < steps; step++) {
      const t = step / steps;
      const mix = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      line.push([mix(0), mix(1)]);
    }
  }
  line.push(at(points.length - 1));
  return line;
}

/** Distance from a line. */
export function farFrom(line: readonly Point[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1]!;
    const [dx, dz] = [line[i]![0] - ax, line[i]![1] - az];
    const along = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
    const t = Math.min(1, Math.max(0, along));
    const [ex, ez] = [x - ax - dx * t, z - az - dz * t];
    best = Math.min(best, ex * ex + ez * ez);
  }
  return Math.sqrt(best);
}
