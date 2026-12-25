import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../logic/index.ts';
import { planLevel } from '../plan.ts';
import { View } from '../view.ts';
import { Land } from './land.ts';

describe('Land', () => {
  it('keeps the small lights on their spot of the picture while the board turns', () => {
    const plan = planLevel(LEVELS[98]!.level);
    const view = new View(new PerspectiveCamera(26, 1, 0.1, 300));
    const { camera } = view;
    view.fit(plan, 0.55);
    const land = new Land('forest', plan, 'lowPoly');
    land.sink(camera, 19);
    const spots = [new Vector3(3, 1, -4), new Vector3(-6, 2, 5), new Vector3(0, 0, 9)];
    const inPicture = spots.map((p) => land.root.localToWorld(p.clone()).project(camera));
    for (const spin of [0, 0.4, Math.PI / 2, 2.5, -Math.PI, -1.1]) {
      view.place(spin);
      land.follow(camera);
      spots.forEach((p, i) => {
        // Not localToWorld: it would work out the matrix again.
        const seen = p.clone().applyMatrix4(land.air.matrixWorld).project(camera);
        expect(seen.distanceTo(inPicture[i]!), `turned by ${spin}`).toBeLessThan(1e-6);
      });
    }
    land.dispose();
  });
});
