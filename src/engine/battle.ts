import type { LampRule, MoveData, ReactionData, StageKey, StatusId, Stats, Tactic, TacticLines, TypeId, WakeRule } from '../data/schema';
import { MOVES } from '../data/moves';
import { ITEMS } from '../data/items';
import { STATUSES, type StatusData } from '../data/statuses';
import type { GlimInstance } from './glim';
import { calcStats, displayName, MAX_LEVEL, maxStamina, speciesOf } from './glim';
import { baseDamage, CRIT_BONUS, SAME_TYPE_BONUS } from './damage';
import { Rng } from './rng';
import { effectivenessLabel, findReaction, typeMultiplier } from './typechart';
import { bondChance, bondShakes, gainXp, lanternMultiplier, xpShare, xpYield, type Timing } from './progression';
import { chooseAiAction } from './ai';

// ── Public types ───────────────────────────────────────────

export type SideId = 0 | 1;
export type Format = 'single' | 'double';
export type AiLevel = 'wild' | 'trainer' | 'warden';
export type Difficulty = 'story' | 'normal' | 'hard';

export interface PartyRef {
  name: string; // "Tamsin", "Wild", "Hiker Bram"
  glims: GlimInstance[];
  controller: 'player' | 'ai';
  ai: AiLevel;
  tactic?: Tactic;
  says?: TacticLines;
  wakes?: WakeRule;
}

export interface BattleSetup {
  kind: 'wild' | 'trainer';
  format: Format;
  player: PartyRef;
  ally?: PartyRef; // AI partner who controls player-side slot 1
  enemies: PartyRef[]; // 1 party, or 2 parties (two trainers, one slot each)
  ambush?: SideId | null; // side that gets x2 Speed on turn 1
  difficulty?: Difficulty;
  seed?: number;
  night?: boolean;
  bag?: Record<string, number>;
  /** Items in the bag that are never used up. */
  infinite?: string[];
  /** Areas where bonding is impossible (story battles). */
  noBond?: boolean;
  /** A rebattle for practice: no XP, no change in friendship, and the player can give up. */
  practice?: boolean;
  lamps?: LampRule;
  /** The player's Glims gain no XP from this level on. */
  levelCap?: number;
  /** How much more XP the foes give than usual. */
  xpRate?: number;
}

export type Action =
  | { kind: 'move'; move: string; target?: string } // target = combatant id
  | { kind: 'rest' }
  | { kind: 'swap'; partyIndex: number }
  | { kind: 'item'; item: string; partyIndex: number }
  | { kind: 'bond'; item: string; timing: Timing }
  | { kind: 'run' };

export interface EchoState {
  type: TypeId;
  by: string; // combatant id
  side: SideId;
  setTurn: number;
}

export type BattleEvent =
  | { t: 'msg'; text: string; spoken?: boolean } // spoken: a trainer says it, so it stays longer
  | { t: 'send'; id: string; uid: string; side: SideId; slot: number; species: string; name: string; alt: boolean; level: number; xp: number; hp: number; maxHp: number; stamina: number; maxStamina: number; status: StatusId | null }
  | { t: 'recall'; id: string; uid: string }
  | { t: 'move'; id: string; move: string; targets: string[]; reaction?: string }
  | { t: 'damage'; id: string; amount: number; hp: number; maxHp: number; eff: 'strong' | 'weak' | 'neutral'; crit: boolean; source?: 'move' | 'status' | 'splash' | 'self' }
  | { t: 'heal'; id: string; amount: number; hp: number; maxHp: number }
  | { t: 'miss'; id: string }
  | { t: 'protected'; id: string }
  | { t: 'status'; id: string; status: StatusId }
  | { t: 'statusEnd'; id: string; status: StatusId }
  | { t: 'stage'; id: string; stat: StageKey; amount: number }
  | { t: 'stamina'; id: string; value: number; max: number }
  | { t: 'faint'; id: string; uid: string }
  | { t: 'echo'; echo: EchoState | null }
  | { t: 'reaction'; reaction: string; by: string }
  | { t: 'field'; side: SideId; effect: 'mist' | 'gustLane' | 'shelter'; on: boolean }
  | { t: 'lamps'; lit: number; count: number }
  | { t: 'wake'; id: string }
  | { t: 'bondThrow'; target: string; item: string }
  | { t: 'bondShake'; n: number }
  | { t: 'bondResult'; success: boolean; uid: string }
  | { t: 'run'; success: boolean }
  | { t: 'xp'; uid: string; amount: number; levels: number[]; level: number; xp: number; hp: number; maxHp: number }
  | { t: 'end'; winner: SideId; reason: 'defeat' | 'bond' | 'run' };

export interface StatusState {
  id: StatusId;
  turns: number;
}

export interface Combatant {
  id: string; // "0-0", "1-1" (side-slot)
  side: SideId;
  slot: number;
  party: PartyRef;
  glim: GlimInstance;
  stats: Stats;
  stages: Record<StageKey, number>;
  stamina: number;
  maxStamina: number;
  turnsOut: number;
  hitTaken: boolean;
  lastWasProtect: boolean;
  resting: boolean; // rested, and has not acted since
  // per-turn volatiles
  protecting: boolean;
  spurred: boolean;
  acted: boolean;
}

export interface BattleResult {
  winner: SideId;
  reason: 'defeat' | 'bond' | 'run';
  bonded?: GlimInstance;
  pendingLearns: Array<{ uid: string; move: string }>;
  participants: string[]; // player uids that fought
}

const STAGE_KEYS: StageKey[] = ['atk', 'def', 'mag', 'spi', 'spe', 'acc'];

const STAT_NAMES: Record<StageKey, string> = { atk: 'Attack', def: 'Defense', mag: 'Magic', spi: 'Spirit', spe: 'Speed', acc: 'accuracy' };

export function stageMult(s: number): number {
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}
export function accStageMult(s: number): number {
  return s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
}

export const ENEMY_DAMAGE: Record<Difficulty, number> = { story: 0.7, normal: 1, hard: 1.15 };
const BOND_DIFF: Record<Difficulty, number> = { story: 1.25, normal: 1, hard: 0.9 };

// ── Battle ─────────────────────────────────────────────────

export class Battle {
  readonly setup: BattleSetup;
  readonly rng: Rng;
  readonly format: Format;
  readonly slots: number;
  active: [Array<Combatant | null>, Array<Combatant | null>];
  echo: EchoState | null = null;
  mist: [number, number] = [0, 0];
  gustLane: [number, number] = [0, 0];
  shelter: [boolean, boolean] = [false, false];
  beckon: [string | null, string | null] = [null, null];
  turn = 0;
  status = new Map<string, StatusState>(); // by glim uid
  sleepImmune = new Map<string, number>();
  result: BattleResult | null = null;
  runAttempts = 0;
  /** Actions chosen this turn (used by Pincer and the AI). */
  turnActions = new Map<string, Action>();
  private participants = new Map<string, Set<string>>(); // foe uid → player uids that faced it
  private allParticipants = new Set<string>();
  pendingLearns: Array<{ uid: string; move: string }> = [];
  private events: BattleEvent[] = [];

