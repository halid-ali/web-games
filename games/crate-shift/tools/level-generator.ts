/**
 * Makes new Crate Shift levels: a random room is changed bit by bit, and every change that
 * makes the hardest start harder (see difficulty.ts) or keeps it as hard stays. Everything
 * comes from the seed, so a level can be made again. See docs/levels.md for how to use it.
 */
import { createRng, type Rng } from '@web-games/core';
import { DIRECTIONS, landing } from '../src/logic/game.ts';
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
  /**
   * Score of the same level with plain floor instead of ice. Ice never opens a new way, it
   * only takes some away. Close to the real score means that the ice hardly matters.
   */
  readonly withoutIce: number;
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

const POND = { min: 5, max: 16 };

/** Ice only looks and plays like ice in one piece; single cells would be hard to read. */
function hasPond(room: Room): boolean {
  const cells = floorOf(room).filter((cell) => room.ice[cell]);
  if (cells.length < POND.min || cells.length > POND.max) return false;
  const near = (cell: number) => steps(room).filter((d) => room.ice[cell + d]);
  if (cells.some((cell) => near(cell).length < 2)) return false;
  const seen = new Set([cells[0]!]);
  for (const cell of seen) for (const d of near(cell)) seen.add(cell + d);
  return seen.size === cells.length;
}

function isUsable(room: Room): boolean {
  const floor = floorOf(room);
  if (floor.length < FLOOR.min || floor.length > FLOOR.max) return false;
  if (room.goals.some((goal) => room.walls[goal])) return false;
  if (room.ice.includes(true) && !hasPond(room)) return false;
  const seen = new Set([floor[0]!]);
  for (const cell of seen) {
    for (const d of steps(room)) if (!room.walls[cell + d]) seen.add(cell + d);
  }
  return seen.size === floor.length;
}

function randomRoom(rng: Rng, crates: number, icy: boolean): Room {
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
    const floor = floorOf({ width, walls, ice: [], goals: [] });
    if (floor.length < FLOOR.min) continue;
    const pick = () => floor[rng.int(0, floor.length - 1)]!;
    const goals = new Set([pick()]);
    // Mostly next to each other, because goals that block each other make a level interesting.
    while (goals.size < crates) {
      const base = [...goals][rng.int(0, goals.size - 1)]!;
      const cell = rng.next() < 0.7 ? base + [-width, width, -1, 1][rng.int(0, 3)]! : pick();
      if (!walls[cell]) goals.add(cell);
    }
    const ice = walls.map(() => false);
    if (icy) {
      const left = rng.int(1, width - 4);
      const top = rng.int(1, height - 4);
      for (let y = top; y < top + 3; y++) {
        for (let x = left; x < left + 3; x++) ice[y * width + x] = !walls[y * width + x];
      }
    }
    const room = { width, height, walls, ice, goals: [...goals] };
    if (isUsable(room)) return room;
  }
}

/** Sets or removes a wall or ice or moves a goal, one to three times. */
function change(rng: Rng, room: Room): Room {
  for (;;) {
    const walls = [...room.walls];
    const ice = [...room.ice];
    const goals = [...room.goals];
    const icy = ice.includes(true);
    for (let i = rng.int(1, 3); i > 0; i--) {
      const x = rng.int(1, room.width - 2);
      const y = rng.int(1, room.height - 2);
      const cell = y * room.width + x;
      if (icy && !walls[cell] && rng.next() < 0.3) {
        ice[cell] = !ice[cell];
        continue;
      }
      if (goals.includes(cell)) continue;
      if (rng.next() < 0.6) {
        walls[cell] = !walls[cell];
        ice[cell] = false;
      } else goals[rng.int(0, goals.length - 1)] = cell;
    }
    const changed = { ...room, walls, ice, goals };
    if (ice.includes(true) === icy && isUsable(changed)) return changed;
  }
}

function rate(room: Room): Rated | null {
  const graph = PositionGraph.explore(room, MAX_POSITIONS);
  const place = graph?.hardest(SOLVED);
  if (!graph || place == null) return null;
  const start = graph.start(place);
  let { score } = graph.difficulty(place);
  if (room.ice.includes(true)) {
    // Twice the difficulty minus that without ice, so only ice that matters pays off.
    const plain = PositionGraph.explore({ ...room, ice: [] }, MAX_POSITIONS);
    const same = plain?.find(start);
    if (!plain || same == null) return null;
    score = 2 * score - plain.difficulty(same).score;
  }
  return { room, start, score, positions: graph.size };
}

function draw({ width, height, walls, ice, goals }: Room, start: Start): string {
  const rows: string[] = [];
  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const goal = goals.includes(i);
      if (walls[i]) row += '#';
      else if (start.crates.includes(i)) row += goal ? '*' : '$';
      else if (start.player === i) row += goal ? '+' : '@';
      else if (ice[i]) row += goal ? 'o' : '~';
      else row += goal ? '.' : ' ';
    }
    rows.push(row);
  }
  return rows.join('\n');
}

/** Cells the solution walks over or moves a crate through. */
function trace(room: Room, start: Start, moves: readonly string[]): Set<number> {
  const offsets = Object.fromEntries(DIRECTIONS.map((dir, i) => [dir, steps(room)[i]!]));
  const crates = new Set(start.crates);
  const used = new Set([start.player, ...start.crates]);
  let player = start.player;
  for (const move of moves) {
    const d = offsets[move]!;
    player += d;
    used.add(player);
    if (!crates.has(player)) continue;
    const rest = landing(room, player, d, (cell) => crates.has(cell));
    for (let cell = player + d; cell !== rest + d; cell += d) used.add(cell);
    crates.delete(player);
    crates.add(rest);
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

/** One finished level. The same seed, number of crates and `icy` always give the same one. */
export function generate(seed: number, crates: number, icy = false): Candidate {
  const rng = createRng(seed);
  let best: Rated | null = null;
  while (!best) best = rate(randomRoom(rng, crates, icy));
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
    withoutIce: rateLevel({ ...level, ice: [] }).score,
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
