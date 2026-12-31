// Rules for moving Glims between the team and Orlo's Vault.
import type { TypeId } from '../data/schema';
import { SPECIES, SPECIES_LIST } from '../data/species';
import { TYPES } from '../data/types';
import { createdAt, displayName, healFull, speciesOf, type GlimInstance } from './glim';
import { TEAM_SIZE, type GameState } from './state';

type Storage = Pick<GameState, 'party' | 'vault'>;
export type VaultSort = 'newest' | 'level' | 'name' | 'type';
export const VAULT_SORTS: VaultSort[] = ['newest', 'level', 'name', 'type'];

const COMPARE: Record<VaultSort, (a: GlimInstance, b: GlimInstance) => number> = {
  newest: (a, b) => createdAt(b) - createdAt(a),
  level: (a, b) => b.level - a.level,
  name: (a, b) => displayName(a).localeCompare(displayName(b)),
  type: (a, b) => TYPES.indexOf(speciesOf(a).types[0]) - TYPES.indexOf(speciesOf(b).types[0]) || b.level - a.level,
};

/** The Vault as it should be listed. Never changes the Vault itself. */
export function vaultView(vault: GlimInstance[], sort: VaultSort, type: TypeId | null = null): GlimInstance[] {
  return vault.filter((g) => !type || speciesOf(g).types.includes(type)).sort(COMPARE[sort]);
}

/** Types that at least one stored Glim has, in the usual order. */
export function storedTypes(vault: GlimInstance[]): TypeId[] {
  return TYPES.filter((t) => vault.some((g) => speciesOf(g).types.includes(t)));
}

/** The team must always keep a Glim that can battle. */
export function canLeaveTeam(s: Storage, g: GlimInstance): boolean {
  return s.party.some((q) => q !== g && q.hp > 0);
}

export function storeGlim(s: Storage, g: GlimInstance): boolean {
  const i = s.party.indexOf(g);
  if (i < 0 || !canLeaveTeam(s, g)) return false;
  s.party.splice(i, 1);
  healFull(g);
  s.vault.push(g);
  return true;
}

export function takeGlim(s: Storage, g: GlimInstance): boolean {
  const i = s.vault.indexOf(g);
  if (i < 0 || s.party.length >= TEAM_SIZE) return false;
  s.party.push(...s.vault.splice(i, 1));
  return true;
}

/** Puts a stored Glim in a team Glim's place, and the other way around. */
export function tradeGlims(s: Storage, out: GlimInstance, into: GlimInstance): boolean {
  const i = s.party.indexOf(out);
  const j = s.vault.indexOf(into);
  if (i < 0 || j < 0 || (into.hp <= 0 && !canLeaveTeam(s, out))) return false;
  healFull(out);
  s.party[i] = into;
  s.vault[j] = out;
  return true;
}

function starterLine(): Set<string> {
  const line = new Set<string>();
  const add = (id: string) => {
    if (line.has(id)) return;
    line.add(id);
    SPECIES[id].evolutions.forEach((e) => add(e.into));
  };
  SPECIES_LIST.filter((sp) => sp.starter).forEach((sp) => add(sp.id));
  return line;
}
const STARTER_LINE = starterLine();

/** Why a Glim cannot be released, or null if it can. */
export function releaseBlock(s: Storage, g: GlimInstance): 'starter' | 'only' | 'last' | null {
  if (STARTER_LINE.has(g.species)) return 'starter';
  if (SPECIES[g.species].rarity === 'legendary') return 'only'; // it could never be found again
  return s.party.includes(g) && !canLeaveTeam(s, g) ? 'last' : null;
}

export function releaseGlim(s: Storage, g: GlimInstance): boolean {
  const list = s.party.includes(g) ? s.party : s.vault;
  const i = list.indexOf(g);
  if (i < 0 || releaseBlock(s, g)) return false;
  list.splice(i, 1);
  return true;
}
