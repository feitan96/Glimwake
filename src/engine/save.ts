import { SPECIES } from '../data/species';
import { MOVES } from '../data/moves';
import { ITEMS } from '../data/items';
import { SAVE_VERSION, type GameState } from './state';
import { fillTravelMap } from './travel';
import type { GlimInstance } from './glim';
import { newVigilSave } from './vigil/progress';

export const SLOT_COUNT = 3;
const KEY = (slot: number) => `glimwake.save.${slot}`;
const MAGIC = 'GLIMWAKE-SAVE';
/** Seconds of play between two reminders to export a copy. */
export const BACKUP_EVERY = 60 * 60;

export interface KeyValueStore {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export class MemoryStore implements KeyValueStore {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

function checksum(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function serialize(state: GameState): string {
  const data = JSON.stringify(state);
  return JSON.stringify({ magic: MAGIC, version: SAVE_VERSION, sum: checksum(data), data });
}

export class SaveError extends Error {}

function validGlim(g: GlimInstance): boolean {
  return (
    !!g &&
    typeof g.uid === 'string' &&
    !!SPECIES[g.species] &&
    Number.isInteger(g.level) &&
    g.level >= 1 &&
    g.level <= 100 &&
    typeof g.hp === 'number' &&
    Array.isArray(g.moves) &&
    g.moves.length >= 1 &&
    g.moves.length <= 4 &&
    g.moves.every((m) => !!MOVES[m])
  );
}

export function validateState(s: GameState): string[] {
  const errors: string[] = [];
  if (!s || typeof s !== 'object') return ['not an object'];
  if (!s.player || typeof s.player.name !== 'string') errors.push('player');
  if (!Array.isArray(s.party) || s.party.length > 6) errors.push('party');
  else s.party.forEach((g, i) => !validGlim(g) && errors.push(`party[${i}]`));
  if (!Array.isArray(s.vault)) errors.push('vault');
  else s.vault.forEach((g, i) => !validGlim(g) && errors.push(`vault[${i}]`));
  if (!s.bag || typeof s.bag !== 'object') errors.push('bag');
  else for (const k of Object.keys(s.bag)) if (!ITEMS[k]) errors.push(`bag.${k}`);
  if (!s.pos || typeof s.pos.map !== 'string') errors.push('pos');
  if (typeof s.money !== 'number') errors.push('money');
  if (typeof s.vigil?.cinders !== 'number' || !Array.isArray(s.vigil.team)) errors.push('vigil');
  return errors;
}

export function deserialize(text: string): GameState {
  let wrapper: { magic?: string; version?: number; sum?: string; data?: string };
  try {
    wrapper = JSON.parse(text);
  } catch {
    throw new SaveError('This file is not a Glimwake save.');
  }
  if (wrapper.magic !== MAGIC || typeof wrapper.data !== 'string') throw new SaveError('This file is not a Glimwake save.');
  if (checksum(wrapper.data) !== wrapper.sum) throw new SaveError('This save file is damaged.');
  const state = JSON.parse(wrapper.data) as GameState;
  migrate(state);
  const errors = validateState(state);
  if (errors.length) throw new SaveError(`Save data is invalid (${errors.slice(0, 3).join(', ')}).`);
  fillTravelMap(state);
  return state;
}

function migrate(s: GameState): void {
  // Version 1 is current. Fill any fields added later with safe defaults.
  s.vault ??= [];
  s.quests ??= {};
  s.pinned ??= null;
  s.defeated ??= [];
  s.picked ??= [];
  s.journal ??= { seen: [], bonded: [] };
  s.vigil = { ...newVigilSave(), ...s.vigil };
  s.difficulty ??= 'normal';
  s.backupAt ??= 0;
  s.version = SAVE_VERSION;
}

/** Browsers can clear their storage, so a journey is worth a copy every now and then. */
export function backupDue(s: Pick<GameState, 'playTime' | 'backupAt'>): boolean {
  return s.playTime - s.backupAt >= BACKUP_EVERY;
}

export interface SlotInfo {
  slot: number;
  empty: boolean;
  name?: string;
  playTime?: number;
  savedAt?: number;
  partyCount?: number;
  area?: string;
  corrupt?: boolean;
  lead?: string;
  finished?: boolean; // the story has ended
}

export class SaveManager {
  constructor(private store: KeyValueStore) {}

  save(slot: number, state: GameState): void {
    state.savedAt = Date.now();
    this.store.setItem(KEY(slot), serialize(state));
  }

  load(slot: number): GameState | null {
    const t = this.store.getItem(KEY(slot));
    if (!t) return null;
    return deserialize(t);
  }

  delete(slot: number): void {
    this.store.removeItem(KEY(slot));
  }

  info(slot: number, areaName: (map: string) => string = (m) => m): SlotInfo {
    const t = this.store.getItem(KEY(slot));
    if (!t) return { slot, empty: true };
    try {
      const s = deserialize(t);
      return {
        slot,
        empty: false,
        name: s.player.name,
        playTime: s.playTime,
        savedAt: s.savedAt,
        partyCount: s.party.length,
        area: areaName(s.pos.map),
        lead: s.party[0]?.species,
        finished: !!s.flags.chapter6,
      };
    } catch {
      return { slot, empty: false, corrupt: true };
    }
  }

  /** The save as text for a file. Counts as a backup. A damaged save is handed over as it is. */
  exportText(slot: number): string | null {
    const t = this.store.getItem(KEY(slot));
    if (!t) return null;
    let text = t;
    try {
      const s = deserialize(t);
      s.backupAt = s.playTime;
      text = serialize(s);
      this.store.setItem(KEY(slot), text);
    } catch {
      // Damaged, or the storage is full: the copy matters more than the note about it.
    }
    return text;
  }

  importText(slot: number, text: string): GameState {
    const s = deserialize(text); // validates
    this.store.setItem(KEY(slot), serialize(s));
    return s;
  }
}