  /** The Glim (uid) on each side that left the latest Echo. */
  lastSetter: [string | null, string | null] = [null, null];
  private said = new Set<string>();
  /** Lamps still burning, in battles that have them. */
  lampsLit = 0;
  /** Partners (uid) that have woken up. */
  private awake = new Set<string>();

  constructor(setup: BattleSetup) {
    this.setup = setup;
    this.rng = new Rng(setup.seed);
    this.format = setup.format;
    this.slots = setup.format === 'double' ? 2 : 1;
    this.active = [new Array(this.slots).fill(null), new Array(this.slots).fill(null)];
    this.lampsLit = setup.lamps?.count ?? 0;
  }

  get difficulty(): Difficulty {
    return this.setup.difficulty ?? 'normal';
  }

  // ── Setup helpers ────────────────────────────────────────

  partyForSlot(side: SideId, slot: number): PartyRef {
    if (side === 0) {
      const { ally, player } = this.setup;
      // While a partner that wakes is down, its place is the player's to fill.
      return slot === 1 && ally && !(ally.wakes && ally.glims.every((g) => g.hp <= 0)) ? ally : player;
    }
    const e = this.setup.enemies;
    return e.length > 1 ? e[slot] ?? e[0] : e[0];
  }

  partiesOf(side: SideId): PartyRef[] {
    if (side === 0) return this.setup.ally ? [this.setup.player, this.setup.ally] : [this.setup.player];
    return this.setup.enemies;
  }

  isActive(g: GlimInstance): boolean {
    return this.active.some((row) => row.some((c) => c?.glim === g));
  }

  /** Bench members of this slot's party that could be sent in. */
  benchFor(side: SideId, slot: number): number[] {
    const party = this.partyForSlot(side, slot);
    const out: number[] = [];
    party.glims.forEach((g, i) => {
      if (g.hp > 0 && !this.isActive(g)) out.push(i);
    });
    return out;
  }

  private makeCombatant(side: SideId, slot: number, party: PartyRef, g: GlimInstance): Combatant {
    const ms = maxStamina(g.level);
    return {
      id: `${side}-${slot}`,
      side,
      slot,
      party,
      glim: g,
      stats: calcStats(g),
      stages: { atk: 0, def: 0, mag: 0, spi: 0, spe: 0, acc: 0 },
      stamina: ms,
      maxStamina: ms,
      turnsOut: 0,
      hitTaken: false,
      lastWasProtect: false,
      resting: false,
      protecting: false,
      spurred: false,
      acted: false,
    };
  }

  private sendIn(side: SideId, slot: number, partyIndex: number): void {
    const party = this.partyForSlot(side, slot);
    const g = party.glims[partyIndex];
    const c = this.makeCombatant(side, slot, party, g);
    this.active[side][slot] = c;
    this.emit({ t: 'send', id: c.id, uid: g.uid, side, slot, species: g.species, name: displayName(g), alt: g.alt, level: g.level, xp: g.xp, hp: g.hp, maxHp: c.stats.hp, stamina: c.stamina, maxStamina: c.maxStamina, status: this.statusOf(c)?.id ?? null });
    if (side === 0 && party === this.setup.player) this.allParticipants.add(g.uid);
    this.trackParticipation();
  }

  private trackParticipation(): void {
    for (const foe of this.active[1]) {
      if (!foe) continue;
      let set = this.participants.get(foe.glim.uid);
      if (!set) this.participants.set(foe.glim.uid, (set = new Set()));
      for (const mine of this.active[0]) if (mine && mine.party === this.setup.player) set.add(mine.glim.uid);
    }
  }

  start(): BattleEvent[] {
    this.events = [];
    for (const side of [1, 0] as SideId[]) {
      const used = new Set<GlimInstance>();
      for (let slot = 0; slot < this.slots; slot++) {
        const party = this.partyForSlot(side, slot);
        const idx = party.glims.findIndex((g) => g.hp > 0 && !used.has(g));
        if (idx >= 0) {
          used.add(party.glims[idx]);
          this.sendIn(side, slot, idx);
        }
      }
    }
    if (this.setup.lamps) this.emit({ t: 'lamps', lit: this.lampsLit, count: this.setup.lamps.count });
    if (this.setup.ambush === 0) this.msg('You caught them off guard! Your side is faster this turn.');
    if (this.setup.ambush === 1) this.msg('Ambushed from behind! The foe is faster this turn.');
    return this.flush();
  }

  // ── Queries for UI & AI ──────────────────────────────────

  all(): Combatant[] {
    return [...this.active[0], ...this.active[1]].filter((c): c is Combatant => !!c);
  }

  byId(id: string): Combatant | null {
    const [s, sl] = id.split('-').map(Number);
    return this.active[s as SideId]?.[sl] ?? null;
  }

  allyOf(c: Combatant): Combatant | null {
    if (this.slots < 2) return null;
    return this.active[c.side][1 - c.slot] ?? null;
  }

  foesOf(c: Combatant): Combatant[] {
    return this.active[(1 - c.side) as SideId].filter((x): x is Combatant => !!x && x.glim.hp > 0);
  }

  statusOf(c: Combatant): StatusState | null {
    return this.status.get(c.glim.uid) ?? null;
  }

  private statusData(c: Combatant): StatusData | null {
    const st = this.statusOf(c);
    return st && STATUSES[st.id];
  }

  label(c: Combatant): string {
    const n = displayName(c.glim);
    if (c.side === 0) return c.party === this.setup.player || c.party.name === n ? n : `${c.party.name}'s ${n}`; // a Glim on its own is nobody's
    return this.setup.kind === 'wild' ? `Wild ${n}` : `Foe ${n}`;
  }

  playerControlled(): Combatant[] {
    return this.active[0].filter((c): c is Combatant => !!c && c.party.controller === 'player' && c.glim.hp > 0);
  }

  moveCost(c: Combatant, move: MoveData): number {
    return move.cost + (this.statusData(c)?.extraCost ?? 0);
  }

  canUseMove(c: Combatant, moveId: string): boolean {
    const mv = MOVES[moveId];
    if (!mv) return false;
    if (c.stamina < this.moveCost(c, mv)) return false;
    if (mv.target === 'ally' && !this.allyOf(c)) return false;
    return true;
  }

  canBond(): boolean {
    if (this.setup.kind !== 'wild' || this.setup.noBond) return false;
    const foes = this.active[1].filter((c) => c && c.glim.hp > 0);
    const reserves = this.setup.enemies.flatMap((p) => p.glims).filter((g) => g.hp > 0);
    return foes.length === 1 && reserves.length === 1;
  }

  canRun(): boolean {
    return this.setup.kind === 'wild' || !!this.setup.practice;
  }

  /** Valid target ids for a move chosen by `c` (single-target moves only). */
  targetsFor(c: Combatant, moveId: string): string[] {
    const mv = MOVES[moveId];
    if (!mv) return [];
    if (mv.target === 'enemy') return this.foesOf(c).map((f) => f.id);
    if (mv.target === 'ally') {
      const a = this.allyOf(c);
      return a ? [a.id] : [];
    }
    return [];
  }

