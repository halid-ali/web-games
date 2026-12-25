import type { KeyValueStorage } from '@web-games/core';

export interface Score {
  readonly moves: number;
  readonly pushes: number;
}

export interface Progress {
  /** Best score per solved level id. */
  readonly best: Readonly<Record<string, Score>>;
  /** The level that was opened last. Missing in saves from before the opening screen. */
  readonly last?: string;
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
  return {
    ...progress,
    best: { ...progress.best, [id]: { moves: score.moves, pushes: score.pushes } },
  };
}

/** Unsolved levels a player can choose from in each chapter, so one hard level does not end it. */
export const OPEN_LEVELS = 3;

/**
 * Open are all solved levels and the first few unsolved ones of every chapter. A strong player
 * can start with a hard chapter right away.
 */
export function isUnlocked(
  progress: Progress,
  chapters: readonly (readonly string[])[],
  id: string,
): boolean {
  if (id in progress.best) return true;
  const chapter = chapters.find((ids) => ids.includes(id));
  if (!chapter) return false;
  const before = chapter.slice(0, chapter.indexOf(id));
  return before.length - solvedCount(progress, before) < OPEN_LEVELS;
}

/**
 * The level to go on with: the last one played, or after it was solved the next one that is not.
 * A strong player who started with a hard chapter stays there. Null when everything is solved.
 */
export function nextLevel(
  progress: Progress,
  chapters: readonly (readonly string[])[],
  isOpen = (id: string) => isUnlocked(progress, chapters, id),
): string | null {
  const ids = chapters.flat();
  const waits = (id: string) => !(id in progress.best) && isOpen(id);
  const from = Math.max(0, ids.indexOf(progress.last ?? ''));
  return ids.slice(from).find(waits) ?? ids.find(waits) ?? null;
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
    const { last } = parsed as { last?: unknown };
    return typeof last === 'string' ? { best: clean, last } : { best: clean };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export async function saveProgress(storage: KeyValueStorage, progress: Progress): Promise<void> {
  await storage.set(STORAGE_KEY, JSON.stringify(progress));
}
