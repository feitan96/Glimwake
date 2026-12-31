// The groups of the Long Watch. They never end, and nobody can hold them off forever.
import type { VigilNight, VigilWave } from '../../data/vigil/schema';
import { MAX_LEVEL } from '../glim';
import type { Rng } from '../rng';

const FIRST_AT = 8;
const GIANT_EVERY = 5;
const START_LEVEL = 19;
const LEVEL_PER_GROUP = 0.5;
const GIANT_LEVELS = 2; // above the others
const SIZE = { from: 4, perGroup: 0.2, most: 10 };
/** Seconds between groups: fewer and fewer. */
const PAUSE = { from: 15, perGroup: 0.25, least: 8 };
const HP_PER_GROUP = 1.035;

/** Group number n, counted from 1. `last` is when the one before it came. */
export function watchGroup(n: number, last: number, from: NonNullable<VigilNight['endless']>, gates: string[], rng: Rng): VigilWave {
  const boss = n % GIANT_EVERY === 0;
  const pause = Math.max(PAUSE.least, PAUSE.from - n * PAUSE.perGroup);
  const size = Math.min(SIZE.most, Math.floor(SIZE.from + n * SIZE.perGroup));
  return {
    at: n === 1 ? FIRST_AT : last + pause,
    gate: rng.pick(gates),
    species: rng.pick(boss ? from.giants : from.kinds),
    level: Math.min(MAX_LEVEL, Math.floor(START_LEVEL + n * LEVEL_PER_GROUP) + (boss ? GIANT_LEVELS : 0)),
    n: boss ? 1 : size,
    gap: boss ? 0 : Math.max(1, 2.2 - n * 0.03),
    boss,
    hp: HP_PER_GROUP ** (n - 1),
  };
}