  effectiveSpeed(c: Combatant): number {
    let s = c.stats.spe * stageMult(c.stages.spe);
    s *= this.statusData(c)?.speedMult ?? 1;
    if (this.gustLane[c.side] > 0) s *= 1.5;
    if (this.turn === 1 && this.setup.ambush === c.side) s *= 2;
    if (c.glim && speciesOf(c.glim).ability === 'night_hunter' && this.setup.night) s *= 1.3;
    return s;
  }

  movePriority(c: Combatant, mv: MoveData): number {
    let p = mv.priority;
    if (mv.type === 'gale' && speciesOf(c.glim).ability === 'tailwind_heart' && c.glim.hp >= c.stats.hp) p += 1;
    return p;
  }

  /** Sort key used for turn order. Higher goes first. */
  actionRank(c: Combatant, a: Action): [number, number] {
    switch (a.kind) {
      case 'run':
        return [100, this.effectiveSpeed(c)];
      case 'swap':
        return [90, this.effectiveSpeed(c)];
      case 'item':
      case 'bond':
        return [80, this.effectiveSpeed(c)];
      case 'rest':
        return [0, this.effectiveSpeed(c)];
      case 'move':
        return [this.movePriority(c, MOVES[a.move]), this.effectiveSpeed(c)];
    }
  }

  /**
   * Which Echo reaction (if any) this move would trigger when it lands, given
   * the current Echo plus moves already planned by allies that go earlier.
   */
  previewReaction(c: Combatant, moveId: string, planned: Map<string, Action>): { reaction: ReactionData | null; echoBefore: TypeId | null } {
    const mv = MOVES[moveId];
    let echo: TypeId | null = this.echo?.type ?? null;
    const myRank = this.actionRank(c, { kind: 'move', move: moveId });
    const earlier: Array<{ c: Combatant; a: Action; rank: [number, number] }> = [];
    for (const [id, a] of planned) {
      if (id === c.id) continue;
      const other = this.byId(id);
      if (!other || a.kind !== 'move') continue;
      const rank = this.actionRank(other, a);
      if (rank[0] > myRank[0] || (rank[0] === myRank[0] && rank[1] > myRank[1])) earlier.push({ c: other, a, rank });
    }
    earlier.sort((x, y) => y.rank[0] - x.rank[0] || y.rank[1] - x.rank[1]);
    for (const e of earlier) {
      if (e.a.kind !== 'move') continue;
      const om = MOVES[e.a.move];
      if (om.effects.some((ef) => ef.kind === 'echoCall')) {
        const t = speciesOf(e.c.glim).types[0];
        if (t !== 'plain') echo = t;
        continue;
      }
      if (om.category === 'status' || om.type === 'plain') continue;
      echo = echo && findReaction(echo, om.type) ? null : om.type;
    }
    if (!mv || mv.category === 'status' || mv.type === 'plain' || !echo) return { reaction: null, echoBefore: echo };
    return { reaction: findReaction(echo, mv.type) ?? null, echoBefore: echo };
  }

  // ── Turn resolution ──────────────────────────────────────

  private emit(e: BattleEvent): void {
    this.events.push(e);
  }
  private msg(text: string): void {
    this.emit({ t: 'msg', text });
  }
  private flush(): BattleEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  /** Pending player replacements (slot indices) after a turn. */
  pendingReplacements(): number[] {
    if (this.result) return [];
    const out: number[] = [];
    for (let slot = 0; slot < this.slots; slot++) {
      const c = this.active[0][slot];
      if (c && c.glim.hp > 0) continue;
      const party = this.partyForSlot(0, slot);
      if (party.controller !== 'player') continue;
      const bench = this.benchFor(0, slot);
      // If the other player slot is about to take the last bench member, only ask once.
      if (bench.length > out.length) out.push(slot);
    }
    return out;
  }

  submitReplacement(slot: number, partyIndex: number): BattleEvent[] {
    this.events = [];
    const c = this.active[0][slot];
    if (c && c.glim.hp > 0) throw new Error('Slot is occupied');
    this.sendIn(0, slot, partyIndex);
    return this.flush();
  }

  submitTurn(playerActions: Map<string, Action>): BattleEvent[] {
    if (this.result) return [];
    this.events = [];
    this.turn++;
    this.turnActions = new Map(playerActions);

    // AI chooses for every non-player active combatant, partner-aware.
    for (const side of [0, 1] as SideId[]) {
      for (const c of this.active[side]) {
        if (!c || c.glim.hp <= 0 || c.party.controller === 'player') continue;
        this.turnActions.set(c.id, chooseAiAction(this, c, this.turnActions));
      }
    }

    // Build ordered queue.
    const queue = [...this.turnActions.entries()]
      .map(([id, a]) => ({ c: this.byId(id)!, a, rank: [0, 0] as [number, number], tie: this.rng.next() }))
      .filter((q) => q.c);
    for (const q of queue) q.rank = this.actionRank(q.c, q.a);
    queue.sort((x, y) => y.rank[0] - x.rank[0] || y.rank[1] - x.rank[1] || x.tie - y.tie);

    for (const q of queue) {
      if (this.result) break;
      const current = this.active[q.c.side][q.c.slot];
      if (current !== q.c || q.c.glim.hp <= 0) continue;
      this.execute(q.c, q.a);
      q.c.acted = true;
      this.checkEnd();
    }

    if (!this.result) this.endOfTurn();
    if (!this.result) this.wakePartner();
    if (!this.result) this.lampGoesOut();
    if (!this.result) this.aiReplacements();
    for (const c of this.all()) {
      c.protecting = false;
      c.spurred = false;
      c.acted = false;
    }
    this.shelter = [false, false];
    this.beckon = [null, null];
    return this.flush();
  }

  private execute(c: Combatant, a: Action): void {
    switch (a.kind) {
      case 'run':
        return this.doRun(c);
      case 'swap':
        return this.doSwap(c, a.partyIndex);
      case 'item':
        return this.doItem(c, a.item, a.partyIndex);
      case 'bond':
        return this.doBond(c, a.item, a.timing);
      case 'rest':
        c.lastWasProtect = false;
        return this.doRest(c);
      case 'move':
        return this.doMove(c, a.move, a.target);
    }
  }

  private doRun(c: Combatant): void {
    if (this.setup.practice) {
      this.msg('You ended the practice battle.');
      return this.finish(0, 'run');
    }
    this.runAttempts++;
    const mySpeed = Math.max(...this.active[0].filter(Boolean).map((x) => this.effectiveSpeed(x!)));
    const foeSpeed = Math.max(1, ...this.foesOf(c).map((x) => this.effectiveSpeed(x)));
    const skittish = speciesOf(c.glim).ability === 'skittish';
    const ok = skittish || mySpeed >= foeSpeed || this.rng.chance(0.5 + 0.15 * (this.runAttempts - 1));
    this.emit({ t: 'run', success: ok });
    if (ok) {
      this.msg('Got away safely!');
      this.finish(0, 'run');
    } else {
      this.msg("Couldn't get away!");
    }
  }

