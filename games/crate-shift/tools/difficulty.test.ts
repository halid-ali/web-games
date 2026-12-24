import { describe, expect, it } from 'vitest';
import { PositionGraph, rateLevel } from './difficulty.ts';
import { LEVELS } from '../src/logic/levels.ts';
import { parseLevel } from '../src/logic/level.ts';
import { solve } from '../src/logic/solver.ts';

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

  it('agrees with the solver on the fewest pushes', () => {
    for (const { id, level } of LEVELS.slice(0, 15)) {
      expect(rateLevel(level).pushes, id).toBe(solve(level)!.pushes);
    }
  });

  it('refuses levels that cannot be solved', () => {
    expect(() => rateLevel(parseLevel('#####\n#$ .#\n#@  #\n#####'))).toThrow('cannot be solved');
  });

  it('gives up on searches that grow too big', () => {
    const { width, walls, goals } = parseLevel('#######\n#@ $ .#\n#  $ .#\n#     #\n#######');
    expect(PositionGraph.explore({ width, walls, goals }, 10)).toBeNull();
    expect(PositionGraph.explore({ width, walls, goals }, 10_000)).not.toBeNull();
  });
});
