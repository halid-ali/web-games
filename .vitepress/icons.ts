import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/** Inline Tabler outline icon (MIT licensed), sized for menus. */
export function icon(name: string): string {
  const file = require.resolve(`@tabler/icons/outline/${name}.svg`);
  return readFileSync(file, 'utf8')
    .replace(/<path stroke="none"[^>]*\/>/, '')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/class="[^"]*"/, 'class="nav-icon" aria-hidden="true"')
    .replace(/width="24"/, 'width="16"')
    .replace(/height="24"/, 'height="16"')
    .trim();
}

/** Menu label with a leading icon. */
export const label = (name: string, text: string) => `${icon(name)}<span>${text}</span>`;
