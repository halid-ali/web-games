import { findHint, type GameState, type Hint } from '../logic/index.ts';

/** Finds hints in the background. Asking again drops a search that is still running. */
export class HintFinder {
  private worker: Worker | null = null;
  private busy = false;

  /** Never settles if the search is cancelled. */
  find({ level, position, history }: GameState): Promise<Hint | null> {
    this.cancel();
    const request = { level, position, history };
    return new Promise((resolve) => {
      const here = () => {
        this.stop();
        resolve(findHint(request));
      };
      try {
        this.worker ??= new Worker(new URL('./hint-worker.ts', import.meta.url), {
          type: 'module',
        });
      } catch {
        here();
        return;
      }
      this.busy = true;
      this.worker.onmessage = (e: MessageEvent<Hint | null>) => {
        this.busy = false;
        resolve(e.data);
      };
      // The worker file could not be loaded: a short pause is better than no hint.
      this.worker.onerror = here;
      this.worker.postMessage(request);
    });
  }

  cancel(): void {
    // A running search cannot be interrupted, only thrown away with its worker.
    if (this.busy) this.stop();
  }

  private stop(): void {
    this.worker?.terminate();
    this.worker = null;
    this.busy = false;
  }
}
