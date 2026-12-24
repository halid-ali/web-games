import { describe, expect, it } from 'vitest';
import { PositionGraph, rateLevel } from './difficulty.ts';
import { LEVELS } from '../src/logic/levels.ts';
import { parseLevel } from '../src/logic/level.ts';

describe('rateLevel', () => {
  it('sees no difficulty in crates that go straight to their goals', () => {
    const near = rateLevel(parseLevel('######\n#@$.##\n######'));
    expect(near).toEqual({ score: 1, pushes: 1, detour: 0, switches: 1 });
    // Far away is more work, but hardly harder.
    const far = rateLevel(parseLevel('###########\n#@$      .#\n###########'));
    expect(far).toEqual({ score: 3, pushes: 7, detour: 0, switches: 1 });
  });

  it('counts turning to another crate and pushes that only make room', () => {
    const { detour, switches } = rateLevel(LEVELS.find((l) => l.id === 'cs-15')!.level);
    expect(detour).toBeGreaterThan(0);
    expect(switches).toBeGreaterThan(4);
  });

  it('counts a slide over ice as one push', () => {
    const { pushes, detour } = rateLevel(parseLevel('#########\n#@$~~~ .#\n#########'));
    expect({ pushes, detour }).toEqual({ pushes: 2, detour: 0 });
    // It would slide across the goal and never come back.
    expect(() => rateLevel(parseLevel('########\n#@$~o~ #\n########'))).toThrow('cannot be solved');
  });

  it('refuses levels that cannot be solved', () => {
    expect(() => rateLevel(parseLevel('#####\n#$ .#\n#@  #\n#####'))).toThrow('cannot be solved');
  });

  it('gives up on searches that grow too big', () => {
    const board = parseLevel('#######\n#@ $ .#\n#  $ .#\n#     #\n#######');
    expect(PositionGraph.explore(board, 10)).toBeNull();
    expect(PositionGraph.explore(board, 10_000)).not.toBeNull();
  });
});