  private doSwap(c: Combatant, partyIndex: number): void {
    const party = c.party;
    const next = party.glims[partyIndex];
    if (!next || next.hp <= 0 || this.isActive(next)) return;
    this.msg(c.side === 0 && party === this.setup.player ? `Come back, ${displayName(c.glim)}!` : `${party.name} recalled ${displayName(c.glim)}.`);
    this.emit({ t: 'recall', id: c.id, uid: c.glim.uid });
    this.active[c.side][c.slot] = null;
    this.sendIn(c.side, c.slot, partyIndex);
    const n = this.active[c.side][c.slot]!;
    this.msg(c.side === 0 && party === this.setup.player ? `Go, ${displayName(n.glim)}!` : `${party.name} sent out ${displayName(n.glim)}!`);
  }

  private hasItem(id: string): boolean {
    const { bag, infinite } = this.setup;
    return !bag || !!infinite?.includes(id) || (bag[id] ?? 0) > 0;
  }

  private spend(id: string): void {
    const { bag, infinite } = this.setup;
    if (bag && !infinite?.includes(id)) bag[id]--;
  }

  /** Ends a status condition. Returns false if there was none. */
  private cureStatus(target: GlimInstance, tc: Combatant | null): boolean {
    const st = this.status.get(target.uid);
    if (!st) return false;
    this.status.delete(target.uid);
    if (tc) this.emit({ t: 'statusEnd', id: tc.id, status: st.id });
    this.msg(`${displayName(target)} feels much better.`);
    return true;
  }

  private doItem(c: Combatant, itemId: string, partyIndex: number): void {
    const item = ITEMS[itemId];
    if (!item || !item.use || !this.hasItem(itemId)) return;
    const target = c.party.glims[partyIndex];
    if (!target) return;
    this.spend(itemId);
    const tc = this.all().find((x) => x.glim === target) ?? null;
    const max = calcStats(target).hp;
    this.msg(`You used a ${item.name}.`);
    const use = item.use;
    if (use.kind === 'heal' || use.kind === 'healFull') {
      const amt = Math.min(max - target.hp, use.kind === 'heal' ? use.amount : max);
      if (amt > 0) {
        target.hp += amt;
        if (tc) this.emit({ t: 'heal', id: tc.id, amount: amt, hp: target.hp, maxHp: max });
        this.msg(`${displayName(target)} recovered ${amt} HP.`);
      }
      const cured = use.kind === 'healFull' && this.cureStatus(target, tc);
      if (amt <= 0 && !cured) this.msg('It had no effect.');
    } else if (use.kind === 'cure') {
      if (!this.cureStatus(target, tc)) this.msg('It had no effect.');
    } else if (use.kind === 'stamina') {
      if (tc) {
        tc.stamina = Math.min(tc.maxStamina, tc.stamina + use.amount);
        this.emit({ t: 'stamina', id: tc.id, value: tc.stamina, max: tc.maxStamina });
        this.msg(`${displayName(target)} got its breath back.`);
      } else this.msg('It had no effect.');
    } else if (use.kind === 'revive') {
      if (target.hp <= 0) {
        target.hp = Math.max(1, Math.floor(max * use.fraction));
        this.msg(`${displayName(target)} was rekindled!`);
      } else this.msg('It had no effect.');
    }
  }

  private doBond(c: Combatant, itemId: string, timing: Timing): void {
    const foe = this.foesOf(c)[0];
    if (!foe || !this.canBond()) return;
    if (!this.hasItem(itemId)) return;
    this.spend(itemId);
    const sp = speciesOf(foe.glim);
    this.msg(`You raised the ${ITEMS[itemId]?.name ?? 'lantern'}...`);
    this.emit({ t: 'bondThrow', target: foe.id, item: itemId });
    const chance = bondChance({
      hp: foe.glim.hp,
      maxHp: foe.stats.hp,
      catchRate: sp.catchRate,
      lantern: lanternMultiplier(itemId),
      status: this.statusOf(foe)?.id ?? null,
      timing,
      difficulty: BOND_DIFF[this.difficulty],
    });
    const { shakes, success } = bondShakes(chance, () => this.rng.next());
    for (let i = 1; i <= shakes; i++) this.emit({ t: 'bondShake', n: i });
    this.emit({ t: 'bondResult', success, uid: foe.glim.uid });
    if (success) {
      this.msg(`You bonded with ${sp.name}!`);
      this.result = { winner: 0, reason: 'bond', bonded: foe.glim, pendingLearns: this.pendingLearns, participants: [...this.allParticipants] };
      this.emit({ t: 'end', winner: 0, reason: 'bond' });
    } else {
      this.msg(shakes === 0 ? `${sp.name} looked away from the light.` : shakes === 1 ? 'It flickered... and broke free!' : 'So close! It slipped away!');
    }
  }

  private doRest(c: Combatant): void {
    const gain = Math.ceil(c.maxStamina / 2);
    c.stamina = Math.min(c.maxStamina, c.stamina + gain);
    c.resting = true;
    this.msg(`${this.label(c)} rests and catches its breath.`);
    this.emit({ t: 'stamina', id: c.id, value: c.stamina, max: c.maxStamina });
  }

  // ── Moves ────────────────────────────────────────────────

  private resolveTargets(c: Combatant, mv: MoveData, chosen?: string): Combatant[] {
    const foeSide = (1 - c.side) as SideId;
    const alive = (x: Combatant | null): x is Combatant => !!x && x.glim.hp > 0;
    switch (mv.target) {
      case 'self':
        return [c];
      case 'allySide':
        return this.active[c.side].filter(alive);
      case 'ally': {
        const a = this.allyOf(c);
        return a && a.glim.hp > 0 ? [a] : [];
      }
      case 'enemies':
        return this.active[foeSide].filter(alive);
      case 'all':
        return this.all().filter((x) => x !== c && x.glim.hp > 0);
      case 'enemy': {
        const foes = this.active[foeSide].filter(alive);
        if (foes.length === 0) return [];
        const beckoner = this.beckon[foeSide] ? this.byId(this.beckon[foeSide]!) : null;
        if (beckoner && alive(beckoner) && foes.length > 1) return [beckoner];
        const decoy = foes.find((f) => speciesOf(f.glim).ability === 'decoy' && f.turnsOut === 0);
        if (decoy && foes.length > 1) return [decoy];
        const pick = chosen ? this.byId(chosen) : null;
        if (pick && alive(pick) && pick.side === foeSide) return [pick];
        // Redirect to the remaining foe if the chosen one fainted or left.
        return [foes[0]];
      }
    }
  }

