import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@web-games/core';
import {
  EMPTY_PROGRESS,
  isUnlocked,
  loadProgress,
  recordSolve,
  saveProgress,
  solvedCount,
} from './progress.ts';

const ids = ['a', 'b', 'c'];

describe('progress', () => {
  it('keeps the better score', () => {
    let p = recordSolve(EMPTY_PROGRESS, 'a', { moves: 10, pushes: 3 });
    p = recordSolve(p, 'a', { moves: 12, pushes: 2 });
    expect(p.best.a).toEqual({ moves: 10, pushes: 3 });
    p = recordSolve(p, 'a', { moves: 10, pushes: 2 });
    expect(p.best.a).toEqual({ moves: 10, pushes: 2 });
  });

  it('unlocks levels one by one', () => {
    expect(ids.map((_, i) => isUnlocked(EMPTY_PROGRESS, ids, i))).toEqual([true, false, false]);
    const p = recordSolve(EMPTY_PROGRESS, 'a', { moves: 1, pushes: 1 });
    expect(ids.map((_, i) => isUnlocked(p, ids, i))).toEqual([true, true, false]);
    expect(solvedCount(p, ids)).toBe(1);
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
