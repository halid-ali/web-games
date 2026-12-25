/**
 * The single source of every color in Crate Shift. The player picks one of these themes.
 *
 * - `board` colors build the 3D board (render/) and the level card previews
 *   (ui/thumbnail.ts).
 * - `backdrop` colors the living sky behind everything (ui/backdrop.ts).
 * - `scene` holds what only the 3D board needs: light, plants and the worker's clothes.
 * - `ui` colors become CSS custom properties (`--bg`, `--panel-strong`, ...). A Vite
 *   plugin writes one block per theme into index.html at build time, so style.css only
 *   uses `var(...)`. The chosen theme is the `data-theme` attribute on `<html>`.
 * - The default theme's `ui.bg` is also the PWA theme and background color in the manifest.
 *
 * Values are 6-digit hex strings. Every theme must pass the contrast checks in theme.test.ts.
 */

export interface BoardColors {
  readonly floor: string;
  /** Ice, and the light streaks that make it look slippery. */
  readonly ice: string;
  readonly iceShine: string;
  readonly wall: string;
  readonly mortar: string;
  readonly goal: string;
  readonly crate: string;
  readonly crateEdge: string;
  readonly crateDone: string;
  readonly crateDoneEdge: string;
  readonly playerSkin: string;
  readonly playerShirt: string;
}

export type Decor = 'lanterns' | 'barrels' | 'flowers' | 'undergrowth' | 'frost' | 'diggings';
/** What the walls are made of. Brick walls come with goods from the depot. */
export type Walls = 'rock' | 'brick';
/** A place drawn around and far below the board (render/place/). */
export type PlaceId = 'depot' | 'camp' | 'meadow' | 'forest' | 'snowfield' | 'mine';

export interface SceneColors {
  /** The lamp or sun: color and strength. */
  readonly keyLight: string;
  readonly keyPower: number;
  /** Soft light from above and below. */
  readonly skyLight: string;
  readonly groundLight: string;
  readonly skyPower: number;
  /** The block of earth under the board. */
  readonly soil: string;
  readonly walls: Walls;
  /** Without one the board floats in front of the living sky (ui/backdrop.ts). */
  readonly place: PlaceId | null;
  /** What grows or stands on the outer walls, with its colors from dark to light. */
  readonly decor: Decor;
  readonly decorColors: readonly [string, string, string];
  readonly helmet: string;
  readonly denim: string;
}

export interface BackdropColors {
  readonly kind: 'stars' | 'hall' | 'clouds' | 'fireflies' | 'snow' | 'cave';
  /** The sky, from top to bottom. Text stands on it, so both must keep it readable. */
  readonly top: string;
  readonly bottom: string;
  /** Wide, soft light in a corner. */
  readonly glow: string;
  /** The things that move, and darker shapes in the distance. */
  readonly light: string;
  readonly shape: string;
}

export interface UiColors {
  readonly bg: string;
  readonly panel: string;
  readonly panelStrong: string;
  readonly text: string;
  readonly textSoft: string;
  readonly textMuted: string;
  readonly accent: string;
  readonly accentSoft: string;
  readonly accentText: string;
  readonly accentTextSoft: string;
  readonly locked: string;
  readonly lockedText: string;
}

export interface Theme {
  /** Tells the browser how to draw scrollbars and form controls. */
  readonly colorScheme: 'dark' | 'light';
  readonly board: BoardColors;
  readonly scene: SceneColors;
  readonly backdrop: BackdropColors;
  readonly ui: UiColors;
}

