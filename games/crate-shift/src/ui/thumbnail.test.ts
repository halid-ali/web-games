import { describe, expect, it } from 'vitest';
import { LEVELS, parseLevel } from '../logic/index.ts';
import { levelThumbnail } from './thumbnail.ts';

describe('levelThumbnail', () => {
  it('draws one shape per crate and goal and sizes the view box to the level', () => {
    const level = parseLevel(`
######
#@$. #
######`);
    const svg = levelThumbnail(level);
    expect(svg).toContain('viewBox="0 0 60 30"');
    expect(svg.match(/<circle/g)).toHaveLength(1);
    expect(svg.match(/#ED93B1/g)).toHaveLength(1);
  });

  it('works for every level', () => {
    for (const { level } of LEVELS) expect(levelThumbnail(level)).toMatch(/^<svg[\s\S]*<\/svg>$/);
  });
});
