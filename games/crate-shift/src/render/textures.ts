import Phaser from 'phaser';
import type { BoardColors } from '../theme.ts';

/** `'#rrggbb'` -> `0xrrggbb`, the number form Phaser's Graphics API takes. */
export function toPhaserColor(hex: string): number {
  return Number.parseInt(hex.slice(1), 16);
}

export const TEXTURE = {
  floor: 'floor',
  wall: 'wall',
  goal: 'goal',
  crate: 'crate',
  crateDone: 'crate-done',
  player: 'player',
} as const;

/** 8 x 9 pixel figure. X = skin, o = eye, B = shirt. */
const PLAYER_PIXELS = [
  '..XXXX..',
  '.XXXXXX.',
  '.XoXXoX.',
  '..XXXX..',
  'XXBBBBXX',
  'X.BBBB.X',
  '..BBBB..',
  '..B..B..',
  '.BB..BB.',
];

/**
 * Draws every tile for the given cell size in device pixels. Shapes are designed
 * on a 20 x 20 grid and scaled by u. Called again whenever the cell size or the theme changes.
 */
export function createTextures(scene: Phaser.Scene, cell: number, colors: BoardColors): void {
  const COLORS = Object.fromEntries(
    Object.entries(colors).map(([key, hex]) => [key, toPhaserColor(hex)]),
  ) as Record<keyof BoardColors, number>;
  for (const key of Object.values(TEXTURE)) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
  }
  const u = cell / 20;
  const g = scene.make.graphics({}, false);

  const tile = (color: number) => {
    g.clear();
    g.fillStyle(color);
    g.fillRoundedRect(u, u, cell - 2 * u, cell - 2 * u, 4 * u);
  };

  tile(COLORS.floor);
  g.generateTexture(TEXTURE.floor, cell, cell);

  // Brick wall: lighter than the floor, with mortar lines so it reads even at a glance.
  g.clear();
  g.fillStyle(COLORS.wall);
  g.fillRoundedRect(u, u, cell - 2 * u, cell - 2 * u, 3 * u);
  g.lineStyle(1.2 * u, COLORS.mortar);
  g.lineBetween(u, 7 * u, 19 * u, 7 * u);
  g.lineBetween(u, 13 * u, 19 * u, 13 * u);
  g.lineBetween(10 * u, u, 10 * u, 7 * u);
  g.lineBetween(5 * u, 7 * u, 5 * u, 13 * u);
  g.lineBetween(15 * u, 7 * u, 15 * u, 13 * u);
  g.lineBetween(10 * u, 13 * u, 10 * u, 19 * u);
  g.generateTexture(TEXTURE.wall, cell, cell);

  g.clear();
  g.lineStyle(2 * u, COLORS.goal);
  g.strokeCircle(cell / 2, cell / 2, 5 * u);
  g.generateTexture(TEXTURE.goal, cell, cell);

  const crate = (fill: number, edge: number, key: string) => {
    g.clear();
    g.fillStyle(fill);
    g.fillRoundedRect(1.5 * u, 1.5 * u, 17 * u, 17 * u, 2 * u);
    g.lineStyle(1.6 * u, edge);
    g.strokeRoundedRect(1.5 * u, 1.5 * u, 17 * u, 17 * u, 2 * u);
    g.lineStyle(1.3 * u, edge);
    g.strokeRect(4.5 * u, 4.5 * u, 11 * u, 11 * u);
    g.lineStyle(1.5 * u, edge);
    g.lineBetween(4.5 * u, 4.5 * u, 15.5 * u, 15.5 * u);
    g.lineBetween(15.5 * u, 4.5 * u, 4.5 * u, 15.5 * u);
    g.generateTexture(key, cell, cell);
  };
  crate(COLORS.crate, COLORS.crateEdge, TEXTURE.crate);
  crate(COLORS.crateDone, COLORS.crateDoneEdge, TEXTURE.crateDone);

  // Whole device pixels per figure pixel keeps the pixel art sharp.
  const p = Math.max(1, Math.floor(cell / 10));
  const ox = Math.floor((cell - 8 * p) / 2);
  const oy = Math.floor((cell - 9 * p) / 2);
  const pixelColors: Record<string, number> = {
    X: COLORS.playerSkin,
    o: COLORS.playerEye,
    B: COLORS.playerShirt,
  };
  g.clear();
  PLAYER_PIXELS.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = pixelColors[ch];
      if (color === undefined) return;
      g.fillStyle(color);
      g.fillRect(ox + x * p, oy + y * p, p, p);
    });
  });
  g.generateTexture(TEXTURE.player, cell, cell);
  scene.textures.get(TEXTURE.player).setFilter(Phaser.Textures.FilterMode.NEAREST);

  g.destroy();
}
