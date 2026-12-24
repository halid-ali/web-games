import { describe, expect, it } from 'vitest';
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

  /** Plays pointer events along the x axis and returns what they were taken for. */
  function play(events: Touch[], pointerType = 'touch', free = false): string[] {
    const el = Object.assign(new EventTarget(), { setPointerCapture: () => undefined });
    const seen: string[] = [];
    bindPointer(el as unknown as HTMLElement, {
      onSwipe: (dir) => seen.push(dir),
      onTap: (x, y) => seen.push(`tap ${x},${y}`),
      onLook: (angle) => seen.push(`look ${Math.round((angle * 180) / Math.PI)}`),
      onLookEnd: () => seen.push('front'),
      isFree: () => free,
    });
    for (const [type, pointerId, clientX, timeStamp = 0] of events) {
      const event = new Event(`pointer${type}`);
      const values = {
        clientX,
        clientY: 0,
        pointerId,
        pointerType,
        isPrimary: pointerId === 1,
        button: 0,
        timeStamp,
      };
      for (const [key, value] of Object.entries(values)) {
        Object.defineProperty(event, key, { value });
      }
      el.dispatchEvent(event);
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
});
