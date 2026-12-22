export type Stars = 1 | 2 | 3;
export const MAX_STARS = 3;

/** Most moves that still earn the given stars. Any solution earns one. */
export function moveLimit(stars: Stars, bestMoves: number): number {
  // Whole-number math, so 50 moves give exactly 55 and not 55.00000000000001 rounded up.
  if (stars === 3) return Math.ceil((bestMoves * 11) / 10);
  if (stars === 2) return Math.ceil((bestMoves * 3) / 2);
  return Infinity;
}

export function starsFor(moves: number, bestMoves: number): Stars {
  if (moves <= moveLimit(3, bestMoves)) return 3;
  return moves <= moveLimit(2, bestMoves) ? 2 : 1;
}
