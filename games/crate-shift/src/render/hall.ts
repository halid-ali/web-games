import { BoxGeometry, type Color } from 'three';
import { HALL, type Theme } from '../theme.ts';
import { blend } from './colors.ts';
import { frostNear } from './ice.ts';
import type { Cell, Plan } from './plan.ts';
import type { Sculpture } from './sculpture.ts';

/** From the wall to the middle of the line on the floor. Goals end well before it. */
export const LINE_GAP = 0.09;
export const LINE_WIDTH = 0.06;

/** What the hall looks like in both styles: where walls, windows, doors and goods go. */
export function hallPlan(plan: Plan, theme: Theme) {
  const key = (col: number, row: number) => row * (plan.width + 2) + col;
  const keys = (cells: readonly Cell[]) => new Set(cells.map((c) => key(c.col, c.row)));
  const [walls, floor, quiet] = [keys(plan.walls), keys(plan.floor), keys(plan.quiet)];
  const has = (set: ReadonlySet<number>) => (cell: Cell, dx: number, dz: number) =>
    set.has(key(cell.col + dx, cell.row + dz));
  const [isWall, isFloor, isQuiet] = [has(walls), has(floor), has(quiet)];
  const frost = frostNear(plan, theme);
  /** The tall wall at the back. It hides nothing, because only the outside lies behind it. */
  const isBack = (cell: Cell) => isQuiet(cell, 0, 0) && isFloor(cell, 0, 1);
  return {
    isWall,
    isBack,
    /** Every fourth part of the back is a roller door, the others are windows. */
    isDoor: (cell: Cell) => cell.col % 4 === 2,
    /** Goods stand on some of the other quiet walls. */
    goods(cell: Cell): 'sacks' | 'barrels' | null {
      if (!isQuiet(cell, 0, 0) || isBack(cell)) return null;
      const n = (cell.col * 3 + cell.row * 5) % 7;
      return n === 0 ? 'sacks' : n < 3 ? 'barrels' : null;
    },
    /** Bricks close to ice are covered in frost. */
    chilled: (color: Color, x: number, z: number): Color =>
      frost ? blend(color, frost.color, frost.at(x, z) * 0.55) : color,
  };
}
export type HallPlan = ReturnType<typeof hallPlan>;

/** A painted line along all walls, `top` above the floor. Its pieces meet in every corner. */
export function floorLine(plan: Plan, { isWall }: HallPlan, matte: Sculpture, top: number): void {
  const line = 0.5 - LINE_GAP;
  const half = LINE_WIDTH / 2;
  for (const cell of plan.floor) {
    if (plan.ice.has(cell.index)) continue;
    matte.startCell(cell.x, cell.z);
    /** From one point to another inside this cell, along x or along z. */
    const paint = (x1: number, z1: number, x2: number, z2: number) => {
      const across = z1 === z2;
      const length = Math.abs(across ? x2 - x1 : z2 - z1);
      const shape = new BoxGeometry(
        across ? length : LINE_WIDTH,
        0.02,
        across ? LINE_WIDTH : length,
      );
      matte.add(shape, HALL.floorLine, {
        at: [cell.x + (x1 + x2) / 2, top - 0.01, cell.z + (z1 + z2) / 2],
      });
    };
    const wall = (dx: number, dz: number) => isWall(cell, dx, dz);
    // In an inner corner a line ends where it meets the other one.
    const reach = (stop: boolean) => (stop ? line + half : 0.5);
    for (const side of [-1, 1]) {
      if (wall(0, side)) paint(-reach(wall(-1, 0)), side * line, reach(wall(1, 0)), side * line);
      if (wall(side, 0)) paint(side * line, -reach(wall(0, -1)), side * line, reach(wall(0, 1)));
      // Around an outer corner the line turns within the cell opposite to it.
      for (const dz of [-1, 1]) {
        if (!wall(side, dz) || wall(side, 0) || wall(0, dz)) continue;
        paint(side * (line - half), dz * line, side * 0.5, dz * line);
        paint(side * line, dz * (line - half), side * line, dz * 0.5);
      }
    }
  }
}
