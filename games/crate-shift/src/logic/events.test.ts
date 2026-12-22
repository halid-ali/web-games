import { describe, expect, it } from 'vitest';
import { eventsFor, type GameEvent } from './events.ts';
import { newGame, reduce, type Action, type Direction, type GameState } from './game.ts';
import { parseLevel } from './level.ts';

const move = (dir: Direction): Action => ({ type: 'move', dir });

function run(state: GameState, ...actions: Action[]): { state: GameState; events: GameEvent[] } {
  let events: GameEvent[] = [];
  for (const action of actions) {
    const after = reduce(state, action);
    events = eventsFor(state, action, after);
    state = after;
  }
  return { state, events };
}

describe('eventsFor', () => {
  // Row 1 starts at index 9: @ = 10, $ = 11, goal = 12, second crate = 14, goal = 15.
  const level = parseLevel(`
#########
#@$. $. #
#       #
#########`);
  const start = newGame(level);
  const at = level.player;

  it('reports a step', () => {
    expect(run(start, move('down')).events).toEqual([{ type: 'step', dir: 'down' }]);
  });

  it('reports a push onto a goal with the number of docked crates', () => {
    expect(run(start, move('right')).events).toEqual([
      { type: 'push', dir: 'right', from: at + 1, to: at + 2 },
      { type: 'dock', at: at + 2, docked: 1, total: 2 },
    ]);
  });

  it('reports a crate leaving its goal', () => {
    expect(run(start, move('right'), move('right')).events).toEqual([
      { type: 'push', dir: 'right', from: at + 2, to: at + 3 },
      { type: 'undock', at: at + 2 },
    ]);
  });

  it('reports what blocks a move', () => {
    expect(run(start, move('left')).events).toEqual([
      { type: 'blocked', dir: 'left', crate: null },
    ]);
    const stuck = run(start, move('right'), move('right'), move('right'));
    expect(stuck.events).toEqual([{ type: 'blocked', dir: 'right', crate: at + 3 }]);
  });

  it('reports undo and restart, and nothing when there is nothing to undo', () => {
    expect(run(start, { type: 'undo' }).events).toEqual([]);
    expect(run(start, move('down'), { type: 'undo' }).events).toEqual([{ type: 'undo' }]);
    expect(run(start, move('down'), { type: 'restart' }).events).toEqual([{ type: 'restart' }]);
  });

  it('ends with solved, then stays quiet', () => {
    const small = newGame(
      parseLevel(`
#####
#@$.#
#####`),
    );
    const done = run(small, move('right'));
    expect(done.events.map((e) => e.type)).toEqual(['push', 'dock', 'solved']);
    expect(run(done.state, move('left')).events).toEqual([]);
  });
});
