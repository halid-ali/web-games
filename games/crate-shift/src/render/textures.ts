import Phaser from 'phaser';
import {
  FACINGS,
  POSES,
  SPRITE_IDS,
  playerSprite,
  sprite,
  type Facing,
  type Pose,
  type Shape,
  type SpriteId,
  type StyleId,
} from '../sprites.ts';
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

/** Goal colored sparks, ring and tile glow, floor dust in the wall color. */
export const EFFECT = {
  spark: 'fx-spark',
  dust: 'fx-dust',
  ring: 'fx-ring',
  glow: 'fx-glow',
  arrow: 'fx-arrow',
} as const;

export function playerTexture(facing: Facing, pose: Pose): string {
  return `player-${facing}-${pose}`;
}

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
  const replace = (key: string, size: number, draw: () => void) => {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    g.clear();
    draw();
    g.generateTexture(key, size, size);
  };
  const add = (key: string, shapes: readonly Shape[]) => {
    replace(key, cell, () => {
      for (const shape of shapes) drawShape(g, shape, cell, color);
    });
    if (shapes.some((s) => s.kind === 'pixels')) {
      scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  };
  for (const id of SPRITE_IDS) add(TEXTURE[id], sprite(style, id));
  for (const facing of FACINGS) {
    for (const pose of POSES) add(playerTexture(facing, pose), playerSprite(style, facing, pose));
  }

  // Particles and the goal ring follow the style: round, or square like its pixels.
  const round = style === 'vector';
  const dot = Math.max(4, Math.round(cell / 5));
  for (const [key, fill] of [
    [EFFECT.spark, 'goal'],
    [EFFECT.dust, 'wall'],
  ] as const) {
    replace(key, dot, () => {
      g.fillStyle(color(fill));
      if (round) g.fillCircle(dot / 2, dot / 2, dot / 2);
      else g.fillRect(0, 0, dot, dot);
    });
  }
  const line = cell / 10;
  replace(EFFECT.ring, cell * 2, () => {
    g.lineStyle(line, color('goal'));
    if (round) g.strokeCircle(cell, cell, cell - line);
    else g.strokeRect(line, line, (cell - line) * 2, (cell - line) * 2);
  });
  replace(EFFECT.glow, cell, () => {
    const inset = cell / 20;
    const size = cell - inset * 2;
    g.fillStyle(color('goal'));
    if (round) g.fillRoundedRect(inset, inset, size, size, inset * 4);
    else g.fillRect(inset, inset, size, size);
  });
  // Points right; the board turns it.
  replace(EFFECT.arrow, cell, () => {
    const u = cell / 20;
    g.fillStyle(color('goal'));
    g.fillRect(3 * u, 8 * u, 8 * u, 4 * u);
    g.fillTriangle(10 * u, 3.5 * u, 10 * u, 16.5 * u, 17.5 * u, 10 * u);
  });
  g.destroy();
}
