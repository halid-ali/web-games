import type { Action, Direction } from '../logic/index.ts';

const KEYS: Record<string, Action> = {
  ArrowUp: { type: 'move', dir: 'up' },
  ArrowDown: { type: 'move', dir: 'down' },
  ArrowLeft: { type: 'move', dir: 'left' },
  ArrowRight: { type: 'move', dir: 'right' },
  KeyW: { type: 'move', dir: 'up' },
  KeyS: { type: 'move', dir: 'down' },
  KeyA: { type: 'move', dir: 'left' },
  KeyD: { type: 'move', dir: 'right' },
  KeyZ: { type: 'undo' },
  KeyU: { type: 'undo' },
  Backspace: { type: 'undo' },
  KeyR: { type: 'restart' },
};
const HINT_KEY = 'KeyH';

/** Returns a function that removes the listener. */
export function bindKeyboard(onAction: (action: Action) => void, onHint: () => void): () => void {
  const handler = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === HINT_KEY && !e.repeat) onHint();
    const action = KEYS[e.code];
    if (!action) return;
    e.preventDefault();
    onAction(action);
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}

/** Direction of a swipe, or null while it is shorter than the threshold. */
export function swipeDirection(dx: number, dy: number, threshold: number): Direction | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/** A finger that moved further than this did not mean to tap. */
const TAP_SLOP = 12;
const TAP_MS = 500;

/**
 * Exactly one step per swipe. The step fires as soon as the finger has travelled
 * 'threshold' CSS pixels, so it feels quick; the rest of the swipe is ignored until
 * the finger lifts. An extra step could push a crate into a corner and ruin the level.
 *
 * A short press that stays in place is a tap and reports where it was.
 */
export function bindPointer(
  el: HTMLElement,
  onSwipe: (dir: Direction) => void,
  onTap: (clientX: number, clientY: number) => void,
  threshold = 24,
): () => void {
  let start: { x: number; y: number; id: number; at: number; done: boolean } | null = null;

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId, at: e.timeStamp, done: false };
    el.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!start || start.done || e.pointerId !== start.id) return;
    const dir = swipeDirection(e.clientX - start.x, e.clientY - start.y, threshold);
    if (!dir) return;
    start.done = true;
    onSwipe(dir);
  };
  const up = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    const { x, y, at, done } = start;
    start = null;
    const moved = Math.hypot(e.clientX - x, e.clientY - y);
    if (!done && moved <= TAP_SLOP && e.timeStamp - at <= TAP_MS) onTap(x, y);
  };
  const cancel = (e: PointerEvent) => {
    if (start && e.pointerId === start.id) start = null;
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
  };
}
