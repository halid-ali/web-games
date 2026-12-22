import { describe, expect, it } from 'vitest';
import { newGame, reduce, type Direction, type GameState } from './game.ts';
import { findHint } from './hint.ts';
import { parseLevel } from './level.ts';
import { LEVELS } from './levels.ts';
import { planTap } from './path.ts';

const play = (state: GameState, ...dirs: Direction[]) =>
  dirs.reduce((s, dir) => reduce(s, { type: 'move', dir }), state);

describe('findHint', () => {
  // Pushing the crate up puts it against the wall, away from the goal.
  const level = parseLevel(`
######
#    #
# $ .#
# @  #
######`);
  const start = newGame(level);

  it('names the next crate and direction, also when the player has to walk first', () => {
    expect(findHint(start)).toEqual({ type: 'push', crate: 14, dir: 'right' });
  });

  it('says how many undos lead back to a solvable position', () => {
    const stuck = play(start, 'up');
    expect(findHint(stuck)).toEqual({ type: 'stuck', undos: 1 });
    // Walking on does not help; every step has to be taken back.
    const later = play(stuck, 'left', 'down', 'right');
    expect(findHint(later)).toEqual({ type: 'stuck', undos: 4 });
    const back = [1, 2, 3, 4].reduce((s) => reduce(s, { type: 'undo' }), later);
    expect(findHint(back)?.type).toBe('push');
  });

  it('has nothing to say once the level is solved', () => {
    expect(findHint(play(start, 'left', 'up', 'right', 'right'))).toBeNull();
  });

  it('leads through a whole level in the fewest moves', () => {
    const info = LEVELS[4]!;
    let state = newGame(info.level);
    for (let hint = findHint(state); hint; hint = findHint(state)) {
      if (hint.type !== 'push') throw new Error('A hint led to a dead end');
      const { width } = info.level;
      const step = { up: -width, down: width, left: -1, right: 1 }[hint.dir];
      const walk = planTap(info.level, state.position, hint.crate - step);
      if (walk?.type === 'walk') state = play(state, ...walk.path);
      state = play(state, hint.dir);
    }
    expect(state.position.moves).toBe(info.bestMoves);
  });
});
