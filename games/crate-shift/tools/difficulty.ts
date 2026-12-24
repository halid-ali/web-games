/**
 * Tells how hard a level is. The number of pushes alone says little: crates that go straight
 * to their goals are easy, however far it is. What makes a player think is crates that are in
 * each other's way, so the score counts these:
 *
 * - `detour`: pushes on top of what the crates would need if each were alone on the board.
 * - `switches`: how often the solution has to turn to another crate.
 */
import { playableCells, type Level } from '../src/logic/level.ts';

export interface Difficulty {
  readonly score: number;
  readonly pushes: number;
  readonly detour: number;
  /** Fewest crate changes among all solutions with the fewest pushes, the first crate included. */
  readonly switches: number;
}

export interface Board {
  readonly width: number;
  /** Everything outside the room has to be a wall too. */
  readonly walls: readonly boolean[];
  readonly ice: readonly boolean[];
  readonly goals: readonly number[];
}

export interface Start {
  readonly player: number;
  readonly crates: readonly number[];
}

const FAR = 1000;

/** Every position a level with these walls and goals can be solved from. */
export class PositionGraph {
  private readonly board: Board;
  /** Position and its place in the lists below. A position is packed into one number. */
  private readonly places = new Map<number, number>();
  private readonly keys: number[] = [];
  /** Fewest pushes to the end, per position. */
  private readonly pushes: number[] = [];
  /** Per position and crate: fewest crate changes to the end if that crate is pushed next. */
  private readonly switches: number[] = [];
  /**
   * Per goal and cell: pushes for a crate that is alone on the board. On ice it may stop
   * anywhere, so this is never too much.
   */
  private readonly alone: readonly number[][];
  private readonly steps: readonly number[];
  private readonly count: number;
  private readonly blocked: boolean[];
  private readonly region: number[];
  private regionId = 0;

  private constructor(board: Board) {
    this.board = board;
    const { width, walls, goals } = board;
    this.steps = [-width, width, -1, 1];
    this.count = goals.length;
    this.blocked = [...walls];
    this.region = walls.map(() => 0);
    this.alone = goals.map((goal) => this.distances(goal));
  }

  /** Pulls the crates away from the goals in every possible way. Null if that takes too long. */
  static explore(board: Board, maxPositions: number): PositionGraph | null {
    const graph = new PositionGraph(board);
    return graph.fill(maxPositions) ? graph : null;
  }

  get size(): number {
    return this.keys.length;
  }

  start(place: number): Start {
    let rest = this.keys[place]!;
    const cells = this.board.walls.length;
    const crates: number[] = [];
    for (let i = 0; i < this.count; i++) {
      const cell = rest % cells;
      crates.unshift(cell);
      rest = (rest - cell) / cells;
    }
    return { player: rest, crates };
  }

  /** Null if the level cannot be solved from there. */
  find({ player, crates }: Start): number | null {
    const sorted = [...crates].sort((a, b) => a - b);
    for (const cell of sorted) this.blocked[cell] = true;
    const key = this.pack(this.flood(player), sorted);
    for (const cell of sorted) this.blocked[cell] = false;
    return this.places.get(key) ?? null;
  }

  difficulty(place: number): Difficulty {
    const pushes = this.pushes[place]!;
    const switches = pushes ? this.fewestSwitches(place) : 0;
    const detour = pushes - this.pushesAlone(this.start(place).crates);
    return { score: score(pushes, detour, switches), pushes, detour, switches };
  }

  /**
   * The hardest start with at most `solved` crates already on a goal. Nobody starts on ice:
   * the level format has no sign for it.
   */
  hardest(solved: number): number | null {
    let best: number | null = null;
    let top = 0;
    for (let place = 0; place < this.size; place++) {
      // Cheap upper limit first: a detour is never longer than the whole solution.
      const pushes = this.pushes[place]!;
      if (score(pushes, pushes, this.fewestSwitches(place)) <= top) continue;
      const { player, crates } = this.start(place);
      if (this.board.ice[player] || crates.some((c) => this.board.ice[c])) continue;
      if (crates.filter((c) => this.board.goals.includes(c)).length > solved) continue;
      const found = this.difficulty(place).score;
      if (found <= top) continue;
      top = found;
      best = place;
    }
    return best;
  }

