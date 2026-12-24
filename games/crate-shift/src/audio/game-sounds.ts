import type { PlayOptions } from '@web-games/core';
import type { GameEvent } from '../logic/index.ts';
import { PUSH_MS, SLIDE_MS } from '../timing.ts';
import { DOCK_NOTES, type SoundId } from './sound-sets.ts';

export interface Cue extends PlayOptions {
  readonly id: SoundId;
}

/**
 * Sounds for the events of one action. `count` is any number that grows with each action;
 * it varies the small sounds, because the same click over and over gets tiring.
 */
export function cuesFor(events: readonly GameEvent[], count: number): Cue[] {
  const solved = events.some((e) => e.type === 'solved');
  const docks = events.some((e) => e.type === 'dock');
  const slide = events.find((e) => e.type === 'slide')?.cells ?? 0;
  // The sound of a landing starts just before the crate stops.
  const landing = (PUSH_MS * 0.9 + slide * SLIDE_MS) / 1000;
  // Five slightly different speeds, about 3% apart.
  const rate = 0.94 + ((count * 2) % 5) * 0.03;
  return events.flatMap((event): Cue[] => {
    switch (event.type) {
      case 'step':
        return [{ id: count % 2 ? 'step1' : 'step2', rate }];
      case 'push':
        return [{ id: 'push', rate }];
      case 'slide':
        return [
          { id: 'slide', rate, delay: (PUSH_MS * 0.6) / 1000 },
          ...(event.hit && !docks ? [{ id: 'bump', rate, delay: landing } as const] : []),
        ];
      case 'blocked':
        return [{ id: 'bump', rate }];
      case 'dock': {
        // The last crate starts the solved tune instead, which begins with the same knock.
        if (solved) return [];
        const note = Math.min(event.docked, DOCK_NOTES) as 1 | 2 | 3 | 4 | 5 | 6;
        return [{ id: `dock${note}`, delay: landing }];
      }
      case 'undock':
        return [{ id: 'undock' }];
      case 'solved':
        return [{ id: 'solved', delay: landing }];
      case 'undo':
        return [{ id: 'undo' }];
      case 'restart':
        return [{ id: 'restart' }];
    }
  });
}
