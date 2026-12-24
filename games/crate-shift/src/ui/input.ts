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

/** Radians per CSS pixel: a drag across a phone turns the board once around. */
const LOOK_SPEED = (Math.PI * 2) / 375;

export interface PointerHandlers {
  onSwipe(dir: Direction): void;
  onTap(clientX: number, clientY: number): void;
  /** The board is being turned, by this angle since the gesture began. */
  onLook(angle: number): void;
  onLookEnd(): void;
  /** Whether a mouse drag from here turns the board instead of taking a step. */
  isFree(clientX: number, clientY: number): boolean;
}

interface Finger {
  readonly startX: number;
  x: number;
}

/**
 * Exactly one step per swipe. The step fires as soon as the finger has travelled
 * 'threshold' CSS pixels, so it feels quick; the rest of the swipe is ignored until
 * the finger lifts. An extra step could push a crate into a corner and ruin the level.
 *
 * A short press that stays in place is a tap and reports where it was.
 *
 * Two fingers turn the board to look at it from another side. With a mouse, a drag that
 * starts beside the board does the same.
 */
export function bindPointer(
  el: HTMLElement,
  { onSwipe, onTap, onLook, onLookEnd, isFree }: PointerHandlers,
  threshold = 24,
): () => void {
  let start: { x: number; y: number; id: number; at: number; done: boolean } | null = null;
  const fingers = new Map<number, Finger>();
  let looking = false;
  const endLook = () => {
    if (looking) onLookEnd();
    looking = false;
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const { clientX: x, clientY: y } = e;
    // Only the first finger is primary, so any others left in the list were lost on the way.
    if (e.isPrimary) {
      fingers.clear();
      endLook();
    }
    // What the first finger did until the second one came is not part of the turn.
    for (const [id, finger] of fingers) fingers.set(id, { startX: finger.x, x: finger.x });
    fingers.set(e.pointerId, { startX: x, x });
    el.setPointerCapture(e.pointerId);
    if (fingers.size > 1 || (e.pointerType === 'mouse' && isFree(x, y))) {
      looking = true;
      start = null;
      return;
    }
    start = { x, y, id: e.pointerId, at: e.timeStamp, done: false };
  };
  const move = (e: PointerEvent) => {
    const finger = fingers.get(e.pointerId);
    if (finger) finger.x = e.clientX;
    if (looking) {
      const ways = [...fingers.values()].map((f) => f.x - f.startX);
      const way = ways.reduce((sum, dx) => sum + dx, 0) / ways.length;
      // The near edge of the board follows the fingers, so the camera goes the other way.
      if (finger) onLook(-way * LOOK_SPEED);
      return;
    }
    if (!start || start.done || e.pointerId !== start.id) return;
    const dir = swipeDirection(e.clientX - start.x, e.clientY - start.y, threshold);
    if (!dir) return;
    start.done = true;
    onSwipe(dir);
  };
  /** The turn ends with the first finger that lifts; the other one does not take a step. */
  const release = (e: PointerEvent) => {
    if (fingers.delete(e.pointerId)) endLook();
  };
  const up = (e: PointerEvent) => {
    release(e);
    if (!start || e.pointerId !== start.id) return;
    const { x, y, at, done } = start;
    start = null;
    const moved = Math.hypot(e.clientX - x, e.clientY - y);
    if (!done && moved <= TAP_SLOP && e.timeStamp - at <= TAP_MS) onTap(x, y);
  };
  const cancel = (e: PointerEvent) => {
    release(e);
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
