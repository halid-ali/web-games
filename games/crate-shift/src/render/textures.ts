import Phaser from 'phaser';
import { SPRITE_IDS, sprite, type Shape, type SpriteId, type StyleId } from '../sprites.ts';
import type { BoardColors } from '../theme.ts';

/** `'#rrggbb'` -> `0xrrggbb`, the number form Phaser's Graphics API takes. */
export function toPhaserColor(hex: string): number {
  return Number.parseInt(hex.slice(1), 16);
}

export const TEXTURE: Readonly<Record<SpriteId, string>> = {
  floor: 'floor',
  wall: 'wall',
  goal: 'goal',
  crate: 'crate',
  crateDone: 'crate-done',
  player: 'player',
};

function drawShape(
  g: Phaser.GameObjects.Graphics,
  shape: Shape,
  cell: number,
  color: (key: keyof BoardColors) => number,
): void {
  const u = cell / 20;
  switch (shape.kind) {
    case 'rect': {
      const [x, y, w, h] = [shape.x * u, shape.y * u, shape.w * u, shape.h * u];
      const r = (shape.r ?? 0) * u;
      if (shape.fill) {
        g.fillStyle(color(shape.fill));
        if (r > 0) g.fillRoundedRect(x, y, w, h, r);
        else g.fillRect(x, y, w, h);
      }
      if (shape.stroke) {
        g.lineStyle((shape.lineWidth ?? 1) * u, color(shape.stroke));
        if (r > 0) g.strokeRoundedRect(x, y, w, h, r);
        else g.strokeRect(x, y, w, h);
      }
      return;
    }
    case 'circle':
      if (shape.fill) {
        g.fillStyle(color(shape.fill));
        g.fillCircle(shape.cx * u, shape.cy * u, shape.r * u);
      }
      if (shape.stroke) {
        g.lineStyle((shape.lineWidth ?? 1) * u, color(shape.stroke));
        g.strokeCircle(shape.cx * u, shape.cy * u, shape.r * u);
      }
      return;
    case 'line':
      g.lineStyle(shape.lineWidth * u, color(shape.stroke));
      g.lineBetween(shape.x1 * u, shape.y1 * u, shape.x2 * u, shape.y2 * u);
      return;
    case 'pixels': {
      // Whole device pixels per figure pixel keeps the pixel art sharp.
      const p = Math.max(1, Math.floor(cell / 10));
      const cols = shape.rows[0]?.length ?? 0;
      const ox = Math.floor((cell - cols * p) / 2);
      const oy = Math.floor((cell - shape.rows.length * p) / 2);
      shape.rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          const key = shape.colors[ch];
          if (!key) return;
          g.fillStyle(color(key));
          g.fillRect(ox + x * p, oy + y * p, p, p);
        });
      });
      return;
    }
  }
}

/**
 * Draws every sprite of the given style for the cell size in device pixels. Shapes come
 * from sprites.ts on a 20 x 20 grid. Called again whenever the cell size, theme or style changes.
 */
export function createTextures(
  scene: Phaser.Scene,
  cell: number,
  colors: BoardColors,
  style: StyleId,
): void {
  const color = (key: keyof BoardColors) => toPhaserColor(colors[key]);
  const g = scene.make.graphics({}, false);
  for (const id of SPRITE_IDS) {
    const key = TEXTURE[id];
    if (scene.textures.exists(key)) scene.textures.remove(key);
    g.clear();
    const shapes = sprite(style, id);
    for (const shape of shapes) drawShape(g, shape, cell, color);
    g.generateTexture(key, cell, cell);
    if (shapes.some((s) => s.kind === 'pixels')) {
      scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }
  g.destroy();
}
