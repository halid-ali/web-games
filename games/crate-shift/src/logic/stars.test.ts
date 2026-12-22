import { describe, expect, it } from 'vitest';
import { LEVELS } from './levels.ts';
import { moveLimit, starsFor } from './stars.ts';

describe('stars', () => {
  it('allows a tenth more moves for three stars and half more for two', () => {
    expect([42, 47, 48, 63, 64, 500].map((moves) => starsFor(moves, 42))).toEqual([
      3, 3, 2, 2, 1, 1,
    ]);
    expect(moveLimit(3, 50)).toBe(55);
  });

  it('gives every level a reachable limit for each star', () => {
    for (const { id, bestMoves } of LEVELS) {
      expect(moveLimit(3, bestMoves), id).toBeGreaterThanOrEqual(bestMoves);
      expect(moveLimit(2, bestMoves), id).toBeGreaterThanOrEqual(moveLimit(3, bestMoves));
    }
  });
});
