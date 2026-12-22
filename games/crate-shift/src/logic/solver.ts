import type { Level } from './level.ts';
import { DIRECTIONS, offset, type Direction, type Position } from './game.ts';

export interface Solution {
  /** Every player step, walks included. */
  readonly moves: readonly Direction[];
  /** Fewest possible pushes. */
  readonly pushes: number;
}

/**
 * Cells a crate can still be pushed from onto some goal (ignoring other crates).
 * A crate on any other cell is stuck for good.
 */
export function liveCells(level: Level): ReadonlySet<number> {
  const floor = (i: number) => i >= 0 && i < level.walls.length && !level.walls[i];
  const live = new Set(level.goals);
  const queue = [...level.goals];
  while (queue.length) {
    const t = queue.shift()!;
    for (const dir of DIRECTIONS) {
      const d = offset(level, dir);
      // A crate at t - d pushed in dir lands on t; the player stands at t - 2d.
      const from = t - d;
      if (!live.has(from) && floor(from) && floor(from - d)) {
        live.add(from);
        queue.push(from);
      }
    }
  }
  return live;
}

function reachable(level: Level, player: number, crates: ReadonlySet<number>): Set<number> {
  const seen = new Set([player]);
  const stack = [player];
  while (stack.length) {
    const i = stack.pop()!;
    for (const dir of DIRECTIONS) {
      const n = i + offset(level, dir);
      if (!level.walls[n] && !crates.has(n) && !seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return seen;
}

function walkPath(
  level: Level,
  from: number,
  to: number,
  crates: ReadonlySet<number>,
): Direction[] {
  const prev = new Map<number, [number, Direction]>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const i = queue.shift()!;
    if (i === to) break;
    for (const dir of DIRECTIONS) {
      const n = i + offset(level, dir);
      if (!level.walls[n] && !crates.has(n) && !seen.has(n)) {
        seen.add(n);
        prev.set(n, [i, dir]);
        queue.push(n);
      }
    }
  }
  const path: Direction[] = [];
  for (let i = to; i !== from;) {
    const step = prev.get(i);
    if (!step) throw new Error('No walking path');
    path.push(step[1]);
    i = step[0];
  }
  return path.reverse();
}

interface Node {
  readonly player: number;
  readonly crates: readonly number[];
  readonly parent: Node | null;
  /** Where the pushed crate ended up. */
  readonly crate: number;
  readonly dir: Direction;
}

/**
 * Breadth-first search over pushes. Finds a push-optimal solution, or null
 * if there is none within maxNodes explored positions.
 */
export function solve(level: Level, start?: Position, maxNodes = 1_000_000): Solution | null {
  const goals = new Set(level.goals);
  const live = liveCells(level);
  const first: Node = {
    player: start?.player ?? level.player,
    crates: start?.crates ?? level.crates,
    parent: null,
    crate: -1,
    dir: 'up',
  };
  if (first.crates.some((c) => !live.has(c))) return null;

  // The player's exact cell does not matter, only which region it can reach.
  const keyOf = (crates: readonly number[], region: Set<number>) =>
    `${Math.min(...region)}|${crates.join(',')}`;

  const seen = new Set<string>();
  const queue: Node[] = [first];
  seen.add(keyOf(first.crates, reachable(level, first.player, new Set(first.crates))));

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head]!;
    if (node.crates.every((c) => goals.has(c))) return buildSolution(level, first, node);
    if (seen.size > maxNodes) return null;

    const crateSet = new Set(node.crates);
    const region = reachable(level, node.player, crateSet);
    for (const crate of node.crates) {
      for (const dir of DIRECTIONS) {
        const d = offset(level, dir);
        const target = crate + d;
        if (!region.has(crate - d) || level.walls[target] || crateSet.has(target)) continue;
        if (!live.has(target)) continue;
        const crates = node.crates.map((c) => (c === crate ? target : c)).sort((a, b) => a - b);
        const nextRegion = reachable(level, crate, new Set(crates));
        const key = keyOf(crates, nextRegion);
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({ player: crate, crates, parent: node, crate: target, dir });
      }
    }
  }
  return null;
}

function buildSolution(level: Level, first: Node, last: Node): Solution {
  const pushes: Node[] = [];
  for (let n: Node | null = last; n && n !== first; n = n.parent) pushes.push(n);
  pushes.reverse();

  const moves: Direction[] = [];
  let player = first.player;
  let crates = new Set(first.crates);
  for (const push of pushes) {
    const d = offset(level, push.dir);
    const before = push.crate - d;
    moves.push(...walkPath(level, player, before - d, crates), push.dir);
    crates = new Set([...crates].map((c) => (c === before ? push.crate : c)));
    player = before;
  }
  return { moves, pushes: pushes.length };
}

/**
 * Fewest player steps that solve the level, or null if there is no solution. `solve` finds
 * the fewest pushes, which can take a longer walk. Only tests need this: it visits every
 * reachable position, so it is slower.
 */
export function fewestMoves(level: Level): number | null {
  const goals = new Set(level.goals);
  const live = liveCells(level);
  const keyOf = (player: number, crates: readonly number[]) => `${player}|${crates.join(',')}`;
  let edge = [{ player: level.player, crates: level.crates }];
  const seen = new Set([keyOf(level.player, level.crates)]);
  for (let moves = 0; edge.length; moves++) {
    const next: typeof edge = [];
    for (const { player, crates } of edge) {
      if (crates.every((c) => goals.has(c))) return moves;
      for (const dir of DIRECTIONS) {
        const d = offset(level, dir);
        const target = player + d;
        if (level.walls[target]) continue;
        let after = crates;
        if (crates.includes(target)) {
          const beyond = target + d;
          if (level.walls[beyond] || crates.includes(beyond) || !live.has(beyond)) continue;
          after = crates.map((c) => (c === target ? beyond : c)).sort((a, b) => a - b);
        }
        const key = keyOf(target, after);
        if (seen.has(key)) continue;
        seen.add(key);
        next.push({ player: target, crates: after });
      }
    }
    edge = next;
  }
  return null;
}
