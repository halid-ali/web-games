/**
 * Contract every game's logic follows. A game is a pure reducer:
 * the same state and action always give the same next state.
 * Keeping it pure lets the same code run in the browser today and on an
 * authoritative multiplayer server later.
 */
export type Reducer<S, A> = (state: S, action: A) => S;
