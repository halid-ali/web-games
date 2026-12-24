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
/** A trackpad reports longer ways than a finger, and goes on a little after the fingers lift. */
const WHEEL_SPEED = (Math.PI * 2) / 900;
/** Slower than this per event is only the end of that, and no reason to keep the board turned. */
const WHEEL_REST = 3;
/** Nobody reports the end of a scroll gesture, so a short silence has to do. */
const WHEEL_END_MS = 140;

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
 * Two fingers turn the board to look at it from another side, on a trackpad as well. With a
 * mouse, a drag that starts beside the board or uses the right button does the same.
 */
export function bindPointer(
  el: HTMLElement,
  { onSwipe, onTap, onLook, onLookEnd, isFree }: PointerHandlers,
  threshold = 24,
): () => void {
  let start: { x: number; y: number; id: number; at: number; done: boolean } | null = null;
  const fingers = new Map<number, Finger>();
  let looking = false;
  let scrolled = 0;
  let scrollEnd: ReturnType<typeof setTimeout> | undefined;
  const endLook = () => {
    if (looking) onLookEnd();
    looking = false;
  };

  const down = (e: PointerEvent) => {
    const mouse = e.pointerType === 'mouse';
    // Two fingers that click a trackpad count as the right button.
    const right = mouse && e.button === 2;
    if (e.button !== 0 && !right) return;
    const { clientX: x, clientY: y } = e;
    // Only the first finger is primary, so any others left in the list were lost on the way.
    if (e.isPrimary) {
      fingers.clear();
      endLook();
    }
    // What the first finger did until the second one came is not part of the turn.
    for (const [id, finger] of fingers) fingers.set(id, { startX: finger.x, x: finger.x });
    fingers.set(e.pointerId, { startX: x, x });
    clearTimeout(scrollEnd);
    el.setPointerCapture(e.pointerId);
    if (fingers.size > 1 || right || (mouse && isFree(x, y))) {
      looking = true;
      start = null;
      return;
    }
    start = { x, y, id: e.pointerId, at: e.timeStamp, done: false };
  };
  const move = (e: PointerEvent) => {
    // The button was let go where nobody told us, for example over a menu.
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      cancel(e);
      return;
    }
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

  const wheel = (e: WheelEvent) => {
    // Pinching arrives as a wheel with ctrl and stays what it is: zooming the page.
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    // Otherwise the browser would go back a page.
    e.preventDefault();
    if (fingers.size || Math.abs(e.deltaX) < WHEEL_REST) return;
    if (!looking) scrolled = 0;
    looking = true;
    scrolled += e.deltaX;
    onLook(scrolled * WHEEL_SPEED);
    clearTimeout(scrollEnd);
    scrollEnd = setTimeout(endLook, WHEEL_END_MS);
  };
  /** The menu would cover the board and swallow the end of the drag. */
  const menu = (e: Event) => e.preventDefault();

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
  // Comes after every end, also after those that were never reported otherwise.
  el.addEventListener('lostpointercapture', cancel);
  el.addEventListener('wheel', wheel, { passive: false });
  el.addEventListener('contextmenu', menu);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
    el.removeEventListener('lostpointercapture', cancel);
    el.removeEventListener('wheel', wheel);
    el.removeEventListener('contextmenu', menu);
    clearTimeout(scrollEnd);
  };
}