  private doMove(c: Combatant, moveId: string, chosenTarget?: string): void {
    const mv = MOVES[moveId];
    if (!mv) return;
    const st = this.statusOf(c);
    c.resting = false;

    // Sleep: skip up to 2 turns, then wake.
    if (st?.id === 'sleep') {
      if (st.turns <= 0) {
        this.status.delete(c.glim.uid);
        this.sleepImmune.set(c.glim.uid, 2);
        this.emit({ t: 'statusEnd', id: c.id, status: 'sleep' });
        this.msg(`${this.label(c)} woke up!`);
      } else {
        st.turns--;
        this.msg(`${this.label(c)} is fast asleep.`);
        c.lastWasProtect = false;
        return;
      }
    }
    // Daze: may stumble.
    const stumble = this.statusData(c)?.stumble;
    if (stumble && this.rng.chance(stumble.chance)) {
      const dmg = Math.max(1, Math.floor(c.stats.hp / stumble.hpLoss));
      c.glim.hp = Math.max(0, c.glim.hp - dmg);
      this.msg(`${this.label(c)} is dazed and stumbles!`);
      this.emit({ t: 'damage', id: c.id, amount: dmg, hp: c.glim.hp, maxHp: c.stats.hp, eff: 'neutral', crit: false, source: 'self' });
      this.checkFaint(c, null);
      c.lastWasProtect = false;
      return;
    }

    const cost = this.moveCost(c, mv);
    if (c.stamina < cost) {
      this.msg(`${this.label(c)} is too tired to use ${mv.name}!`);
      this.doRest(c);
      return;
    }
    c.stamina -= cost;
    this.emit({ t: 'stamina', id: c.id, value: c.stamina, max: c.maxStamina });

    const isProtect = mv.effects.some((e) => e.kind === 'protect');
    if (isProtect && c.lastWasProtect) {
      this.msg(`${this.label(c)} used ${mv.name}!`);
      this.msg('But it failed!');
      c.lastWasProtect = false;
      return;
    }
    c.lastWasProtect = isProtect;

    let targets = this.resolveTargets(c, mv, chosenTarget);
    const damaging = mv.category !== 'status';

    // Echo reaction check.
    let reaction: ReactionData | null = null;
    if (damaging && mv.type !== 'plain' && this.echo) reaction = findReaction(this.echo.type, mv.type) ?? null;
    if (reaction?.spreadAll) targets = this.foesOf(c);

    this.emit({ t: 'move', id: c.id, move: mv.id, targets: targets.map((t) => t.id), reaction: reaction?.id });
    this.msg(`${this.label(c)} used ${mv.name}!`);

    if (targets.length === 0) {
      this.msg('But there was no target!');
      return;
    }

    if (reaction) {
      this.emit({ t: 'reaction', reaction: reaction.id, by: c.id });
      this.msg(`Echo reaction: ${reaction.name}!`);
      if (this.echo && this.echo.side !== c.side) this.tellTactic(c, 'steal');
    }

    // Field-level status moves.
    for (const ef of mv.effects) {
      if (ef.kind === 'shelter') {
        this.shelter[c.side] = true;
        this.emit({ t: 'field', side: c.side, effect: 'shelter', on: true });
        this.msg('A shelter forms over the team!');
      } else if (ef.kind === 'beckon') {
        this.beckon[c.side] = c.id;
        this.msg(`${this.label(c)} draws the foes' attention!`);
      } else if (ef.kind === 'gustLane') {
        this.gustLane[c.side] = ef.turns;
        this.emit({ t: 'field', side: c.side, effect: 'gustLane', on: true });
        this.msg('A tailwind blows behind the team!');
      } else if (ef.kind === 'echoCall') {
        const t = speciesOf(c.glim).types[0];
        if (t === 'plain') this.msg('But it has no memory to sing...');
        else {
          const over = !!this.echo && this.echo.side !== c.side;
          this.leaveEcho(c, t);
          if (over) this.tellTactic(c, 'overwrite');
        }
      } else if (ef.kind === 'protect') {
        c.protecting = true;
        this.emit({ t: 'protected', id: c.id });
        this.msg(`${this.label(c)} braced itself!`);
      }
    }

    const multi = targets.length > 1 && !reaction?.spreadAll;
    let anyHit = false;
    let firstDamage = 0;

    for (const t of targets) {
      if (t.glim.hp <= 0) continue;
      const hostile = t.side !== c.side;
      // Protection.
      if (t !== c && t.protecting && (hostile || damaging)) {
        this.msg(`${this.label(t)} protected itself!`);
        this.emit({ t: 'protected', id: t.id });
        continue;
      }
      if (multi && damaging && this.shelter[t.side] && t.side !== c.side) {
        this.msg(`The shelter blocked it for ${this.label(t)}!`);
        continue;
      }
      // Accuracy.
      if (hostile && mv.accuracy > 0) {
        let acc = (mv.accuracy / 100) * accStageMult(c.stages.acc);
        if (this.mist[c.side] > 0) acc *= 0.75;
        if (!this.rng.chance(acc)) {
          this.emit({ t: 'miss', id: t.id });
          this.msg(`${this.label(t)} avoided it!`);
          continue;
        }
      }
      anyHit = true;
      if (damaging) {
        const dmg = this.dealDamage(c, t, mv, { multi, reaction, singleFoe: this.foesOf(c).length === 1 });
        if (firstDamage === 0) firstDamage = dmg;
        if (dmg > 0) {
          for (const ef of mv.effects) {
            if (ef.kind === 'drain') this.healCombatant(c, Math.max(1, Math.floor(dmg * ef.fraction)));
            if (ef.kind === 'recoil' && speciesOf(c.glim).ability !== 'hard_head') {
              const r = Math.max(1, Math.floor(dmg * ef.fraction));
              c.glim.hp = Math.max(0, c.glim.hp - r);
              this.emit({ t: 'damage', id: c.id, amount: r, hp: c.glim.hp, maxHp: c.stats.hp, eff: 'neutral', crit: false, source: 'self' });
              this.msg(`${this.label(c)} is hurt by recoil.`);
            }
          }
          if (reaction && t.glim.hp > 0) this.applyReactionToTarget(c, t, reaction);
          this.contactAbilities(c, t, mv);
        }
        if (t.glim.hp > 0) this.applyEffects(c, t, mv, true);
        this.checkFaint(t, c);
      } else {
        this.applyEffects(c, t, mv, hostile);
      }
    }

    if (damaging) c.spurred = false;
    if (damaging && anyHit && reaction) {
      // Splash damage onto the primary target's partner.
      if (reaction.splash && targets.length === 1 && firstDamage > 0) {
        const partner = this.allyOf(targets[0]);
        if (partner && partner.glim.hp > 0) {
          const sp = Math.max(1, Math.floor(firstDamage * reaction.splash));
          partner.glim.hp = Math.max(0, partner.glim.hp - sp);
          this.emit({ t: 'damage', id: partner.id, amount: sp, hp: partner.glim.hp, maxHp: partner.stats.hp, eff: 'neutral', crit: false, source: 'splash' });
          this.msg(`The surge arcs into ${this.label(partner)}!`);
          this.checkFaint(partner, c);
        }
      }
      if (reaction.stage?.who === 'allFoes') for (const f of this.foesOf(c)) this.changeStage(f, reaction.stage.stat, reaction.stage.amount);
      if (reaction.mist) {
        const side = targets[0].side;
        this.mist[side] = reaction.mist;
        this.emit({ t: 'field', side, effect: 'mist', on: true });
        this.msg('Steam mist rolls over the field!');
      }
      if (reaction.healSide) for (const x of this.active[c.side]) if (x && x.glim.hp > 0) this.healCombatant(x, Math.max(1, Math.floor(x.stats.hp * reaction.healSide)));
      this.echo = null;
      this.emit({ t: 'echo', echo: null });
      if (c.side === 0) this.lightLamp();
    } else if (damaging && anyHit && mv.type !== 'plain') {
      this.leaveEcho(c, mv.type);
    }
  }

