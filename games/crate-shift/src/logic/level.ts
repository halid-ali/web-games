/**
 * Level format (one character per cell, rows separated by newlines):
 *   #  wall          @  player          $  crate
 *   .  goal          +  player on goal  *  crate on goal
 *   space, - or _    floor
 *   ~  ice           o  goal on ice
 */
export interface Level {
  readonly width: number;
  readonly height: number;
  /** walls[index] is true for a wall. index = y * width + x. */
  readonly walls: readonly boolean[];
  /** ice[index] is true for ice, where a pushed crate slides on. Goals can lie on ice. */
  readonly ice: readonly boolean[];
  readonly goals: readonly number[];
  readonly player: number;
  /** Sorted crate positions. */
  readonly crates: readonly number[];
}

export class LevelError extends Error {}

export function parseLevel(text: string): Level {
  const rows = text.replace(/\r/g, '').split('\n');
  while (rows.length && rows[0]!.trim() === '') rows.shift();
  while (rows.length && rows[rows.length - 1]!.trim() === '') rows.pop();
  const height = rows.length;
  const width = Math.max(0, ...rows.map((r) => r.length));
  if (!height || !width) throw new LevelError('Level is empty');

  const walls: boolean[] = [];
  const ice: boolean[] = [];
  const goals: number[] = [];
  const crates: number[] = [];
  let player = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ch = rows[y]![x] ?? ' ';
      const i = y * width + x;
      walls.push(ch === '#');
      ice.push(ch === '~' || ch === 'o');
      if (ch === '.' || ch === '+' || ch === '*' || ch === 'o') goals.push(i);
      if (ch === '$' || ch === '*') crates.push(i);
      if (ch === '@' || ch === '+') {
        if (player !== -1) throw new LevelError('Level has more than one player');
        player = i;
      }
      if (!'#@+$*. -_~o'.includes(ch)) throw new LevelError(`Unknown character "${ch}"`);
    }
  }

  if (player === -1) throw new LevelError('Level has no player');
  if (!crates.length) throw new LevelError('Level has no crates');
  if (crates.length !== goals.length) {
    throw new LevelError(`Level has ${crates.length} crates but ${goals.length} goals`);
  }

  const level: Level = { width, height, walls, ice, goals, player, crates };
  assertEnclosed(level);
  return level;
}

/** The player must not be able to walk off the edge of the map. */
function assertEnclosed(level: Level): void {
  const { width, height, walls } = level;
  const seen = new Set<number>([level.player]);
  const stack = [level.player];
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width;
    const y = (i - x) / width;
    if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
      throw new LevelError('Level is not enclosed by walls');
    }
    for (const n of [i - 1, i + 1, i - width, i + width]) {
      if (!walls[n] && !seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  for (const c of [...level.crates, ...level.goals]) {
    if (!seen.has(c)) throw new LevelError('A crate or goal is outside the playable area');
  }
}

/** Floor cells the player can reach when crates are ignored. */
export function playableCells(level: Level): Set<number> {
  const { width, walls } = level;
  const seen = new Set([level.player]);
  const stack = [level.player];
  while (stack.length) {
    const i = stack.pop()!;
    for (const n of [i - 1, i + 1, i - width, i + width]) {
      if (!walls[n] && !seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return seen;
}

/** Walls worth drawing: those next to the playable area, diagonals included. */
export function visibleWalls(level: Level, playable: ReadonlySet<number>): number[] {
  const { width, height, walls } = level;
  const result: number[] = [];
  for (let i = 0; i < walls.length; i++) {
    if (!walls[i]) continue;
    const x = i % width;
    const y = (i - x) / width;
    let near = false;
    for (let dy = -1; dy <= 1 && !near; dy++) {
      for (let dx = -1; dx <= 1 && !near; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        near = nx >= 0 && ny >= 0 && nx < width && ny < height && playable.has(ny * width + nx);
      }
    }
    if (near) result.push(i);
  }
  return result;
}
