import { playableCells, visibleWalls, type Level } from '../logic/index.ts';

const C = {
  wall: '#7F77DD',
  floor: '#3C3489',
  goal: '#5DCAA5',
  crate: '#ED93B1',
  crateEdge: '#993556',
  done: '#5DCAA5',
  doneEdge: '#085041',
  player: '#9FE1CB',
};

/**
 * A small SVG map of a level's start position for the level cards.
 * Each cell is 10 x 10 units; the SVG scales to its container.
 */
export function levelThumbnail(level: Level): string {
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
      `<rect x="${x + 0.5}" y="${y + 0.5}" width="9" height="9" rx="1.5" fill="${C.wall}"/>`,
    );
  }
  for (const i of playable) {
    const [x, y] = xy(i);
    parts.push(
      `<rect x="${x + 0.5}" y="${y + 0.5}" width="9" height="9" rx="1.5" fill="${C.floor}"/>`,
    );
  }
  for (const i of goals) {
    const [x, y] = xy(i);
    parts.push(
      `<circle cx="${x + 5}" cy="${y + 5}" r="2.4" fill="none" stroke="${C.goal}" stroke-width="1.2"/>`,
    );
  }
  for (const i of crates) {
    const [x, y] = xy(i);
    const onGoal = goals.includes(i);
    parts.push(
      `<rect x="${x + 1.5}" y="${y + 1.5}" width="7" height="7" rx="1" fill="${onGoal ? C.done : C.crate}" stroke="${onGoal ? C.doneEdge : C.crateEdge}" stroke-width="1"/>`,
    );
  }
  const [px, py] = xy(player);
  parts.push(
    `<rect x="${px + 3}" y="${py + 1.5}" width="4" height="7" rx="1.2" fill="${C.player}"/>`,
  );
  return `<svg viewBox="0 0 ${width * 10} ${height * 10}" role="presentation" aria-hidden="true">${parts.join('')}</svg>`;
}
