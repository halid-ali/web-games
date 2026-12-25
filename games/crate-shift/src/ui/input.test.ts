import { afterEach, describe, expect, it, vi } from 'vitest';
import { bindPointer, keyCommand, swipeDirection, type PointerHandlers } from './input.ts';

describe('keyCommand', () => {
  /** Names what a key does, given its place on a US keyboard and what it types. */
  const press = (code: string, key: string) => {
    const command = keyCommand({ code, key });
    if (!command || command === 'hint') return command;
    return command.type === 'move' ? command.dir : command.type;
  };

  it('reads a US keyboard', () => {
    expect(press('KeyZ', 'z')).toBe('undo');
    expect(press('KeyU', 'u')).toBe('undo');
    expect(press('Backspace', 'Backspace')).toBe('undo');
    expect(press('KeyR', 'r')).toBe('restart');
    expect(press('KeyH', 'h')).toBe('hint');
    expect(press('KeyW', 'w')).toBe('up');
    expect(press('ArrowLeft', 'ArrowLeft')).toBe('left');
    expect(press('KeyY', 'y')).toBeNull();
  });

  it('undoes with the printed Z on a German keyboard, not with Y', () => {
    expect(press('KeyY', 'z')).toBe('undo');
    expect(press('KeyZ', 'y')).toBeNull();
  });

  it('keeps moving by place on a French keyboard, where Z is at W', () => {
    expect(press('KeyW', 'z')).toBe('up');
    expect(press('KeyA', 'q')).toBe('left');
    expect(press('KeyZ', 'w')).toBeNull();
  });

  it('goes by place where the keyboard types no Latin letters', () => {
    expect(press('KeyZ', 'я')).toBe('undo');
    expect(press('KeyR', 'к')).toBe('restart');
    expect(press('KeyH', 'р')).toBe('hint');
  });

  it('does not mind caps lock', () => {
    expect(press('KeyY', 'Z')).toBe('undo');
  });
});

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

  function listen(free = false, scrolls = () => true) {
    const page = new EventTarget();
    const el = Object.assign(new EventTarget(), { setPointerCapture: () => undefined });
    const seen: string[] = [];
    const handlers: PointerHandlers = {
      onSwipe: (dir) => seen.push(dir),
      onTap: (x, y) => seen.push(`tap ${x},${y}`),
      onLook: (angle) => seen.push(`look ${Math.round((angle * 180) / Math.PI)}`),
      onLookEnd: () => seen.push('front'),
      isFree: () => free,
      canScroll: scrolls,
    };
    const { endLook } = bindPointer(
      el as unknown as HTMLElement,
      handlers,
      page as unknown as HTMLElement,
    );
    /** Returns whether the browser may still do what it would do by itself. */
    const send = (type: string, values: object) => {
      const event = new Event(type, { cancelable: true });
      for (const [key, value] of Object.entries(values)) {
        Object.defineProperty(event, key, { value });
      }
      return (type === 'wheel' ? page : el).dispatchEvent(event);
    };
    return { seen, send, endLook };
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

  describe('on a trackpad', () => {
    const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientY: 0 };
    function trackpad() {
      vi.useFakeTimers();
      const { send, ...rest } = listen();
      return {
        ...rest,
        send,
        scroll: (deltaX: number, deltaY = 0, ctrlKey = false) =>
          send('wheel', { deltaX, deltaY, ctrlKey, clientX: 50, clientY: 0 }),
        hover: (clientX: number) =>
          send('pointermove', { ...mouse, buttons: 0, clientX, timeStamp: 0 }),
        press: (type: string, clientX: number) =>
          send(`pointer${type}`, { ...mouse, buttons: 1, clientX, timeStamp: 0 }),
      };
    }
    afterEach(() => void vi.useRealTimers());

    it('turns the board and leaves it there while the fingers rest', () => {
      const { seen, scroll, hover } = trackpad();
      expect(scroll(100)).toBe(false);
      scroll(125);
      // Slow fingers count as well, also when they drift up and down.
      expect(scroll(1, 2)).toBe(false);
      vi.advanceTimersByTime(60_000);
      // Moving the pointer, for example to the compass, does not end it either.
      hover(70);
      hover(300);
      expect(seen).toEqual(['look 40', 'look 90', 'look 90']);
      scroll(25);
      expect(seen.slice(3)).toEqual(['look 100']);
    });

    it('does not turn again while the trackpad rolls on', () => {
      const { seen, scroll, endLook } = trackpad();
      scroll(100);
      endLook();
      for (const rest of [80, 60, 30, 10]) {
        expect(scroll(rest)).toBe(false);
        vi.advanceTimersByTime(16);
      }
      expect(seen).toEqual(['look 40', 'front']);
      // After it has come to rest the next turn starts anew.
      vi.advanceTimersByTime(200);
      scroll(-100);
      expect(seen.slice(2)).toEqual(['look -40']);
    });

    it('ends once when somebody asks for it', () => {
      const { seen, scroll, endLook } = trackpad();
      scroll(100);
      endLook();
      endLook();
      expect(seen).toEqual(['look 40', 'front']);
    });

    it('lets the player click a cell of the turned board', () => {
      const { seen, scroll, press } = trackpad();
      scroll(100);
      press('down', 200);
      press('up', 200);
      // The game ends the turn itself, after it has found the cell.
      expect(seen).toEqual(['look 40', 'tap 200,0']);
    });

    it('lets lists scroll while no board is shown', () => {
      const { seen, send } = listen(false, () => false);
      expect(send('wheel', { deltaX: 100, deltaY: 0, ctrlKey: false })).toBe(true);
      expect(seen).toEqual([]);
    });

    it('leaves shaky hands, scrolling up and down and pinching alone', () => {
      const { seen, scroll } = trackpad();
      scroll(3);
      expect(scroll(5, 80)).toBe(true);
      expect(scroll(50, 0, true)).toBe(true);
      expect(seen).toEqual([]);
    });

    it('goes on turning when it reports a click in between', () => {
      const { seen, scroll, press } = trackpad();
      scroll(100);
      // Not on free ground: the board has turned under the pointer.
      press('down', 50);
      press('up', 50);
      scroll(100);
      // Neither an end nor a tap, and no jump back to the start.
      expect(seen).toEqual(['look 40', 'look 80']);
      // Scrolling with the button held down counts too, and a drag adds to it.
      press('down', 50);
      scroll(25);
      press('move', 125);
      expect(seen.slice(2)).toEqual(['look 90', 'look 18']);
      press('up', 125);
      expect(seen).toHaveLength(4);
    });
  });
});
