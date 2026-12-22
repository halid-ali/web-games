import type { PlayOptions } from '@web-games/core';
import type { GameEvent } from '../logic/index.ts';
import { PUSH_MS } from '../timing.ts';
import { DOCK_NOTES, type SoundId } from './sound-sets.ts';

export interface Cue extends PlayOptions {
  readonly id: SoundId;
}

/** A crate reaches its cell shortly before the slide has fully eased out. */
const LANDING = (PUSH_MS * 0.7) / 1000;

/**
 * Sounds for the events of one action. `count` is any number that grows with each action;
 * it varies the small sounds, because the same click over and over gets tiring.
 */
export function cuesFor(events: readonly GameEvent[], count: number): Cue[] {
  const solved = events.some((e) => e.type === 'solved');
  // Five slightly different speeds, about 3% apart.
  const rate = 0.94 + ((count * 2) % 5) * 0.03;
  return events.flatMap((event): Cue[] => {
    switch (event.type) {
      case 'step':
        return [{ id: count % 2 ? 'step1' : 'step2', rate }];
      case 'push':
        return [{ id: 'push', rate }];
      case 'blocked':
        return [{ id: 'bump', rate }];
      case 'dock': {
        // The last crate starts the solved tune instead, which begins with the same knock.
        if (solved) return [];
        const note = Math.min(event.docked, DOCK_NOTES) as 1 | 2 | 3 | 4 | 5 | 6;
        return [{ id: `dock${note}`, delay: LANDING }];
      }
      case 'undock':
        return [{ id: 'undock' }];
      case 'solved':
        return [{ id: 'solved', delay: LANDING }];
      case 'undo':
        return [{ id: 'undo' }];
      case 'restart':
        return [{ id: 'restart' }];
    }
  });
}
