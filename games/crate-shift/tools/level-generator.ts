/**
 * Makes new Crate Shift levels: a random room, then a search backwards from the solved
 * board to the start that takes the most pushes. Everything comes from the seed, so a
 * level can be made again. See docs/levels.md for how to use it.
 */
import { createRng, type Rng } from '@web-games/core';
import { parseLevel } from '../src/logic/level.ts';
import { solve } from '../src/logic/solver.ts';

export interface Candidate {
  readonly map: string;
  readonly crates: number;
  readonly pushes: number;
  /** How often the solution turns to another crate: a good sign of real planning. */
  readonly switches: number;
  /** Share of the floor that the solution uses. Low means empty space. */
  readonly used: number;
}

interface Room {
  readonly width: number;
  readonly height: number;
  readonly walls: boolean[];
}

interface Start {
  readonly player: number;
  readonly crates: readonly number[];
}

/** Search limit per room; bigger rooms are not worth the wait. */
const MAX_POSITIONS = 60_000;

function randomRoom(rng: Rng): Room {
  const width = rng.int(7, 10);
  const height = rng.int(6, 10);
  const walls = Array.from({ length: width * height }, (_, i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    return x === 0 || y === 0 || x === width - 1 || y === height - 1;
  });
  for (let blocks = rng.int(3, 9); blocks > 0; blocks--) {
    const x = rng.int(1, width - 2);
    const y = rng.int(1, height - 2);
    const across = rng.next() < 0.5;
    for (let i = rng.int(1, 3) - 1; i >= 0; i--) {
      const cx = Math.min(x + (across ? i : 0), width - 1);
      const cy = Math.min(y + (across ? 0 : i), height - 1);
      walls[cy * width + cx] = true;
    }
  }
  return { width, height, walls };
}

function steps(room: Room): readonly number[] {
  return [-room.width, room.width, -1, 1];
}

function reach(room: Room, from: number, crates: ReadonlySet<number>): Set<number> {
  const seen = new Set([from]);
  const stack = [from];
  while (stack.length) {
    const cell = stack.pop()!;
    for (const d of steps(room)) {
      const next = cell + d;
      if (room.walls[next] || crates.has(next) || seen.has(next)) continue;
      seen.add(next);
      stack.push(next);
    }
  }
  return seen;
}

function randomGoals(rng: Rng, room: Room, floor: readonly number[], count: number): number[] {
  const pick = () => floor[rng.int(0, floor.length - 1)]!;
  const goals = new Set([pick()]);
  // Mostly next to each other, because goals that block each other make a level interesting.
  while (goals.size < count) {
    const base = [...goals][rng.int(0, goals.size - 1)]!;
    const cell = rng.next() < 0.7 ? base + steps(room)[rng.int(0, 3)]! : pick();
    if (!room.walls[cell]) goals.add(cell);
  }
  return [...goals].sort((a, b) => a - b);
}

