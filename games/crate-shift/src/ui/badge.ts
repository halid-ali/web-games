import { SHIELD } from '../theme.ts';

const OUTLINE =
  'M24 3C18 6.4 11 7.6 4 7.6C3.3 7.6 3 8 3 8.7L3 25C3 39 11 47.5 24 53C37 47.5 45 39 45 25L45 8.7C45 8 44.7 7.6 44 7.6C37 7.6 30 6.4 24 3Z';
/** The face lies inside the rim, and its right half is a path of its own. */
const INSIDE = 'translate(24 28) scale(0.88) translate(-24 -28)';
const RIGHT = 'M24 3L24 53C37 47.5 45 39 45 25L45 8.7C45 8 44.7 7.6 44 7.6C37 7.6 30 6.4 24 3Z';

const snowflake = `<g transform="translate(24 28)" stroke="${SHIELD.ink}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${[
  0, 60, 120,
]
  .map((turn) => `<path transform="rotate(${turn})" d="M0-13V13M-4-11L0-7L4-11M-4 11L0 7L4 11"/>`)
  .join('')}</g>`;

/** How hard an island is, from 1 to 5, or a snowflake for the one with a rule of its own. */
export function badge(step: number | null): string {
  const { edge, rim, light, shade, ink } = SHIELD;
  const sign =
    step === null
      ? snowflake
      : `<text x="24" y="39" text-anchor="middle" font-size="32" font-weight="700" fill="${ink}">${step}</text>`;
  return `<svg viewBox="1 1 46 54" aria-hidden="true"><path d="${OUTLINE}" fill="${rim}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/><g transform="${INSIDE}"><path d="${OUTLINE}" fill="${light}"/><path d="${RIGHT}" fill="${shade}"/></g>${sign}</svg>`;
}
