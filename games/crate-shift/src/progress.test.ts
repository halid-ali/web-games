import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@web-games/core';
import {
  EMPTY_PROGRESS,
  OPEN_LEVELS,
  isUnlocked,
  loadProgress,
  nextLevel,
  recordSolve,
  saveProgress,
  solvedCount,
  type Progress,
} from './progress.ts';

describe('progress', () => {
  it('keeps the better score', () => {
    let p = recordSolve(EMPTY_PROGRESS, 'a', { moves: 10, pushes: 3 });
    p = recordSolve(p, 'a', { moves: 12, pushes: 2 });
    expect(p.best.a).toEqual({ moves: 10, pushes: 3 });
    p = recordSolve(p, 'a', { moves: 10, pushes: 2 });
    expect(p.best.a).toEqual({ moves: 10, pushes: 2 });
  });

  it('keeps the first unsolved levels of every chapter open, so a hard one can wait', () => {
    const chapters = [
      ['a', 'b', 'c', 'd', 'e', 'f'],
      ['u', 'v', 'w', 'x'],
    ];
    const many = chapters.flat();
    const open = (p: typeof EMPTY_PROGRESS) => many.filter((id) => isUnlocked(p, chapters, id));
    expect(OPEN_LEVELS).toBe(3);
    expect(open(EMPTY_PROGRESS)).toEqual(['a', 'b', 'c', 'u', 'v', 'w']);
    // Skipping "b" and solving "c" opens one more level, not two, and only in that chapter.
    let p = recordSolve(EMPTY_PROGRESS, 'a', { moves: 1, pushes: 1 });
    p = recordSolve(p, 'c', { moves: 1, pushes: 1 });
    expect(open(p)).toEqual(['a', 'b', 'c', 'd', 'e', 'u', 'v', 'w']);
    expect(solvedCount(p, many)).toBe(2);
    expect(isUnlocked(p, chapters, 'unknown')).toBe(false);
  });

  it('goes on where the player was', () => {
    const chapters = [
      ['a', 'b', 'c', 'd', 'e'],
      ['u', 'v', 'w'],
    ];
    const solve = (p: Progress, id: string) => recordSolve(p, id, { moves: 1, pushes: 1 });
    const next = (p: Progress) => nextLevel(p, chapters);
    expect(next(EMPTY_PROGRESS)).toBe('a');
    // Saved before the last level was remembered.
    expect(next(solve(EMPTY_PROGRESS, 'a'))).toBe('b');
    // Somebody who started with a hard chapter stays there.
    const hard: Progress = { ...EMPTY_PROGRESS, last: 'v' };
    expect(next(hard)).toBe('v');
    expect(next(solve(hard, 'v'))).toBe('w');
    // Behind the last level it begins with what was left out.
    expect(next({ ...solve(solve(hard, 'v'), 'w'), last: 'w' })).toBe('a');
    // Locked, for example because all levels were open for a test.
    expect(next({ ...EMPTY_PROGRESS, last: 'e' })).toBe('u');
    // While they are all open he stays at the level he played, however far back it lies.
    expect(nextLevel({ ...EMPTY_PROGRESS, last: 'e' }, chapters, () => true)).toBe('e');
    expect(next({ ...EMPTY_PROGRESS, last: 'unknown' })).toBe('a');
    expect(next(chapters.flat().reduce(solve, EMPTY_PROGRESS))).toBeNull();
  });

  it('saves and loads', async () => {
    const storage = createMemoryStorage();
    const p = { ...recordSolve(EMPTY_PROGRESS, 'b', { moves: 5, pushes: 2 }), last: 'c' };
    await saveProgress(storage, p);
    expect(await loadProgress(storage)).toEqual(p);
  });

  it('ignores broken saved data', async () => {
    const storage = createMemoryStorage();
    await storage.set('progress.v1', '{not json');
    expect(await loadProgress(storage)).toEqual(EMPTY_PROGRESS);
    await storage.set(
      'progress.v1',
      JSON.stringify({ best: { a: { moves: 'x' }, b: { moves: 3, pushes: 1 } }, last: 7 }),
    );
    expect(await loadProgress(storage)).toEqual({ best: { b: { moves: 3, pushes: 1 } } });
  });
});
