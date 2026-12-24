import { isSolved, offset, type Action, type Direction, type GameState } from './game.ts';

/**
 * What a player would notice about one action. Sound, animation and haptics all react to
 * these, so they always agree on what happened. Plain data, like the state itself.
 */
export type GameEvent =
  | { readonly type: 'step'; readonly dir: Direction }
  | { readonly type: 'push'; readonly dir: Direction; readonly from: number; readonly to: number }
  /** The pushed crate went on over ice, `cells` further. `hit` tells if something stopped it. */
  | { readonly type: 'slide'; readonly cells: number; readonly hit: boolean }
  /** A crate landed on a goal. `docked` counts the crates on goals now, this one included. */
  | { readonly type: 'dock'; readonly at: number; readonly docked: number; readonly total: number }
  /** A crate left a goal and is not on another one. */
  | { readonly type: 'undock'; readonly at: number }
  /** The move was refused. `crate` is the cell of the crate in the way, null for a wall. */
  | { readonly type: 'blocked'; readonly dir: Direction; readonly crate: number | null }
  | { readonly type: 'undo' }
  | { readonly type: 'restart' }
  | { readonly type: 'solved' };

/** Events of an action, in order. `after` must be `reduce(before, action)`. */
export function eventsFor(before: GameState, action: Action, after: GameState): GameEvent[] {
  if (action.type !== 'move') return after === before ? [] : [{ type: action.type }];

  const { level } = before;
  const { dir } = action;
  if (after === before) {
    if (isSolved(level, before.position)) return [];
    const target = before.position.player + offset(level, dir);
    const crate = before.position.crates.includes(target) ? target : null;
    return [{ type: 'blocked', dir, crate }];
  }
  if (after.position.pushes === before.position.pushes) return [{ type: 'step', dir }];

  const from = after.position.player;
  const to = after.position.crates.find((c) => !before.position.crates.includes(c))!;
  const events: GameEvent[] = [{ type: 'push', dir, from, to }];
  const cells = (to - from) / offset(level, dir) - 1;
  if (cells) events.push({ type: 'slide', cells, hit: level.ice[to]! });
  if (level.goals.includes(to)) {
    const docked = after.position.crates.filter((c) => level.goals.includes(c)).length;
    events.push({ type: 'dock', at: to, docked, total: level.crates.length });
  } else if (level.goals.includes(from)) {
    events.push({ type: 'undock', at: from });
  }
  if (isSolved(level, after.position)) events.push({ type: 'solved' });
  return events;
}
