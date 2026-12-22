import type { KeyValueStorage } from '@web-games/core';

export interface Score {
  readonly moves: number;
  readonly pushes: number;
}

/** Best score per solved level id. */
export interface Progress {
  readonly best: Readonly<Record<string, Score>>;
}

export const EMPTY_PROGRESS: Progress = { best: {} };
const STORAGE_KEY = 'progress.v1';

/** Fewer moves wins; pushes break ties. */
function isBetter(a: Score, b: Score): boolean {
  return a.moves < b.moves || (a.moves === b.moves && a.pushes < b.pushes);
}

export function recordSolve(progress: Progress, id: string, score: Score): Progress {
  const old = progress.best[id];
  if (old && !isBetter(score, old)) return progress;
  return { best: { ...progress.best, [id]: { moves: score.moves, pushes: score.pushes } } };
}

/** Unsolved levels a player can choose from, so one hard level does not end the game. */
export const OPEN_LEVELS = 3;

/** Open are all solved levels and the first few unsolved ones. */
export function isUnlocked(progress: Progress, ids: readonly string[], index: number): boolean {
  const id = ids[index];
  if (id === undefined) return false;
  if (id in progress.best) return true;
  return ids.slice(0, index).filter((other) => !(other in progress.best)).length < OPEN_LEVELS;
}

export function solvedCount(progress: Progress, ids: readonly string[]): number {
  return ids.filter((id) => id in progress.best).length;
}

function isScore(value: unknown): value is Score {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return Number.isInteger(v.moves) && Number.isInteger(v.pushes);
}

export async function loadProgress(storage: KeyValueStorage): Promise<Progress> {
  try {
    const raw = await storage.get(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    const best = (parsed as { best?: unknown }).best;
    if (typeof best !== 'object' || best === null) return EMPTY_PROGRESS;
    const clean: Record<string, Score> = {};
    for (const [id, score] of Object.entries(best)) if (isScore(score)) clean[id] = score;
    return { best: clean };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export async function saveProgress(storage: KeyValueStorage, progress: Progress): Promise<void> {
  await storage.set(STORAGE_KEY, JSON.stringify(progress));
}
