import type { Facing, TimeOfDay } from '../engine/state';

export type { Facing };

export type Habitat = 'fern' | 'floor' | 'grass' | 'garden' | 'sand' | 'dock' | 'shore' | 'water' | 'shallows' | 'rock' | 'ice';

export type Cond =
  | { flag: string }
  | { not: Cond }
  | { all: Cond[] }
  | { any: Cond[] }
  | { item: string }
  | { quest: string; stage?: number; done?: boolean }
  | { var: string; eq: string | number | boolean }
  | { partyHas: string }
  | { held: string } // a night of the Vigil that was won
  | { bonded: string } // species ever bonded, even if it is in the Vault now
  | { night: boolean };

/** The two ways the story can end. */
export type EndingId = 'relit' | 'chosen';

export type Cmd =
  | { say: string | string[]; who?: string }
  | { choice: string[]; into: string } // stores chosen index in a script variable
  | { if: Cond; then: Cmd[]; else?: Cmd[] }
  | { set: string; value?: boolean | number }
  | { unset: string }
  | { give: string; n?: number }
  | { take: string; n?: number }
  | { money: number }
  | { heal: true }
  | { rest: true } // offers to sleep until morning or night
  | { shop: string } // opens a shop from shops.ts
  | { travel: true } // opens the travel map
  | { vigil: true } // nights by the Great Anvil. After a win the script goes on in the morning, at the field's `morning` place
  | { vault: true } // swap Glims between the party and Orlo's Vault
  | { battle: string; ally?: string; with?: string; lose?: 'continue' | 'blackout'; bg?: string }
  | { legend: string; level: number; into: string } // a battle with the only Glim of its kind. Stores 0 bonded, 1 beaten, 2 lost, 3 left
  | { starter: true }
  | { move: string; path: string; speed?: number }
  | { face: string; dir: Facing | 'player' }
  | { camera: string } // looks at an npc, or back at the 'player'
  | { emote: string; icon: 'alert' | 'question' | 'sleep' | 'dots' | 'heart' | 'note' }
  | { show: string }
  | { hide: string }
  | { warp: string; x: number; y: number; facing?: Facing }
  | { wait: number }
  | { music: string }
  | { sfx: string }
  | { quest: string; stage?: number; done?: boolean }
  | { chapter: string; sub?: string }
  | { autosave: true }
  | { beam: Cmd[] } // runs these once the map's beam reaches its goal
  | { race: string } // starts one of the map's races
  | { watch: EndingId } // plays an epilogue; nothing in the journey changes. Needs a warp after it
  | { theEnd: EndingId } // the last card, with the player's team
  | { until: 'morning' } // lets time pass
  | { shake: number }
  | { flash: true }
  | { requireSpace: true }; // stop if party+vault full (unused guard)

export interface NpcDef {
  id: string;
  sprite?: string;
  glim?: string; // a Glim that stands here instead of a person
  name?: string;
  x: number;
  y: number;
  facing: Facing;
  script?: Cmd[];
  trainer?: string;
  sight?: number;
  wander?: number; // radius
  cond?: Cond;
  spin?: boolean; // looks around periodically
  night?: { x: number; y: number; facing: Facing } | 'home'; // where they go after dark
  echo?: boolean; // a pale memory of somebody
}

export interface WarpDef {
  x: number;
  y: number;
  to: string;
  tx: number;
  ty: number;
  facing: Facing;
  sfx?: 'door' | 'step';
}

export interface TriggerDef {
  x: number;
  y: number;
  w?: number;
  h?: number;
  cond?: Cond;
  script: Cmd[];
  once?: string; // flag set after it runs
}

export interface SpawnRule {
  species: string;
  habitat: Habitat[];
  levels: [number, number];
  weight: number;
  time?: TimeOfDay[]; // any time if left out
  cond?: Cond;
  pair?: number; // chance this spawn travels with a partner
  region?: { x: number; y: number; w: number; h: number };
  later?: { cond: Cond; levels: [number, number]; xp?: number }; // it has grown once this holds
  xp?: number; // how much more XP it gives, 1 if left out
  quiet?: boolean; // the journal does not say that it lives here
  visitor?: boolean; // roams here but does not count toward the area's journal page
}

export interface BuildingDef {
  x: number;
  y: number;
  w: number;
  h: number; // total height including roof
  roof: 'R' | 'T' | 'B';
  door?: number; // x offset of door on bottom row
  sign?: number; // x offset of a sign on the wall row
  chimney?: number;
}

export interface ItemPickup {
  id: string;
  x: number;
  y: number;
  item: string;
  n?: number;
  hidden?: boolean; // only found by pressing Z on the tile
  shines?: boolean; // stays bright at night
  cond?: Cond;
  onPick?: Cmd[];
}

/** A lane of wind, one tile wide. It carries the player along, even over open sky. */
export interface WindDef {
  x: number; // where the wind comes from
  y: number;
  dir: Facing;
  len: number;
  cond?: Cond;
  pulse?: { off: number; on: number }; // blows in gusts: seconds of calm, then seconds of wind
}

/** A run against the clock. Leaving the map calls it off. */
export interface RaceDef {
  id: string;
  seconds: number;
  goal: { x: number; y: number; w: number; h: number };
  win: Cmd[];
  lose: Cmd[];
}

/** Light that mirrors carry through a room. Each mirror leans one way, or the other while its flag is set. */
export interface BeamDef {
  x: number; // where the light comes in
  y: number;
  dir: Facing;
  goal: { x: number; y: number };
  mirrors: Array<{ x: number; y: number; flag: string }>;
}

export interface MapData {
  id: string;
  name: string;
  area: string; // area id for evolution/location rules
  tileset: 'wickham' | 'mossback' | 'cindermouth' | 'market' | 'galehook' | 'palefrost' | 'lighthouse' | 'interior' | 'tower';
  music: string;
  nightMusic?: string;
  battleBg: string;
  indoor?: boolean;
  snowing?: boolean; // snow falls over the whole screen
  dark?: boolean; // night light at any hour, even indoors
  beacon?: { x: number; y: number }; // where the lighthouse stands, in tiles, possibly off the map. Its beams pass at night once it is lit
  frozenSea?: boolean; // the tide tiles are sea ice: there after dark, open water by day
  glowingWater?: boolean; // lava lights up its surroundings after dark
  rows: string[];
  buildings?: BuildingDef[];
  objects?: Array<{ x: number; y: number; tile: string; frames?: string[]; cond?: Cond; small?: boolean; walk?: boolean }>; // 2x2 tiles, or one if small. frames: more tiles to cycle through. walk: open along the bottom
  winds?: WindDef[];
  races?: RaceDef[];
  beam?: BeamDef;
  warps: WarpDef[];
  npcs: NpcDef[];
  signs?: Array<{ x: number; y: number; text: string[]; later?: { cond: Cond; text: string[] } }>;
  interacts?: Array<{ x: number; y: number; script: Cmd[] }>;
  items?: ItemPickup[];
  triggers?: TriggerDef[];
  spawns?: SpawnRule[];
  maxWild?: number;
  onEnter?: Cmd[];
}