  /** How hard the player's side hits by the light that is left. */
  lampPower(): number {
    const l = this.setup.lamps;
    return l ? 1 - this.lampLoss() * (l.count - this.lampsLit) : 1;
  }

  /** The share of damage each dark lamp takes. */
  lampLoss(): number {
    const l = this.setup.lamps;
    return (this.difficulty === 'story' ? l?.storyLoss : undefined) ?? l?.loss ?? 0;
  }

  private lampGoesOut(): void {
    const l = this.setup.lamps;
    if (!l || !this.lampsLit || this.turn % l.every) return;
    this.lampsLit--;
    this.emit({ t: 'lamps', lit: this.lampsLit, count: l.count });
    this.msg(`${this.setup.enemies[0].name} put out a lamp. Your side hits weaker in the dark.`);
    this.sayOnce('lamp_out', this.setup.enemies[0].name, l.says?.out);
  }

  private lightLamp(): void {
    const l = this.setup.lamps;
    if (!l || this.lampsLit >= l.count) return;
    this.lampsLit++;
    this.emit({ t: 'lamps', lit: this.lampsLit, count: l.count });
    this.msg('The reaction lights a lamp again!');
    this.sayOnce('lamp_back', this.setup.enemies[0].name, l.says?.back);
  }

  private wakePartner(): void {
    const { ally, enemies } = this.setup;
    const w = ally?.wakes;
    const g = ally?.glims[0];
    if (!w || !g || this.awake.has(g.uid) || enemies.flatMap((p) => p.glims).filter((q) => q.hp > 0).length > w.foesLeft) return;
    this.awake.add(g.uid);
    g.moves = [...w.moves];
    if (g.hp <= 0) {
      // Even one that has fallen gets up again, and whoever stood in for it steps back.
      const standIn = this.active[0][1];
      if (standIn && standIn.glim.hp > 0) {
        this.msg(`${this.label(standIn)} makes room for ${displayName(g)}.`);
        this.emit({ t: 'recall', id: standIn.id, uid: standIn.glim.uid });
        this.active[0][1] = null;
      }
      g.hp = 1;
      this.sendIn(0, 1, 0);
    }
    const c = this.active[0][1]!;
    this.emit({ t: 'wake', id: c.id });
    this.msg(`${this.label(c)} is wide awake!`);
    this.healCombatant(c, Math.floor(c.stats.hp * w.heals));
    c.stamina = c.maxStamina;
    this.emit({ t: 'stamina', id: c.id, value: c.stamina, max: c.maxStamina });
  }

  isAwake(c: Combatant): boolean {
    return !c.party.wakes || this.awake.has(c.glim.uid);
  }

  /** A trainer's line, the first time it fits. */
  private sayOnce(key: string, name: string, line: string | undefined): void {
    if (!line || this.said.has(key)) return;
    this.said.add(key);
    this.emit({ t: 'msg', text: `${name}: "${line}"`, spoken: true });
  }

  private leaveEcho(c: Combatant, type: TypeId): void {
    this.echo = { type, by: c.id, side: c.side, setTurn: this.turn };
    this.lastSetter[c.side] = c.glim.uid;
    this.emit({ t: 'echo', echo: this.echo });
  }

  /** Trainers with a tactic say what they just did, so that it can be played around. */
  private tellTactic(c: Combatant, what: keyof TacticLines): void {
    if (c.party.tactic !== 'echoThief') return;
    this.msg(what === 'steal' ? `${c.party.name} used the Echo your side left!` : `${c.party.name} sang over the Echo your side left!`);
    this.sayOnce(what, c.party.name, c.party.says?.[what]);
  }

  /** Damage formula. Exposed (with deterministic options) for tests & AI. */
  computeDamage(
    c: Combatant,
    t: Combatant,
    mv: MoveData,
    o: { multi?: boolean; reaction?: ReactionData | null; singleFoe?: boolean; crit?: boolean; roll?: number; pincer?: boolean },
  ): { damage: number; mult: number } {
    const atkSp = speciesOf(c.glim);
    const defSp = speciesOf(t.glim);
    const physical = mv.category === 'physical';
    const A = (physical ? c.stats.atk * stageMult(c.stages.atk) : c.stats.mag * stageMult(c.stages.mag));
    const D = (physical ? t.stats.def * stageMult(t.stages.def) : t.stats.spi * stageMult(t.stages.spi));
    let power = mv.power;
    if (o.pincer) power *= 2;
    if (t.resting) for (const ef of mv.effects) if (ef.kind === 'restPunish') power *= ef.mult;
    const base = baseDamage(c.glim.level, power, A, D);
    const typeMult = typeMultiplier(mv.type, defSp.types);
    let m = typeMult;
    if (atkSp.types.includes(mv.type)) m *= SAME_TYPE_BONUS;
    if (o.crit) m *= CRIT_BONUS;
    m *= o.roll ?? 1;
    if (physical) m *= this.statusData(c)?.physicalMult ?? 1;
    if (o.multi) m *= 0.75;
    const lowHp = c.glim.hp <= c.stats.hp / 3;
    if (lowHp && ((atkSp.ability === 'kindling' && mv.type === 'ember') || (atkSp.ability === 'undercurrent' && mv.type === 'tide') || (atkSp.ability === 'overgrowth' && mv.type === 'grove'))) m *= 1.3;
    if (defSp.ability === 'shell_knot' && typeMult > 1.01) m *= 0.75;
    if (defSp.ability === 'disguise_box' && !t.hitTaken) m *= 0.5;
    const tAlly = this.allyOf(t);
    if (tAlly && tAlly.glim.hp > 0 && speciesOf(tAlly.glim).ability === 'bulwark') m *= 0.8;
    const cAlly = this.allyOf(c);
    if (cAlly && cAlly.glim.hp > 0 && speciesOf(cAlly.glim).ability === 'kindred' && speciesOf(cAlly.glim).types.includes(mv.type)) m *= 1.2;
    if (c.spurred) m *= 1.5;
    if (o.reaction) {
      if (o.reaction.powerMult) m *= o.reaction.powerMult;
      if (o.reaction.spreadAll && o.singleFoe && o.reaction.spreadBonusSingles) m *= o.reaction.spreadBonusSingles;
      if (atkSp.ability === 'echo_sense') m *= 1.25;
      if (cAlly && cAlly.glim.hp > 0 && speciesOf(cAlly.glim).ability === 'chorus') m *= 1.3;
    }
    m *= c.side === 1 ? ENEMY_DAMAGE[this.difficulty] : this.lampPower();
    return { damage: Math.max(1, Math.floor(base * m)), mult: typeMult };
  }

