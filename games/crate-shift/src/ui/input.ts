import type { Action, Direction } from '../logic/index.ts';

/** Keys that count by where they are: WASD has to stay under the same fingers on every layout. */
const BY_PLACE: Record<string, Action> = {
  ArrowUp: { type: 'move', dir: 'up' },
  ArrowDown: { type: 'move', dir: 'down' },
  ArrowLeft: { type: 'move', dir: 'left' },
  ArrowRight: { type: 'move', dir: 'right' },
  KeyW: { type: 'move', dir: 'up' },
  KeyS: { type: 'move', dir: 'down' },
  KeyA: { type: 'move', dir: 'left' },
  KeyD: { type: 'move', dir: 'right' },
  Backspace: { type: 'undo' },
};
/** Keys that count by what is printed on them: Z and Y trade places on a German keyboard. */
const BY_LETTER: Record<string, Action | 'hint'> = {
  z: { type: 'undo' },
  u: { type: 'undo' },
  r: { type: 'restart' },
  h: 'hint',
};

/** What a key asks for on any keyboard layout. Where both ways to read it match, moving wins. */
export function keyCommand({
  code,
  key,
}: Pick<KeyboardEvent, 'code' | 'key'>): Action | 'hint' | null {
  // A Cyrillic or Greek keyboard types none of these letters, so there the place has to do.
  const letter = /^[!-~]$/.test(key) ? key : code.replace(/^Key/, '');
  return BY_PLACE[code] ?? BY_LETTER[letter.toLowerCase()] ?? null;
}

