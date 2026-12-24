import type { Reducer } from '@web-games/core';
import type { Level } from './level.ts';

export type Direction = 'up' | 'down' | 'left' | 'right';
export const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

export type Action =
  /**
   * `joined` marks a further step of a longer walk: it is undone together with the step
   * before it, and it never pushes.
   */
  { type: 'move'; dir: Direction; joined?: boolean } | { type: 'undo' } | { type: 'restart' };

/** One snapshot of the board. Plain data, so it can be saved or sent over a network. */
export interface Position {
  readonly player: number;
  /** Sorted crate positions. */
  readonly crates: readonly number[];
  readonly moves: number;
  readonly pushes: number;
}

export interface GameState {
  readonly level: Level;
  readonly position: Position;
  /** Earlier positions, oldest first. Used by undo. */
  readonly history: readonly Position[];
}

export function offset(level: Level, dir: Direction): number {
  switch (dir) {
    case 'up':
      return -level.width;
    case 'down':
      return level.width;
    case 'left':
      return -1;
    case 'right':
      return 1;
  }
}

export function startPosition(level: Level): Position {
  return { player: level.player, crates: level.crates, moves: 0, pushes: 0 };
}

export function newGame(level: Level): GameState {
  return { level, position: startPosition(level), history: [] };
}

/**
 * Where a crate comes to rest after a push by `d`: the next cell, or on ice the last free
 * cell before something stops it or the ice ends. Its own cell if it cannot move at all.
 */
export function landing(
  level: Pick<Level, 'walls' | 'ice'>,
  crate: number,
  d: number,
  isCrate: (cell: number) => boolean,
): number {
  let at = crate;
  do {
    const next = at + d;
    if (level.walls[next] || isCrate(next)) break;
    at = next;
  } while (level.ice[at]);
  return at;
}

/** Returns the next position, or null if the move is blocked. */
export function tryMove(level: Level, pos: Position, dir: Direction): Position | null {
  const d = offset(level, dir);
  const target = pos.player + d;
  if (level.walls[target]) return null;
  const crateIndex = pos.crates.indexOf(target);
  if (crateIndex === -1) {
    return { ...pos, player: target, moves: pos.moves + 1 };
  }
  const rest = landing(level, target, d, (cell) => pos.crates.includes(cell));
  if (rest === target) return null;
  const crates = pos.crates.map((c, i) => (i === crateIndex ? rest : c)).sort((a, b) => a - b);
  return { player: target, crates, moves: pos.moves + 1, pushes: pos.pushes + 1 };
}

export function isSolved(level: Level, pos: Position): boolean {
  return pos.crates.every((c) => level.goals.includes(c));
}

export const reduce: Reducer<GameState, Action> = (state, action) => {
  switch (action.type) {
    case 'move': {
      if (isSolved(state.level, state.position)) return state;
      const next = tryMove(state.level, state.position, action.dir);
      if (!next) return state;
      if (action.joined && state.history.length) {
        return next.pushes === state.position.pushes ? { ...state, position: next } : state;
      }
      return { ...state, position: next, history: [...state.history, state.position] };
    }
    case 'undo': {
      const previous = state.history[state.history.length - 1];
      if (!previous) return state;
      return { ...state, position: previous, history: state.history.slice(0, -1) };
    }
    case 'restart':
      return newGame(state.level);
  }
};
