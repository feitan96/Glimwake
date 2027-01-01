// Shapes of all game data. Data files in src/data/ implement these; the engine
// only ever reads them through ids, so new content needs no engine changes.

export type TypeId = 'ember' | 'tide' | 'grove' | 'stone' | 'volt' | 'gale' | 'frost' | 'shade' | 'plain';

export type StatKey = 'hp' | 'atk' | 'def' | 'mag' | 'spi' | 'spe';
export type Stats = Record<StatKey, number>;
export type StageKey = 'atk' | 'def' | 'mag' | 'spi' | 'spe' | 'acc';

export type StatusId = 'burn' | 'poison' | 'chill' | 'daze' | 'sleep';

export type MoveCategory = 'physical' | 'magic' | 'status';

/** Who a move hits. Multi-target moves (enemies/all) deal 75% to each. */
export type MoveTarget =
  | 'enemy' // one foe
  | 'enemies' // both foes
  | 'all' // everyone else on the field, including your ally
  | 'ally' // your partner (fails in singles)
  | 'self'
  | 'allySide'; // you and your partner

export type MoveEffect =
  | { kind: 'status'; status: StatusId; chance: number; who?: 'target' | 'self' }
  | { kind: 'stage'; stat: StageKey; amount: number; who: 'target' | 'self' | 'ally' | 'allySide'; chance?: number }
  | { kind: 'heal'; fraction: number; who: 'self' | 'ally' | 'target'; cure?: boolean }
  | { kind: 'stamina'; amount: number; who: 'self' | 'ally' | 'target' }
  | { kind: 'protect' } // user is protected this turn
  | { kind: 'shelter' } // user's side ignores multi-target moves this turn
  | { kind: 'beckon' } // foes' single-target moves are drawn to the user this turn
  | { kind: 'spur' } // ally's next move this turn deals +50%
  | { kind: 'pincer' } // double power if the ally also targets the same foe this turn
  | { kind: 'gustLane'; turns: number } // user's side Speed x1.5
  | { kind: 'echoCall' } // leave an Echo of the user's first type
  | { kind: 'flinchFirst' } // only works on the user's first turn out
  | { kind: 'recoil'; fraction: number }
  | { kind: 'drain'; fraction: number }
  | { kind: 'highCrit' }
  | { kind: 'restPunish'; mult: number }; // more power against a foe that has done nothing since it rested

export interface MoveData {
  id: string;
  name: string;
  type: TypeId;
  category: MoveCategory;
  power: number; // 0 for status moves
  accuracy: number; // 0-100, 0 = never misses
  cost: number; // stamina
  priority: number;
  target: MoveTarget;
  effects: MoveEffect[];
  description: string;
  /** The user has to touch its target. Decides who fights up close in a Vigil. */
  contact?: boolean;
  /** Designed with double battles in mind (for docs/tests). */
  doubles?: boolean;
  /** Visual style for the battle animation. */
  anim?: 'strike' | 'projectile' | 'burst' | 'wave' | 'buff' | 'heal' | 'shield';
}

export interface AbilityData {
  id: string;
  name: string;
  description: string;
  doubles?: boolean;
}

export type Behavior = 'curious' | 'timid' | 'aggressive' | 'sleepy' | 'hidden';

export type EvolutionTrigger =
  | { kind: 'level'; level: number }
  | { kind: 'item'; item: string }
  | { kind: 'friendship'; amount: number }
  | { kind: 'location'; area: string; minLevel: number }
  | { kind: 'time'; time: 'day' | 'night'; minLevel: number };

export interface Evolution {
  into: string;
  trigger: EvolutionTrigger;
}

export interface SpeciesData {
  id: string;
  num: number; // journal number
  name: string;
  types: [TypeId] | [TypeId, TypeId];
  concept: string;
  base: Stats;
  ability: string;
  learnset: Array<[level: number, move: string]>;
  habitat: string;
  catchRate: number; // 1-255
  baseXp: number;
  evolutions: Evolution[];
  journal: string; // two sentences
  overworld: {
    behavior: Behavior;
    size: 16 | 24 | 32; // overworld sprite frame size
    speed: number; // tiles per second when moving with purpose
    sight: number; // tiles
    disguise?: 'crate' | 'bush' | 'shadow' | 'ripple';
  };
  rarity?: 'common' | 'uncommon' | 'rare' | 'legendary';
  starter?: boolean;
}

export type ItemPocket = 'heal' | 'battle' | 'lantern' | 'key';

export interface ItemData {
  id: string;
  name: string;
  pocket: ItemPocket;
  price: number;
  description: string;
  use?:
    | { kind: 'heal'; amount: number }
    | { kind: 'healFull' }
    | { kind: 'cure' }
    | { kind: 'stamina'; amount: number }
    | { kind: 'revive'; fraction: number }
    | { kind: 'lantern'; multiplier: number }
    | { kind: 'evolve' };
  usableInBattle?: boolean;
  usableInField?: boolean;
}

export interface ReactionData {
  id: string;
  name: string;
  pair: [TypeId, TypeId];
  description: string;
  powerMult?: number;
  splash?: number; // fraction of damage to the target's ally
  spreadAll?: boolean; // hits every foe
  spreadBonusSingles?: number; // power mult when there is only one foe
  status?: { status: StatusId; chance: number };
  stage?: { stat: StageKey; amount: number; who: 'target' | 'allFoes' };
  mist?: number; // turns of mist on the target's side
  healSide?: number; // fraction of max HP healed on reactor's side
  drainStamina?: number;
}

export interface GlimSpec {
  species: string;
  level: number;
  moves?: string[];
}

/** A way of fighting that only some trainers have. Thieves react to the Echoes their foes leave, and sing over the rest. */
export type Tactic = 'echoThief';

/** Lamps burn round a battle. One goes out every few turns, and each dark one weakens the player's side. Its Echo reactions light them again. */
export interface LampRule {
  count: number;
  every: number; // turns between one lamp going out and the next
  loss: number; // share of damage lost for each dark lamp
  storyLoss?: number; // the same on Story, if it is gentler there
  says?: { out: string; back: string }; // what the trainer says the first time
}

/** A partner that begins half asleep, and wakes once the foes have only so many Glims left, even if it has fallen by then.
 * While it is down, the player sends another Glim in its place. */
export interface WakeRule {
  foesLeft: number;
  heals: number; // share of its HP that comes back
  moves: string[];
  enters: string; // battle text when it joins, instead of "X sent out Y!"
}

/** What a trainer says in battle, once each, to give the tactic away. */
export interface TacticLines {
  steal: string;
  overwrite: string;
}

export interface TrainerData {
  id: string;
  name: string;
  title: string;
  sprite: string; // character sprite key
  partner?: string; // sprite of the second person, when two people battle as one trainer
  team: GlimSpec[];
  ai: 'wild' | 'trainer' | 'warden';
  doublesSpecialist?: boolean;
  reward: number;
  intro: string[];
  defeat: string[];
  after: string[];
  waitForTwo?: string[];
  tactic?: Tactic;
  says?: TacticLines;
  lamps?: LampRule;
  wakes?: WakeRule;
  music?: string;
}
