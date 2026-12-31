// What lasts after a night: stars, Cinders, upgrades, XP and the one that stays.
import { LENT_LIST } from '../../data/vigil/lent';
import { NIGHT_LIST } from '../../data/vigil/nights';
import type { VigilNight } from '../../data/vigil/schema';
import { UPGRADE_LIST, UPGRADES, type Boons, type UpgradeId } from '../../data/vigil/upgrades';
import { createGlim, type GlimInstance } from '../glim';
import { gainXp } from '../progression';
import type { Rng } from '../rng';
import type { GameState } from '../state';
import { bestStance, stancesOf, type Stance } from './moves';
import type { Vigil } from './vigil';

export interface VigilSave {
  stars: Record<string, number>; // the best of each night that was won
  cinders: number;
  upgrades: Partial<Record<UpgradeId, number>>;
  tips: string[]; // already told
  team: Array<{ uid: string; stance: Stance }>; // who came along last time
  crowd: Array<{ uid: string; stance: Stance }>; // the same, for the nights with room for more
  best: { score: number; seconds: number }; // of the Long Watch
  losses: Record<string, number>; // of each night, since it was last won
  helped: string[]; // nights with extra light from Brannoc, until they are won
}

export const newVigilSave = (): VigilSave => ({ stars: {}, cinders: 0, upgrades: {}, tips: [], team: [], crowd: [], best: { score: 0, seconds: 0 }, losses: {}, helped: [] });

/** How many can come along: on the first nights, and once more than that fit on the field. */
export const MAX_BRING = 7;
export const MAX_CROWD = 12;
export const maxBring = (night: VigilNight): number => (night.slots > MAX_BRING ? MAX_CROWD : MAX_BRING);
const CINDERS_PER_WIN = 2;
const CINDERS_PER_STAR = 4;
/** Part of the XP that a night gives when it is held again, and only to those who lag behind. */
const REPEAT_XP = 0.4;
const FRIENDS_OFFERED = 3;
/** Points in the Long Watch that are worth one of Cinders. */
const POINTS_PER_CINDER = 25;

type Storage = Pick<GameState, 'party' | 'vault'>;

/** A night opens when the one before it is won. */
export const nightOpen = (s: VigilSave, i: number): boolean => i === 0 || !!s.stars[NIGHT_LIST[i - 1]?.id];

// ── Who fights ─────────────────────────────────────────────

export interface Recruit {
  glim: GlimInstance;
  from: 'team' | 'vault' | 'lent';
  by?: string; // who lends it
}

/** Everyone who can come: the team, the Vault, and lent Glims for those who have too few. */
export function recruits(s: Storage, rng: Rng): Recruit[] {
  const own: Recruit[] = [
    ...s.party.map((glim): Recruit => ({ glim, from: 'team' })),
    ...[...s.vault].sort((a, b) => b.level - a.level).map((glim): Recruit => ({ glim, from: 'vault' })),
  ];
  const lent = LENT_LIST.slice(0, Math.max(0, MAX_BRING - own.length));
  return [...own, ...lent.map((l): Recruit => ({ glim: { ...createGlim(l.species, l.level, rng), uid: l.id }, from: 'lent', by: l.by }))];
}

export interface Volunteer {
  glim: GlimInstance;
  stance: Stance;
}

/** The same Glims as last time, or the first ones for somebody new. */
export function lastTeam(s: VigilSave, list: Recruit[], max = MAX_BRING): Volunteer[] {
  const known = (max > MAX_BRING && s.crowd.length ? s.crowd : s.team).flatMap(({ uid, stance }): Volunteer[] => {
    const r = list.find((q) => q.glim.uid === uid);
    return r ? [{ glim: r.glim, stance: stancesOf(r.glim).includes(stance) ? stance : bestStance(r.glim) }] : [];
  });
  if (known.length) return known.slice(0, max);
  return list.slice(0, max).map(({ glim }) => ({ glim, stance: bestStance(glim) }));
}

export function rememberTeam(s: VigilSave, team: Volunteer[], max: number): void {
  s[max > MAX_BRING ? 'crowd' : 'team'] = team.map((p) => ({ uid: p.glim.uid, stance: p.stance }));
}

// ── Brannoc's forge ────────────────────────────────────────

/** The next level of an upgrade, or undefined when there is none left. */
export const nextLevel = (s: VigilSave, id: UpgradeId) => UPGRADES[id].levels[s.upgrades[id] ?? 0];

export function buyUpgrade(s: VigilSave, id: UpgradeId): boolean {
  const next = nextLevel(s, id);
  if (!next || s.cinders < next.cost) return false;
  s.cinders -= next.cost;
  s.upgrades[id] = (s.upgrades[id] ?? 0) + 1;
  return true;
}