export const THEMES = {
  night: {
    colorScheme: 'dark',
    board: {
      floor: '#252b34',
      ice: '#357199',
      iceShine: '#c4e4fb',
      wall: '#4d5868',
      mortar: '#39424f',
      goal: '#3fd0e0',
      crate: '#ff9f43',
      crateEdge: '#8a4a0a',
      crateDone: '#a6f0f7',
      crateDoneEdge: '#1b93a3',
      playerSkin: '#f5f7fa',
      playerShirt: '#c8453f',
    },
    scene: {
      keyLight: '#ffe2bd',
      keyPower: 2.9,
      skyLight: '#9db8ff',
      groundLight: '#1a2036',
      skyPower: 1.8,
      soil: '#39424f',
      walls: 'rock',
      place: 'camp',
      decor: 'lanterns',
      decorColors: ['#24505a', '#2d606a', '#3a727b'],
      helmet: '#ffcb2e',
      denim: '#3f63b8',
    },
    backdrop: {
      kind: 'stars',
      top: '#0e1220',
      bottom: '#1b2030',
      glow: '#3a5a8c',
      light: '#dfe9ff',
      shape: '#1b2030',
    },
    ui: {
      bg: '#15181d',
      panel: '#222730',
      panelStrong: '#303744',
      text: '#eef1f5',
      textSoft: '#c9d0db',
      textMuted: '#9aa4b3',
      accent: '#ff9f43',
      accentSoft: '#ffc48a',
      accentText: '#2b1600',
      accentTextSoft: '#5c3300',
      locked: '#1b1f26',
      lockedText: '#8792a2',
    },
  },
  warehouse: {
    colorScheme: 'dark',
    board: {
      floor: '#6d6a66',
      ice: '#4f86ad',
      iceShine: '#dff1fb',
      wall: '#6c3129',
      mortar: '#3b211d',
      goal: '#4fe0cf',
      crate: '#f0b64a',
      crateEdge: '#8a5514',
      crateDone: '#b9f6ed',
      crateDoneEdge: '#14665c',
      playerSkin: '#f7e4cc',
      playerShirt: '#3f74b8',
    },
    scene: {
      keyLight: '#fff0da',
      keyPower: 2.7,
      skyLight: '#dfe4f2',
      groundLight: '#4a3a33',
      skyPower: 1.35,
      soil: '#3d3835',
      walls: 'brick',
      place: 'depot',
      decor: 'barrels',
      decorColors: ['#2b4d54', '#3f6f78', '#5b919b'],
      helmet: '#ffef40',
      denim: '#34486e',
    },
    backdrop: {
      kind: 'hall',
      top: '#322b29',
      bottom: '#1c1817',
      glow: '#ffdf9e',
      light: '#ffe2b0',
      shape: '#171312',
    },
    ui: {
      bg: '#241f1e',
      panel: '#372f2d',
      panelStrong: '#4a3f3c',
      text: '#f8f1ea',
      textSoft: '#e6dad0',
      textMuted: '#bfaea3',
      accent: '#f0b64a',
      accentSoft: '#f6cd83',
      accentText: '#2b1a02',
      accentTextSoft: '#5a3a0c',
      locked: '#2d2625',
      lockedText: '#a08f85',
    },
  },
  day: {
    colorScheme: 'light',
    board: {
      floor: '#e8dfd0',
      ice: '#9fcbe6',
      iceShine: '#f4fbff',
      wall: '#8f8578',
      mortar: '#736a5f',
      goal: '#00804a',
      crate: '#ef7d5f',
      crateEdge: '#9c3b22',
      crateDone: '#6dff9c',
      crateDoneEdge: '#12b866',
      playerSkin: '#2d4b73',
      playerShirt: '#2b7a99',
    },
    scene: {
      keyLight: '#fff1da',
      keyPower: 2.15,
      skyLight: '#eef3ff',
      groundLight: '#cdbb97',
      skyPower: 1.45,
      soil: '#736a5f',
      walls: 'rock',
      place: 'meadow',
      decor: 'flowers',
      decorColors: ['#88a83f', '#9abb55', '#a9c46d'],
      helmet: '#ffcb2e',
      denim: '#2f558c',
    },
    backdrop: {
      kind: 'clouds',
      top: '#fbf4e4',
      bottom: '#ece3d2',
      glow: '#ffe2a0',
      light: '#b5a27c',
      shape: '#ece3d2',
    },
    ui: {
      bg: '#f4efe6',
      panel: '#fffaf2',
      panelStrong: '#e6dccb',
      text: '#2a2520',
      textSoft: '#4a423a',
      textMuted: '#6e6458',
      accent: '#237558',
      accentSoft: '#1d6149',
      accentText: '#ffffff',
      accentTextSoft: '#d6f2e6',
      locked: '#ebe3d6',
      lockedText: '#6e6458',
    },
  },
  forest: {
    colorScheme: 'dark',
    board: {
      floor: '#234038',
      ice: '#17526c',
      iceShine: '#bfe6fa',
      wall: '#87927f',
      mortar: '#6b7a70',
      goal: '#e6c35c',
      crate: '#e96a6c',
      crateEdge: '#4a0f1c',
      crateDone: '#e6c35c',
      crateDoneEdge: '#6b5410',
      playerSkin: '#f2e8d5',
      playerShirt: '#4fa3b5',
    },
    scene: {
      keyLight: '#fff0b8',
      keyPower: 2.8,
      skyLight: '#a9e0c4',
      groundLight: '#12291f',
      skyPower: 1.45,
      soil: '#5a4630',
      walls: 'rock',
      place: 'forest',
      decor: 'undergrowth',
      decorColors: ['#5d9448', '#6f9a48', '#6a9142'],
      helmet: '#ff8f36',
      denim: '#3d6390',
    },
    backdrop: {
      kind: 'fireflies',
      top: '#10201c',
      bottom: '#1a302a',
      glow: '#1f4438',
      light: '#e9f58a',
      shape: '#0f1e1a',
    },
    ui: {
      bg: '#142420',
      panel: '#1e3530',
      panelStrong: '#2b4a43',
      text: '#eef5ef',
      textSoft: '#cfe0d5',
      textMuted: '#9fbcae',
      accent: '#e6c35c',
      accentSoft: '#f2dc98',
      accentText: '#2a2205',
      accentTextSoft: '#5a4a10',
      locked: '#182c27',
      lockedText: '#7f9e91',
    },
  },
  ice: {
    colorScheme: 'light',
    board: {
      floor: '#cddde8',
      ice: '#7fbbe0',
      iceShine: '#f6fcff',
      wall: '#7690a5',
      mortar: '#5d768a',
      goal: '#6a2fb5',
      crate: '#d86f35',
      crateEdge: '#7a3512',
      crateDone: '#d3b0ff',
      crateDoneEdge: '#7a3fc4',
      playerSkin: '#26405c',
      playerShirt: '#b23b36',
    },
    scene: {
      keyLight: '#fff4e6',
      keyPower: 2.1,
      skyLight: '#e2f1ff',
      groundLight: '#a9c3d6',
      skyPower: 1.45,
      soil: '#5d768a',
      walls: 'rock',
      place: 'snowfield',
      decor: 'frost',
      decorColors: ['#4c7f86', '#5b919a', '#7fb0b8'],
      helmet: '#ffcb2e',
      denim: '#2f558c',
    },
    backdrop: {
      kind: 'snow',
      top: '#d3e6f2',
      bottom: '#e6f0f6',
      glow: '#ffffff',
      light: '#ffffff',
      shape: '#c3d9e6',
    },
    ui: {
      bg: '#e6f0f6',
      panel: '#f8fcfe',
      panelStrong: '#d6e5ef',
      text: '#1b2933',
      textSoft: '#354857',
      textMuted: '#4e6272',
      accent: '#1c6a96',
      accentSoft: '#195b82',
      accentText: '#ffffff',
      accentTextSoft: '#dcf0fb',
      locked: '#dbe7ef',
      lockedText: '#526777',
    },
  },
  mine: {
    colorScheme: 'dark',
    board: {
      floor: '#332c28',
      ice: '#3a769c',
      iceShine: '#c4e4fb',
      wall: '#5c5c66',
      mortar: '#3d3c44',
      goal: '#4fe39a',
      crate: '#ee9450',
      crateEdge: '#7a3a12',
      crateDone: '#b4ffd6',
      crateDoneEdge: '#1b8f59',
      playerSkin: '#f7efe6',
      playerShirt: '#4a7fc4',
    },
    scene: {
      keyLight: '#ffe2bd',
      keyPower: 2.8,
      skyLight: '#ffdcb8',
      groundLight: '#2a1c16',
      skyPower: 1.45,
      soil: '#3d3c44',
      walls: 'rock',
      place: 'mine',
      decor: 'diggings',
      decorColors: ['#66718a', '#8a5a3a', '#94673f'],
      helmet: '#ffcb2e',
      denim: '#34486e',
    },
    backdrop: {
      kind: 'cave',
      top: '#120d0b',
      bottom: '#211915',
      glow: '#8a5526',
      light: '#ffd27a',
      shape: '#0c0807',
    },
    ui: {
      bg: '#1a1411',
      panel: '#2b231e',
      panelStrong: '#40342c',
      text: '#f7efe6',
      textSoft: '#e2d3c4',
      textMuted: '#b8a595',
      accent: '#f2b13f',
      accentSoft: '#ffd17f',
      accentText: '#2a1a02',
      accentTextSoft: '#553806',
      locked: '#221b17',
      lockedText: '#a08f82',
    },
  },
} as const satisfies Record<string, Theme>;

