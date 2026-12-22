import { describe, expect, it } from 'vitest';
import { newGame, reduce, type Direction } from './game.ts';
import { parseLevel } from './level.ts';
import { planTap } from './path.ts';

// 7 cells wide. Row 1: player 8, crate 10. Row 3: crate 24 closes off cells 25 and 26.
const level = parseLevel(`
#######
#@ $ .#
# ### #
# ##$.#
#######`);
const start = newGame(level);
const plan = (cell: number, state = start) => planTap(level, state.position, cell);

describe('planTap', () => {
  it('walks the shortest way to a free cell', () => {
    expect(plan(9)).toEqual({ type: 'walk', path: ['right'] });
    expect(plan(22)).toEqual({ type: 'walk', path: ['down', 'down'] });
  });

  it('never walks through or into a crate', () => {
    // Cell 11 is free but lies behind the crate.
    expect(plan(11)).toEqual({ type: 'unreachable' });
    expect(plan(10)).toEqual({ type: 'unreachable' });
  });

  it('pushes a crate right next to the player', () => {
    const beside = reduce(start, { type: 'move', dir: 'right' });
    expect(plan(10, beside)).toEqual({ type: 'push', dir: 'right' });
  });

  it('refuses walls and ignores the cell the player stands on', () => {
    expect(plan(0)).toEqual({ type: 'unreachable' });
    expect(plan(8)).toBeNull();
  });

  it('goes around obstacles', () => {
    const room = parseLevel(`
#####
#@$.#
#   #
#####`);
    expect(planTap(room, newGame(room).position, 8)).toEqual({
      type: 'walk',
      path: ['down', 'right', 'right', 'up'],
    });
  });
});

describe('joined moves', () => {
  const step = (dir: Direction, joined: boolean) =>
    joined ? ({ type: 'move', dir, joined } as const) : ({ type: 'move', dir } as const);

  it('are undone together but each count as a move', () => {
    const first = reduce(start, step('down', false));
    const walked = reduce(first, step('down', true));
    expect(walked.position).toMatchObject({ player: 22, moves: 2 });
    expect(reduce(walked, { type: 'undo' })).toEqual(start);
  });

  it('never push a crate', () => {
    const beside = reduce(start, step('right', false));
    expect(reduce(beside, step('right', true))).toBe(beside);
  });
});
