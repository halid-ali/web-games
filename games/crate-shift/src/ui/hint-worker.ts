import { findHint, type HintRequest } from '../logic/index.ts';

// Searching can take a moment on a phone; in a worker the game stays smooth meanwhile.
addEventListener('message', (e: MessageEvent<HintRequest>) => {
  postMessage(findHint(e.data));
});