/** The worker looks the same in every theme, apart from shirt, trousers and helmet. */
export const WORKER = {
  skin: '#eeb58a',
  nose: '#dc946c',
  beard: '#efe6d8',
  moustache: '#d6c8b4',
  eye: '#241a16',
  spark: '#ffffff',
  glove: '#7a5236',
  leather: '#6a4630',
  boot: '#4f382f',
  sole: '#2c201c',
  lamp: '#fff0a8',
} as const;

/** The bricks of the depot and what stands on them. */
export const HALL = {
  /** Bricks from different firings, with how often each one is used. The wall color comes first. */
  clays: [
    ['#73352e', 5],
    ['#652e2a', 5],
    ['#783c31', 3],
    ['#5b2a26', 2],
    ['#7f4839', 1],
  ],
  joint: '#381b18',
  floorLine: '#e3b23a',
  board: '#a98256',
  boardDark: '#5e4630',
  sack: '#bd9561',
  sackTop: '#dcc096',
  rope: '#5f3f22',
} as const;

/** The floor of the depot far below the board, and everything on it. */
export const DEPOT = {
  /** Concrete in two shades, a third one where most of the walking is done. */
  floor: ['#5b5753', '#66615c'],
  worn: '#6a655f',
  /** What the distance fades into. */
  haze: '#171211',
  lamp: '#ffe0ae',
  dust: '#ffe2b0',
  steel: '#c3ccd8',
  iron: '#4d5563',
  black: '#2b303a',
  /** Racks: posts, beams, shelves and what lies on them. */
  post: '#3f6fa8',
  beam: '#d98a35',
  shelf: '#4b525c',
  goods: ['#cdbb98', '#cdbb98', '#93a7b8', '#3f6f78', '#a65a4c'],
  /** Barrels: band, steel and lid. */
  barrel: ['#2b4d54', '#3f6f78', '#5b919b'],
  sacks: ['#cda673', '#bd9561'],
  forklift: '#e8b52e',
  cabin: '#3a3f47',
} as const;

