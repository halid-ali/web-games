import { Vector3 } from 'three';
import { playableCells, visibleWalls, type Level } from '../logic/index.ts';

/** One cell of the board: its place in the grid and the middle of its floor in the scene. */
export interface Cell {
  readonly index: number;
  readonly col: number;
  readonly row: number;
  readonly x: number;
  readonly z: number;
}

/** Where everything of a level stands. One cell is one unit; the board is centered on 0. */
export interface Plan {
  readonly width: number;
  readonly height: number;
  /** Plain floor and ice together. */
  readonly floor: readonly Cell[];
  readonly ice: ReadonlySet<number>;
  readonly walls: readonly Cell[];
  readonly goals: readonly Cell[];
  /** Outer walls where something tall hides nothing behind it. */
  readonly quiet: readonly Cell[];
}

export function cellAt(level: Pick<Level, 'width' | 'height'>, index: number): Cell {
  const col = index % level.width;
  const row = Math.floor(index / level.width);
  return {
    index,
    col,
    row,
    x: col - (level.width - 1) / 2,
    z: row - (level.height - 1) / 2,
  };
}

export function toVector({ x, z }: Cell, y = 0): Vector3 {
  return new Vector3(x, y, z);
}

export function planLevel(level: Level): Plan {
  const inside = playableCells(level);
  const at = (i: number) => cellAt(level, i);
  const walls = [...visibleWalls(level, inside)].map(at);
  const isFloor = (col: number, row: number) =>
    col >= 0 && row >= 0 && col < level.width && inside.has(row * level.width + col);
  return {
    width: level.width,
    height: level.height,
    floor: [...inside].map(at),
    ice: new Set([...inside].filter((i) => level.ice[i])),
    walls,
    goals: level.goals.map(at),
    // The camera looks from the front, so only the cells behind a tall thing are covered.
    quiet: walls.filter(({ col, row }) => ![1, 2, 3].some((back) => isFloor(col, row - back))),
  };
}
