import { describe, expect, it } from 'vitest';
import { isSolved, newGame, reduce, startPosition } from './game.ts';
import { parseLevel } from './level.ts';
import { liveCells, solve } from './solver.ts';

describe('solve', () => {
  it('solves a simple level with the fewest pushes', () => {
    const level = parseLevel(`
#######
#@ $ .#
#######`);
    const solution = solve(level);
    expect(solution?.pushes).toBe(2);
    expect(solution?.moves).toEqual(['right', 'right', 'right']);
  });

  it('returns null when a crate is stuck in a corner', () => {
    const level = parseLevel(`
######
#$  .#
# @  #
######`);
    expect(solve(level)).toBeNull();
  });

  it('returns null when crates block each other', () => {
    const level = parseLevel(`
#######
#@$$..#
#######`);
    expect(solve(level)).toBeNull();
  });

  it('solves from a mid-game position', () => {
    const level = parseLevel(`
#######
#@ $ .#
#######`);
    const mid = reduce(newGame(level), { type: 'move', dir: 'right' });
    expect(solve(level, mid.position)?.moves).toEqual(['right', 'right']);
    expect(solve(level, startPosition(level))?.pushes).toBe(2);
  });

  it('produces moves that really solve the level', () => {
    const level = parseLevel(`
#######
#.   .#
# $#$ #
#  @  #
#######`);
    const solution = solve(level)!;
    const end = solution.moves.reduce((s, dir) => reduce(s, { type: 'move', dir }), newGame(level));
    expect(isSolved(level, end.position)).toBe(true);
  });
});

describe('liveCells', () => {
  it('marks corners without a goal as dead', () => {
    const level = parseLevel(`
######
#   .#
# @$ #
######`);
    const live = liveCells(level);
    expect(live.has(7)).toBe(false); // top-left corner
    expect(live.has(10)).toBe(true); // the goal
  });
});
