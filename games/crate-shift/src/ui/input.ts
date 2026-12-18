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

/** Returns a function that removes the listener. */
export function bindKeyboard(onAction: (action: Action) => void): () => void {
  const handler = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const action = KEYS[e.code];
    if (!action) return;
    e.preventDefault();
    onAction(action);
  };
  window.addEventListener('keydown', handler);
  return () => window.removeEventListener('keydown', handler);
}

/**
 * One step per swipe. Keep the finger down and keep dragging to take more steps
 * in a row: every 'step' CSS pixels of travel counts as one more step.
 */
export function bindSwipe(
  el: HTMLElement,
  onMove: (dir: Direction) => void,
  step = 28,
): () => void {
  let start: { x: number; y: number; id: number } | null = null;

  const down = (e: PointerEvent) => {
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    el.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < step) return;
    const dir: Direction =
      Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    onMove(dir);
    start = { ...start, x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    if (start && e.pointerId === start.id) start = null;
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
}
