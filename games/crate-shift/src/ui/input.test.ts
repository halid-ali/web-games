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
  /** Sends one finger from (0, 0) to (dx, 0) and returns what it was taken for. */
  function gesture(dx: number, ms: number, end = 'pointerup'): string[] {
    const el = Object.assign(new EventTarget(), { setPointerCapture: () => undefined });
    const seen: string[] = [];
    bindPointer(
      el as unknown as HTMLElement,
      (dir) => seen.push(dir),
      (x, y) => seen.push(`tap ${x},${y}`),
    );
    const send = (type: string, clientX: number, timeStamp: number) => {
      const event = new Event(type);
      const values = { clientX, clientY: 0, pointerId: 1, button: 0, timeStamp };
      for (const [key, value] of Object.entries(values)) {
        Object.defineProperty(event, key, { value });
      }
      el.dispatchEvent(event);
    };
    send('pointerdown', 0, 0);
    send('pointermove', dx, ms / 2);
    send(end, dx, ms);
    return seen;
  }

  it('tells taps from swipes', () => {
    expect(gesture(0, 80)).toEqual(['tap 0,0']);
    expect(gesture(8, 80)).toEqual(['tap 0,0']);
    expect(gesture(60, 80)).toEqual(['right']);
  });

  it('ignores half swipes, long presses and cancelled touches', () => {
    expect(gesture(18, 80)).toEqual([]);
    expect(gesture(0, 900)).toEqual([]);
    expect(gesture(0, 80, 'pointercancel')).toEqual([]);
  });
});
