import { describe, expect, it } from 'vitest';
import { PLACE_OF } from '../../journey.ts';
import { LEVELS } from '../../logic/index.ts';
import { STYLE_IDS } from '../../styles.ts';
import { NO_BOARD } from '../place/close-up.ts';
import { PLACES } from '../place/land.ts';
import { sharedFaces } from '../place/parts.ts';
import { planLevel } from '../plan.ts';
import { ISLANDS } from './map-view.ts';
import { collisions } from './map.checks.ts';
import { bridge, EDGES, GAP, ON_LAND, STATIONS, walkFrom } from './route.ts';

const far = ([ax, az]: readonly [number, number], [bx, bz]: readonly [number, number]) =>
  Math.hypot(bx - ax, bz - az);
const named = (path: readonly number[]) => path.map((i) => STATIONS[i]!.id);
const indexOf = (id: string) => STATIONS.findIndex((s) => s.id === id);

describe('map', () => {
  it('ties all islands together with bridges of the same length', () => {
    expect(EDGES).toHaveLength(STATIONS.length - 1);
    for (const [from, to] of EDGES) {
      expect(far(...bridge(from, to))).toBeCloseTo(GAP + 2 * ON_LAND);
    }
  });

  it('keeps the islands apart', () => {
    STATIONS.forEach((a, i) => {
      for (const b of STATIONS.slice(i + 1)) {
        expect(far(a.at, b.at) - a.radius - b.radius, `${a.id}, ${b.id}`).toBeGreaterThan(0.5);
      }
    });
  });

  it('leads from every island to every other one', () => {
    expect(named(walkFrom(indexOf('warmUp'), indexOf('legend')))).toEqual([
      'warmUp',
      'warehouse',
      'expert',
      'master',
      'legend',
    ]);
    expect(named(walkFrom(indexOf('iceHouse'), indexOf('expert')))).toEqual([
      'iceHouse',
      'warehouse',
      'expert',
    ]);
    expect(walkFrom(2, 2)).toEqual([2]);
    const joined = (a: number, b: number) =>
      EDGES.some(([from, to]) => (from === a && to === b) || (from === b && to === a));
    for (const from of STATIONS.keys()) {
      for (const to of STATIONS.keys()) {
        const path = walkFrom(from, to);
        expect([path[0], path.at(-1)]).toEqual([from, to]);
        path.slice(1).forEach((stop, i) => expect(joined(path[i]!, stop)).toBe(true));
      }
    }
  });

  // He once walked through the forklift and the racks.
  it.each(STYLE_IDS)('lets the miner pass without touching anything in %s', (style) => {
    expect(collisions(style)).toEqual([]);
  });

  // Two faces in one plane flicker in stripes, like the first forklift did.
  it('has no things that flicker, here and around the boards', () => {
    ISLANDS.forEach(({ things }, i) => {
      things.forEach(({ parts }, n) => {
        expect(sharedFaces(parts), `${STATIONS[i]!.id} #${n}`).toEqual([]);
      });
    });
    const plans = [NO_BOARD, planLevel(LEVELS[40]!.level)];
    for (const [id, place] of Object.entries(PLACES)) {
      for (const plan of plans) {
        place(plan).items.forEach(({ parts }, n) => {
          expect(sharedFaces(parts), `${id} #${n}`).toEqual([]);
        });
      }
    }
  });

  it('gives every chapter a place of its own', () => {
    expect(new Set(Object.values(PLACE_OF)).size).toBe(STATIONS.length);
  });
});
