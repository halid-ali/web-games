/** Animation times in milliseconds, shared so that sounds land together with the picture. */
export const WALK_MS = 180;
/** A tapped walk takes about this long in all, but no step is faster than the shortest one. */
export const LONG_WALK_MS = 1100;
export const SHORTEST_STEP_MS = 120;
export const PUSH_MS = 200;
/** Each further cell a crate slides over ice: faster than he can push. */
export const SLIDE_MS = 85;
/** A new level puts itself together. Input never waits for it. */
export const INTRO_MS = 850;
/** A crate trembles this long after he starts to walk into it. */
export const BUMP_LEAD_MS = 60;
/** Throwing the helmet up and catching it again. */
export const CHEER_MS = 1900;
/** The miner waves at the player on the opening screen. */
export const GREET_MS = 1900;
/** He cheers this long before the level opens. */
export const SET_OFF_MS = 600;
/** How long the board celebrates before the result panel covers it. */
export const CELEBRATION_MS = 2200;
/** The same without animation. */
export const CELEBRATION_REDUCED_MS = 600;
/** Input this soon after the last push is meant for the board, not for skipping. */
export const SKIP_AFTER_MS = 350;
/** The first star on the panel, and each one after it. */
export const STAR_START_MS = 260;
export const STAR_GAP_MS = 300;
