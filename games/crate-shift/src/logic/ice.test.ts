import { describe, expect, it } from 'vitest';
import { eventsFor } from './events.ts';
import { isSolved, newGame, reduce, type Direction, type GameState } from './game.ts';
import { findHint } from './hint.ts';
import { parseLevel } from './level.ts';
import { liveCells, shortestSolution, solve } from './solver.ts';

const play = (state: GameState, ...dirs: Direction[]) =>
  dirs.reduce((s, dir) => reduce(s, { type: 'move', dir }), state);

const start = (map: string) => newGame(parseLevel(map));

/** Row 1 starts at index 9, so the crate at index 11 is in column 2. */
const row = (cells: string) => start(`#########\n${cells}\n#########`);

describe('ice', () => {
  it('lets a crate slide to the first cell behind it, in one push', () => {
    const { player, crates, moves, pushes } = play(row('#@$~~~ .#'), 'right').position;
    expect({ player, crates, moves, pushes }).toEqual({
      player: 11,
      crates: [15],
      moves: 1,
      pushes: 1,
    });
  });

  it('stops a crate at a wall and at another crate', () => {
    expect(play(row('#@$~~~~o#'), 'right').position.crates).toEqual([16]);
    expect(play(row('#@$~~~*.#'), 'right').position.crates).toEqual([14, 15]);
  });

  it('carries a crate across a goal that lies on ice', () => {
    const state = play(row('#@$~o~  #'), 'right');
    expect(state.position.crates).toEqual([15]);
    expect(isSolved(state.level, state.position)).toBe(false);
  });

  it('does not carry the player', () => {
    const state = play(start('#######\n#@~~~ #\n# $.  #\n#######'), 'right', 'right');
    expect(state.position.player).toBe(10);
  });

  it('refuses a push where the crate cannot move, and takes a slide back in one undo', () => {
    const before = row('#@$~~~ .#');
    const after = play(before, 'right');
    expect(reduce(after, { type: 'undo' }).position).toEqual(before.position);
    const stuck = play(row('#@$~~~~o#'), 'right', 'right', 'right', 'right', 'right');
    expect(play(stuck, 'right')).toBe(stuck);
  });

  it('reports how far the crate slid and whether something stopped it', () => {
    const events = (state: GameState) =>
      eventsFor(
        state,
        { type: 'move', dir: 'right' },
        reduce(state, { type: 'move', dir: 'right' }),
      );
    expect(events(row('#@$~~~ .#'))).toEqual([
      { type: 'push', dir: 'right', from: 11, to: 15 },
      { type: 'slide', cells: 3, hit: false },
    ]);
    expect(events(row('#@$~~~~o#')).slice(1)).toEqual([
      { type: 'slide', cells: 4, hit: true },
      { type: 'dock', at: 16, docked: 1, total: 1 },
      { type: 'solved' },
    ]);
    // A single cell is no slide.
    expect(events(row('#@$ ~~ .#')).map((e) => e.type)).toEqual(['push']);
  });
});

describe('solving on ice', () => {
  // The goal on ice needs a crate to stop the other one, so the order matters.
  const level = parseLevel(`
#########
#  ~~~o.#
# $~~~~ #
# $     #
#  @    #
#########`);

  it('finds solutions that work in the game', () => {
    const solution = solve(level)!;
    const end = play(newGame(level), ...solution.moves);
    expect(isSolved(level, end.position)).toBe(true);
    expect(end.position.pushes).toBe(solution.pushes);
    const short = shortestSolution(level)!;
    expect(isSolved(level, play(newGame(level), ...short).position)).toBe(true);
    expect(short.length).toBeLessThanOrEqual(solution.moves.length);
  });

  it('gives hints on ice', () => {
    expect(findHint(newGame(level))?.type).toBe('push');
  });

  it('knows that a crate can come from the far side of the ice', () => {
    const live = liveCells(parseLevel('##########\n#@ $~~~. #\n##########'));
    expect(live.has(13)).toBe(true);
    expect(live.has(18)).toBe(false);
  });
});
