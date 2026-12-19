import { describe, expect, it } from 'vitest';
import { sprite } from '../sprites.ts';
import { THEMES } from '../theme.ts';
import { spritesSvg } from './sprite-svg.ts';

describe('spritesSvg', () => {
  const colors = THEMES.night.board;

  it('lays cells side by side in theme colors', () => {
    const svg = spritesSvg([sprite('vector', 'floor'), sprite('vector', 'goal')], colors);
    expect(svg).toContain('viewBox="0 0 40 20"');
    expect(svg).toContain('translate(20 0)');
    expect(svg).toContain(`fill="${colors.floor}"`);
    expect(svg).toContain(`stroke="${colors.goal}"`);
  });

  it('draws pixel art as crisp squares', () => {
    const svg = spritesSvg([sprite('halfPixel', 'player')], colors);
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).toContain(`fill="${colors.playerSkin}"`);
    expect(svg).toContain(`fill="${colors.playerEye}"`);
  });
});
