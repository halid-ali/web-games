import { describe, expect, it } from 'vitest';
import { parseLevel } from '../src/logic/level.ts';
import { solve } from '../src/logic/solver.ts';
import { generate } from './level-generator.ts';

describe('generate', () => {
  it('makes a solvable level with the promised numbers', () => {
    const { map, crates, pushes, score } = generate(1, 2);
    const level = parseLevel(map);
    expect(level.crates).toHaveLength(crates);
    expect(solve(level)?.pushes).toBe(pushes);
    expect(score).toBeGreaterThan(10);
  });

  it('makes levels where the ice matters', () => {
    const { map, pushes, score, withoutIce } = generate(3, 2, true);
    expect(map).toMatch(/[~o]/);
    expect(solve(parseLevel(map))?.pushes).toBe(pushes);
    expect(score).toBeGreaterThan(withoutIce);
  });

  it('makes the same level again from the same seed', () => {
    expect(generate(7, 2)).toEqual(generate(7, 2));
    expect(generate(8, 2).map).not.toBe(generate(7, 2).map);
  });
});
