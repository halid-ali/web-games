import { describe, expect, it } from 'vitest';
import { chapterOf, DIFFICULTY, JOURNEY, themeFor } from './journey.ts';
import { LEVELS } from './logic/index.ts';
import { badge } from './ui/badge.ts';

describe('journey', () => {
  it('covers every level once, in order', () => {
    expect(JOURNEY.flatMap(({ levels }) => levels)).toEqual(LEVELS.map(({ id }) => id));
    LEVELS.forEach(({ id }, i) => {
      const { first, levels } = JOURNEY[chapterOf(i)]!;
      expect(levels[i - first]).toBe(id);
    });
    expect(chapterOf(-1)).toBe(0);
  });

  it('shows every chapter in its own place, unless the player chose one for all', () => {
    const themes = (choice: Parameters<typeof themeFor>[0]) =>
      JOURNEY.map((_, i) => themeFor(choice, i));
    expect(themes('journey')).toEqual(['day', 'warehouse', 'forest', 'night', 'mine', 'ice']);
    expect(new Set(themes('forest'))).toEqual(new Set(['forest']));
  });

  it('marks how hard a chapter is, and the one with a rule of its own', () => {
    expect(JOURNEY.map(({ id }) => DIFFICULTY[id])).toEqual([1, 2, 3, 4, 5, null]);
    expect(badge(3)).toContain('>3</text>');
    expect(badge(null)).not.toContain('<text');
  });
});
