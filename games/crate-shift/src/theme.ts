/**
 * The single source of every color in Crate Shift.
 *
 * - `board` colors are drawn by Phaser (render/textures.ts) and by the level card
 *   previews (ui/thumbnail.ts).
 * - `ui` colors become CSS custom properties (`--bg`, `--panel-strong`, ...). A Vite
 *   plugin writes them into index.html at build time, so style.css only uses `var(...)`.
 * - `ui.bg` is also the PWA theme and background color in the manifest.
 *
 * A new theme only changes this file. Values are 6-digit hex strings.
 */
export const THEME = {
  board: {
    floor: '#3c3489',
    wall: '#7f77dd',
    mortar: '#534ab7',
    goal: '#5dcaa5',
    crate: '#ed93b1',
    crateEdge: '#993556',
    crateDone: '#5dcaa5',
    crateDoneEdge: '#085041',
    playerSkin: '#9fe1cb',
    playerShirt: '#5dcaa5',
    playerEye: '#04342c',
  },
  ui: {
    bg: '#26215c',
    panel: '#3c3489',
    panelStrong: '#534ab7',
    text: '#eeedfe',
    textSoft: '#cecbf6',
    textMuted: '#afa9ec',
    accent: '#5dcaa5',
    accentSoft: '#9fe1cb',
    accentText: '#04342c',
    accentTextSoft: '#085041',
    locked: '#312a73',
    lockedText: '#7f77dd',
  },
} as const;

export type Theme = typeof THEME;

/** `panelStrong` -> `--panel-strong` */
export function cssVariableName(key: string): string {
  return `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

/** A `:root { ... }` rule that declares every UI color as a CSS custom property. */
export function cssVariables(theme: Theme = THEME): string {
  const lines = Object.entries(theme.ui).map(([k, v]) => `  ${cssVariableName(k)}: ${v};`);
  return `:root {\n${lines.join('\n')}\n}`;
}
