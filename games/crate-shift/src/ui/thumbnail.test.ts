import { describe, expect, it } from 'vitest';
import { LEVELS, parseLevel } from '../logic/index.ts';
import { THEMES } from '../theme.ts';
import { levelThumbnail } from './thumbnail.ts';

describe('levelThumbnail', () => {
  it('draws one shape per crate and goal and sizes the view box to the level', () => {
    const level = parseLevel(`
######
#@$. #
######`);
    const svg = levelThumbnail(level, THEMES.day.board);
    expect(svg).toContain('viewBox="0 0 60 30"');
    expect(svg.match(/<circle/g)).toHaveLength(1);
    expect(svg.split(`fill="${THEMES.day.board.crate}"`)).toHaveLength(2);
  });

  it('uses square corners and a square goal in the voxel style', () => {
    const level = parseLevel(`
######
#@$. #
######`);
    const svg = levelThumbnail(level, THEMES.day.board, 'voxel');
    expect(svg).not.toContain('<circle');
    expect(svg).not.toMatch(/rx="[1-9]/);
  });

  it('shows ice in its own color', () => {
    const { board } = THEMES.night;
    const svg = levelThumbnail(parseLevel('#######\n#@$~~o#\n#######'), board);
    expect(svg.split(`fill="${board.ice}"`)).toHaveLength(4);
    expect(svg.match(/<circle/g)).toHaveLength(1);
  });

  it('works for every level', () => {
    for (const { level } of LEVELS)
      expect(levelThumbnail(level, THEMES.night.board)).toMatch(/^<svg[\s\S]*<\/svg>$/);
  });
});