/** A camp in the woods at night, and the lanterns on the walls above it. */
export const CAMP = {
  /** Grass in two shades, and trodden earth around the fire. */
  ground: ['#193335', '#21403e'],
  worn: '#38403d',
  haze: '#0e1626',
  /** The light of fire and lamps on everything around, and the lamp itself. */
  light: '#ffab52',
  lamp: '#ffe2a0',
  /** From the outside to the middle. */
  flame: ['#ff7a22', '#ffb13b', '#fff0a8'],
  water: '#1d4470',
  moon: '#fbf3cf',
  star: '#dfe9ff',
  wood: '#94673f',
  bark: '#6b4a33',
  cut: '#d9b98a',
  iron: '#4d5563',
  stone: '#66718a',
  boulder: ['#7b8290', '#8b92a0'],
  fir: ['#24505a', '#2d606a', '#3a727b'],
  /** Canvas and its red edge. */
  tent: ['#d8c49a', '#b9553f'],
  owl: ['#a08a72', '#dccbb0'],
} as const;

/** A meadow with a river, and the flowers on the walls above it. */
export const MEADOW = {
  /** Grass in two shades, and a trodden path around the board. */
  ground: ['#b5cf80', '#c5da92'],
  worn: '#d3d6a2',
  haze: '#e4f1dc',
  water: '#7cc4e0',
  bank: '#efe3bd',
  /** Two kinds of oaks, each with a dark and a light green. */
  crowns: [
    ['#7fa546', '#9abb55'],
    ['#8cb04c', '#a9c660'],
  ],
  bush: ['#7fa546', '#9abb55'],
  stem: '#88a83f',
  /** Petals and the middle of a blossom. */
  daisy: ['#ffffff', '#ffc62e'],
  bell: ['#7f9df5', '#fff3b0'],
  boulder: ['#7b8290', '#8b92a0'],
  wood: ['#a87850', '#94673f'],
  bark: '#6b4a33',
  /** Drifts on the wind. */
  seed: '#ffffff',
} as const;

/** An old forest, and what grows on the walls above it. */
export const WOODS = {
  /** Two shades of the ground, and what it looks like close to the board. */
  ground: ['#2d4f33', '#3b613a'],
  worn: '#4d5a3a',
  haze: '#10201c',
  /** What comes through between the trees. */
  sun: '#e8f07a',
  firefly: '#e9f58a',
  fir: ['#2f6b4d', '#3a7d58', '#4a9266'],
  fern: '#5d9448',
  moss: '#6f9a48',
  rock: ['#7e887a', '#8c9687'],
  bark: '#6b4a33',
  /** Freshly cut wood and the middle of it. */
  cut: '#d9b98a',
  core: '#b98f5f',
  /** Mushrooms: red ones far below, brown ones next to the red crates. */
  redCaps: ['#c5433a', '#d4574a'],
  brownCaps: ['#a8693c', '#c08349'],
  stalk: '#efe3cc',
  dots: '#fff6e4',
} as const;

