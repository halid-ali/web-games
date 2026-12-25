import { JOURNEY } from '../../journey.ts';
import type { ChapterId } from '../../logic/index.ts';

/** To the side and into the distance, in cells. */
export type Point = readonly [number, number];

/** Where an island lies on the map. In the order of the chapters. */
export interface Station {
  readonly id: ChapterId;
  readonly at: Point;
  /** From its middle to its shore. */
  readonly radius: number;
}

/** All islands are the same size, only the depot is a little bigger: three bridges end there. */
const radiusOf = (id: ChapterId) => (id === 'warehouse' ? 1.5 : 1.3);
/** Every bridge is the same: straight, and with this much air below it. */
export const GAP = 1;

/**
 * In which direction the next island lies, as an hour on a clock that lies on the island before
 * it: 12 is the back, 3 the right. Because all bridges are straight and equally long, this alone
 * says where every island is.
 */
const WAY: readonly (readonly [ChapterId, ChapterId, number])[] = [
  ['warmUp', 'warehouse', 1.25],
  ['warehouse', 'expert', 10],
  ['expert', 'master', 1],
  ['master', 'legend', 1.5],
  ['warehouse', 'iceHouse', 3],
];

const AT = new Map<ChapterId, Point>([['warmUp', [-2.45, 0]]]);
for (const [from, to, hour] of WAY) {
  const [x, z] = AT.get(from)!;
  const far = radiusOf(from) + GAP + radiusOf(to);
  const angle = (hour / 6) * Math.PI;
  AT.set(to, [x + Math.sin(angle) * far, z - Math.cos(angle) * far]);
}

export const STATIONS: readonly Station[] = JOURNEY.map(({ id }) => ({
  id,
  at: AT.get(id)!,
  radius: radiusOf(id),
}));

const indexOf = (id: ChapterId) => STATIONS.findIndex((s) => s.id === id);
/** The bridges, from the island that comes first. */
export const EDGES: readonly (readonly [number, number])[] = WAY.map(([from, to]) => [
  indexOf(from),
  indexOf(to),
]);

/** The islands one passes on the way, with both ends. */
export function walkFrom(from: number, to: number): number[] {
  const back = (i: number): number[] => {
    const before = EDGES.find(([, end]) => end === i)?.[0];
    return before === undefined ? [i] : [i, ...back(before)];
  };
  const [a, b] = [back(from), back(to)];
  const meet = a.find((i) => b.includes(i))!;
  return [...a.slice(0, a.indexOf(meet) + 1), ...b.slice(0, b.indexOf(meet)).reverse()];
}

/** Bridges reach this far onto the land, so that the whole first plank lies on it. */
export const ON_LAND = 0.17;

/** The middle of the first and of the last plank between two islands. */
export function bridge(from: number, to: number): readonly [Point, Point] {
  const [a, b] = [STATIONS[from]!, STATIONS[to]!];
  const [dx, dz] = [b.at[0] - a.at[0], b.at[1] - a.at[1]];
  const far = Math.hypot(dx, dz);
  const end = ({ at, radius }: Station, side: number): Point => {
    const out = (side * (radius - ON_LAND)) / far;
    return [at[0] + dx * out, at[1] + dz * out];
  };
  return [end(a, 1), end(b, -1)];
}
