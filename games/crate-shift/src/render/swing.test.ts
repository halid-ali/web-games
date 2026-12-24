import { describe, expect, it } from 'vitest';
import { Swing } from './swing.ts';

describe('Swing', () => {
  it('takes longer the further it has to go, and never overshoots', () => {
    expect(new Swing(0.3).ms).toBeLessThan(new Swing(-1.5).ms);
    expect(new Swing(-1.5).ms).toBeLessThan(new Swing(3.1).ms);
    const swing = new Swing(-3);
    let last = -3;
    while (!swing.done) {
      const angle = swing.advance(16);
      expect(angle).toBeGreaterThanOrEqual(last);
      expect(angle).toBeLessThanOrEqual(0);
      last = angle;
    }
    expect(last).toBeCloseTo(0);
  });

  it('knows when the front can be seen again', () => {
    expect(new Swing(0.4).wait).toBe(0);
    const swing = new Swing(3);
    const { wait } = swing;
    expect(wait).toBeGreaterThan(400);
    expect(wait).toBeLessThan(swing.ms);
    expect(swing.advance(wait)).toBeCloseTo(0.6);
    expect(swing.wait).toBeCloseTo(0);
  });
});