/** Pulls crates away from the goals until no new position is left; returns the last one. */
function hardestStart(
  rng: Rng,
  room: Room,
  floor: readonly number[],
  goals: number[],
): Start | null {
  const seen = new Set<string>();
  const isNew = (crates: readonly number[], region: Set<number>) => {
    const key = `${Math.min(...region)}|${crates.join()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  };
  const onGoals = new Set(goals);
  let layer: Start[] = floor
    .filter((cell) => !onGoals.has(cell) && isNew(goals, reach(room, cell, onGoals)))
    .map((player) => ({ player, crates: goals }));
  let last = layer;
  while (layer.length) {
    if (seen.size > MAX_POSITIONS) return null;
    const next: Start[] = [];
    for (const { player, crates } of layer) {
      const blocked = new Set(crates);
      const region = reach(room, player, blocked);
      for (const crate of crates) {
        for (const d of steps(room)) {
          const to = crate + d;
          const stand = to + d;
          if (!region.has(to) || room.walls[stand] || blocked.has(stand)) continue;
          const moved = crates.map((c) => (c === crate ? to : c)).sort((a, b) => a - b);
          if (isNew(moved, reach(room, stand, new Set(moved)))) {
            next.push({ player: stand, crates: moved });
          }
        }
      }
    }
    if (next.length) last = next;
    layer = next;
  }
  return last[rng.int(0, last.length - 1)] ?? null;
}

function draw(room: Room, goals: readonly number[], start: Start): string {
  const rows: string[] = [];
  for (let y = 0; y < room.height; y++) {
    let row = '';
    for (let x = 0; x < room.width; x++) {
      const i = y * room.width + x;
      const goal = goals.includes(i);
      if (room.walls[i]) row += '#';
      else if (start.crates.includes(i)) row += goal ? '*' : '$';
      else if (start.player === i) row += goal ? '+' : '@';
      else row += goal ? '.' : ' ';
    }
    rows.push(row);
  }
  return rows.join('\n');
}

/** Cells the solution walks over or moves a crate through, and how often it changes crates. */
function trace(room: Room, start: Start, moves: readonly string[]) {
  const offsets: Record<string, number> = { up: -room.width, down: room.width, left: -1, right: 1 };
  const crates = new Set(start.crates);
  const used = new Set([start.player, ...start.crates]);
  let player = start.player;
  let pushed = -1;
  let switches = 0;
  for (const move of moves) {
    const d = offsets[move]!;
    player += d;
    used.add(player);
    if (!crates.delete(player)) continue;
    if (pushed !== player) switches++;
    pushed = player + d;
    crates.add(pushed);
    used.add(pushed);
  }
  return { used, switches };
}

/** One attempt. Most rooms fail; call again with the same generator. */
export function generate(rng: Rng, minPushes: number): Candidate | null {
  const room = randomRoom(rng);
  const count = rng.int(3, 4);
  let floor = room.walls.flatMap((wall, i) => (wall ? [] : [i]));
  if (floor.length < 15 || reach(room, floor[0]!, new Set()).size !== floor.length) return null;
  const goals = randomGoals(rng, room, floor, count);
  const start = hardestStart(rng, room, floor, goals);
  if (!start) return null;

  const solution = solve(parseLevel(draw(room, goals, start)));
  if (!solution || solution.pushes < minPushes) return null;
  const { used, switches } = trace(room, start, solution.moves);

  // Unused dead ends only add empty space. Filling them keeps the same shortest solution.
  for (let changed = true; changed;) {
    changed = false;
    for (const cell of floor) {
      if (used.has(cell) || goals.includes(cell)) continue;
      if (steps(room).filter((d) => room.walls[cell + d]).length < 3) continue;
      room.walls[cell] = true;
      changed = true;
    }
    floor = floor.filter((cell) => !room.walls[cell]);
  }
  return {
    map: crop(draw(room, goals, start)),
    crates: count,
    pushes: solution.pushes,
    switches,
    used: used.size / floor.length,
  };
}

/** Removes walls that touch no floor, not even diagonally, and the empty edges they leave. */
function crop(map: string): string {
  const rows = map.split('\n');
  const isFloor = (x: number, y: number) => (rows[y]?.[x] ?? '#') !== '#';
  let kept = rows.map((row, y) =>
    [...row]
      .map((ch, x) => {
        if (ch !== '#') return ch;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) if (isFloor(x + dx, y + dy)) return '#';
        }
        return ' ';
      })
      .join(''),
  );
  kept = kept.filter((row) => row.trim());
  const left = Math.min(...kept.map((row) => row.search(/\S/)));
  return kept.map((row) => row.slice(left).trimEnd()).join('\n');
}

/** Candidates from one seed within the time limit. */
export function generateAll(seed: number, minPushes: number, milliseconds: number): Candidate[] {
  const rng = createRng(seed);
  const found: Candidate[] = [];
  const end = performance.now() + milliseconds;
  while (performance.now() < end) {
    const candidate = generate(rng, minPushes);
    if (candidate) found.push(candidate);
  }
  return found;
}
