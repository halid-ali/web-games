import { playableCells, visibleWalls, type Level } from '../logic/index.ts';
import { DEFAULT_STYLE, type StyleId } from '../styles.ts';
import type { BoardColors } from '../theme.ts';

/**
 * A small SVG map of a level's start position for the level cards.
 * Each cell is 10 x 10 units; the SVG scales to its container.
 * The voxel style gets square corners and a square goal, like its board.
 */
export function levelThumbnail(
  level: Level,
  colors: BoardColors,
  style: StyleId = DEFAULT_STYLE,
): string {
  const square = style === 'voxel';
  const tileRadius = square ? 0 : 1.5;
  const { width, height, goals, crates, player } = level;
  const xy = (i: number) => {
    const x = i % width;
    return [x * 10, ((i - x) / width) * 10] as const;
  };
  const parts: string[] = [];
  const playable = playableCells(level);
  for (const i of visibleWalls(level, playable)) {
    const [x, y] = xy(i);
    parts.push(
      `<rect x="${x + 0.5}" y="${y + 0.5}" width="9" height="9" rx="${tileRadius}" fill="${colors.wall}"/>`,
    );
  }
  for (const i of playable) {
    const [x, y] = xy(i);
    parts.push(
      `<rect x="${x + 0.5}" y="${y + 0.5}" width="9" height="9" rx="${tileRadius}" fill="${level.ice[i] ? colors.ice : colors.floor}"/>`,
    );
    if (level.ice[i]) {
      parts.push(
        `<path d="M${x + 3} ${y + 7}l4 -4" stroke="${colors.iceShine}" stroke-width="0.8" opacity="0.7"/>`,
      );
    }
  }
  for (const i of goals) {
    const [x, y] = xy(i);
    parts.push(
      square
        ? `<rect x="${x + 3}" y="${y + 3}" width="4" height="4" fill="none" stroke="${colors.goal}" stroke-width="1.2"/>`
        : `<circle cx="${x + 5}" cy="${y + 5}" r="2.4" fill="none" stroke="${colors.goal}" stroke-width="1.2"/>`,
    );
  }
  for (const i of crates) {
    const [x, y] = xy(i);
    const onGoal = goals.includes(i);
    parts.push(
      `<rect x="${x + 1.5}" y="${y + 1.5}" width="7" height="7" rx="${square ? 0 : 1}" fill="${onGoal ? colors.crateDone : colors.crate}" stroke="${onGoal ? colors.crateDoneEdge : colors.crateEdge}" stroke-width="1"/>`,
    );
  }
  const [px, py] = xy(player);
  parts.push(
    `<rect x="${px + 3}" y="${py + 1.5}" width="4" height="7" rx="${square ? 0 : 1.2}" fill="${colors.playerSkin}"/>`,
  );
  return `<svg viewBox="0 0 ${width * 10} ${height * 10}" role="presentation" aria-hidden="true">${parts.join('')}</svg>`;
}