export const NO_BOONS: Boons = { hp: 1, power: 1, light: 0, flames: 0 };

/** What the upgrades add, and on a night with Brannoc's help his light too. */
export function boonsOf(s: VigilSave, night?: string): Boons {
  const forged = UPGRADE_LIST.reduce((all, u) => ({ ...all, ...u.levels[(s.upgrades[u.id] ?? 0) - 1]?.boons }), NO_BOONS);
  return { ...forged, light: forged.light + helpLight(s, night) };
}

// ── Brannoc's extra light ──────────────────────────────────

/** Light that Brannoc adds to the beginning of a night that keeps going wrong. */
export const HELP_LIGHT = 50;
const LOSSES_BEFORE_HELP = 2;

/** The extra light a night begins with. */
export const helpLight = (s: VigilSave, night?: string): number => (night && s.helped.includes(night) ? HELP_LIGHT : 0);

/** Counts a night that was lost. True if Brannoc now offers his light. */
export function loseNight(s: VigilSave, night: VigilNight): boolean {
  if (night.endless) return false;
  s.losses[night.id] = (s.losses[night.id] ?? 0) + 1;
  return s.losses[night.id] >= LOSSES_BEFORE_HELP && !s.helped.includes(night.id);
}

export function acceptHelp(s: VigilSave, night: VigilNight): void {
  if (!s.helped.includes(night.id)) s.helped.push(night.id);
}

// ── In the morning ─────────────────────────────────────────

export interface Growth {
  glim: GlimInstance;
  xp: number;
  before: number; // level
  newMoves: string[];
}

export interface Morning {
  first: boolean; // won for the first time
  cinders: number;
  growth: Growth[];
}

/** Writes a night that was won into the save. Only the player's own Glims that stood on the field gain XP. */
export function rewardNight(s: Pick<GameState, 'party' | 'vault' | 'vigil'>, v: Vigil, cap: number): Morning {
  const { night } = v;
  const best = s.vigil.stars[night.id] ?? 0;
  const stars = v.result?.won ? v.result.stars : 0;
  if (!stars) return { first: false, cinders: 0, growth: [] };
  const cinders = CINDERS_PER_WIN + CINDERS_PER_STAR * Math.max(0, stars - best);
  s.vigil.cinders += cinders;
  s.vigil.stars[night.id] = Math.max(best, stars);
  delete s.vigil.losses[night.id];
  s.vigil.helped = s.vigil.helped.filter((id) => id !== night.id);
  const own = [...s.party, ...s.vault];
  const fought = v.roster.filter((r) => r.fought).flatMap((r) => own.filter((g) => g.uid === r.glim.uid));
  const mean = fought.reduce((sum, g) => sum + g.level, 0) / Math.max(1, fought.length);
  const growth = fought.map((glim): Growth => {
    const before = glim.level;
    const xp = glim.level >= cap ? 0 : !best ? night.xp : glim.level < mean ? Math.round(night.xp * REPEAT_XP) : 0;
    return { glim, xp, before, newMoves: xp ? gainXp(glim, xp, cap).newMoves : [] };
  });
  return { first: !best, cinders, growth };
}

export interface WatchEnd {
  record: boolean;
  before: VigilSave['best'];
  cinders: number;
}

/** Writes the end of a Long Watch into the save. */
export function rewardWatch(s: VigilSave, v: Vigil): WatchEnd {
  const before = s.best;
  const cinders = Math.floor(v.score / POINTS_PER_CINDER);
  const record = v.score > before.score;
  s.cinders += cinders;
  if (record) s.best = { score: v.score, seconds: Math.floor(v.time) };
  return { record, before, cinders };
}

/** Up to three of the Dims that were reminded and may want to stay. Kinds the player never bonded with come first. */
export function whoMayStay(v: Vigil, bonded: string[], rng: Rng): GlimInstance[] {
  const kinds = new Map(v.friends.map((g) => [g.species, g]));
  const order = [...kinds.values()].map((g) => ({ g, key: rng.next() + (bonded.includes(g.species) ? 1 : 0) }));
  return order.sort((a, b) => a.key - b.key).slice(0, FRIENDS_OFFERED).map(({ g }) => g);
}

/** The one the player chose, as a Glim of its own. */
export const stays = (g: GlimInstance, metAt: string, rng: Rng): GlimInstance => createGlim(g.species, g.level, rng, { ivs: g.ivs, metAt });

/** The kinds of Dims a night brings, without its giant. */
export const kindsOf = (night: VigilNight): string[] => night.endless?.kinds ?? [...new Set(night.waves.filter((w) => !w.boss).map((w) => w.species))];
