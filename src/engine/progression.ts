import type { GlimInstance } from './glim';
import { speciesOf, xpForLevel, MAX_LEVEL, calcStats, movesLearnedAt } from './glim';
import type { SpeciesData } from '../data/schema';
import { ITEMS } from '../data/items';
import { SPECIES } from '../data/species';

// ── XP ──────────────────────────────────────────────────────

export const SHARE_FRACTION = 0.7;

/** Base XP yielded by defeating `foe`. */
export function xpYield(foe: GlimInstance, trainer: boolean): number {
  const s = speciesOf(foe);
  return Math.floor(((s.baseXp * foe.level) / 5) * (trainer ? 1.5 : 1));
}

/** Catch-up scaling so the team never needs grinding. */
export function catchUpFactor(myLevel: number, foeLevel: number): number {
  const diff = foeLevel - myLevel;
  if (diff > 0) return Math.min(2.5, 1 + 0.2 * diff);
  if (diff <= -5) return 0.5;
  return 1;
}

export function xpShare(base: number, myLevel: number, foeLevel: number, participated: boolean, difficultyMult = 1): number {
  return Math.max(1, Math.floor(base * (participated ? 1 : SHARE_FRACTION) * catchUpFactor(myLevel, foeLevel) * difficultyMult));
}

export interface LevelUpResult {
  levelsGained: number[];
  newMoves: string[]; // moves learnable at the new levels
}

/** Adds XP, levels the Glim up and keeps HP proportional. Does not teach moves. A Glim at or above the cap stays as it is. */
export function gainXp(g: GlimInstance, amount: number, cap = MAX_LEVEL): LevelUpResult {
  const result: LevelUpResult = { levelsGained: [], newMoves: [] };
  if (g.level >= cap) return result;
  g.xp += amount;
  const s = speciesOf(g);
  while (g.level < cap && g.xp >= xpForLevel(g.level + 1)) {
    const before = calcStats(g).hp;
    g.level++;
    const after = calcStats(g).hp;
    if (g.hp > 0) g.hp += after - before;
    result.levelsGained.push(g.level);
    for (const mv of movesLearnedAt(s, g.level)) if (!g.moves.includes(mv)) result.newMoves.push(mv);
  }
  if (g.level >= cap) g.xp = xpForLevel(cap);
  return result;
}

/** Try to learn a move; returns false if the Glim already has 4 (caller asks the player). */
export function tryLearn(g: GlimInstance, move: string): boolean {
  if (g.moves.includes(move)) return true;
  if (g.moves.length < 4) {
    g.moves.push(move);
    return true;
  }
  return false;
}

/**
 * Every move a Glim can know, with the level it needs: its own list plus those of
 * the forms it evolved from, so a skipped or forgotten move is never lost.
 */
export function learnableMoves(g: GlimInstance): Array<{ move: string; level: number }> {
  const out = new Map<string, number>();
  let s: SpeciesData | undefined = speciesOf(g);
  const seen = new Set<string>();
  while (s && !seen.has(s.id)) {
    seen.add(s.id);
    for (const [lv, mv] of s.learnset) if (!out.has(mv)) out.set(mv, lv);
    const id: string = s.id;
    s = Object.values(SPECIES).find((q) => q.evolutions.some((e) => e.into === id));
  }
  return [...out].map(([move, level]) => ({ move, level })).sort((a, b) => a.level - b.level);
}

// ── Evolution ──────────────────────────────────────────────

export interface EvoContext {
  area: string;
  time: 'day' | 'night';
  item?: string;
}

export function evolutionTarget(g: GlimInstance, ctx: EvoContext): string | null {
  const s = speciesOf(g);
  for (const evo of s.evolutions) {
    const t = evo.trigger;
    switch (t.kind) {
      case 'level':
        if (g.level >= t.level) return evo.into;
        break;
      case 'item':
        if (ctx.item === t.item) return evo.into;
        break;
      case 'friendship':
        if (g.friendship >= t.amount) return evo.into;
        break;
      case 'location':
        if (ctx.area === t.area && g.level >= t.minLevel) return evo.into;
        break;
      case 'time':
        if (ctx.time === t.time && g.level >= t.minLevel) return evo.into;
        break;
    }
  }
  return null;
}

/**
 * Whether a Glim may evolve after a battle that was won: when it gained a level, or when it
 * fought at the level cap, where it cannot gain any.
 */
export function mayEvolve(g: Pick<GlimInstance, 'hp' | 'level'>, levelBefore: number, cap: number, fought: boolean): boolean {
  return g.hp > 0 && (g.level > levelBefore || (fought && g.level >= cap));
}

/** The form a Glim has grown into by a level, counting only evolutions that need nothing but levels. */
export function formAtLevel(id: string, level: number): string {
  const next = SPECIES[id].evolutions.find((e) => e.trigger.kind === 'level' && e.trigger.level <= level);
  return next ? formAtLevel(next.into, level) : id;
}

/** Changes species in place, keeping HP damage, and returns moves learnable on arrival. */
export function evolve(g: GlimInstance, into: string, speciesTable: Record<string, SpeciesData>): string[] {
  const target = speciesTable[into];
  if (!target) throw new Error(`Unknown evolution target ${into}`);
  const before = calcStats(g).hp;
  g.species = into;
  const after = calcStats(g).hp;
  g.hp = Math.max(1, g.hp + (after - before));
  g.friendship = Math.min(255, g.friendship + 10);
  return target.learnset.filter(([lv, mv]) => lv === g.level && !g.moves.includes(mv)).map(([, mv]) => mv);
}

// ── Bonding (capture) ──────────────────────────────────────

export type Timing = 'perfect' | 'good' | 'miss';
export const TIMING_BONUS: Record<Timing, number> = { perfect: 1.25, good: 1.1, miss: 1 };

export function lanternMultiplier(itemId: string): number {
  const u = ITEMS[itemId]?.use;
  return u && u.kind === 'lantern' ? u.multiplier : 1;
}

export function bondChance(opts: {
  hp: number;
  maxHp: number;
  catchRate: number;
  lantern: number;
  status: string | null;
  timing: Timing;
  difficulty?: number;
}): number {
  const hpFactor = 1 - (2 / 3) * (opts.hp / opts.maxHp);
  const statusMult = opts.status === 'sleep' ? 2 : opts.status ? 1.5 : 1;
  const raw = hpFactor * (opts.catchRate / 255) * opts.lantern * statusMult * TIMING_BONUS[opts.timing] * (opts.difficulty ?? 1);
  return Math.max(0.01, Math.min(1, raw));
}

/** Splits a bond chance into 3 shake checks so the animation can show partial successes. */
export function bondShakes(chance: number, roll: () => number): { shakes: number; success: boolean } {
  const per = Math.cbrt(chance);
  let shakes = 0;
  for (let i = 0; i < 3; i++) {
    if (roll() < per) shakes++;
    else return { shakes, success: false };
  }
  return { shakes: 3, success: true };
}
