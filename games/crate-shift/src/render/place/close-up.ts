import { parseLevel } from '../../logic/index.ts';
import { SNOW_NEAR, type PlaceId } from '../../theme.ts';
import { planLevel } from '../plan.ts';
import { lantern, LANTERN_LIGHT } from './camp-things.ts';
import { PLACES } from './land.ts';
import { GROUND, type Place } from './place.ts';

/** The places are laid out around a board. Here a small one is only imagined. */
export const NO_BOARD = planLevel(
  parseLevel(`
#####
#@$.#
#####`),
);

/** Where the miner stands: x and z. */
export const MINER_SPOT = [0.68, 0.95] as const;

interface StackedCrate {
  readonly x: number;
  /** How many crates are below it. */
  readonly level: number;
  readonly z: number;
  readonly turn: number;
  readonly done: boolean;
}

export const CRATE_STACK: readonly StackedCrate[] = [
  { x: -0.62, level: 0, z: 0.5, turn: 0.16, done: false },
  { x: -1.6, level: 0, z: 0.1, turn: -0.12, done: false },
  { x: -0.68, level: 1, z: 0.46, turn: -0.14, done: true },
];

/** Behind him, or far to the side. Anything else would stand in front of the camera. */
const isOutOfTheWay = ({ x, z }: { readonly x: number; readonly z: number }) =>
  z < -1.4 || (Math.abs(x) > 3.4 && z < 3);

/** From close by snow is white, and the river as light as the snow around it. */
const whiteSnow = ({ river }: Place): Partial<Place> => ({
  ground: SNOW_NEAR.ground,
  worn: SNOW_NEAR.worn,
  river: river && { ...river, water: SNOW_NEAR.frozen },
});

/** A place of the game, seen by somebody who stands in it. */
export function closeUp(id: PlaceId): Place {
  const place = PLACES[id](NO_BOARD);
  const items = place.items.filter(isOutOfTheWay);
  const lamps = place.lamps.filter(isOutOfTheWay);
  if (id === 'camp' || id === 'mine') {
    // One lantern close to him, so that his side catches some light.
    const [x, z, scale] = [2.05, 0.1, 1.5];
    const [lampX, lampY] = LANTERN_LIGHT;
    items.push({ parts: lantern(), x, z, scale, turn: 0, bright: true });
    lamps.push({
      x: x + lampX * scale,
      y: GROUND + lampY * scale,
      z,
      reach: 3,
      power: 0.8,
      shine: 1.9,
    });
  }
  const near = id === 'snowfield' ? whiteSnow(place) : {};
  // The pond lies where the camera stands.
  return { ...place, ...near, items, lamps, pond: null };
}
