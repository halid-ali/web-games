import { describe, expect, it } from 'vitest';
import { rateLevel, type Difficulty } from '../../tools/difficulty.ts';
import { isSolved, newGame, reduce } from './game.ts';
import { CHAPTERS, LEVELS, type LevelInfo } from './levels.ts';
import { shortestSolution, solve } from './solver.ts';

/** Solving takes most of the time here, so each level is solved once. */
const solutions = new Map<string, ReturnType<typeof solve>>();
function solution({ id, level }: LevelInfo): ReturnType<typeof solve> {
  if (!solutions.has(id)) solutions.set(id, solve(level));
  return solutions.get(id)!;
}

/** The same goes for the difficulty. */
const ratings = new Map<string, Difficulty>();
function rating({ id, level }: LevelInfo): Difficulty {
  if (!ratings.has(id)) ratings.set(id, rateLevel(level));
  return ratings.get(id)!;
}

describe('LEVELS', () => {
  it('has unique ids, names and maps', () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
    expect(new Set(LEVELS.map((l) => l.name)).size).toBe(LEVELS.length);
    expect(new Set(LEVELS.map((l) => JSON.stringify(l.level))).size).toBe(LEVELS.length);
  });

  it('belong to exactly one chapter each', () => {
    expect(CHAPTERS.reduce((sum, c) => sum + c.count, 0)).toBe(LEVELS.length);
  });

  it('does not start already solved', () => {
    for (const { level } of LEVELS) expect(isSolved(level, newGame(level).position)).toBe(false);
  });

  it.each(LEVELS.map((l) => [l.id, l] as const))('%s is solvable', (_, info) => {
    const { level } = info;
    const found = solution(info);
    expect(found).not.toBeNull();
    const end = found!.moves.reduce((s, dir) => reduce(s, { type: 'move', dir }), newGame(level));
    expect(isSolved(level, end.position)).toBe(true);
  });

  it.each(LEVELS.map((l) => [l.id, l] as const))('%s states its fewest moves', (_, info) => {
    expect(info.bestMoves).toBe(shortestSolution(info.level)?.length);
  });

  // Also fills the ratings one by one, so the next test stays fast with any number of levels.
  it.each(LEVELS.map((l) => [l.id, l] as const))('%s is rated like it is solved', (_, info) => {
    expect(rating(info).pushes).toBe(solution(info)!.pushes);
  });

  it('keeps ice in its own chapter at the end', () => {
    const { id, count } = CHAPTERS.at(-1)!;
    expect(id).toBe('iceHouse');
    const icy = LEVELS.map((l) => l.level.ice.includes(true));
    expect(icy).toEqual(LEVELS.map((_, i) => i >= LEVELS.length - count));
  });

  it('is ordered from easy to hard, with a new start on ice', () => {
    const scores = LEVELS.map((l) => rating(l).score);
    const ice = scores.splice(LEVELS.length - CHAPTERS.at(-1)!.count);
    for (const part of [scores, ice]) expect(part).toEqual([...part].sort((a, b) => a - b));
  });
});
