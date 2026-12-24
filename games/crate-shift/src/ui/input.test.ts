import { describe, expect, it, vi } from 'vitest';
import { bindPointer, swipeDirection } from './input.ts';

describe('swipeDirection', () => {
  it('ignores short movements', () => {
    expect(swipeDirection(10, 5, 24)).toBeNull();
  });

  it('picks the main axis', () => {
    expect(swipeDirection(30, 10, 24)).toBe('right');
    expect(swipeDirection(-30, 10, 24)).toBe('left');
    expect(swipeDirection(5, 40, 24)).toBe('down');
    expect(swipeDirection(5, -40, 24)).toBe('up');
  });
});

describe('bindPointer', () => {
  type Touch = [type: string, id: number, x: number, at?: number];

  function listen(free = false) {
    const el = Object.assign(new EventTarget(), { setPointerCapture: () => undefined });
    const seen: string[] = [];
    bindPointer(el as unknown as HTMLElement, {
      onSwipe: (dir) => seen.push(dir),
      onTap: (x, y) => seen.push(`tap ${x},${y}`),
      onLook: (angle) => seen.push(`look ${Math.round((angle * 180) / Math.PI)}`),
      onLookEnd: () => seen.push('front'),
      isFree: () => free,
    });
    /** Returns whether the browser may still do what it would do by itself. */
    const send = (type: string, values: object) => {
      const event = new Event(type, { cancelable: true });
      for (const [key, value] of Object.entries(values)) {
        Object.defineProperty(event, key, { value });
      }
      return el.dispatchEvent(event);
    };
    return { seen, send };
  }

  /** Plays pointer events along the x axis and returns what they were taken for. */
  function play(events: Touch[], pointerType = 'touch', free = false, button = 0): string[] {
    const { seen, send } = listen(free);
    for (const [type, pointerId, clientX, timeStamp = 0] of events) {
      const names: Record<string, string> = { lost: 'lostpointercapture', hover: 'pointermove' };
      send(names[type] ?? `pointer${type}`, {
        clientX,
        clientY: 0,
        pointerId,
        pointerType,
        isPrimary: pointerId === 1,
        button,
        buttons: type === 'hover' ? 0 : 1,
        timeStamp,
      });
    }
    return seen;
  }
  const gesture = (dx: number, ms: number, end = 'up') =>
    play([
      ['down', 1, 0, 0],
      ['move', 1, dx, ms / 2],
      [end, 1, dx, ms],
    ]);

  it('tells taps from swipes', () => {
    expect(gesture(0, 80)).toEqual(['tap 0,0']);
    expect(gesture(8, 80)).toEqual(['tap 0,0']);
    expect(gesture(60, 80)).toEqual(['right']);
  });

  it('ignores half swipes, long presses and cancelled touches', () => {
    expect(gesture(18, 80)).toEqual([]);
    expect(gesture(0, 900)).toEqual([]);
    expect(gesture(0, 80, 'cancel')).toEqual([]);
  });

  it('turns the board with two fingers and never takes a step with them', () => {
    const seen = play([
      ['down', 1, 100],
      ['down', 2, 200],
      ['move', 1, 475],
      ['move', 2, 575],
      ['up', 1, 475],
      // The finger that is left goes on, then lifts.
      ['move', 2, 700],
      ['up', 2, 700],
    ]);
    // Half the way after one finger, once around after both.
    expect(seen).toEqual(['look -180', 'look -360', 'front']);
  });

  it('starts the turn where the second finger lands', () => {
    const seen = play([
      ['down', 1, 0],
      ['move', 1, 20],
      ['down', 2, 200],
      ['move', 2, 200],
    ]);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatch(/^look -?0$/);
  });

  it('forgets a finger whose end was never reported', () => {
    const lost: Touch[] = [
      ['down', 1, 0],
      ['down', 2, 50],
    ];
    const swipe: Touch[] = [
      ['down', 1, 0],
      ['move', 1, 60],
      ['up', 1, 60],
    ];
    expect(play([...lost, ...swipe]).filter((s) => !s.startsWith('look'))).toEqual([
      'front',
      'right',
    ]);
  });

  it('turns the board with a mouse beside it, but not on it', () => {
    const drag: Touch[] = [
      ['down', 1, 0],
      ['move', 1, 75],
      ['up', 1, 75],
    ];
    expect(play(drag, 'mouse', true)).toEqual(['look -72', 'front']);
    expect(play(drag, 'mouse', false)).toEqual(['right']);
    expect(play(drag, 'touch', true)).toEqual(['right']);
  });

  it('turns the board with the right button too, which is two fingers clicking a trackpad', () => {
    const drag: Touch[] = [
      ['down', 1, 0],
      ['move', 1, 75],
      ['lost', 1, 75],
    ];
    expect(play([...drag, ...drag], 'mouse', false, 2)).toEqual([
      'look -72',
      'front',
      'look -72',
      'front',
    ]);
    // The button came up where nobody reported it, then the mouse moves on.
    const unnoticed: Touch[] = [
      ['down', 1, 0],
      ['move', 1, 75],
      ['hover', 1, 300],
      ['hover', 1, 400],
    ];
    expect(play(unnoticed, 'mouse', false, 2)).toEqual(['look -72', 'front']);
    // No menu, or it would cover the board and swallow the end of the drag.
    expect(listen().send('contextmenu', {})).toBe(false);
  });

  it('turns the board with two fingers on a trackpad until they rest', () => {
    vi.useFakeTimers();
    const { seen, send } = listen();
    const scroll = (deltaX: number, deltaY = 0, ctrlKey = false) =>
      send('wheel', { deltaX, deltaY, ctrlKey });
    expect(scroll(100)).toBe(false);
    vi.advanceTimersByTime(100);
    scroll(125);
    vi.advanceTimersByTime(100);
    // Slow fingers, and fingers that rest for a moment, keep the board turned.
    expect(scroll(1, 2)).toBe(false);
    vi.advanceTimersByTime(350);
    expect(seen).toEqual(['look 40', 'look 90', 'look 90']);
    vi.advanceTimersByTime(100);
    expect(seen.slice(3)).toEqual(['front']);
    // The next time starts anew, and a shaky hand does not start anything.
    scroll(-3);
    vi.advanceTimersByTime(500);
    expect(seen).toHaveLength(4);
    scroll(-100);
    vi.advanceTimersByTime(500);
    expect(seen.slice(4)).toEqual(['look -40', 'front']);
    // Scrolling up and down and pinching are none of our business.
    expect(scroll(5, 80)).toBe(true);
    expect(scroll(50, 0, true)).toBe(true);
    expect(seen).toHaveLength(6);
    vi.useRealTimers();
  });

  it('goes on turning when the trackpad reports a click in between', () => {
    vi.useFakeTimers();
    // Not free: the board has turned under the pointer.
    const { seen, send } = listen(false);
    const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientY: 0 };
    send('wheel', { deltaX: 100, deltaY: 0, ctrlKey: false });
    send('pointerdown', { ...mouse, buttons: 1, clientX: 50, timeStamp: 0 });
    send('pointerup', { ...mouse, buttons: 0, clientX: 50, timeStamp: 40 });
    send('wheel', { deltaX: 100, deltaY: 0, ctrlKey: false });
    // Neither an end nor a tap, and no jump back to the start.
    expect(seen).toEqual(['look 40', 'look 80']);
    // Scrolling with the button held down counts too, and a drag adds to it.
    send('pointerdown', { ...mouse, buttons: 1, clientX: 50, timeStamp: 0 });
    send('wheel', { deltaX: 25, deltaY: 0, ctrlKey: false });
    vi.advanceTimersByTime(2000);
    send('pointermove', { ...mouse, buttons: 1, clientX: 125, timeStamp: 0 });
    expect(seen.slice(2)).toEqual(['look 90', 'look 18']);
    send('pointerup', { ...mouse, buttons: 0, clientX: 125, timeStamp: 0 });
    vi.advanceTimersByTime(500);
    expect(seen.slice(4)).toEqual(['front']);
    vi.useRealTimers();
  });
});
