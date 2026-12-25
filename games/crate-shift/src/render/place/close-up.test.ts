import { describe, expect, it } from 'vitest';
import { STYLE_IDS } from '../../styles.ts';
import type { PlaceId } from '../../theme.ts';
import { closeUp, CRATE_STACK, MINER_SPOT, NO_BOARD } from './close-up.ts';
import { buildLand, PLACES } from './land.ts';

const IDS = Object.keys(PLACES) as PlaceId[];

describe('close-up', () => {
  it.each(IDS)('keeps the view of the miner free in the %s', (id) => {
    const { items } = closeUp(id);
    expect(items.length).toBeGreaterThan(5);
    const front = Math.min(MINER_SPOT[1], ...CRATE_STACK.map(({ z }) => z));
    for (const { x, z } of items) {
      // Things beside him are fine, as long as they are not between him and the camera.
      const inTheWay = z > front - 1 && Math.abs(x) < 1.9;
      expect(inTheWay, `${x} ${z}`).toBe(false);
    }
  });

  it.each(IDS.flatMap((id) => STYLE_IDS.map((style) => [id, style] as const)))(
    'is light and sound: %s in %s',
    (id, style) => {
      const { matte } = buildLand(closeUp(id), NO_BOARD, style);
      const position = matte.getAttribute('position');
      expect(position.count / 3).toBeLessThan(80_000);
      expect(position.array.every(Number.isFinite)).toBe(true);
    },
  );
});
