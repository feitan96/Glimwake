import { MAPS } from '../data/maps';
import { SPECIES, SPECIES_LIST } from '../data/species';
import { RIVAL_PICK } from '../data/trainers';
import type { Cond } from '../data/mapSchema';
import { Rng } from '../engine/rng';
import { MemoryStore, SaveManager, type KeyValueStore } from '../engine/save';
import { isNight, newGameState, type GameState } from '../engine/state';

function storage(): KeyValueStore {
  try {
    localStorage.setItem('glimwake.test', '1');
    localStorage.removeItem('glimwake.test');
    return localStorage;
  } catch {
    return new MemoryStore();
  }
}

export const session = {
  state: newGameState('Wick', 0) as GameState,
  slot: 1,
  rng: new Rng(),
  saves: new SaveManager(storage()),
};

export const areaName = (map: string): string => MAPS[map]?.name ?? map;

export function save(): boolean {
  try {
    session.saves.save(session.slot, session.state);
    return true;
  } catch {
    return false;
  }
}

export function check(c: Cond | undefined): boolean {
  if (!c) return true;
  const s = session.state;
  if ('flag' in c) return !!s.flags[c.flag];
  if ('not' in c) return !check(c.not);
  if ('all' in c) return c.all.every(check);
  if ('any' in c) return c.any.some(check);
  if ('item' in c) return (s.bag[c.item] ?? 0) > 0;
  if ('quest' in c) {
    const q = s.quests[c.quest];
    if (!q) return false;
    if (c.done !== undefined && q.done !== c.done) return false;
    return c.stage === undefined || q.stage === c.stage;
  }
  if ('var' in c) return (s.flags[c.var] ?? false) === c.eq;
  if ('partyHas' in c) return s.party.some((g) => g.species === c.partyHas);
  if ('held' in c) return !!s.vigil.stars[c.held];
  if ('bonded' in c) return s.journal.bonded.includes(c.bonded);
  return isNight(s.clock) === c.night;
}

export function usable(): number {
  return session.state.party.filter((g) => g.hp > 0).length;
}

export function fillText(t: string): string {
  const s = session.state;
  const name = (id: unknown) => SPECIES[String(id)]?.name ?? '???';
  return t.replace(/\{player\}/g, s.player.name).replace(/\{starter\}/g, name(starterId())).replace(/\{rival\}/g, name(rivalId()));
}

export const STARTERS = SPECIES_LIST.filter((s) => s.starter).map((s) => s.id);
export function starterId(): string {
  return STARTERS[Number(session.state.flags.starter ?? 1) - 1];
}
export function rivalId(): string {
  return RIVAL_PICK[starterId()];
}
export function setStarter(id: string): void {
  session.state.flags.starter = STARTERS.indexOf(id) + 1;
}
