import { describe, expect, it } from 'vitest';
import { THEME, cssVariableName, cssVariables } from './theme.ts';

const sources = import.meta.glob(['./**/*.{ts,css}', '../vite.config.ts', '!./theme.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** Hex (#3c3489), Phaser numbers (0x3c3489) and rgb()/hsl() color functions. */
const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|0x[0-9a-f]{6}\b|\b(?:rgba?|hsla?)\(/gi;

describe('theme', () => {
  it('uses 6-digit hex colors', () => {
    for (const group of Object.values(THEME)) {
      for (const color of Object.values(group)) expect(color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('turns UI keys into CSS custom properties', () => {
    expect(cssVariableName('bg')).toBe('--bg');
    expect(cssVariableName('accentTextSoft')).toBe('--accent-text-soft');
    expect(cssVariables()).toContain(`--panel-strong: ${THEME.ui.panelStrong};`);
  });

  it('declares every CSS variable that style.css uses', () => {
    const css = sources['./style.css'] ?? '';
    const used = new Set(css.match(/var\(--[a-z-]+/g)?.map((v) => v.slice(4)));
    const declared = cssVariables();
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) expect(declared).toContain(`${name}:`);
  });

  it('is the only place colors are written', () => {
    const files = Object.keys(sources).filter((f) => !f.endsWith('.test.ts'));
    expect(files).toContain('./style.css');
    for (const file of files) {
      expect(sources[file]?.match(COLOR_LITERAL) ?? [], file).toEqual([]);
    }
  });
});
