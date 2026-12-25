import { describe, expect, it } from 'vitest';
import { LEVELS } from '../logic/index.ts';
import { THEMES } from '../theme.ts';
import { floorLine, hallPlan, LINE_GAP, LINE_WIDTH } from './hall.ts';
import { planLevel } from './plan.ts';
import { Sculpture } from './sculpture.ts';
import { GOAL_REACH } from './view.ts';

describe('hall', () => {
  it('keeps the line on the floor clear of the goals', () => {
    expect(0.5 - LINE_GAP - LINE_WIDTH / 2).toBeGreaterThan(GOAL_REACH + 0.05);
  });

  it('draws the line along every wall that touches plain floor', () => {
    for (const { level } of LEVELS) {
      const plan = planLevel(level);
      const hall = hallPlan(plan, THEMES.warehouse);
      const matte = new Sculpture();
      floorLine(plan, hall, matte, 0.01);
      const at = matte.build().getAttribute('position');
      // Where the middle of a piece of line has to be, as far as it is really there.
      const found = new Set<string>();
      for (let i = 0; i < at.count; i++) {
        const [x, z] = [at.getX(i), at.getZ(i)];
        for (const cell of plan.floor) {
          if (Math.max(Math.abs(x - cell.x), Math.abs(z - cell.z)) > 0.5) continue;
          const [dx, dz] = [x - cell.x, z - cell.z];
          if (Math.abs(dx) > 0.37) found.add(`${cell.index},${Math.sign(dx)},0`);
          if (Math.abs(dz) > 0.37) found.add(`${cell.index},0,${Math.sign(dz)}`);
        }
      }
      for (const cell of plan.floor) {
        if (plan.ice.has(cell.index)) continue;
        for (const [dx, dz] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          if (hall.isWall(cell, dx, dz)) {
            expect(found, `${cell.col},${cell.row}`).toContain(`${cell.index},${dx},${dz}`);
          }
        }
      }
    }
  });
});