  private fill(maxPositions: number): boolean {
    const { walls, ice, goals } = this.board;
    const { blocked, region, count } = this;
    const solved = [...goals].sort((a, b) => a - b);
    for (const cell of solved) blocked[cell] = true;
    for (let cell = 0; cell < walls.length; cell++) {
      if (!blocked[cell]) this.add(this.pack(this.flood(cell), solved), 0, 1);
    }
    for (const cell of solved) blocked[cell] = false;

    for (let place = 0; place < this.size; place++) {
      if (this.size > maxPositions) return false;
      const { player, crates } = this.start(place);
      const pushes = this.pushes[place]! + 1;
      const other = this.fewestSwitches(place) + 1;
      for (const cell of crates) blocked[cell] = true;
      this.flood(player);
      const here = this.regionId;
      const pulls: [number, number, number][] = [];
      crates.forEach((crate, i) => {
        for (const d of this.steps) {
          // On ice it only came to rest here if something stopped it on the other side.
          if (ice[crate] && !blocked[crate - d]) continue;
          // Over ice it may have come from further away.
          for (let to = crate + d; !blocked[to]; to += d) {
            if (region[to] === here && !blocked[to + d]) pulls.push([i, to, to + d]);
            if (!ice[to]) break;
          }
        }
      });
      for (const [i, to, stand] of pulls) {
        const crate = crates[i]!;
        const moved = crates.map((c, j) => (j === i ? to : c)).sort((a, b) => a - b);
        blocked[crate] = false;
        blocked[to] = true;
        const next = this.add(this.pack(this.flood(stand), moved), pushes, FAR);
        blocked[to] = false;
        blocked[crate] = true;
        // Positions come in order of pushes, so the values of this one are final by now.
        if (this.pushes[next] !== pushes) continue;
        const at = next * count + moved.indexOf(to);
        const same = this.switches[place * count + i]!;
        this.switches[at] = Math.min(this.switches[at]!, same, other);
      }
      for (const cell of crates) blocked[cell] = false;
    }
    return true;
  }

  private add(key: number, pushes: number, switches: number): number {
    const known = this.places.get(key);
    if (known !== undefined) return known;
    const place = this.keys.push(key) - 1;
    this.places.set(key, place);
    this.pushes.push(pushes);
    for (let i = 0; i < this.count; i++) this.switches.push(switches);
    return place;
  }

  private fewestSwitches(place: number): number {
    let least = FAR;
    for (let i = 0; i < this.count; i++) {
      least = Math.min(least, this.switches[place * this.count + i]!);
    }
    return least;
  }

  /** Exact while cells ** (crates + 1) stays below 2 ** 53: six crates on a 10 x 10 board. */
  private pack(player: number, crates: readonly number[]): number {
    const cells = this.board.walls.length;
    return crates.reduce((key, crate) => key * cells + crate, player);
  }

  /** Marks all cells the player can walk to and returns the first of them. */
  private flood(from: number): number {
    const { blocked, region } = this;
    const id = ++this.regionId;
    const stack = [from];
    region[from] = id;
    let first = from;
    while (stack.length) {
      const cell = stack.pop()!;
      if (cell < first) first = cell;
      for (const d of this.steps) {
        const next = cell + d;
        if (blocked[next] || region[next] === id) continue;
        region[next] = id;
        stack.push(next);
      }
    }
    return first;
  }

  private distances(goal: number): number[] {
    const { walls, ice } = this.board;
    const result = walls.map(() => FAR);
    result[goal] = 0;
    const queue = [goal];
    for (const cell of queue) {
      for (const d of this.steps) {
        for (let next = cell + d; !walls[next]; next += d) {
          if (!walls[next + d] && result[next] === FAR) {
            result[next] = result[cell]! + 1;
            queue.push(next);
          }
          if (!ice[next]) break;
        }
      }
    }
    return result;
  }

  /** Fewest pushes with every crate on its own goal, as if the others were not there. */
  private pushesAlone(crates: readonly number[]): number {
    const sets = 1 << this.count;
    let least = new Array<number>(sets).fill(Infinity);
    least[0] = 0;
    for (const crate of crates) {
      const next = new Array<number>(sets).fill(Infinity);
      for (let set = 0; set < sets; set++) {
        if (least[set] === Infinity) continue;
        for (let goal = 0; goal < this.count; goal++) {
          if (set & (1 << goal)) continue;
          const taken = set | (1 << goal);
          next[taken] = Math.min(next[taken]!, least[set]! + this.alone[goal]![crate]!);
        }
      }
      least = next;
    }
    return least[sets - 1]!;
  }
}

/** Pushes count a little as well: a long level needs more patience than a short one. */
function score(pushes: number, detour: number, switches: number): number {
  return detour + switches + Math.round(pushes / 4);
}

export function rateLevel(level: Level): Difficulty {
  const inside = playableCells(level);
  const walls = level.walls.map((_, cell) => !inside.has(cell));
  const { width, ice, goals } = level;
  const graph = PositionGraph.explore({ width, walls, ice, goals }, 500_000);
  const place = graph?.find(level);
  if (!graph || place == null) throw new Error('Level is too big or cannot be solved');
  return graph.difficulty(place);
}
