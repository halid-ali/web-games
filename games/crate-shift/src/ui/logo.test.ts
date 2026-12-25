import { describe, expect, it } from 'vitest';
import { logo } from './logo.ts';

describe('logo', () => {
  it('stays inside its frame and says the name', () => {
    const svg = logo('Crate Shift');
    expect(svg).toContain('aria-label="Crate Shift"');
    const [, width, height] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg)!.map(Number);
    const front = /class="logo-front" d="([^"]+)"/.exec(svg)![1]!;
    const points = [...front.matchAll(/([\d.]+) ([\d.]+)/g)];
    expect(points.length).toBeGreaterThan(100);
    for (const [, x, y] of points) {
      expect(Number(x)).toBeLessThanOrEqual(width!);
      // Leaves room for the edge below the letters.
      expect(Number(y)).toBeLessThanOrEqual(height! - 7);
    }
  });
});
