// Small inline icons (24 x 24, stroke-based), so the game loads nothing from a CDN.
const icon = (body: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  star: icon(
    '<path fill="currentColor" d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
  ),
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  // The needle points down, to the player, when the board shows its front.
  compass: icon(
    '<circle cx="12" cy="12" r="10"/><g class="needle"><path class="front" d="M12 20l-3.2-8h6.4z"/><path d="M12 4l-3.2 8h6.4z"/></g>',
  ),
  undo: icon('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>'),
  restart: icon('<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>'),
  lock: icon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),
  check: icon('<path d="M5 12l5 5L20 7"/>'),
  palette: icon(
    '<path d="M12 3a9 9 0 100 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 005-5c0-4-4-7.2-9-7.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  ),
  // Two islands and the way between them.
  journey: icon(
    '<ellipse cx="6.5" cy="17" rx="4.5" ry="2.8"/><ellipse cx="17.5" cy="7" rx="4.5" ry="2.8"/><path d="M10 14l4-4" stroke-dasharray="1.4 2.6"/>',
  ),
  bulb: icon(
    '<path d="M9 17.5h6M10 21h4"/><path d="M9 17.5c0-2-3-3.5-3-7a6 6 0 0112 0c0 3.5-3 5-3 7"/>',
  ),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  soundOn: icon(
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a8 8 0 010 11"/>',
  ),
  musicOn: icon(
    '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  ),
  musicOff: icon(
    '<path d="M9 18V9.5M9 6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/>',
  ),
  soundOff: icon(
    '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  ),
  // Sound sets: a square wave, marimba bars and a bell.
  retro: icon('<path d="M2 16h4V8h5v8h5V8h6"/>'),
  wood: icon('<path d="M5 4v16M10 6v12M15 7.5v9M20 9v6"/>'),
  crystal: icon(
    '<path d="M6 16.5V11a6 6 0 0112 0v5.5l1.5 1.5h-15z"/><path d="M12 5V3M10.5 21h3"/>',
  ),
  trophy: icon(
    '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4z"/><path d="M17 6h2.5a1.5 1.5 0 010 3H17M7 6H4.5a1.5 1.5 0 000 3H7"/>',
  ),
};
