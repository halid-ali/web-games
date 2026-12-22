/**
 * Board sprites as plain data: shapes on a 20 x 20 unit cell, colored by theme keys.
 *
 * Two renderers read these: render/textures.ts draws them with Phaser for the board,
 * ui/sprite-svg.ts turns them into SVG for the theme picker. Keeping the shapes here
 * means the picker always shows exactly what the board draws.
 */
import type { BoardColors } from './theme.ts';

export type ColorKey = keyof BoardColors;

export type Shape =
  | {
      readonly kind: 'rect';
      readonly x: number;
      readonly y: number;
      readonly w: number;
      readonly h: number;
      /** Corner radius; at most half of the shorter side. */
      readonly r?: number;
      readonly fill?: ColorKey;
      readonly stroke?: ColorKey;
      readonly lineWidth?: number;
    }
  | {
      readonly kind: 'circle';
      readonly cx: number;
      readonly cy: number;
      readonly r: number;
      readonly fill?: ColorKey;
      readonly stroke?: ColorKey;
      readonly lineWidth?: number;
    }
  | {
      readonly kind: 'line';
      readonly x1: number;
      readonly y1: number;
      readonly x2: number;
      readonly y2: number;
      readonly stroke: ColorKey;
      readonly lineWidth: number;
    }
  | {
      /**
       * Pixel art, centered on the cell. Each character is one figure pixel, a tenth of
       * the cell. Renderers round it to whole device pixels so it stays sharp.
       */
      readonly kind: 'pixels';
      readonly rows: readonly string[];
      readonly colors: Readonly<Record<string, ColorKey>>;
    };

export type SpriteId = 'floor' | 'wall' | 'goal' | 'crate' | 'crateDone' | 'player';
export const SPRITE_IDS: readonly SpriteId[] = [
  'floor',
  'wall',
  'goal',
  'crate',
  'crateDone',
  'player',
];

export type StyleId = 'vector' | 'halfPixel';
/** Picker order. */
export const STYLE_IDS: readonly StyleId[] = ['vector', 'halfPixel'];
export const DEFAULT_STYLE: StyleId = 'vector';

export function isStyleId(value: unknown): value is StyleId {
  return typeof value === 'string' && (STYLE_IDS as readonly string[]).includes(value);
}

/** Where the player looks. 'side' faces right; the renderer mirrors it for left. */
export type Facing = 'down' | 'up' | 'side';
export const FACINGS: readonly Facing[] = ['down', 'up', 'side'];
/** Standing, a foot lifted, eyes closed, or arms up after solving a level. */
export type Pose = 'stand' | 'left' | 'right' | 'blink' | 'cheer';
export const POSES: readonly Pose[] = ['stand', 'left', 'right', 'blink', 'cheer'];

const PIXEL_EYES: Readonly<Record<Facing, string>> = {
  down: '.XoXXoX.',
  up: '.XXXXXX.',
  side: '.XXXoXo.',
};
const PIXEL_LEGS: Readonly<Record<Pose, readonly [string, string]>> = {
  stand: ['..B..B..', '.BB..BB.'],
  left: ['.BB..B..', '.....BB.'],
  right: ['..B..BB.', '.BB.....'],
  blink: ['..B..B..', '.BB..BB.'],
  cheer: ['..B..B..', '.BB..BB.'],
};
/** Two pixels wider than the other poses, to fit the raised arms. */
const PIXEL_CHEER: readonly string[] = [
  'X..XXXX..X',
  'X.XXXXXX.X',
  'X.XoXXoX.X',
  'XX.XXXX.XX',
  '.XXBBBBXX.',
  '...BBBB...',
  '...BBBB...',
  '...B..B...',
  '..BB..BB..',
];

/** 8 x 9 pixel figure. X = skin, o = eye, B = shirt. */
function pixelMan(facing: Facing, pose: Pose): Shape {
  const rows =
    pose === 'cheer'
      ? PIXEL_CHEER
      : [
          '..XXXX..',
          '.XXXXXX.',
          pose === 'blink' ? PIXEL_EYES.up : PIXEL_EYES[facing],
          '..XXXX..',
          'XXBBBBXX',
          'X.BBBB.X',
          '..BBBB..',
          ...PIXEL_LEGS[pose],
        ];
  return {
    kind: 'pixels',
    rows,
    colors: { X: 'playerSkin', o: 'playerEye', B: 'playerShirt' },
  };
}

const SOFT_EYES: Readonly<Record<Facing, readonly number[]>> = {
  down: [7.6, 12.4],
  up: [],
  side: [9.8, 14],
};

