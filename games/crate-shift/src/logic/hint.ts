import { offset, tryMove, type Direction, type Position } from './game.ts';
import type { Level } from './level.ts';
import { shortestSolution } from './solver.ts';

export type Hint =
  /** Push the crate on cell `crate` in this direction next. */
  | { readonly type: 'push'; readonly crate: number; readonly dir: Direction }
  /** The level cannot be solved from here; it can again after `undos` undo steps. */
  | { readonly type: 'stuck'; readonly undos: number };

/** What a hint needs from the game state. Plain data, so it can be sent to a worker. */
export interface HintRequest {
  readonly level: Level;
  readonly position: Position;
  readonly history: readonly Position[];
}

/** The next push of the shortest solution, or how far to go back. Null once solved. */
export function findHint({ level, position, history }: HintRequest): Hint | null {
  const solution = shortestSolution(level, position);
  if (!solution) return { type: 'stuck', undos: undosNeeded(level, history) };
  let at = position;
  for (const dir of solution) {
    const next = tryMove(level, at, dir);
    if (!next) return null;
    if (next.pushes > at.pushes)
      return { type: 'push', crate: at.player + offset(level, dir), dir };
    at = next;
  }
  return null;
}

/**
 * Once a level cannot be solved it stays that way, so halving the history finds the last
 * good position in a few searches. The start is always solvable.
 */
function undosNeeded(level: Level, history: readonly Position[]): number {
  let good = 0;
  let bad = history.length;
  while (bad - good > 1) {
    const middle = (good + bad) >> 1;
    if (shortestSolution(level, history[middle])) good = middle;
    else bad = middle;
  }
  return history.length - good;
}
