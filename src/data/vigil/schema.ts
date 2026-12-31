import type { Facing } from '../../engine/state';
import type { MapData } from '../mapSchema';
import type { TypeId } from '../schema';

export interface Tile { x: number; y: number }

/** Where a Vigil is held: one screen, drawn like any other map. */
export interface VigilField {
  map: Pick<MapData, 'id' | 'name' | 'tileset' | 'rows' | 'objects'>;
  /** The map whose people know the Glims that stay. */
  town: string;
  /** Where the player is in the morning after a win. */
  morning: { map: string; x: number; y: number; facing: Facing };
  /** Tiles next to the fire. A Dim that gets to one of them puts out a flame. */
  fire: Tile[];
  /** Ways in. Dims appear on one of the tiles of their gate. */
  gates: Record<string, Tile[]>;
}

/** Names of the gates, and the letter that marks them on the field and on the cards. */
export const GATE_NAME: Record<string, { letter: string; name: string }> = {
  east: { letter: 'E', name: 'east' },
  south: { letter: 'S', name: 'south' },
};

export type BuildId = 'wall' | 'brazier' | 'bellows' | 'hearth';

export interface BuildData {
  id: BuildId;
  name: string;
  cost: number;
  hp: number;
  description: string;
  /** How to get the most out of it. */
  tip: string;
  /** Towers do this by themselves, to every Dim in range. */
  pulse?: { type: TypeId; power: number; range: number; every: number; push?: number };
  /** Glims in range get back a part of their HP each time. */
  aura?: { heal: number; range: number; every: number };
}

/** A group of Dims that comes in one after the other. */
export interface VigilWave {
  at: number; // seconds after dusk
  gate: string;
  species: string;
  level: number;
  n: number;
  gap: number; // seconds between them
  boss?: boolean;
  hp?: number; // times the usual HP
}

export interface VigilNight {
  id: string;
  name: string;
  field: string;
  level: number; // Glims below this are raised to it for the night
  slots: number; // how many Glims can stand on the field at once
  seconds: number; // from dusk to dawn, or Infinity
  light: number; // to begin with
  xp: number; // for each Glim that fought, the first time
  builds: BuildId[]; // what can be built
  blows: boolean; // whether Brannoc can strike the anvil, once
  dimHp?: Record<'story' | 'normal' | 'hard', number>; // times the usual HP of Dims, instead of the usual factors
  lesson: string[]; // what is new tonight
  finale?: boolean; // the story goes on right after the first win
  waves: VigilWave[];
  /** Without a dawn: groups are made up from these kinds and never stop coming. */
  endless?: { kinds: string[]; giants: string[] };
}
