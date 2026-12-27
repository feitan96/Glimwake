// The five status conditions. The engine reads its numbers here, and the journal and the battle screen their words.
import { RAMPS } from './palette';
import type { StatusId, TypeId } from './schema';

export interface StatusData {
  name: string; // the condition, as in "Burn"
  state: string; // how a Glim with it is described, as in "is burned"
  short: string; // for the small chip
  color: string;
  turns: [number, number]; // shortest and longest
  brief: string; // one short line for the battle screen
  effect: string;
  immune?: TypeId;
  after?: string; // what happens once it is over
  hpLoss?: number; // loses 1/n of max HP at the end of each turn
  physicalMult?: number;
  speedMult?: number;
  extraCost?: number; // Stamina added to every move
  stumble?: { chance: number; hpLoss: number }; // may lose its turn, and 1/n of max HP
}

export const STATUSES: Record<StatusId, StatusData> = {
  burn: {
    name: 'Burn', state: 'Burned', short: 'BRN', color: RAMPS.red[2], turns: [4, 4], immune: 'ember', hpLoss: 16, physicalMult: 0.75,
    brief: 'Burn: HP loss, weak physical', effect: 'Loses 1/16 of its max HP at the end of each turn, and its physical moves deal x0.75.',
  },
  poison: {
    name: 'Poison', state: 'Poisoned', short: 'PSN', color: RAMPS.purple[2], turns: [4, 4], hpLoss: 10,
    brief: 'Poison: HP loss each turn', effect: 'Loses 1/10 of its max HP at the end of each turn.',
  },
  chill: {
    name: 'Chill', state: 'Chilled', short: 'CHL', color: RAMPS.blue[2], turns: [3, 3], immune: 'frost', speedMult: 0.5, extraCost: 1,
    brief: 'Chill: half Speed, moves +1', effect: 'Its Speed is halved, and every move costs 1 more Stamina.',
  },
  daze: {
    name: 'Daze', state: 'Dazed', short: 'DZE', color: RAMPS.gold[0], turns: [2, 2], stumble: { chance: 1 / 3, hpLoss: 12 },
    brief: 'Daze: may lose its turn', effect: 'When it tries to move, 1 time in 3 it stumbles: it loses its turn and 1/12 of its max HP.',
  },
  sleep: {
    name: 'Sleep', state: 'Asleep', short: 'SLP', color: RAMPS.slate[1], turns: [1, 2],
    brief: "Sleep: can't move", effect: 'Cannot use moves until it wakes up.', after: 'After waking, it cannot be put to sleep again for 2 turns.',
  },
};

export const STATUS_IDS = Object.keys(STATUSES) as StatusId[];
