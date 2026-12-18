import { describe, expect, it } from 'vitest';
import { isSolved, newGame, reduce, type Action, type GameState } from './game.ts';
import { parseLevel } from './level.ts';

const play = (state: GameState, ...actions: Action[]) => actions.reduce(reduce, state);
const move = (dir: 'up' | 'down' | 'left' | 'right'): Action => ({ type: 'move', dir });

const corridor = parseLevel(`
#######
#@ $ .#
#######`);

describe('reduce', () => {
  it('walks onto floor and counts the move', () => {
    const s = play(newGame(corridor), move('right'));
    expect(s.position.player).toBe(9);
    expect(s.position.moves).toBe(1);
    expect(s.position.pushes).toBe(0);
  });

  it('does not walk into a wall', () => {
    const start = newGame(corridor);
    expect(play(start, move('up'))).toBe(start);
    expect(play(start, move('left'))).toBe(start);
  });

  it('pushes a crate and counts the push', () => {
    const s = play(newGame(corridor), move('right'), move('right'));
    expect(s.position.player).toBe(10);
    expect(s.position.crates).toEqual([11]);
    expect(s.position.pushes).toBe(1);
  });

  it('does not push a crate into a wall or another crate', () => {
    const level = parseLevel(`
#######
#@$$..#
#######`);
    const start = newGame(level);
    expect(play(start, move('right'))).toBe(start);
    const wall = parseLevel(`
#####
#.@$#
#####`);
    const s = newGame(wall);
    expect(play(s, move('right'))).toBe(s);
  });

  it('detects a solved board and ignores moves after it', () => {
    const solved = play(newGame(corridor), move('right'), move('right'), move('right'));
    expect(isSolved(corridor, solved.position)).toBe(true);
    expect(play(solved, move('left'))).toBe(solved);
  });

  it('undoes moves one at a time', () => {
    const start = newGame(corridor);
    const s = play(start, move('right'), move('right'));
    const once = play(s, { type: 'undo' });
    expect(once.position.player).toBe(9);
    expect(once.position.crates).toEqual([10]);
    const twice = play(once, { type: 'undo' });
    expect(twice.position).toEqual(start.position);
    expect(play(twice, { type: 'undo' })).toBe(twice);
  });

  it('restarts to the start position with an empty history', () => {
    const s = play(newGame(corridor), move('right'), move('right'), { type: 'restart' });
    expect(s).toEqual(newGame(corridor));
  });

  it('keeps the state JSON-serializable', () => {
    const s = play(newGame(corridor), move('right'), move('right'));
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});