/** The pixel man's silhouette with rounded parts: head, eyes, shirt, arms, legs and shoes. */
function softMan(facing: Facing, pose: Pose): readonly Shape[] {
  const lift = (foot: Pose) => (pose === foot ? 1.8 : 0);
  const [l, r] = [lift('left'), lift('right')];
  const arms: readonly Shape[] =
    pose === 'cheer'
      ? [
          { kind: 'rect', x: 0.4, y: 2, w: 2.8, h: 8.4, r: 1.4, fill: 'playerSkin' },
          { kind: 'rect', x: 16.8, y: 2, w: 2.8, h: 8.4, r: 1.4, fill: 'playerSkin' },
          { kind: 'rect', x: 0.4, y: 8.4, w: 19.2, h: 2.8, r: 1.4, fill: 'playerSkin' },
        ]
      : [
          // Arms swing against the legs.
          { kind: 'rect', x: 1.6, y: 8.6 - r / 2, w: 3, h: 5.8, r: 1.5, fill: 'playerSkin' },
          { kind: 'rect', x: 15.4, y: 8.6 - l / 2, w: 3, h: 5.8, r: 1.5, fill: 'playerSkin' },
        ];
  return [
    ...arms,
    { kind: 'rect', x: 6, y: 13.5 - l, w: 3, h: 4.6, r: 1, fill: 'playerShirt' },
    { kind: 'rect', x: 11, y: 13.5 - r, w: 3, h: 4.6, r: 1, fill: 'playerShirt' },
    { kind: 'rect', x: 4.3, y: 16.6 - l, w: 4.7, h: 2.2, r: 1.1, fill: 'playerShirt' },
    { kind: 'rect', x: 11, y: 16.6 - r, w: 4.7, h: 2.2, r: 1.1, fill: 'playerShirt' },
    { kind: 'rect', x: 5, y: 8.2, w: 10, h: 7, r: 2.2, fill: 'playerShirt' },
    { kind: 'rect', x: 3.6, y: 0.8, w: 12.8, h: 7.6, r: 3.6, fill: 'playerSkin' },
    ...SOFT_EYES[facing].map((cx): Shape =>
      pose === 'blink'
        ? {
            kind: 'line',
            x1: cx - 1.2,
            y1: 4.8,
            x2: cx + 1.2,
            y2: 4.8,
            stroke: 'playerEye',
            lineWidth: 0.8,
          }
        : { kind: 'circle', cx, cy: 4.6, r: 1.15, fill: 'playerEye' },
    ),
  ];
}

export function playerSprite(style: StyleId, facing: Facing, pose: Pose): readonly Shape[] {
  return style === 'vector' ? softMan(facing, pose) : [pixelMan(facing, pose)];
}

function lines(stroke: ColorKey, lineWidth: number, coords: number[][]): Shape[] {
  return coords.map(([x1, y1, x2, y2]) => ({
    kind: 'line',
    x1: x1!,
    y1: y1!,
    x2: x2!,
    y2: y2!,
    stroke,
    lineWidth,
  }));
}

function vectorCrate(fill: ColorKey, edge: ColorKey): Shape[] {
  return [
    { kind: 'rect', x: 1.5, y: 1.5, w: 17, h: 17, r: 2, fill, stroke: edge, lineWidth: 1.6 },
    { kind: 'rect', x: 4.5, y: 4.5, w: 11, h: 11, stroke: edge, lineWidth: 1.3 },
    ...lines(edge, 1.5, [
      [4.5, 4.5, 15.5, 15.5],
      [15.5, 4.5, 4.5, 15.5],
    ]),
  ];
}

function halfPixelCrate(fill: ColorKey, edge: ColorKey): Shape[] {
  return [
    { kind: 'rect', x: 2, y: 2, w: 16, h: 16, fill, stroke: edge, lineWidth: 2 },
    ...lines(edge, 2, [
      [5, 5, 15, 15],
      [15, 5, 5, 15],
    ]),
  ];
}

const SPRITES: Readonly<Record<StyleId, Readonly<Record<SpriteId, readonly Shape[]>>>> = {
  // Rounded tiles and a rounded figure.
  vector: {
    floor: [{ kind: 'rect', x: 1, y: 1, w: 18, h: 18, r: 4, fill: 'floor' }],
    wall: [
      { kind: 'rect', x: 1, y: 1, w: 18, h: 18, r: 3, fill: 'wall' },
      ...lines('mortar', 1.2, [
        [1, 7, 19, 7],
        [1, 13, 19, 13],
        [10, 1, 10, 7],
        [5, 7, 5, 13],
        [15, 7, 15, 13],
        [10, 13, 10, 19],
      ]),
    ],
    goal: [{ kind: 'circle', cx: 10, cy: 10, r: 5, stroke: 'goal', lineWidth: 2 }],
    crate: vectorCrate('crate', 'crateEdge'),
    crateDone: vectorCrate('crateDone', 'crateDoneEdge'),
    player: playerSprite('vector', 'down', 'stand'),
  },
  // Square corners and lines one figure pixel (2 units) thick, next to the pixel man.
  halfPixel: {
    floor: [{ kind: 'rect', x: 1, y: 1, w: 18, h: 18, fill: 'floor' }],
    wall: [
      { kind: 'rect', x: 1, y: 1, w: 18, h: 18, fill: 'wall' },
      ...lines('mortar', 2, [
        [1, 6, 19, 6],
        [1, 13, 19, 13],
        [10, 1, 10, 6],
        [5, 6, 5, 13],
        [14, 6, 14, 13],
        [10, 13, 10, 19],
      ]),
    ],
    goal: [{ kind: 'rect', x: 6, y: 6, w: 8, h: 8, stroke: 'goal', lineWidth: 2 }],
    crate: halfPixelCrate('crate', 'crateEdge'),
    crateDone: halfPixelCrate('crateDone', 'crateDoneEdge'),
    player: playerSprite('halfPixel', 'down', 'stand'),
  },
};

export function sprite(style: StyleId, id: SpriteId): readonly Shape[] {
  return SPRITES[style][id];
}