/** Returns a function that removes the listener. */
export function bindKeyboard(onAction: (action: Action) => void, onHint: () => void): () => void {
  const handler = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const command = keyCommand(e);
    if (!command) return;
    if (command === 'hint') {
      if (!e.repeat) onHint();
      return;
    }
    e.preventDefault();
    onAction(command);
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
/** So much sideways scrolling is meant; less may be a shaky hand. */
const WHEEL_START = 6;
/** A click this far from where the scrolling was, in CSS pixels, is meant as a click. */
const POINTER_REST = 10;
/** The trackpad rolls on after a scroll; this much silence means that it has come to rest. */
const WHEEL_REST_MS = 150;

export interface PointerHandlers {
  onSwipe(dir: Direction): void;
  onTap(clientX: number, clientY: number): void;
  /**
   * The board is being turned, by this angle since the gesture began. `stays` means that
   * nobody will report the end of the gesture.
   */
  onLook(angle: number, stays: boolean): void;
  onLookEnd(): void;
  /**
   * Whether a mouse drag from here turns the board instead of taking a step: beside it, or
   * anywhere while it is turned.
   */
  isFree(clientX: number, clientY: number): boolean;
  /** Whether scrolling may turn the board now, or belongs to something else on the page. */
  canScroll(): boolean;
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
 *
 * A touch screen reports when fingers lift, a trackpad does not. There the board stays turned
 * until somebody calls `endLook`, or the player clicks on it.
 */
export function bindPointer(
  el: HTMLElement,
  { onSwipe, onTap, onLook, onLookEnd, isFree, canScroll }: PointerHandlers,
  /** Scrolling counts anywhere in here, also over the buttons around the board. */
  page: HTMLElement = el,
  threshold = 24,
): { readonly endLook: () => void; readonly unbind: () => void } {
  let start: { x: number; y: number; id: number; at: number; done: boolean } | null = null;
  const fingers = new Map<number, Finger>();
  let looking = false;
  /** How far the board was turned before the fingers that are down now began to move. */
  let base = 0;
  let scrolled = 0;
  /** Where the pointer was at the last scroll event. */
  let rest = { x: 0, y: 0 };
  /** Runs while the trackpad still rolls on from a turn that is over. */
  let rolling: ReturnType<typeof setTimeout> | undefined;

  const angle = () => {
    const ways = [...fingers.values()].map((f) => f.x - f.startX);
    const way = ways.reduce((sum, dx) => sum + dx, 0) / Math.max(1, ways.length);
    // The near edge of the board follows the fingers, so the camera goes the other way.
    return base - way * LOOK_SPEED;
  };
  const roll = () => {
    clearTimeout(rolling);
    rolling = setTimeout(() => (rolling = undefined), WHEEL_REST_MS);
  };
  const endLook = () => {
    if (scrolled) roll();
    scrolled = 0;
    base = 0;
    if (looking) onLookEnd();
    looking = false;
  };

  const down = (e: PointerEvent) => {
    const mouse = e.pointerType === 'mouse';
    // Two fingers that click a trackpad count as the right button.
    const right = mouse && e.button === 2;
    if (e.button !== 0 && !right) return;
    const { clientX: x, clientY: y } = e;
    // Trackpads take a resting finger for a click, so pressing a mouse never ends a turn.
    if (e.isPrimary && !mouse) endLook();
    base = looking ? angle() : 0;
    // Only the first finger is primary, so any others left in the list were lost on the way.
    if (e.isPrimary) fingers.clear();
    // What the first finger did until the second one came is not part of the turn.
    for (const [id, finger] of fingers) fingers.set(id, { startX: finger.x, x: finger.x });
    fingers.set(e.pointerId, { startX: x, x });
    el.setPointerCapture(e.pointerId);
    // On a board turned by scrolling, a click still counts and a drag turns it on.
    const click = scrolled !== 0 && !right && fingers.size === 1;
    if (looking || fingers.size > 1 || right || (mouse && isFree(x, y))) {
      looking = true;
      start = null;
      if (!click) return;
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
      if (finger) onLook(angle(), scrolled !== 0);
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
    if (!fingers.has(e.pointerId)) return;
    base = angle();
    fingers.delete(e.pointerId);
    // Turned by scrolling it stays, whatever else was pressed or dragged meanwhile.
    if (!scrolled) endLook();
  };
  const up = (e: PointerEvent) => {
    release(e);
    if (!start || e.pointerId !== start.id) return;
    const { x, y, at, done } = start;
    start = null;
    // Trackpads take a resting finger for a click. A click that is meant comes from elsewhere.
    if (scrolled && Math.hypot(x - rest.x, y - rest.y) <= POINTER_REST) return;
    const moved = Math.hypot(e.clientX - x, e.clientY - y);
    if (!done && moved <= TAP_SLOP && e.timeStamp - at <= TAP_MS) onTap(x, y);
  };
  const cancel = (e: PointerEvent) => {
    release(e);
    if (start && e.pointerId === start.id) start = null;
  };

  const wheel = (e: WheelEvent) => {
    // Pinching arrives as a wheel with ctrl and stays what it is: zooming the page.
    if (e.ctrlKey || !canScroll()) return;
    // Once the board turns, fingers may drift up and down.
    if (!looking && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    // Otherwise the browser would go back a page.
    e.preventDefault();
    if (rolling !== undefined) {
      roll();
      return;
    }
    if (!e.deltaX) return;
    rest = { x: e.clientX, y: e.clientY };
    scrolled += e.deltaX;
    if (!looking) {
      if (Math.abs(scrolled) < WHEEL_START) return;
      looking = true;
      base = scrolled * WHEEL_SPEED;
    } else {
      base += e.deltaX * WHEEL_SPEED;
    }
    onLook(angle(), true);
  };
  /** The menu would cover the board and swallow the end of the drag. */
  const menu = (e: Event) => e.preventDefault();

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', cancel);
  // Comes after every end, also after those that were never reported otherwise.
  el.addEventListener('lostpointercapture', cancel);
  page.addEventListener('wheel', wheel, { passive: false });
  el.addEventListener('contextmenu', menu);
  const unbind = () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', cancel);
    el.removeEventListener('lostpointercapture', cancel);
    page.removeEventListener('wheel', wheel);
    el.removeEventListener('contextmenu', menu);
    clearTimeout(rolling);
  };
  return { endLook, unbind };
}
