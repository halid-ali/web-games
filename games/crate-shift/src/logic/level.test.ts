import { describe, expect, it } from 'vitest';
import { LevelError, parseLevel, playableCells, visibleWalls } from './level.ts';

describe('parseLevel', () => {
  it('reads walls, goals, crates and the player', () => {
    const level = parseLevel(`
#####
#@$.#
#####`);
    expect(level.width).toBe(5);
    expect(level.height).toBe(3);
    expect(level.player).toBe(6);
    expect(level.crates).toEqual([7]);
    expect(level.goals).toEqual([8]);
    expect(level.walls[0]).toBe(true);
    expect(level.walls[6]).toBe(false);
  });

  it('reads a player on a goal and a crate on a goal', () => {
    const level = parseLevel(`
######
#+*$ #
######`);
    expect(level.player).toBe(7);
    expect(level.crates).toEqual([8, 9]);
    expect(level.goals).toEqual([7, 8]);
  });

  it.each([
    ['no player', '#####\n# $.#\n#####'],
    ['two players', '######\n#@@$.#\n######'],
    ['crate and goal count mismatch', '######\n#@$$.#\n######'],
    ['no crates', '####\n#@ #\n####'],
    ['an open edge', '#####\n#@$. \n#####'],
    ['an unknown character', '#####\n#@$x#\n#####'],
  ])('rejects a level with %s', (_, map) => {
    expect(() => parseLevel(map)).toThrow(LevelError);
  });
});

describe('playableCells and visibleWalls', () => {
  const level = parseLevel(`
  ####
###  #
#@$. #
######`);

  it('finds the floor the player can reach', () => {
    const cells = playableCells(level);
    expect(cells.has(level.player)).toBe(true);
    expect(cells.has(0)).toBe(false);
    expect(cells.size).toBe(6);
  });

  it('keeps only walls next to the playable area', () => {
    const walls = visibleWalls(level, playableCells(level));
    expect(walls).not.toContain(0); // outside corner, not a wall at all
    expect(walls).toContain(2); // top wall above the room
    expect(walls.every((i) => level.walls[i])).toBe(true);
  });
});
