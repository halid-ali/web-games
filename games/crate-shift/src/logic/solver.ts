import type { Level } from './level.ts';
import { findPath } from './path.ts';
import { DIRECTIONS, landing, offset, type Direction, type Position } from './game.ts';

export interface Solution {
  /** Every player step, walks included. */
  readonly moves: readonly Direction[];
  /** Fewest possible pushes. */
  readonly pushes: number;
}

/**
 * Cells a crate can still be pushed from onto some goal (ignoring other crates).
 * A crate on any other cell is stuck for good. On ice another crate can stop it anywhere.
 */
export function liveCells(level: Level): ReadonlySet<number> {
  const floor = (i: number) => i >= 0 && i < level.walls.length && !level.walls[i];
  const live = new Set(level.goals);
  const queue = [...level.goals];
  while (queue.length) {
    const t = queue.shift()!;
    for (const dir of DIRECTIONS) {
      const d = offset(level, dir);
      // A crate at t - d pushed in dir lands on t; the player stands at t - 2d. Over ice it
      // may have come from further away.
      for (let from = t - d; floor(from); from -= d) {
        if (!live.has(from) && floor(from - d)) {
          live.add(from);
          queue.push(from);
        }
        if (!level.ice[from]) break;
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

interface Node {
  readonly player: number;
  readonly crates: readonly number[];
  readonly parent: Node | null;
  /** Where the pushed crate stood before. */
  readonly from: number;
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
    from: -1,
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
        if (!region.has(crate - d)) continue;
        const target = landing(level, crate, d, (cell) => crateSet.has(cell));
        if (target === crate || !live.has(target)) continue;
        const crates = node.crates.map((c) => (c === crate ? target : c)).sort((a, b) => a - b);
        const nextRegion = reachable(level, crate, new Set(crates));
        const key = keyOf(crates, nextRegion);
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({ player: crate, crates, parent: node, from: crate, dir });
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
  for (const { from, crates: after, dir } of pushes) {
    const walk = findPath(level, player, from - offset(level, dir), crates);
    if (!walk) throw new Error('No walking path');
    moves.push(...walk, dir);
    crates = new Set(after);
    player = from;
  }
  return { moves, pushes: pushes.length };
}

/**
 * The shortest solution in player steps, or null if there is none. `solve` finds the fewest
 * pushes instead, which can take a longer walk. Stars count steps, so hints use this one.
 *
 * Searches single steps breadth first. Each position is packed into one number, which keeps
 * the search fast and small enough for a phone.
 */
export function shortestSolution(level: Level, start?: Position): Direction[] | null {
  const from = start ?? { player: level.player, crates: level.crates };
  const cells = level.walls.length;
  const count = from.crates.length;
  const live = Array.from({ length: cells }, () => false);
  for (const cell of liveCells(level)) live[cell] = true;
  if (from.crates.some((c) => !live[c])) return null;
  const goal = Array.from({ length: cells }, (_, i) => level.goals.includes(i));
  const offsets = DIRECTIONS.map((dir) => offset(level, dir));

  // Exact while cells ** (crates + 1) stays below 2 ** 53: six crates on a 10 x 10 board.
  const pack = (player: number, crates: readonly number[]) =>
    crates.reduce((key, c) => key * cells + c, player);
  const keys = [pack(from.player, from.crates)];
  const parents = [-1];
  const steps = [-1];
  const seen = new Set(keys);
  const crates = new Array<number>(count);

  for (let head = 0; head < keys.length; head++) {
    let rest = keys[head]!;
    let done = true;
    for (let i = count - 1; i >= 0; i--) {
      const cell = rest % cells;
      crates[i] = cell;
      rest = (rest - cell) / cells;
      if (!goal[cell]) done = false;
    }
    const player = rest;
    if (done) {
      const moves: Direction[] = [];
      for (let i = head; parents[i]! >= 0; i = parents[i]!) moves.push(DIRECTIONS[steps[i]!]!);
      return moves.reverse();
    }
    for (let d = 0; d < 4; d++) {
      const target = player + offsets[d]!;
      if (level.walls[target]) continue;
      let after: readonly number[] = crates;
      const pushed = crates.indexOf(target);
      if (pushed >= 0) {
        const rest = landing(level, target, offsets[d]!, (cell) => crates.includes(cell));
        if (rest === target || !live[rest]) continue;
        after = crates.map((c, i) => (i === pushed ? rest : c)).sort((a, b) => a - b);
      }
      const key = pack(target, after);
      if (seen.has(key)) continue;
      seen.add(key);
      keys.push(key);
      parents.push(head);
      steps.push(d);
    }
  }
  return null;
}
