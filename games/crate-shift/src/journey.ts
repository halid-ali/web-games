import { CHAPTERS, LEVELS, type ChapterId } from './logic/index.ts';
import type { ThemeId } from './theme.ts';

/** One group of levels: an island on the map. */
export interface Chapter {
  readonly id: ChapterId;
  /** Index of its first level. */
  readonly first: number;
  readonly count: number;
  /** The ids of its levels. */
  readonly levels: readonly string[];
}

let first = 0;
export const JOURNEY: readonly Chapter[] = CHAPTERS.map(({ id, count }) => {
  const levels = LEVELS.slice(first, first + count).map((level) => level.id);
  const chapter = { id, first, count, levels };
  first += count;
  return chapter;
});

/** Index of the chapter that a level belongs to. */
export function chapterOf(level: number): number {
  return Math.max(
    0,
    JOURNEY.findIndex((c) => level >= c.first && level < c.first + c.count),
  );
}

/** Where the levels of a chapter take place. */
export const PLACE_OF: Readonly<Record<ChapterId, ThemeId>> = {
  warmUp: 'day',
  warehouse: 'warehouse',
  expert: 'forest',
  master: 'night',
  legend: 'mine',
  iceHouse: 'ice',
};

/** How hard a chapter is. The ice house has a rule of its own and grows from easy to hard. */
export const DIFFICULTY: Readonly<Record<ChapterId, number | null>> = {
  warmUp: 1,
  warehouse: 2,
  expert: 3,
  master: 4,
  legend: 5,
  iceHouse: null,
};

/** One theme for everything, or the place of each chapter. */
export type ThemeChoice = ThemeId | 'journey';

export function themeFor(choice: ThemeChoice, chapter: number): ThemeId {
  return choice === 'journey' ? PLACE_OF[JOURNEY[chapter]!.id] : choice;
}
