export interface Pause {
  /** Resolves after the pause or once the player skips it, never after `cancel`. */
  readonly done: Promise<void>;
  cancel(): void;
}

/**
 * Waits `ms`, or until a tap or key press that comes after `skipAfter`. Keys pressed
 * meanwhile go nowhere else: Enter must not also press the button that appears next.
 */
export function skippablePause(ms: number, skipAfter: number): Pause {
  const listeners = new AbortController();
  const started = performance.now();
  let timer = 0;
  const done = new Promise<void>((resolve) => {
    const end = () => {
      stop();
      resolve();
    };
    const skip = () => {
      if (performance.now() - started >= skipAfter) end();
    };
    const options = { capture: true, signal: listeners.signal };
    window.addEventListener('pointerdown', skip, options);
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        e.preventDefault();
        e.stopPropagation();
        // A key still held from the last move is not a wish to skip.
        if (!e.repeat) skip();
      },
      options,
    );
    timer = window.setTimeout(end, ms);
  });
  function stop(): void {
    window.clearTimeout(timer);
    listeners.abort();
  }
  return { done, cancel: stop };
}
