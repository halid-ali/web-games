import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STYLE,
  SPRITE_IDS,
  STYLE_IDS,
  isStyleId,
  sprite,
  type ColorKey,
  type Shape,
} from './sprites.ts';
import { THEMES } from './theme.ts';

const COLOR_KEYS = new Set(Object.keys(THEMES.night.board));

/** Every point a shape covers, including half its stroke, as [minX, minY, maxX, maxY]. */
function bounds(shape: Shape): [number, number, number, number] {
  switch (shape.kind) {
    case 'rect': {
      const half = shape.stroke ? (shape.lineWidth ?? 1) / 2 : 0;
      return [shape.x - half, shape.y - half, shape.x + shape.w + half, shape.y + shape.h + half];
    }
    case 'circle': {
      const reach = shape.r + (shape.stroke ? (shape.lineWidth ?? 1) / 2 : 0);
      return [shape.cx - reach, shape.cy - reach, shape.cx + reach, shape.cy + reach];
    }
    case 'line':
      return [
        Math.min(shape.x1, shape.x2),
        Math.min(shape.y1, shape.y2),
        Math.max(shape.x1, shape.x2),
        Math.max(shape.y1, shape.y2),
      ];
    case 'pixels': {
      // One figure pixel is a tenth of the cell, centered.
      const w = (shape.rows[0]?.length ?? 0) * 2;
      const h = shape.rows.length * 2;
      return [(20 - w) / 2, (20 - h) / 2, (20 + w) / 2, (20 + h) / 2];
    }
  }
}

function colorKeys(shape: Shape): ColorKey[] {
  switch (shape.kind) {
    case 'pixels':
      return Object.values(shape.colors);
    case 'line':
      return [shape.stroke];
    default:
      return [shape.fill, shape.stroke].filter((k): k is ColorKey => k !== undefined);
  }
}

describe('sprites', () => {
  it('has a default style and recognizes style ids', () => {
    expect(STYLE_IDS).toContain(DEFAULT_STYLE);
    expect(isStyleId('halfPixel')).toBe(true);
    expect(isStyleId('pixel')).toBe(false);
    expect(isStyleId(undefined)).toBe(false);
  });

  it.each(STYLE_IDS)('%s draws every sprite inside its cell with theme colors', (style) => {
    for (const id of SPRITE_IDS) {
      const shapes = sprite(style, id);
      expect(shapes.length, `${style} ${id}`).toBeGreaterThan(0);
      for (const shape of shapes) {
        const [x0, y0, x1, y1] = bounds(shape);
        expect(x0, `${style} ${id}`).toBeGreaterThanOrEqual(0);
        expect(y0, `${style} ${id}`).toBeGreaterThanOrEqual(0);
        expect(x1, `${style} ${id}`).toBeLessThanOrEqual(20);
        expect(y1, `${style} ${id}`).toBeLessThanOrEqual(20);
        for (const key of colorKeys(shape)) expect(COLOR_KEYS, `${style} ${id}`).toContain(key);
        if (shape.kind === 'rect' && shape.r) {
          expect(shape.r * 2, `${style} ${id} radius`).toBeLessThanOrEqual(
            Math.min(shape.w, shape.h),
          );
        }
        if (shape.kind === 'pixels') {
          for (const row of shape.rows) expect(row).toHaveLength(shape.rows[0]!.length);
        }
      }
    }
  });

  it('gives the player arms and legs in both styles', () => {
    // The vector figure has the pixel man's parts: head, two eyes, body, two arms, two legs, two shoes.
    expect(sprite('vector', 'player')).toHaveLength(10);
    const pixels = sprite('halfPixel', 'player')[0];
    expect(pixels?.kind).toBe('pixels');
  });

  it('draws crates on a goal in their own colors', () => {
    for (const style of STYLE_IDS) {
      const keys = sprite(style, 'crateDone').flatMap(colorKeys);
      expect(keys).toContain('crateDone');
      expect(keys).not.toContain('crate');
    }
  });
});
