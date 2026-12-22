import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@web-games/core';
import {
  EMPTY_PROGRESS,
  OPEN_LEVELS,
  isUnlocked,
  loadProgress,
  recordSolve,
  saveProgress,
  solvedCount,
} from './progress.ts';

describe('progress', () => {
  it('keeps the better score', () => {
    let p = recordSolve(EMPTY_PROGRESS, 'a', { moves: 10, pushes: 3 });
    p = recordSolve(p, 'a', { moves: 12, pushes: 2 });
    expect(p.best.a).toEqual({ moves: 10, pushes: 3 });
    p = recordSolve(p, 'a', { moves: 10, pushes: 2 });
    expect(p.best.a).toEqual({ moves: 10, pushes: 2 });
  });

  it('keeps the first unsolved levels open, so a hard one can wait', () => {
    const many = ['a', 'b', 'c', 'd', 'e', 'f'];
    const open = (p: typeof EMPTY_PROGRESS) => many.filter((_, i) => isUnlocked(p, many, i));
    expect(OPEN_LEVELS).toBe(3);
    expect(open(EMPTY_PROGRESS)).toEqual(['a', 'b', 'c']);
    // Skipping "b" and solving "c" opens one more level, not two.
    let p = recordSolve(EMPTY_PROGRESS, 'a', { moves: 1, pushes: 1 });
    p = recordSolve(p, 'c', { moves: 1, pushes: 1 });
    expect(open(p)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(solvedCount(p, many)).toBe(2);
    expect(isUnlocked(p, many, many.length)).toBe(false);
  });

  it('saves and loads', async () => {
    const storage = createMemoryStorage();
    const p = recordSolve(EMPTY_PROGRESS, 'b', { moves: 5, pushes: 2 });
    await saveProgress(storage, p);
    expect(await loadProgress(storage)).toEqual(p);
  });

  it('ignores broken saved data', async () => {
    const storage = createMemoryStorage();
    await storage.set('progress.v1', '{not json');
    expect(await loadProgress(storage)).toEqual(EMPTY_PROGRESS);
    await storage.set(
      'progress.v1',
      JSON.stringify({ best: { a: { moves: 'x' }, b: { moves: 3, pushes: 1 } } }),
    );
    expect(await loadProgress(storage)).toEqual({ best: { b: { moves: 3, pushes: 1 } } });
  });
});