  private dealDamage(c: Combatant, t: Combatant, mv: MoveData, o: { multi: boolean; reaction: ReactionData | null; singleFoe: boolean }): number {
    const highCrit = mv.effects.some((e) => e.kind === 'highCrit');
    const critImmune = speciesOf(t.glim).ability === 'hard_head';
    const crit = !critImmune && this.rng.chance(highCrit ? 1 / 8 : 1 / 24);
    const roll = 0.9 + this.rng.next() * 0.1;
    let pincer = false;
    if (mv.effects.some((e) => e.kind === 'pincer')) {
      const ally = this.allyOf(c);
      const aa = ally ? this.turnActions.get(ally.id) : undefined;
      if (aa && aa.kind === 'move' && MOVES[aa.move]?.category !== 'status' && (aa.target === t.id || MOVES[aa.move]?.target !== 'enemy')) pincer = true;
    }
    const { damage, mult } = this.computeDamage(c, t, mv, { ...o, crit, roll, pincer });
    const dealt = Math.min(t.glim.hp, damage);
    t.glim.hp -= dealt;
    t.hitTaken = true;
    this.emit({ t: 'damage', id: t.id, amount: dealt, hp: t.glim.hp, maxHp: t.stats.hp, eff: effectivenessLabel(mult), crit, source: 'move' });
    if (crit) this.msg('A critical hit!');
    const eff = effectivenessLabel(mult);
    if (eff === 'strong') this.msg("It's strong!");
    else if (eff === 'weak') this.msg("It's resisted...");
    if (pincer) this.msg('A perfect pincer!');
    if (t.resting && mv.effects.some((e) => e.kind === 'restPunish')) this.msg(`It caught ${this.label(t)} resting!`);
    if (t.glim.hp > 0 && speciesOf(t.glim).ability === 'skittish') this.changeStage(t, 'spe', 1);
    return dealt;
  }

  private contactAbilities(c: Combatant, t: Combatant, mv: MoveData): void {
    if (mv.category !== 'physical' || c.glim.hp <= 0) return;
    const ab = speciesOf(t.glim).ability;
    if (ab === 'static_coat' && this.rng.chance(0.25)) this.applyStatus(c, 'daze', `${this.label(t)}'s Static Coat!`);
    if (ab === 'drowsy_spores' && this.rng.chance(0.2)) this.applyStatus(c, 'sleep', `${this.label(t)}'s spores drift up!`);
  }

  private applyReactionToTarget(c: Combatant, t: Combatant, r: ReactionData): void {
    if (r.status && this.rng.chance(r.status.chance)) this.applyStatus(t, r.status.status);
    if (r.stage && r.stage.who === 'target') this.changeStage(t, r.stage.stat, r.stage.amount);
    if (r.drainStamina) {
      t.stamina = Math.max(0, t.stamina - r.drainStamina);
      this.emit({ t: 'stamina', id: t.id, value: t.stamina, max: t.maxStamina });
      this.msg(`${this.label(t)} feels hollow and tired.`);
    }
    void c;
  }

  private applyEffects(c: Combatant, t: Combatant, mv: MoveData, hostile: boolean): void {
    const ally = this.allyOf(c);
    for (const ef of mv.effects) {
      switch (ef.kind) {
        case 'status': {
          const who = ef.who === 'self' ? c : t;
          if (who.glim.hp > 0 && this.rng.chance(ef.chance)) this.applyStatus(who, ef.status, undefined, mv.category === 'status');
          break;
        }
        case 'stage': {
          if (ef.chance !== undefined && !this.rng.chance(ef.chance)) break;
          if (ef.who === 'target' && hostile) this.changeStage(t, ef.stat, ef.amount);
          else if (ef.who === 'self' && t === c) this.changeStage(c, ef.stat, ef.amount);
          else if (ef.who === 'ally' && t !== c) this.changeStage(t, ef.stat, ef.amount);
          else if (ef.who === 'allySide') this.changeStage(t, ef.stat, ef.amount);
          break;
        }
        case 'heal': {
          const who = ef.who === 'self' ? c : t;
          if (who.glim.hp <= 0) break;
          this.healCombatant(who, Math.max(1, Math.floor(who.stats.hp * ef.fraction)));
          if (ef.cure) {
            const s = this.statusOf(who);
            if (s) {
              this.status.delete(who.glim.uid);
              this.emit({ t: 'statusEnd', id: who.id, status: s.id });
              this.msg(`${this.label(who)} is no longer ${STATUSES[s.id].state.toLowerCase()}.`);
            }
          }
          break;
        }
        case 'stamina': {
          const who = ef.who === 'self' ? c : ef.who === 'ally' ? ally : t;
          if (!who) break;
          who.stamina = Math.max(0, Math.min(who.maxStamina, who.stamina + ef.amount));
          this.emit({ t: 'stamina', id: who.id, value: who.stamina, max: who.maxStamina });
          break;
        }
        case 'spur':
          if (t !== c) {
            t.spurred = true;
            this.msg(`${this.label(t)} is spurred on!`);
          }
          break;
        default:
          break;
      }
    }
  }

  applyStatus(t: Combatant, s: StatusId, prefix?: string, announceFail = false): boolean {
    if (t.glim.hp <= 0) return false;
    const types = speciesOf(t.glim).types;
    const { immune: immuneType, turns: [min, max], state } = STATUSES[s];
    const immune = (!!immuneType && types.includes(immuneType)) || (s === 'sleep' && (this.sleepImmune.get(t.glim.uid) ?? 0) > 0);
    if (this.status.has(t.glim.uid) || immune) {
      if (announceFail) this.msg(`It didn't affect ${this.label(t)}.`);
      return false;
    }
    const turns = min === max ? max : this.rng.int(min, max);
    this.status.set(t.glim.uid, { id: s, turns });
    if (prefix) this.msg(prefix);
    this.emit({ t: 'status', id: t.id, status: s });
    this.msg(`${this.label(t)} is ${state.toLowerCase()}!`);
    return true;
  }

  changeStage(t: Combatant, stat: StageKey, amount: number): void {
    if (t.glim.hp <= 0) return;
    const before = t.stages[stat];
    const after = Math.max(-6, Math.min(6, before + amount));
    if (after === before) {
      this.msg(`${this.label(t)}'s ${STAT_NAMES[stat]} won't go any ${amount > 0 ? 'higher' : 'lower'}!`);
      return;
    }
    t.stages[stat] = after;
    this.emit({ t: 'stage', id: t.id, stat, amount: after - before });
    const word = amount >= 2 ? 'sharply rose' : amount > 0 ? 'rose' : amount <= -2 ? 'harshly fell' : 'fell';
    this.msg(`${this.label(t)}'s ${STAT_NAMES[stat]} ${word}!`);
  }

  private healCombatant(c: Combatant, amount: number): void {
    const amt = Math.min(c.stats.hp - c.glim.hp, amount);
    if (amt <= 0) return;
    c.glim.hp += amt;
    this.emit({ t: 'heal', id: c.id, amount: amt, hp: c.glim.hp, maxHp: c.stats.hp });
    this.msg(`${this.label(c)} recovered HP.`);
  }