/** A field of snow with a frozen river, and what lies on the walls above it. */
export const SNOW = {
  /**
   * Snow in two shades, and where it is trodden down close to the board. Much bluer than snow is:
   * the drawing far below the board is so dark that white would turn into plain gray.
   */
  ground: ['#62aee4', '#80c2f0'],
  worn: '#4c98d2',
  haze: '#70b6ea',
  /** The river: nobody has to push anything over this ice. */
  frozen: '#2f7fc0',
  white: '#f4f9fc',
  shade: '#d3e4ee',
  door: '#3d6f8f',
  shards: ['#93c8e4', '#a9d6ee', '#c4e6f6'],
  rock: ['#8a9cab', '#9dafbd'],
  fir: ['#4c7f86', '#5b919a'],
  bark: '#6b4a33',
} as const;

/** The same snow for somebody who stands in it, on the opening screen. */
export const SNOW_NEAR = {
  ground: ['#cfe3f0', '#e2eff7'],
  worn: '#b9d6e8',
  frozen: '#8cc6e8',
} as const;

/** A mine deep below the ground, and what stands on the walls above it. */
export const PIT = {
  ground: ['#75604f', '#876f5c'],
  worn: '#98806c',
  haze: '#3b2d24',
  /** The light of the lanterns on everything around them. */
  light: '#ffb55e',
  gold: ['#ffcf4a', '#ffe08a'],
  cart: '#8a5a3a',
  steel: '#c3ccd8',
  iron: '#4d5563',
  coal: '#2b303a',
  wood: '#94673f',
  bark: '#6b4a33',
  rock: ['#6f6260', '#7b86a0'],
  spire: ['#62545a', '#76676b', '#8a797a'],
} as const;

/** The islands of the map: the ground of each one, the earth below it, and what lies between. */
export const ISLES = {
  day: [MEADOW.ground[0], '#8a7355'],
  warehouse: [DEPOT.floor[1], '#3d3835'],
  forest: [WOODS.ground[1], '#4a3a2a'],
  night: [CAMP.ground[1], '#2b303a'],
  mine: ['#4a3d36', '#2d2420'],
  ice: ['#e6f2f8', '#8fb9d2'],
  planks: ['#a87850', '#94673f'],
  icyPlanks: ['#b9dff0', '#a4d1e8'],
  iceBlocks: ['#a9d6ee', '#c4e6f6', '#b6def2'],
} as const;

/** The silver shield that says how hard an island is. Its right half lies in the shade. */
export const SHIELD = {
  edge: '#4b535b',
  rim: '#79828b',
  light: '#d0d5da',
  shade: '#b9c0c7',
  ink: '#232930',
} as const;

/** The paper and the chalk that the surroundings are drawn with. */
export const DRAWING = {
  /** On a dark theme the paper has the color of its distance, on a light one it is white. */
  paper: '#fffaf0',
  chalk: '#fffbf5',
} as const;

export type ThemeId = keyof typeof THEMES;

/** Picker order. */
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export const DEFAULT_THEME: ThemeId = 'night';

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && Object.hasOwn(THEMES, value);
}

/** `panelStrong` -> `--panel-strong` */
export function cssVariableName(key: string): string {
  return `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

function declarations(theme: Theme): string {
  const vars = Object.entries(theme.ui).map(([k, v]) => `  ${cssVariableName(k)}: ${v};`);
  // The title is made of the same wood as the crates.
  const { crate, crateEdge } = theme.board;
  const title = [`  --logo: ${crate};`, `  --logo-edge: ${crateEdge};`];
  return [`  color-scheme: ${theme.colorScheme};`, ...vars, ...title].join('\n');
}

/**
 * CSS for every theme: `:root` holds the default, `:root[data-theme="<id>"]` each theme.
 * The attribute selector is more specific, so the chosen theme wins.
 */
export function themeCss(): string {
  const rules = [`:root {\n${declarations(THEMES[DEFAULT_THEME])}\n}`];
  for (const id of THEME_IDS) {
    rules.push(`:root[data-theme='${id}'] {\n${declarations(THEMES[id])}\n}`);
  }
  return rules.join('\n');
}

/** WCAG relative luminance of a `#rrggbb` color. */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, from 1 (same) to 21 (black on white). */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Distance between two colors as people see it (CIE Lab): 2 is barely visible, 100 huge. */
export function difference(a: string, b: string): number {
  const lab = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    const [x, y, z] = [
      (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047,
      0.2126 * r + 0.7152 * g + 0.0722 * b,
      (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883,
    ].map((v) => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116)) as [number, number, number];
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)] as const;
  };
  const [p, q] = [lab(a), lab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
