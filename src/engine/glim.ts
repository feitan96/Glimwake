import type { Stats, StatKey, SpeciesData } from '../data/schema';
import { SPECIES } from '../data/species';
import { Rng } from './rng';

export interface GlimInstance {
  uid: string;
  species: string;
  nickname?: string;
  level: number;
  xp: number;
  hp: number;
  ivs: Stats;
  moves: string[];
  friendship: number; // 0-255
  alt: boolean; // rare alternate palette
  metAt: string;
}

export const STAT_KEYS: StatKey[] = ['hp', 'atk', 'def', 'mag', 'spi', 'spe'];
export const MAX_LEVEL = 60;
export const ALT_PALETTE_ODDS = 500;

/** Date.now() in base 36 stays 8 characters long until the year 2059. */
const UID_TIME_LENGTH = 8;
let uidCounter = 0;
export function newUid(rng: Rng): string {
  uidCounter = (uidCounter + 1) % 1e6;
  return `${Date.now().toString(36)}${uidCounter.toString(36)}${rng.int(0, 1e6).toString(36)}`;
}

export function speciesOf(g: GlimInstance): SpeciesData {
  const s = SPECIES[g.species];
  if (!s) throw new Error(`Unknown species ${g.species}`);
  return s;
}

/** When a Glim appeared (ms). Ids start with the time, so this works for old saves too. */
export function createdAt(g: GlimInstance): number {
  return parseInt(g.uid.slice(0, UID_TIME_LENGTH), 36) || 0;
}

export function displayName(g: GlimInstance): string {
  return g.nickname || speciesOf(g).name;
}

export function calcStat(base: number, iv: number, level: number, key: StatKey): number {
  const core = Math.floor(((2 * base + iv) * level) / 100);
  return key === 'hp' ? core + level + 14 : core + 5;
}

export function calcStats(g: GlimInstance): Stats {
  const s = speciesOf(g);
  const out = {} as Stats;
  for (const k of STAT_KEYS) out[k] = calcStat(s.base[k], g.ivs[k], g.level, k);
  return out;
}

export function maxHp(g: GlimInstance): number {
  return calcStats(g).hp;
}

export function maxStamina(level: number): number {
  return 8 + Math.floor(level / 4);
}

/**
 * Level of a new wild Glim: a roll in the area's range, held near the team's strongest Glim.
 * A lone Glim only meets weaker ones, so the first encounters are fair.
 */
export function wildLevel(range: [number, number], team: readonly { level: number }[], rng: Rng): number {
  const top = Math.max(1, ...team.map((g) => g.level));
  const cap = Math.max(range[0], top + (team.length > 1 ? 1 : -1));
  return rng.int(range[0], Math.min(range[1], cap));
}

/** XP needed to *reach* a level. */
export function xpForLevel(level: number): number {
  return level <= 1 ? 0 : Math.floor(0.8 * level ** 3);
}

/** The latest 4 moves learnable at or below this level. */
export function defaultMoves(species: SpeciesData, level: number): string[] {
  const learned: string[] = [];
  for (const [lv, mv] of species.learnset) {
    if (lv <= level && !learned.includes(mv)) learned.push(mv);
  }
  return learned.slice(-4);
}

export function createGlim(
  speciesId: string,
  level: number,
  rng: Rng,
  opts: { moves?: string[]; alt?: boolean; metAt?: string; ivs?: Partial<Stats> } = {},
): GlimInstance {
  const species = SPECIES[speciesId];
  if (!species) throw new Error(`Unknown species ${speciesId}`);
  const ivs = {} as Stats;
  for (const k of STAT_KEYS) ivs[k] = opts.ivs?.[k] ?? rng.int(0, 15);
  const g: GlimInstance = {
    uid: newUid(rng),
    species: speciesId,
    level,
    xp: xpForLevel(level),
    hp: 1,
    ivs,
    moves: opts.moves ? [...opts.moves] : defaultMoves(species, level),
    friendship: 70,
    alt: opts.alt ?? false,
    metAt: opts.metAt ?? 'unknown',
  };
  g.hp = maxHp(g);
  return g;
}

export function healFull(g: GlimInstance): void {
  g.hp = maxHp(g);
}

export function isFainted(g: GlimInstance): boolean {
  return g.hp <= 0;
}

/** Moves newly learnable when reaching exactly this level. */
export function movesLearnedAt(species: SpeciesData, level: number): string[] {
  return species.learnset.filter(([lv]) => lv === level).map(([, mv]) => mv);
}