  private checkFaint(t: Combatant, by: Combatant | null): void {
    if (t.glim.hp > 0) return;
    if (this.active[t.side][t.slot] !== t) return;
    this.emit({ t: 'faint', id: t.id, uid: t.glim.uid });
    this.msg(`${this.label(t)} fainted!`);
    this.status.delete(t.glim.uid);
    this.active[t.side][t.slot] = null;
    const ally = this.allyOf(t);
    if (ally && ally.glim.hp > 0 && speciesOf(ally.glim).ability === 'rally') {
      this.msg(`${this.label(ally)} rallies!`);
      this.changeStage(ally, 'atk', 2);
      this.changeStage(ally, 'mag', 2);
    }
    if (this.setup.practice) return;
    if (t.side === 1) this.awardXp(t.glim);
    // Friendship falls a little when a player's Glim faints.
    if (t.side === 0 && t.party === this.setup.player) t.glim.friendship = Math.max(0, t.glim.friendship - 2);
    void by;
  }

  private awardXp(foe: GlimInstance): void {
    const party = this.setup.player.glims;
    const cap = this.setup.levelCap ?? MAX_LEVEL;
    const base = Math.floor(xpYield(foe, this.setup.kind === 'trainer') * (this.setup.xpRate ?? 1));
    const fought = this.participants.get(foe.uid) ?? new Set<string>();
    const diffMult = this.difficulty === 'story' ? 1.2 : 1;
    for (const g of party) {
      if (g.hp <= 0) continue;
      if (fought.has(g.uid)) g.friendship = Math.min(255, g.friendship + 1);
      if (g.level >= cap) continue;
      const amount = xpShare(base, g.level, foe.level, fought.has(g.uid), diffMult);
      const res = gainXp(g, amount, cap);
      this.emit({ t: 'xp', uid: g.uid, amount, levels: res.levelsGained, level: g.level, xp: g.xp, hp: g.hp, maxHp: calcStats(g).hp });
      for (const lv of res.levelsGained) this.msg(`${displayName(g)} grew to level ${lv}!`);
      if (g.level >= cap && cap < MAX_LEVEL) this.msg(`${displayName(g)} reached the level cap!`);
      const c = this.all().find((x) => x.glim === g);
      if (c && res.levelsGained.length) {
        c.stats = calcStats(g);
        c.maxStamina = maxStamina(g.level);
      }
      for (const mv of res.newMoves) {
        if (g.moves.length < 4) {
          g.moves.push(mv);
          this.msg(`${displayName(g)} learned ${MOVES[mv]?.name ?? mv}!`);
        } else this.pendingLearns.push({ uid: g.uid, move: mv });
      }
    }
  }

  private endOfTurn(): void {
    for (const c of this.all()) {
      if (c.glim.hp <= 0) continue;
      const st = this.statusOf(c);
      const loss = this.statusData(c)?.hpLoss;
      if (st && loss) {
        const dmg = Math.max(1, Math.floor(c.stats.hp / loss));
        c.glim.hp = Math.max(0, c.glim.hp - dmg);
        this.emit({ t: 'damage', id: c.id, amount: dmg, hp: c.glim.hp, maxHp: c.stats.hp, eff: 'neutral', crit: false, source: 'status' });
        this.msg(`${this.label(c)} is hurt by its ${STATUSES[st.id].name.toLowerCase()}.`);
        this.checkFaint(c, null);
        this.checkEnd();
        if (this.result) return;
      }
      if (c.glim.hp > 0 && st && st.id !== 'sleep') {
        st.turns--;
        if (st.turns <= 0) {
          this.status.delete(c.glim.uid);
          this.emit({ t: 'statusEnd', id: c.id, status: st.id });
          this.msg(`${this.label(c)} is no longer ${STATUSES[st.id].state.toLowerCase()}.`);
        }
      }
      if (c.glim.hp > 0) {
        const ab = speciesOf(c.glim).ability;
        if (ab === 'cozy' && c.glim.hp < c.stats.hp) this.healCombatant(c, Math.max(1, Math.floor(c.stats.hp / 16)));
        const ally = this.allyOf(c);
        if (ab === 'warmhearth' && ally && ally.glim.hp > 0 && ally.glim.hp < ally.stats.hp) this.healCombatant(ally, Math.max(1, Math.floor(ally.stats.hp / 12)));
      }
      c.turnsOut++;
    }
    for (const [uid, n] of this.sleepImmune) {
      if (n <= 1) this.sleepImmune.delete(uid);
      else this.sleepImmune.set(uid, n - 1);
    }
    for (const side of [0, 1] as SideId[]) {
      if (this.mist[side] > 0 && --this.mist[side] === 0) {
        this.emit({ t: 'field', side, effect: 'mist', on: false });
        this.msg('The mist clears.');
      }
      if (this.gustLane[side] > 0 && --this.gustLane[side] === 0) {
        this.emit({ t: 'field', side, effect: 'gustLane', on: false });
        this.msg('The tailwind died down.');
      }
    }
    if (this.echo && this.echo.setTurn < this.turn) {
      this.echo = null;
      this.emit({ t: 'echo', echo: null });
    }
  }

  private aiReplacements(): void {
    for (const side of [0, 1] as SideId[]) {
      for (let slot = 0; slot < this.slots; slot++) {
        const c = this.active[side][slot];
        if (c && c.glim.hp > 0) continue;
        const party = this.partyForSlot(side, slot);
        if (party.controller === 'player') continue;
        const bench = this.benchFor(side, slot);
        if (bench.length === 0) continue;
        // Trainers send in the bench Glim with the best type matchup vs the player's side.
        let best = bench[0];
        if (party.ai !== 'wild') {
          let bestScore = -Infinity;
          for (const i of bench) {
            const g = party.glims[i];
            const types = speciesOf(g).types;
            let score = g.hp / calcStats(g).hp;
            for (const foe of this.active[(1 - side) as SideId]) {
              if (!foe) continue;
              const ft = speciesOf(foe.glim).types;
              for (const t of types) score += typeMultiplier(t, ft) - 1;
              for (const t of ft) score -= typeMultiplier(t, types) - 1;
            }
            if (score > bestScore) {
              bestScore = score;
              best = i;
            }
          }
        }
        this.sendIn(side, slot, best);
        const n = this.active[side][slot]!;
        this.msg(side === 1 && this.setup.kind === 'wild' ? `${this.label(n)} appeared!` : `${party.name} sent out ${displayName(n.glim)}!`);
      }
    }
  }

  private sideDefeated(side: SideId): boolean {
    return this.partiesOf(side).every((p) => p.glims.every((g) => g.hp <= 0));
  }

  private checkEnd(): void {
    if (this.result) return;
    if (this.sideDefeated(1)) this.finish(0, 'defeat');
    else if (this.sideDefeated(0)) this.finish(1, 'defeat');
  }

  private finish(winner: SideId, reason: 'defeat' | 'run'): void {
    this.result = { winner, reason, pendingLearns: this.pendingLearns, participants: [...this.allParticipants] };
    this.emit({ t: 'end', winner, reason });
  }
}
