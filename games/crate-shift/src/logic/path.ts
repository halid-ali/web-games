import { DIRECTIONS, isSolved, offset, type Direction, type Position } from './game.ts';
import type { Level } from './level.ts';

/** Shortest walk between two cells around walls and crates, or null if there is none. */
export function findPath(
  level: Level,
  from: number,
  to: number,
  crates: ReadonlySet<number>,
): Direction[] | null {
  const cameFrom = new Map<number, [number, Direction]>();
  const queue = [from];
  const seen = new Set([from]);
  for (let head = 0; head < queue.length && !seen.has(to); head++) {
    const cell = queue[head]!;
    for (const dir of DIRECTIONS) {
      const next = cell + offset(level, dir);
      if (level.walls[next] || crates.has(next) || seen.has(next)) continue;
      seen.add(next);
      cameFrom.set(next, [cell, dir]);
      queue.push(next);
    }
  }
  if (!seen.has(to)) return null;
  const path: Direction[] = [];
  for (let cell = to; cell !== from;) {
    const [previous, dir] = cameFrom.get(cell)!;
    path.push(dir);
    cell = previous;
  }
  return path.reverse();
}

/** What tapping a cell asks for. */
export type TapPlan =
  | { readonly type: 'walk'; readonly path: readonly Direction[] }
  | { readonly type: 'push'; readonly dir: Direction }
  /** A wall, a crate that is not next to the player, or a cell behind crates. */
  | { readonly type: 'unreachable' };

/**
 * Only a crate right next to the player is pushed, by one cell. A walk never touches a
 * crate, so a tap far away cannot ruin the level. Null when there is nothing to do.
 */
export function planTap(level: Level, position: Position, cell: number): TapPlan | null {
  if (cell === position.player || isSolved(level, position)) return null;
  if (position.crates.includes(cell)) {
    const dir = DIRECTIONS.find((d) => position.player + offset(level, d) === cell);
    return dir ? { type: 'push', dir } : { type: 'unreachable' };
  }
  const path = level.walls[cell]
    ? null
    : findPath(level, position.player, cell, new Set(position.crates));
  return path ? { type: 'walk', path } : { type: 'unreachable' };
}
