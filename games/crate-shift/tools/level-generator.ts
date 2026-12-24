/**
 * Makes new Crate Shift levels: a random room is changed bit by bit, and every change that
 * makes the hardest start harder (see difficulty.ts) or keeps it as hard stays. Everything
 * comes from the seed, so a level can be made again. See docs/levels.md for how to use it.
 */
import { createRng, type Rng } from '@web-games/core';
import { parseLevel } from '../src/logic/level.ts';
import { shortestSolution, solve } from '../src/logic/solver.ts';
import { PositionGraph, rateLevel, type Board, type Difficulty, type Start } from './difficulty.ts';

export interface Candidate extends Difficulty {
  /** Makes the same level again together with the number of crates. */
  readonly seed: number;
  readonly map: string;
  readonly crates: number;
  /** Fewest moves, walks included. */
  readonly moves: number;
  /** Share of the floor that the solution uses. Low means empty space. */
  readonly used: number;
  /** Positions the level can be solved from. Many of them make hints slow. */
  readonly positions: number;
}

interface Room extends Board {
  readonly height: number;
}

interface Rated {
  readonly room: Room;
  readonly start: Start;
  readonly score: number;
  readonly positions: number;
}

/** Bigger searches would make the hints of the finished level slow on a phone. */
const MAX_POSITIONS = 60_000;
/** Changes in a row that did not help before a room counts as finished. */
const PATIENCE = 150;
const FLOOR = { min: 16, max: 38 };
/** Crates that may stand on a goal from the start. */
const SOLVED = 1;

function steps({ width }: Board): readonly number[] {
  return [-width, width, -1, 1];
}

function floorOf({ walls }: Board): number[] {
  return walls.flatMap((wall, cell) => (wall ? [] : [cell]));
}

function isUsable(room: Room): boolean {
  const floor = floorOf(room);
  if (floor.length < FLOOR.min || floor.length > FLOOR.max) return false;
  if (room.goals.some((goal) => room.walls[goal])) return false;
  const seen = new Set([floor[0]!]);
  for (const cell of seen) {
    for (const d of steps(room)) if (!room.walls[cell + d]) seen.add(cell + d);
  }
  return seen.size === floor.length;
}

function randomRoom(rng: Rng, crates: number): Room {
  for (;;) {
    // Taller than wide more often than not, like a phone.
    const width = rng.int(7, 9);
    const height = rng.int(7, 10);
    const walls = Array.from({ length: width * height }, (_, i) => {
      const x = i % width;
      const y = Math.floor(i / width);
      const edge = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      return rng.next() < 0.25 || edge;
    });
    const floor = floorOf({ width, walls, goals: [] });
    if (floor.length < FLOOR.min) continue;
    const pick = () => floor[rng.int(0, floor.length - 1)]!;
    const goals = new Set([pick()]);
    // Mostly next to each other, because goals that block each other make a level interesting.
    while (goals.size < crates) {
      const base = [...goals][rng.int(0, goals.size - 1)]!;
      const cell = rng.next() < 0.7 ? base + [-width, width, -1, 1][rng.int(0, 3)]! : pick();
      if (!walls[cell]) goals.add(cell);
    }
    const room = { width, height, walls, goals: [...goals] };
    if (isUsable(room)) return room;
  }
}

/** Sets or removes a wall or moves a goal, one to three times. */
function change(rng: Rng, room: Room): Room {
  for (;;) {
    const walls = [...room.walls];
    const goals = [...room.goals];
    for (let i = rng.int(1, 3); i > 0; i--) {
      const x = rng.int(1, room.width - 2);
      const y = rng.int(1, room.height - 2);
      const cell = y * room.width + x;
      if (goals.includes(cell)) continue;
      if (rng.next() < 0.6) walls[cell] = !walls[cell];
      else goals[rng.int(0, goals.length - 1)] = cell;
    }
    const changed = { ...room, walls, goals };
    if (isUsable(changed)) return changed;
  }
}

function rate(room: Room): Rated | null {
  const graph = PositionGraph.explore(room, MAX_POSITIONS);
  const place = graph?.hardest(SOLVED);
  if (!graph || place == null) return null;
  return {
    room,
    start: graph.start(place),
    score: graph.difficulty(place).score,
    positions: graph.size,
  };
}

function draw({ width, height, walls, goals }: Room, start: Start): string {
  const rows: string[] = [];
  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const goal = goals.includes(i);
      if (walls[i]) row += '#';
      else if (start.crates.includes(i)) row += goal ? '*' : '$';
      else if (start.player === i) row += goal ? '+' : '@';
      else row += goal ? '.' : ' ';
    }
    rows.push(row);
  }
  return rows.join('\n');
}

/** Cells the solution walks over or moves a crate through. */
function trace(room: Room, start: Start, moves: readonly string[]): Set<number> {
  const { width } = room;
  const offsets: Record<string, number> = { up: -width, down: width, left: -1, right: 1 };
  const crates = new Set(start.crates);
  const used = new Set([start.player, ...start.crates]);
  let player = start.player;
  for (const move of moves) {
    const d = offsets[move]!;
    player += d;
    used.add(player);
    if (!crates.delete(player)) continue;
    crates.add(player + d);
    used.add(player + d);
  }
  return used;
}

/** Unused dead ends only add empty space. Filling them keeps the same shortest solution. */
function fillDeadEnds(room: Room, used: ReadonlySet<number>): Room {
  const walls = [...room.walls];
  for (let changed = true; changed;) {
    changed = false;
    for (const cell of floorOf({ ...room, walls })) {
      if (used.has(cell) || room.goals.includes(cell)) continue;
      if (steps(room).filter((d) => walls[cell + d]).length < 3) continue;
      walls[cell] = true;
      changed = true;
    }
  }
  return { ...room, walls };
}

/** One finished level. The same seed and number of crates always give the same one. */
export function generate(seed: number, crates: number): Candidate {
  const rng = createRng(seed);
  let best: Rated | null = null;
  while (!best) best = rate(randomRoom(rng, crates));
  for (let left = PATIENCE; left > 0; left--) {
    const next = rate(change(rng, best.room));
    if (!next || next.score < best.score) continue;
    if (next.score > best.score) left = PATIENCE;
    best = next;
  }

  const { start, positions } = best;
  const solution = solve(parseLevel(draw(best.room, start)))!;
  const used = trace(best.room, start, solution.moves);
  const room = fillDeadEnds(best.room, used);
  const map = crop(draw(room, start));
  const level = parseLevel(map);
  return {
    seed,
    map,
    crates,
    ...rateLevel(level),
    moves: shortestSolution(level)!.length,
    used: used.size / floorOf(room).length,
    positions,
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
