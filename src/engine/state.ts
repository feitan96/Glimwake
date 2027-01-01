import type { GlimInstance } from './glim';
import type { Difficulty } from './battle';
import { newVigilSave, type VigilSave } from './vigil/progress';

export type Facing = 'down' | 'up' | 'left' | 'right';

export interface QuestState {
  stage: number;
  done: boolean;
}

export interface GameState {
  version: number;
  player: { name: string; look: number };
  party: GlimInstance[];
  vault: GlimInstance[];
  bag: Record<string, number>;
  money: number;
  flags: Record<string, boolean | number>;
  pos: { map: string; x: number; y: number; facing: Facing };
  lastHeal: { map: string; x: number; y: number };
  clock: number; // in-game minutes, 0 = day 1 00:00
  playTime: number; // seconds
  backupAt: number; // play time when a copy was last exported or offered
  journal: { seen: string[]; bonded: string[] };
  quests: Record<string, QuestState>;
  pinned: string | null; // quest the player chose to follow
  defeated: string[]; // trainer ids
  picked: string[]; // one-time item pickups
  vigil: VigilSave;
  difficulty: Difficulty;
  savedAt: number;
}

export const SAVE_VERSION = 1;
export const START_CLOCK = 8 * 60; // 08:00 on day 1
export const MINUTES_PER_REAL_SECOND = 1; // one in-game day = 24 real minutes

export function newGameState(name: string, look: number, difficulty: Difficulty = 'normal'): GameState {
  return {
    version: SAVE_VERSION,
    player: { name, look },
    party: [],
    vault: [],
    bag: { salve: 3 },
    money: 500,
    flags: { travel_map: true }, // see travel.ts: only older saves need their map filled in
    pos: { map: 'bree_house', x: 4, y: 3, facing: 'down' },
    lastHeal: { map: 'lamp_house', x: 6, y: 6 },
    clock: START_CLOCK,
    playTime: 0,
    backupAt: 0,
    journal: { seen: [], bonded: [] },
    quests: {},
    pinned: null,
    defeated: [],
    picked: [],
    vigil: newVigilSave(),
    difficulty,
    savedAt: Date.now(),
  };
}

export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

export function timeOfDay(clock: number): TimeOfDay {
  const h = Math.floor((clock % 1440) / 60);
  if (h >= 5 && h < 9) return 'morning';
  if (h >= 9 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}

export function isNight(clock: number): boolean {
  return timeOfDay(clock) === 'night';
}

export function clockText(clock: number): string {
  const m = Math.floor(clock % 1440);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Tin Lanterns never run out, except on Hard. */
export const INFINITE_ITEMS = ['tin_lantern'];
export function isInfinite(s: Pick<GameState, 'difficulty'>, item: string): boolean {
  return s.difficulty !== 'hard' && INFINITE_ITEMS.includes(item);
}

/** How many you can use: Infinity for endless items you have been given. */
export function itemCount(s: GameState, item: string): number {
  if (isInfinite(s, item) && (s.flags.got_starter || s.bag[item] > 0)) return Infinity;
  return s.bag[item] ?? 0;
}

/** "x3", or the infinity sign. */
export const countText = (n: number): string => (n === Infinity ? '∞' : `x${n}`);

export function addItem(s: GameState, item: string, n = 1): void {
  s.bag[item] = (s.bag[item] ?? 0) + n;
}

export function removeItem(s: GameState, item: string, n = 1): boolean {
  if ((s.bag[item] ?? 0) < n) return false;
  s.bag[item] -= n;
  if (s.bag[item] <= 0) delete s.bag[item];
  return true;
}

export function markSeen(s: GameState, species: string): void {
  if (!s.journal.seen.includes(species)) s.journal.seen.push(species);
}

export function markBonded(s: GameState, species: string): void {
  markSeen(s, species);
  if (!s.journal.bonded.includes(species)) s.journal.bonded.push(species);
}

export const TEAM_SIZE = 6;

/** Adds a bonded Glim to the party, or Orlo's Vault if the party is full. */
export function receiveGlim(s: GameState, g: GlimInstance): 'party' | 'vault' {
  markBonded(s, g.species);
  if (s.party.length < TEAM_SIZE) {
    s.party.push(g);
    return 'party';
  }
  s.vault.push(g);
  return 'vault';
}
