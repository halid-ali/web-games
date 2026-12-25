import { describe, expect, it } from 'vitest';
import {
  CAMP,
  DEFAULT_THEME,
  DEPOT,
  DRAWING,
  HALL,
  MEADOW,
  SNOW,
  SNOW_NEAR,
  THEMES,
  THEME_IDS,
  WOODS,
  WORKER,
  contrast,
  cssVariableName,
  isThemeId,
  themeCss,
  type Theme,
} from './theme.ts';

const sources = import.meta.glob(['./**/*.{ts,css}', '../vite.config.ts', '!./theme.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** Hex (#3c3489), numbers (0x3c3489) and rgb()/hsl() color functions. */
const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|0x[0-9a-f]{6}\b|\b(?:rgba?|hsla?)\(/gi;

/**
 * Color pairs that must stay readable or distinguishable in every theme:
 * WCAG AA (4.5:1) for text, lower minimums for board shapes.
 */
const CHECKS: [string, (t: Theme) => [string, string], number][] = [
  ['text on background', (t) => [t.ui.text, t.ui.bg], 4.5],
  ['text on panel button', (t) => [t.ui.text, t.ui.panelStrong], 4.5],
  ['muted text on panel', (t) => [t.ui.textMuted, t.ui.panel], 4.5],
  ['muted text on background', (t) => [t.ui.textMuted, t.ui.bg], 4.5],
  ['text on the sky', (t) => [t.ui.text, t.backdrop.top], 4.5],
  ['muted text on the upper sky', (t) => [t.ui.textMuted, t.backdrop.top], 4.5],
  ['muted text on the lower sky', (t) => [t.ui.textMuted, t.backdrop.bottom], 4.5],
  ['soft accent on panel', (t) => [t.ui.accentSoft, t.ui.panel], 4.5],
  // The boxes of the counters lie between the two panel colors.
  ['counter on its box', (t) => [t.ui.textSoft, t.ui.panelStrong], 4.5],
  ['best score on its box', (t) => [t.ui.accentSoft, t.ui.panelStrong], 4.5],
  ['button text on accent', (t) => [t.ui.accentText, t.ui.accent], 4.5],
  ['level on the continue button', (t) => [t.ui.accentTextSoft, t.ui.accent], 4.5],
  ['locked card text', (t) => [t.ui.lockedText, t.ui.locked], 4.5],
  ['wall on floor', (t) => [t.board.wall, t.board.floor], 1.8],
  ['goal on floor', (t) => [t.board.goal, t.board.floor], 3],
  ['crate on floor', (t) => [t.board.crate, t.board.floor], 2],
  ['player on floor', (t) => [t.board.playerSkin, t.board.floor], 3],
  ['ice on floor', (t) => [t.board.ice, t.board.floor], 1.3],
  ['shine on ice', (t) => [t.board.iceShine, t.board.ice], 1.5],
  ['goal on ice', (t) => [t.board.goal, t.board.ice], 2],
  ['crate on ice', (t) => [t.board.crate, t.board.ice], 1.5],
  ['player on ice', (t) => [t.board.playerSkin, t.board.ice], 3],
  // Colorblind players tell a crate on a goal apart by lightness, not hue.
  ['crate vs crate on goal', (t) => [t.board.crate, t.board.crateDone], 1.5],
];

/** Distance between two colors as people see it (CIE Lab): 2 is barely visible, 100 huge. */
function difference(a: string, b: string): number {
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

describe('themes', () => {
  it('has a default theme and recognizes theme ids', () => {
    expect(THEME_IDS).toContain(DEFAULT_THEME);
    expect(isThemeId('day')).toBe(true);
    expect(isThemeId('purple')).toBe(false);
    expect(isThemeId('toString')).toBe(false);
    expect(isThemeId(undefined)).toBe(false);
  });

  it('uses 6-digit hex colors', () => {
    for (const id of THEME_IDS) {
      const { board, ui, scene, backdrop } = THEMES[id];
      const sceneColors = Object.entries(scene)
        .filter(([key]) => !['decor', 'walls', 'place'].includes(key) && !key.endsWith('Power'))
        .flatMap(([, value]) => value as string | string[]);
      for (const color of [
        ...Object.values(board),
        ...Object.values(ui),
        ...sceneColors,
        ...Object.entries(backdrop).flatMap(([key, value]) => (key === 'kind' ? [] : [value])),
        ...Object.values(WORKER),
        ...Object.values(HALL).flatMap((c) =>
          typeof c === 'string' ? c : c.map(([clay]) => clay),
        ),
        ...Object.values(CAMP).flat(),
        ...Object.values(DEPOT).flat(),
        ...Object.values(MEADOW).flat(2),
        ...Object.values(WOODS).flat(),
        ...Object.values(SNOW).flat(),
        ...Object.values(SNOW_NEAR).flat(),
        ...Object.values(DRAWING),
      ]) {
        expect(color, id).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it.each(THEME_IDS)('%s shows the worker clearly on the floor', (id) => {
    const { board, scene } = THEMES[id];
    const best = Math.max(contrast(scene.helmet, board.floor), contrast(scene.denim, board.floor));
    expect(best).toBeGreaterThanOrEqual(4.5);
  });

  it.each(THEME_IDS)('%s passes the contrast checks', (id) => {
    for (const [name, pair, min] of CHECKS) {
      const ratio = contrast(...pair(THEMES[id]));
      expect(ratio, `${id}: ${name}`).toBeGreaterThanOrEqual(min);
    }
  });

  // The letters have a dark edge all around, so one of the two has to stand out. Big shapes need
  // less than text.
  it.each(THEME_IDS)('%s shows the title on the sky', (id) => {
    const { board, backdrop } = THEMES[id];
    const best = [board.crate, board.crateEdge].map((color) => contrast(color, backdrop.top));
    expect(Math.max(...best)).toBeGreaterThanOrEqual(3);
  });

  // Orange crates between orange rocks passed every contrast check and were still hard to find.
  it.each(THEME_IDS)('%s sets crates apart from the walls', (id) => {
    const { board, scene } = THEMES[id];
    const walls = [
      board.wall,
      ...(scene.walls === 'brick' ? HALL.clays.map(([clay]) => clay) : []),
    ];
    for (const wall of walls) expect(difference(board.crate, wall), wall).toBeGreaterThan(35);
  });

  // Lightness alone passed for brown and yellow, and still nobody saw the difference at once.
  it.each(THEME_IDS)('%s shows at once which crates are on a goal', (id) => {
    const { crate, crateDone } = THEMES[id].board;
    expect(difference(crate, crateDone)).toBeGreaterThan(50);
  });

  // A goal is a sign of the game: nothing else may look like one.
  it.each(THEME_IDS)('%s keeps the color of goals to goals', (id) => {
    const { board, scene } = THEMES[id];
    const others = [board.playerShirt, board.crate, scene.helmet, ...scene.decorColors];
    for (const other of others) {
      expect(difference(board.goal, other), other).toBeGreaterThan(35);
      expect(difference(board.crateDone, other), other).toBeGreaterThan(35);
    }
  });

  it('computes WCAG contrast', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrast('#777777', '#777777')).toBe(1);
  });
});

describe('theme CSS', () => {
  it('turns UI keys into CSS custom properties', () => {
    expect(cssVariableName('bg')).toBe('--bg');
    expect(cssVariableName('accentTextSoft')).toBe('--accent-text-soft');
  });

  it('declares the default theme on :root and every theme by attribute', () => {
    const css = themeCss();
    expect(
      css.startsWith(`:root {\n  color-scheme: dark;\n  --bg: ${THEMES[DEFAULT_THEME].ui.bg};`),
    ).toBe(true);
    for (const id of THEME_IDS) {
      expect(css).toContain(`:root[data-theme='${id}'] {`);
      expect(css).toContain(`--panel-strong: ${THEMES[id].ui.panelStrong};`);
      expect(css).toContain(`color-scheme: ${THEMES[id].colorScheme};`);
    }
  });

  it('declares every CSS variable that style.css uses', () => {
    const css = sources['./style.css'] ?? '';
    const used = new Set(css.match(/var\(--[a-z-]+/g)?.map((v) => v.slice(4)));
    const declared = new Set(themeCss().match(/--[a-z-]+(?=:)/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) expect(declared, name).toContain(name);
  });

  it('is the only place colors are written', () => {
    const files = Object.keys(sources).filter((f) => !f.endsWith('.test.ts'));
    expect(files).toContain('./style.css');
    for (const file of files) {
      expect(sources[file]?.match(COLOR_LITERAL) ?? [], file).toEqual([]);
    }
  });
});
