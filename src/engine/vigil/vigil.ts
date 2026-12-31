// One night of a Vigil: Dims walk to the fire, Glims and builds stop them. Runs in small fixed steps and never looks at
// a clock, so real time and turn by turn are only two ways of calling step(). The same seed and orders give the same night.
import type { MoveData, ReactionData, StageKey, Stats, StatusId, TypeId } from '../../data/schema';
import { MOVES } from '../../data/moves';
import { STATUSES } from '../../data/statuses';
import { BUILDS } from '../../data/vigil/builds';
import type { BuildId, VigilField, VigilNight, VigilWave } from '../../data/vigil/schema';
import type { Boons } from '../../data/vigil/upgrades';
import { accStageMult, ENEMY_DAMAGE, stageMult, type Difficulty } from '../battle';
import { baseDamage, CRIT_BONUS, SAME_TYPE_BONUS } from '../damage';
import { calcStats, createGlim, speciesOf, type GlimInstance } from '../glim';
import { Rng } from '../rng';
import { effectivenessLabel, findReaction, typeMultiplier } from '../typechart';
import {
  attackReach, AURA_RANGE, baseSpeed, blockCount, CONTACT_RANGE, ECHO_SECONDS, glimCost, moveRange, rechargeSeconds, RING_RANGE, splashRange,
  stanceAttacks, stancesOf, statusSeconds, TURN_SECONDS, WALL_RANGE, type Stance,
} from './moves';
import { distanceMap, nextStep, UNREACHABLE, type PathGrid } from './paths';
import { watchGroup } from './watch';

export const STEPS_PER_SECOND = 20;
const DT = 1 / STEPS_PER_SECOND;

const FLAMES = 10;
const BOSS_FLAMES = 3;
/** What a giant counts in the Long Watch. Every other Dim is one point. */
const BOSS_POINTS = 5;
/** How many groups of the Long Watch are known in advance. */
const GROUPS_AHEAD = 4;
/** Flames that may go out for three and for two stars. */
const STARS = [1, 5];

export const LEASH = 3; // tiles a Glim goes from its post
const GLIM_PACE = 2.6;
const CROWDED = 1.5; // Back Glims step away from Dims nearer than this
const HOLD_RANGE = 1;
const REST_SECONDS = 20; // after fainting
const RECALL_SECONDS = 4;
const RECALL_REFUND = 0.5;
const LIGHT_PER_SECOND = 1.5;
const DIM_LIGHT = 7;
const BOSS_LIGHT = 40;
const BUFF_SECONDS = 4 * TURN_SECONDS;
export const GLOW_RANGE = 2.5;
const GLOW_SPEED = 1.2;
const REVEAL_RANGE = 2.6;
const BOSS_HP = 6;
const BOSS_PACE = 0.55;
/** Dims fight Glims in passing, so they hit softer than in a battle. */
const DIM_DAMAGE = 0.7;
const DIM_SHOT_RANGE = 3;
const DIM_SHOT_WAIT = 2; // Dims shoot this much less often while walking
const AGGRO_RANGE = 3.5;
const NAP = { every: 9, for: 2.5 };
const WALL_DEFENSE = 60;
const STONE_VS_WALLS = 2;
const WALL_DETOUR = 14; // HP of a wall that are worth one more tile of walking
const TIMID_FEAR = 5;
const HEAL_BELOW = 0.65;
const SPUR = 1.5;
const REACTION_REACH = 2;
/** Dims are easier or harder to remind. A night can have its own numbers. */
const DIM_HP: Record<Difficulty, number> = { story: 0.65, normal: 1, hard: 1.35 };
/** Brannoc strikes eleven times. Every blow shoves all Dims back and shakes a little of the grey off them. */
export const BLOWS = { count: 11, every: 0.2, push: 0.5, hurt: 0.015 };

interface Fighter {
  id: number;
  glim: GlimInstance;
  types: readonly TypeId[];
  stats: Stats;
  hp: number;
  maxHp: number;
  x: number; // in tiles; whole numbers are the middle of a tile
  y: number;
  status: { id: StatusId; left: number } | null;
  awake: number; // seconds during which it cannot fall asleep again
  stages: Partial<Record<StageKey, { n: number; left: number }>>;
  lock: number; // seconds until it can act again
  ready: Record<string, number>; // seconds until each move can be used again
  dazeTimer: number;
}

export interface GlimUnit extends Fighter {
  side: 'glim';
  slot: number; // index in the roster
  stance: Stance;
  post: { x: number; y: number };
  wall: number | null; // the wall it stands on
  holding: number[];
  spurred: boolean;
  safe: number; // seconds of taking no damage
  sheltered: number;
  tailwind: number;
  beckoning: number;
}

export interface DimUnit extends Fighter {
  side: 'dim';
  boss: boolean;
  flies: boolean;
  echo: { type: TypeId; left: number } | null;
  hidden: boolean;
  seenFor: number;
  nap: number; // above 0: seconds of sleep left. Below: seconds until the next nap
  heldBy: number | null;
  weary: number; // cannot attack
  lastHit: { by: number; ago: number } | null;
  lane: number; // walks a little beside the middle of the way
}

export interface Build {
  id: number;
  kind: BuildId;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  timer: number;
}

export interface RosterEntry {
  glim: GlimInstance;
  stance: Stance;
  cost: number;
  unit: number | null; // id on the field
  rest: number; // seconds until it can be placed
  fought: boolean; // has been on the field tonight
}

export type VigilEvent =
  | { t: 'attack'; by: number; to: number; type: TypeId; contact: boolean; move: string }
  | { t: 'pulse'; build: number }
  | { t: 'damage'; id: number; amount: number; eff: 'strong' | 'weak' | 'neutral'; crit: boolean; type: TypeId }
  | { t: 'miss'; id: number }
  | { t: 'reaction'; id: number; reaction: string; x: number; y: number }
  | { t: 'support'; by: number; to: number[]; move: string }
  | { t: 'heal'; id: number; amount: number }
  | { t: 'status'; id: number; status: StatusId }
  | { t: 'faint'; id: number }
  | { t: 'spawn'; id: number }
  | { t: 'reminded'; id: number }
  | { t: 'flame'; id: number; left: number }
  | { t: 'buildHit'; build: number }
  | { t: 'broke'; build: number }
  | { t: 'wave'; boss: boolean }
  | { t: 'relit'; left: number }
  | { t: 'blow'; n: number }
  | { t: 'dawn'; stars: number }
  | { t: 'dark' };

export interface VigilSetup {
  night: VigilNight;
  field: VigilField;
  /** Collision of the field, from buildMap. */
  grid: PathGrid;
  glims: Array<{ glim: GlimInstance; stance: Stance }>;
  difficulty?: Difficulty;
  seed?: number;
  /** What the player's upgrades add. */
  boons?: Boons;
}

/** Whoever or whatever deals damage. */
interface Striker {
  id: number;
  level: number;
  atk: number;
  mag: number;
  types: readonly TypeId[];
  mult: number;
}
type Strike = Pick<MoveData, 'type' | 'category' | 'power' | 'effects'>;

const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);

/** What breaking through a build is worth in tiles of walking around it. */
const tollOf = (hp: number): number => 3 + hp / WALL_DETOUR;

export class Vigil {
  readonly night: VigilNight;
  readonly grid: PathGrid;
  readonly fire: number[];
  roster: RosterEntry[];
  glims: GlimUnit[] = [];
  dims: DimUnit[] = [];
  builds: Build[] = [];
  light: number;
  readonly maxFlames: number;
  flames: number;
  /** Dims that were reminded, except giants. */
  friends: GlimInstance[] = [];
  time = 0;
  lantern = { x: 6, y: 6 };
  result: { won: boolean; stars: number } | null = null;
  /** What the summary in the morning tells. Lists are by place in the roster, by build, by reaction and by species. */
  stats = {
    reminded: 0, giants: 0, reactions: 0, fainted: 0,
    byGlim: {} as Record<number, number>, byBuild: {} as Partial<Record<BuildId, number>>,
    byReaction: {} as Record<string, number>, flamesTo: {} as Record<string, number>,
  };

  private boons: Boons;
  private rng: Rng;
  private difficulty: Difficulty;
  private field: VigilField;
  private events: VigilEvent[] = [];
  private nextId = 1;
  private queue: Array<{ at: number; wave: VigilWave; first: boolean }>;
  /** Groups of the Long Watch so far, and when the last one came. */
  private groups = 0;
  private lastGroup = 0;
  private at: Map<number, Build> = new Map();
  private maps: { ground: Float64Array; air: Float64Array; timid: Float64Array };
  private chase = new Map<number, Float64Array>();
  private timidTimer = 0;
  private blowsLeft: number;
  private blowTimer = 0;
  /** Who is behind an id: a place in the roster or a kind of build. Also after they are gone. */
  private owners = new Map<number, number | BuildId>();

  constructor(o: VigilSetup) {
    this.night = o.night;
    this.field = o.field;
    this.grid = o.grid;
    this.difficulty = o.difficulty ?? 'normal';
    this.rng = new Rng(o.seed);
    this.boons = o.boons ?? { hp: 1, power: 1, light: 0, flames: 0 };
    this.light = o.night.light + this.boons.light;
    this.maxFlames = this.flames = FLAMES + this.boons.flames;
    this.blowsLeft = o.night.blows ? BLOWS.count : 0;
    this.fire = o.field.fire.map((t) => this.tile(t.x, t.y));
    this.roster = o.glims.map(({ glim, stance }) => {
      const g = structuredClone(glim);
      g.level = Math.max(g.level, o.night.level);
      return { glim: g, stance, cost: glimCost(g), unit: null, rest: 0, fought: false };
    });
    this.queue = [];
    this.enqueue(o.night.waves);
    this.planAhead();
    this.maps = { ground: new Float64Array(), air: new Float64Array(), timid: new Float64Array() };
    this.remap();
  }

  private enqueue(waves: VigilWave[]): void {
    this.queue.push(...waves.flatMap((wave) => Array.from({ length: wave.n }, (_, i) => ({ at: wave.at + i * wave.gap, wave, first: !i }))));
    this.queue.sort((a, b) => a.at - b.at);
  }

  /** The Long Watch never runs out of groups. */
  private planAhead(): void {
    const { endless } = this.night;
    if (!endless) return;
    while (this.queue.filter((q) => q.first).length < GROUPS_AHEAD) {
      const wave = watchGroup(++this.groups, this.lastGroup, endless, this.gates, this.rng);
      this.lastGroup = wave.at;
      this.enqueue([wave]);
    }
  }

  /** The ways in that are used tonight. */
  get gates(): string[] {
    const all = Object.keys(this.field.gates);
    return this.night.endless ? all : all.filter((g) => this.night.waves.some((w) => w.gate === g));
  }

  /** Points in the Long Watch. */
  get score(): number {
    return this.stats.reminded + this.stats.giants * (BOSS_POINTS - 1);
  }

  /** Ends the Long Watch before the fire goes out. */
  endWatch(): void {
    if (this.night.endless && !this.result) this.result = { won: false, stars: 0 };
  }

  // ── The player's orders ─────────────────────────────────

  get slotsLeft(): number {
    return this.night.slots - this.glims.length;
  }

  /** Whether Brannoc still has his eleven blows. */
  get canStrike(): boolean {
    return this.blowsLeft === BLOWS.count && !this.striking && !this.result;
  }

  private striking = false;

  /** Brannoc strikes the Great Anvil, once a night. Returns why not, or null. */
  strikeAnvil(): string | null {
    if (!this.night.blows) return 'Brannoc is not at the anvil tonight.';
    if (!this.canStrike) return 'Brannoc has struck his eleven blows.';
    this.striking = true;
    return null;
  }

  buildAt(x: number, y: number): Build | undefined {
    return this.at.get(this.tile(x, y));
  }

  glimAt(x: number, y: number): GlimUnit | undefined {
    return this.glims.find((g) => g.post.x === x && g.post.y === y);
  }

  /** Why nothing can stand on a tile, whatever it is. */
  private groundBlock(x: number, y: number): string | null {
    if (x < 0 || y < 0 || x >= this.grid.w || y >= this.grid.h || this.grid.solid[this.tile(x, y)]) return 'Nothing can stand there.';
    if (this.fire.includes(this.tile(x, y))) return 'Too close to the fire.';
    if (Object.values(this.field.gates).flat().some((g) => Math.abs(g.x - x) + Math.abs(g.y - y) <= 1)) return 'That is where they come in.';
    return null;
  }

  /** Why a Glim cannot be placed there, or null if it can. */
  placeBlock(slot: number, x: number, y: number, stance = this.roster[slot]?.stance): string | null {
    const r = this.roster[slot];
    if (!r) return 'There is nobody to place.';
    if (r.unit !== null) return 'It is already on the field.';
    if (r.rest > 0) return `It is resting for ${Math.ceil(r.rest)} more seconds.`;
    if (this.slotsLeft <= 0) return `Only ${this.night.slots} Glims can fight at once.`;
    if (this.light < r.cost) return `That takes ${r.cost} light.`;
    return this.groundBlock(x, y) ?? this.postBlock(x, y, stance);
  }

  private postBlock(x: number, y: number, stance: Stance): string | null {
    if (this.glimAt(x, y)) return 'Somebody is posted there.';
    const b = this.buildAt(x, y);
    if (b && b.kind !== 'wall') return 'There is no room there.';
    return b && stance === 'front' ? 'Only Back Glims can stand on a wall.' : null;
  }

  place(slot: number, x: number, y: number, stance = this.roster[slot]?.stance): boolean {
    if (this.result || this.placeBlock(slot, x, y, stance)) return false;
    const r = this.roster[slot];
    this.light -= r.cost;
    r.stance = stance;
    const f = this.fighter(r.glim, x, y);
    this.glims.push({
      ...f, side: 'glim', slot, stance, post: { x, y }, wall: this.buildAt(x, y)?.id ?? null, holding: [], spurred: false,
      safe: 0, sheltered: 0, tailwind: 0, beckoning: 0,
    });
    r.unit = f.id;
    r.fought = true;
    this.owners.set(f.id, slot);
    return true;
  }

  /** Takes a Glim off the field. Some of its light comes back. */
  recall(id: number): boolean {
    const g = this.glims.find((q) => q.id === id);
    if (!g || this.result) return false;
    const r = this.roster[g.slot];
    this.light += Math.floor(r.cost * RECALL_REFUND);
    this.leave(g, RECALL_SECONDS);
    return true;
  }

  /** Gives a Glim a new post. It walks there. */
  movePost(id: number, x: number, y: number): string | null {
    const g = this.glims.find((q) => q.id === id);
    if (!g) return 'It is not on the field.';
    const why = this.groundBlock(x, y) ?? this.postBlock(x, y, g.stance);
    if (why) return why;
    g.post = { x, y };
    g.wall = null;
    return null;
  }

  setStance(id: number, stance: Stance): string | null {
    const g = this.glims.find((q) => q.id === id);
    if (!g) return 'It is not on the field.';
    if (!stancesOf(g.glim).includes(stance)) return 'It knows no move for that.';
    if (stance === 'front' && this.buildAt(g.post.x, g.post.y)) return 'Only Back Glims can stand on a wall.';
    g.stance = stance;
    this.roster[g.slot].stance = stance;
    return null;
  }

  buildBlock(kind: BuildId, x: number, y: number): string | null {
    if (!this.night.builds.includes(kind)) return 'That cannot be built tonight.';
    if (this.light < BUILDS[kind].cost) return `That takes ${BUILDS[kind].cost} light.`;
    const why = this.groundBlock(x, y);
    if (why) return why;
    if (this.buildAt(x, y)) return 'Something is built there.';
    const g = this.glimAt(x, y);
    if (g && (kind !== 'wall' || g.stance === 'front')) return 'Somebody is posted there.';
    return this.dims.some((d) => dist(d, { x, y }) < 0.9) ? 'A Dim is in the way.' : null;
  }

  build(kind: BuildId, x: number, y: number): boolean {
    if (this.result || this.buildBlock(kind, x, y)) return false;
    const { cost } = BUILDS[kind];
    const hp = this.buildHp(kind);
    this.light -= cost;
    const b: Build = { id: this.nextId++, kind, x, y, hp, maxHp: hp, timer: 0.5 };
    this.builds.push(b);
    this.owners.set(-b.id, kind);
    this.remap();
    return true;
  }

  /** Takes a build down for part of its cost. */
  dismantle(id: number): boolean {
    const b = this.builds.find((q) => q.id === id);
    if (!b || this.result) return false;
    this.light += Math.floor(BUILDS[b.kind].cost * RECALL_REFUND * (b.hp / b.maxHp));
    this.removeBuild(b);
    return true;
  }

  /** The way a Dim would walk from a gate right now, or with one more build. */
  route(gate: string, plan?: { kind: BuildId; x: number; y: number }): Array<{ x: number; y: number }> {
    const toll = plan ? (i: number) => (i === this.tile(plan.x, plan.y) ? tollOf(this.buildHp(plan.kind)) : this.toll(i)) : this.toll;
    const map = plan ? distanceMap(this.grid, this.fire, toll) : this.maps.ground;
    const start = this.field.gates[gate][0];
    const out = [{ x: start.x, y: start.y }];
    let i: number | null = this.tile(start.x, start.y);
    while (i !== null && out.length < this.grid.solid.length) {
      i = nextStep(this.grid, map, i, toll);
      if (i !== null) out.push({ x: i % this.grid.w, y: Math.floor(i / this.grid.w) });
    }
    return out;
  }

  /** The next groups of Dims, and the seconds until each arrives. */
  nextWaves(n: number): Array<{ wave: VigilWave; in: number }> {
    return this.queue.filter((e) => e.first).slice(0, n).map((q) => ({ wave: q.wave, in: q.at - this.time }));
  }

  /** About what one hit of a tower does to an average Dim. */
  pulseDamage(kind: BuildId): number {
    const p = BUILDS[kind].pulse;
    const by = this.tower(0);
    return p ? Math.round(baseDamage(by.level, p.power, by.mag, by.mag) * by.mult) : 0;
  }

  /** HP of a new structure. */
  buildHp(kind: BuildId): number {
    return Math.round(BUILDS[kind].hp * this.boons.hp);
  }

  /** The part of its HP a Glim gets back from a structure each time. */
  auraHeal(kind: BuildId): number {
    return (BUILDS[kind].aura?.heal ?? 0) * this.boons.power;
  }

  /** Builds whose Echo reacts with a tower's, close enough for Dims to be hit by both. */
  partners(t: { kind: BuildId; x: number; y: number }): Array<{ build: Build; reaction: ReactionData }> {
    const mine = BUILDS[t.kind].pulse;
    if (!mine) return [];
    return this.builds.flatMap((build) => {
      const other = BUILDS[build.kind].pulse;
      const reaction = other && findReaction(other.type, mine.type);
      return reaction && dist(build, t) < mine.range + other.range ? [{ build, reaction }] : [];
    });
  }

  // ── Time ────────────────────────────────────────────────

  step(): VigilEvent[] {
    this.events = [];
    if (this.result) return this.events;
    this.time += DT;
    this.light += LIGHT_PER_SECOND * DT;
    for (const r of this.roster) r.rest = Math.max(0, r.rest - DT);
    this.spawn();
    this.timidTimer -= DT;
    if (this.timidTimer <= 0) {
      this.timidTimer = 1;
      this.maps.timid = distanceMap(this.grid, this.fire, (i) => this.toll(i) + this.fear(i));
    }
    this.ring();
    for (const f of [...this.glims, ...this.dims]) this.wearOff(f);
    this.hold();
    for (const g of [...this.glims]) if (g.hp > 0) this.actGlim(g);
    for (const b of [...this.builds]) this.actBuild(b);
    for (const d of [...this.dims]) if (d.hp > 0 && !this.result) this.actDim(d);
    if (!this.result && (this.time >= this.night.seconds || (!this.queue.length && !this.dims.length))) this.dawn();
    return this.events;
  }

  /** The blows ring out one by one. */
  private ring(): void {
    if (!this.striking || (this.blowTimer -= DT) > DT / 2) return;
    this.blowTimer = BLOWS.every;
    this.blowsLeft--;
    this.events.push({ t: 'blow', n: BLOWS.count - this.blowsLeft });
    for (const d of [...this.dims]) {
      this.push(d, BLOWS.push);
      this.hurt(d, (d.maxHp * BLOWS.hurt) / (d.boss ? BOSS_HP : 1));
    }
    if (this.blowsLeft === 0) this.striking = false;
  }

  private dawn(): void {
    for (const d of this.dims) this.events.push({ t: 'reminded', id: d.id });
    this.dims = [];
    const lost = this.maxFlames - this.flames;
    const stars = lost <= STARS[0] ? 3 : lost <= STARS[1] ? 2 : 1;
    this.result = { won: true, stars };
    this.events.push({ t: 'dawn', stars });
  }

  private spawn(): void {
    while (this.queue.length && this.queue[0].at <= this.time) {
      const { wave, first } = this.queue.shift()!;
      if (first) {
        this.events.push({ t: 'wave', boss: !!wave.boss });
        this.planAhead();
      }
      const gate = this.rng.pick(this.field.gates[wave.gate]);
      const f = this.fighter(createGlim(wave.species, wave.level, this.rng), gate.x, gate.y);
      const o = speciesOf(f.glim).overworld;
      f.hp = f.maxHp = Math.round(f.maxHp * (this.night.dimHp ?? DIM_HP)[this.difficulty] * (wave.hp ?? 1) * (wave.boss ? BOSS_HP : 1));
      this.dims.push({
        ...f, side: 'dim', boss: !!wave.boss, flies: f.types.includes('gale'), echo: null, hidden: o.behavior === 'hidden', seenFor: 0,
        nap: -NAP.every * this.rng.next(), heldBy: null, weary: 0, lastHit: null, lane: (this.rng.next() - 0.5) * 0.5,
      });
      this.events.push({ t: 'spawn', id: f.id });
    }
  }

  private fighter(glim: GlimInstance, x: number, y: number): Fighter {
    const stats = calcStats(glim);
    return {
      id: this.nextId++, glim, types: speciesOf(glim).types, stats, hp: stats.hp, maxHp: stats.hp, x, y,
      status: null, awake: 0, stages: {}, lock: 0.4, ready: {}, dazeTimer: 1,
    };
  }

  /** Counts down everything that ends by itself, and lets Burn and Poison hurt. */
  private wearOff(f: GlimUnit | DimUnit): void {
    f.lock -= DT;
    f.awake -= DT;
    for (const k of Object.keys(f.ready)) f.ready[k] -= DT;
    for (const k of Object.keys(f.stages) as StageKey[]) if ((f.stages[k]!.left -= DT) <= 0) delete f.stages[k];
    if (f.side === 'glim') {
      f.safe -= DT;
      f.sheltered -= DT;
      f.tailwind -= DT;
      f.beckoning -= DT;
    } else {
      f.weary -= DT;
      f.seenFor -= DT;
      if (f.echo && (f.echo.left -= DT) <= 0) f.echo = null;
      if (f.lastHit) f.lastHit.ago += DT;
    }
    if (!f.status) return;
    const s = STATUSES[f.status.id];
    if (s.hpLoss) this.hurt(f, (f.maxHp / s.hpLoss / TURN_SECONDS) * DT * (f.side === 'dim' && f.boss ? 1 / BOSS_HP : 1));
    if (!f.status) return;
    f.status.left -= DT;
    if (f.status.left <= 0) {
      if (f.status.id === 'sleep') f.awake = 2 * TURN_SECONDS;
      f.status = null;
    }
  }

  // ── Glims ───────────────────────────────────────────────

  private actGlim(g: GlimUnit): void {
    if (g.wall === null && dist(g, g.post) < 0.1) g.wall = this.buildAt(g.post.x, g.post.y)?.id ?? null;
    if (g.status?.id === 'sleep') return;
    if (g.wall === null) this.walkGlim(g);
    if (g.lock > 0 || this.stumbles(g)) return;
    for (const mv of g.glim.moves.map((m) => MOVES[m])) {
      if (mv.category !== 'status' || (g.ready[mv.id] ?? 0) > 0) continue;
      const helped = this.support(g, mv);
      if (!helped) continue;
      this.events.push({ t: 'support', by: g.id, to: helped, move: mv.id });
      return this.spend(g, mv);
    }
    const best = this.bestAttack(g);
    if (!best) return;
    this.attack(g, best.target, best.mv);
    this.spend(g, best.mv);
  }

  private spend(f: GlimUnit | DimUnit, mv: MoveData, wait = 1): void {
    const speed = this.speed(f);
    f.ready[mv.id] = (rechargeSeconds(mv) * wait) / speed;
    f.lock = 0.5 / speed;
  }

  /** How often it acts compared with a Glim of ordinary Speed. */
  private speed(f: GlimUnit | DimUnit): number {
    let s = baseSpeed(f.glim) * stageMult(f.stages.spe?.n ?? 0);
    if (f.status) s *= STATUSES[f.status.id].speedMult ?? 1;
    if (f.side === 'glim') {
      if (f.tailwind > 0) s *= 1.5;
      if (dist(f, this.lantern) <= GLOW_RANGE) s *= GLOW_SPEED;
    }
    return s;
  }

  private visible(): DimUnit[] {
    return this.dims.filter((d) => d.hp > 0 && !d.hidden);
  }

  private walkGlim(g: GlimUnit): void {
    const pace = GLIM_PACE * DT * (g.status ? STATUSES[g.status.id].speedMult ?? 1 : 1);
    const near = this.visible().filter((d) => dist(d, g.post) <= LEASH + (g.stance === 'back' ? this.reach(g) : 0));
    const target = near.sort((a, b) => this.toFire(a) - this.toFire(b))[0];
    if (g.stance === 'front') {
      const held = this.dims.find((d) => g.holding.includes(d.id));
      const goal = held ?? target;
      if (!goal) return this.walk(g, g.post, pace);
      if (dist(g, goal) > CONTACT_RANGE * 0.8) this.walk(g, goal, pace);
      return;
    }
    const crowd = this.dims.find((d) => !d.flies && !d.hidden && dist(d, g) < CROWDED);
    if (crowd) {
      const k = 1 / Math.max(0.1, dist(crowd, g));
      const away = { x: g.x + (g.x - crowd.x) * k, y: g.y + (g.y - crowd.y) * k };
      if (dist(away, g.post) <= LEASH) return this.walk(g, away, pace);
      return;
    }
    if (!target) return this.walk(g, g.post, pace);
    if (dist(g, target) > this.reach(g)) this.walk(g, target, pace);
  }

  /** The longest reach among its attacks. */
  private reach(g: GlimUnit): number {
    return attackReach(g.glim.moves, g.stance, g.wall !== null);
  }

  /** Walks in a straight line and slides along whatever is in the way. Glims hop over what was built. */
  private walk(f: Fighter, to: { x: number; y: number }, pace: number): void {
    const d = dist(f, to);
    if (d < 0.02) return;
    const k = Math.min(1, pace / d);
    const nx = f.x + (to.x - f.x) * k;
    const ny = f.y + (to.y - f.y) * k;
    if (!this.solidAt(nx, f.y)) f.x = nx;
    if (!this.solidAt(f.x, ny)) f.y = ny;
  }

  private solidAt(x: number, y: number): boolean {
    const [tx, ty] = [Math.round(x), Math.round(y)];
    return tx < 0 || ty < 0 || tx >= this.grid.w || ty >= this.grid.h || !!this.grid.solid[this.tile(tx, ty)];
  }

  private bestAttack(g: GlimUnit): { mv: MoveData; target: DimUnit } | null {
    let best: { mv: MoveData; target: DimUnit } | null = null;
    let top = 0;
    const seen = this.visible();
    for (const mv of stanceAttacks(g.glim.moves, g.stance)) {
      if ((g.ready[mv.id] ?? 0) > 0) continue;
      const range = moveRange(mv) + (g.wall !== null && !mv.contact ? WALL_RANGE : 0);
      for (const d of seen) {
        if (dist(g, d) > range) continue;
        const r = d.echo ? findReaction(d.echo.type, mv.type) : undefined;
        const one = Math.min(d.hp, this.damage(this.striker(g), d, mv));
        const others = splashRange(mv) ? this.around(d, splashRange(mv)).length : 0;
        const score = one * (1 + 0.6 * others) * (r ? 1.4 * (r.powerMult ?? 1) : 1) * (1 + 3 / (5 + this.toFire(d)));
        if (score > top) {
          top = score;
          best = { mv, target: d };
        }
      }
    }
    return best;
  }

  private striker(f: GlimUnit | DimUnit): Striker {
    const s = (k: 'atk' | 'mag') => f.stats[k] * stageMult(f.stages[k]?.n ?? 0);
    return { id: f.id, level: f.glim.level, atk: s('atk'), mag: s('mag'), types: f.types, mult: f.side === 'dim' ? DIM_DAMAGE * ENEMY_DAMAGE[this.difficulty] : 1 };
  }

  private damage(by: Striker, t: Fighter, mv: Strike): number {
    const physical = mv.category === 'physical';
    const guard = physical ? t.stats.def * stageMult(t.stages.def?.n ?? 0) : t.stats.spi * stageMult(t.stages.spi?.n ?? 0);
    return baseDamage(by.level, mv.power, physical ? by.atk : by.mag, guard) * typeMultiplier(mv.type, t.types) * (by.types.includes(mv.type) ? SAME_TYPE_BONUS : 1) * by.mult;
  }

  private attack(g: GlimUnit, d: DimUnit, mv: MoveData): void {
    this.events.push({ t: 'attack', by: g.id, to: d.id, type: mv.type, contact: !!mv.contact, move: mv.id });
    const aim = mv.accuracy ? (mv.accuracy / 100) * accStageMult(g.stages.acc?.n ?? 0) : 1;
    if (!this.rng.chance(aim)) return void this.events.push({ t: 'miss', id: d.id });
    const by = this.striker(g);
    if (g.status?.id === 'burn' && mv.category === 'physical') by.mult *= STATUSES.burn.physicalMult ?? 1;
    if (g.spurred) by.mult *= SPUR;
    g.spurred = false;
    const others = splashRange(mv) ? (mv.target === 'all' ? this.around(g, RING_RANGE).filter((q) => q !== d) : this.around(d, splashRange(mv))) : [];
    const dealt = this.strike(by, d, mv, true);
    for (const o of others) this.strike({ ...by, mult: by.mult * 0.75 }, o, mv, false);
    for (const ef of mv.effects) {
      if (ef.kind === 'drain') this.heal(g, dealt * ef.fraction);
      else if (ef.kind === 'recoil') this.hurt(g, dealt * ef.fraction);
      else if (ef.kind === 'heal' && ef.who === 'self') this.heal(g, g.maxHp * ef.fraction);
      else if (ef.kind === 'stage' && ef.who === 'self' && this.rng.chance(ef.chance ?? 1)) this.stage(g, ef.stat, ef.amount);
    }
  }

  /** One hit on a Dim, with its Echo, side effects and, for the main target, a reaction. Returns the damage dealt. */
  private strike(by: Striker, d: DimUnit, mv: Strike, main: boolean): number {
    if (d.hp <= 0) return 0;
    const r = main && d.echo ? findReaction(d.echo.type, mv.type) : undefined;
    const near = r ? this.around(d, REACTION_REACH) : [];
    let mult = r?.powerMult ?? 1;
    if (r?.spreadBonusSingles && !near.length) mult *= r.spreadBonusSingles;
    for (const ef of mv.effects) {
      if (ef.kind === 'restPunish' && (d.nap > 0 || d.status?.id === 'sleep' || d.weary > 0)) mult *= ef.mult;
      if (ef.kind === 'pincer' && d.lastHit && d.lastHit.by !== by.id && d.lastHit.ago <= TURN_SECONDS / 2) mult *= 2;
    }
    const crit = this.rng.chance(mv.effects.some((e) => e.kind === 'highCrit') ? 1 / 8 : 1 / 24);
    const full = this.damage(by, d, mv) * mult * (crit ? CRIT_BONUS : 1) * (0.9 + this.rng.next() * 0.1);
    const eff = effectivenessLabel(typeMultiplier(mv.type, d.types));
    d.echo = r ? null : mv.type === 'plain' ? d.echo : { type: mv.type, left: ECHO_SECONDS };
    d.nap = Math.min(d.nap, -NAP.every / 2);
    d.seenFor = TURN_SECONDS;
    d.hidden = false;
    d.lastHit = { by: by.id, ago: 0 };
    const dealt = Math.min(d.hp, full);
    this.events.push({ t: 'damage', id: d.id, amount: Math.max(1, Math.round(full)), eff, crit, type: mv.type });
    if (r) this.react(by, d, r, near, full);
    for (const ef of mv.effects) {
      if (ef.kind === 'status' && this.rng.chance(ef.chance)) this.setStatus(d, ef.status);
      if (ef.kind === 'stage' && ef.who === 'target' && this.rng.chance(ef.chance ?? 1)) this.stage(d, ef.stat, ef.amount);
    }
    this.hurt(d, full);
    return dealt;
  }

  private react(by: Striker, d: DimUnit, r: ReactionData, near: DimUnit[], full: number): void {
    this.stats.reactions++;
    this.stats.byReaction[r.id] = (this.stats.byReaction[r.id] ?? 0) + 1;
    this.events.push({ t: 'reaction', id: d.id, reaction: r.id, x: d.x, y: d.y });
    const all = [d, ...near];
    const spread = r.spreadAll ? 1 : r.splash ?? 0;
    if (spread) for (const o of near) {
      this.events.push({ t: 'damage', id: o.id, amount: Math.max(1, Math.round(full * spread)), eff: 'neutral', crit: false, type: r.pair[1] });
      this.hurt(o, full * spread, by.id);
    }
    if (r.status && this.rng.chance(r.status.chance)) {
      this.setStatus(d, r.status.status);
      // Dazed by a reaction, it stumbles away from the fire at once.
      if (r.status.status === 'daze') this.push(d, 0.8);
    }
    if (r.stage) for (const o of r.stage.who === 'allFoes' ? all : [d]) this.stage(o, r.stage.stat, r.stage.amount);
    if (r.mist) for (const o of all) this.stage(o, 'acc', -1);
    if (r.healSide) for (const g of this.glims) if (g.id === by.id || dist(g, d) <= REACTION_REACH + 1) this.heal(g, g.maxHp * r.healSide);
    if (r.drainStamina) d.weary = 2 * TURN_SECONDS;
  }

  private around(c: { x: number; y: number }, range: number): DimUnit[] {
    return this.dims.filter((d) => d !== c && d.hp > 0 && dist(c, d) <= range);
  }

  /** Uses a support move if somebody needs it. Returns whom it reached, or null if it was not worth using. */
  private support(g: GlimUnit, mv: MoveData): number[] | null {
    const foes = this.visible().filter((d) => dist(d, g) <= moveRange(mv)).sort((a, b) => this.toFire(a) - this.toFire(b));
    const allies = this.glims.filter((a) => a !== g && a.hp > 0 && dist(a, g) <= AURA_RANGE);
    const team = mv.target === 'self' ? [g] : mv.target === 'ally' ? allies : [g, ...allies];
    const danger = this.visible().some((d) => dist(d, g) <= LEASH + 2);
    const reached = new Set<number>();
    const aim = (d: DimUnit, act: () => void): void => {
      reached.add(d.id);
      if (!mv.accuracy || this.rng.chance((mv.accuracy / 100) * accStageMult(g.stages.acc?.n ?? 0))) act();
      else this.events.push({ t: 'miss', id: d.id });
    };
    for (const ef of mv.effects) {
      switch (ef.kind) {
        case 'status': {
          const d = foes.find((q) => !q.status && !this.immune(q, ef.status));
          if (d) aim(d, () => this.setStatus(d, ef.status));
          break;
        }
        case 'stage': {
          if (ef.who === 'target') {
            const d = foes.find((q) => !q.stages[ef.stat]);
            if (d) aim(d, () => this.stage(d, ef.stat, ef.amount));
          } else if (danger) for (const a of ef.who === 'self' ? [g] : team) if (!a.stages[ef.stat]) {
            this.stage(a, ef.stat, ef.amount);
            reached.add(a.id);
          }
          break;
        }
        case 'heal': {
          const hurt = (ef.who === 'self' ? [g] : team).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
          if (!hurt.length || hurt[0].hp / hurt[0].maxHp > HEAL_BELOW) break;
          for (const a of mv.target === 'ally' ? hurt.slice(0, 1) : hurt) {
            this.heal(a, a.maxHp * ef.fraction);
            if (ef.cure) a.status = null;
            reached.add(a.id);
          }
          break;
        }
        case 'protect':
          if (g.hp < g.maxHp / 2 && danger) {
            g.safe = TURN_SECONDS;
            reached.add(g.id);
          }
          break;
        case 'shelter':
          if (danger && team.some((a) => a.hp < a.maxHp)) for (const a of team) {
            a.sheltered = 2 * TURN_SECONDS;
            reached.add(a.id);
          }
          break;
        case 'beckon':
          if (this.dims.some((d) => dist(d, g) <= AGGRO_RANGE)) {
            g.beckoning = 2 * TURN_SECONDS;
            reached.add(g.id);
          }
          break;
        case 'spur': {
          const a = danger ? allies.find((q) => !q.spurred) : undefined;
          if (a) {
            a.spurred = true;
            reached.add(a.id);
          }
          break;
        }
        case 'gustLane':
          if (danger) for (const a of team) {
            a.tailwind = ef.turns * TURN_SECONDS;
            reached.add(a.id);
          }
          break;
        case 'echoCall':
          for (const d of this.around(g, RING_RANGE)) if (!d.echo) {
            d.echo = { type: g.types[0], left: ECHO_SECONDS };
            reached.add(d.id);
          }
          break;
        default:
          break;
      }
    }
    return reached.size ? [...reached] : null;
  }

  // ── Builds ──────────────────────────────────────────────

  private actBuild(b: Build): void {
    const { pulse: p, aura } = BUILDS[b.kind];
    if (!p && !aura) return;
    b.timer -= DT;
    if (b.timer > 0) return;
    if (aura) {
      const hurt = this.glims.filter((g) => g.hp < g.maxHp && dist(g, b) <= aura.range);
      if (!hurt.length) return;
      b.timer = aura.every;
      this.events.push({ t: 'pulse', build: b.id });
      for (const g of hurt) this.heal(g, g.maxHp * this.auraHeal(b.kind));
    }
    if (!p) return;
    const near = this.visible().filter((d) => dist(d, b) <= p.range);
    if (!near.length) return;
    b.timer = p.every;
    this.events.push({ t: 'pulse', build: b.id });
    const by = this.tower(-b.id);
    for (const d of near) {
      this.strike(by, d, { type: p.type, category: 'magic', power: p.power, effects: [] }, true);
      if (p.push && d.hp > 0) this.push(d, p.push);
    }
  }

  /** A tower hits like an average Glim of the night's level. */
  private tower(id: number): Striker {
    const power = Math.floor(1.2 * this.night.level) + 5;
    return { id, level: this.night.level, atk: power, mag: power, types: [], mult: this.boons.power };
  }

  private hurtBuild(b: Build, amount: number): void {
    b.hp -= amount;
    this.events.push({ t: 'buildHit', build: b.id });
    if (b.hp > 0) return;
    this.events.push({ t: 'broke', build: b.id });
    this.removeBuild(b);
  }

  private removeBuild(b: Build): void {
    this.builds = this.builds.filter((q) => q !== b);
    // Whoever stood on it is on the ground now.
    for (const g of this.glims) if (g.wall === b.id) g.wall = null;
    this.remap();
  }

  private remap(): void {
    this.at = new Map(this.builds.map((b) => [this.tile(b.x, b.y), b]));
    this.maps.ground = distanceMap(this.grid, this.fire, this.toll);
    this.maps.air = distanceMap(this.grid, this.fire);
    this.maps.timid = distanceMap(this.grid, this.fire, (i) => this.toll(i) + this.fear(i));
    this.chase.clear();
  }

  private toll = (i: number): number => {
    const b = this.at.get(i);
    return b ? tollOf(b.maxHp) : 0;
  };

  private fear(i: number): number {
    const p = { x: i % this.grid.w, y: Math.floor(i / this.grid.w) };
    return this.glims.filter((g) => dist(g.post, p) <= AURA_RANGE).length * TIMID_FEAR;
  }

  // ── Dims ────────────────────────────────────────────────

  /** Front Glims take hold of Dims that come close, as many as they can. */
  private hold(): void {
    for (const d of this.dims) d.heldBy = null;
    for (const g of this.glims) {
      if (g.stance !== 'front' || g.status?.id === 'sleep') {
        g.holding = [];
        continue;
      }
      const near = this.dims.filter((d) => !d.flies && !d.hidden && d.heldBy === null && dist(d, g) <= HOLD_RANGE + (g.holding.includes(d.id) ? 0.3 : 0));
      near.sort((a, b) => Number(g.holding.includes(b.id)) - Number(g.holding.includes(a.id)) || dist(a, g) - dist(b, g));
      g.holding = near.slice(0, blockCount(g.glim)).map((d) => d.id);
      for (const d of near) if (g.holding.includes(d.id)) d.heldBy = g.id;
    }
  }

  private actDim(d: DimUnit): void {
    if (d.status?.id === 'sleep') return;
    const behavior = speciesOf(d.glim).overworld.behavior;
    if (behavior === 'hidden') {
      d.hidden = d.seenFor <= 0 && dist(d, this.lantern) > GLOW_RANGE && !this.glims.some((g) => dist(g, d) <= REVEAL_RANGE);
    }
    if (behavior === 'sleepy' && !d.boss) {
      d.nap += d.nap > 0 ? -DT : DT;
      if (d.nap > -DT && d.nap <= 0) d.nap = NAP.for;
      else if (d.nap > 0 && d.nap <= DT) d.nap = -NAP.every;
      if (d.nap > 0) return;
    }
    if (d.status?.id === 'daze') {
      d.dazeTimer -= DT;
      if (d.dazeTimer <= 0) {
        d.dazeTimer = 1;
        if (this.stumbles(d)) this.push(d, 0.5);
      }
    }
    const holder = this.glims.find((g) => g.id === d.heldBy);
    if (holder) return this.fight(d, holder, true);

    const prey = this.prey(d, behavior === 'aggressive');
    if (prey && dist(d, prey) <= CONTACT_RANGE) return this.fight(d, prey, true);
    const shot = this.glims.find((g) => dist(g, d) <= DIM_SHOT_RANGE);
    if (shot) this.fight(d, shot, false);
    this.walkDim(d, behavior === 'timid' && !d.boss, prey);
  }

  /** A Glim the Dim would rather go for than the fire. */
  private prey(d: DimUnit, aggressive: boolean): GlimUnit | undefined {
    const near = this.glims.filter((g) => g.wall === null && dist(g, d) <= AGGRO_RANGE).sort((a, b) => dist(a, d) - dist(b, d));
    return near.find((g) => g.beckoning > 0) ?? (aggressive && !d.flies ? near[0] : undefined);
  }

  private walkDim(d: DimUnit, timid: boolean, prey?: GlimUnit): void {
    const at = this.tile(Math.round(d.x), Math.round(d.y));
    if (this.fire.includes(at)) return this.reachFire(d);
    let map = d.flies ? this.maps.air : timid ? this.maps.timid : this.maps.ground;
    if (prey) {
      const goal = this.tile(Math.round(prey.x), Math.round(prey.y));
      const way = this.chase.get(goal) ?? distanceMap(this.grid, [goal], this.toll);
      this.chase.set(goal, way);
      if (way[at] < UNREACHABLE) map = way;
    }
    const extra = d.flies ? undefined : timid && !prey ? (i: number) => this.toll(i) + this.fear(i) : this.toll;
    const next = nextStep(this.grid, map, at, extra);
    if (next === null) {
      if (prey) this.walk(d, prey, this.pace(d));
      return;
    }
    const to = { x: next % this.grid.w, y: Math.floor(next / this.grid.w) };
    const wall = d.flies ? undefined : this.at.get(next);
    if (wall && dist(d, to) <= 1.05) return this.batter(d, wall);
    const side = to.y === Math.floor(at / this.grid.w);
    this.walk(d, { x: to.x + (side ? 0 : d.lane), y: to.y + (side ? d.lane : 0) }, this.pace(d));
  }

  private pace(d: DimUnit): number {
    const o = speciesOf(d.glim).overworld;
    const slow = d.status ? STATUSES[d.status.id].speedMult ?? 1 : 1;
    return (0.5 + 0.13 * o.speed) * slow * stageMult(d.stages.spe?.n ?? 0) * (d.boss ? BOSS_PACE : 1) * DT;
  }

  private dimAttacks(d: DimUnit): MoveData[] {
    return d.glim.moves.map((m) => MOVES[m]).filter((mv) => mv.category !== 'status');
  }

  /** Attacks a Glim if a move is ready: any move up close, only far ones from a distance. */
  private fight(d: DimUnit, g: GlimUnit, close: boolean): void {
    if (d.lock > 0 || d.weary > 0) return;
    const by = this.striker(d);
    const mv = this.dimAttacks(d)
      .filter((m) => (close || (!m.contact && m.category === 'magic')) && (d.ready[m.id] ?? 0) <= 0)
      .sort((a, b) => this.damage(by, g, b) - this.damage(by, g, a))[0];
    if (!mv) return;
    this.spend(d, mv, close ? 1 : DIM_SHOT_WAIT);
    this.events.push({ t: 'attack', by: d.id, to: g.id, type: mv.type, contact: !!mv.contact, move: mv.id });
    const aim = mv.accuracy ? (mv.accuracy / 100) * accStageMult(d.stages.acc?.n ?? 0) : 1;
    if (g.safe > 0 || !this.rng.chance(aim)) return void this.events.push({ t: 'miss', id: g.id });
    if (d.status?.id === 'burn' && mv.category === 'physical') by.mult *= STATUSES.burn.physicalMult ?? 1;
    if (g.sheltered > 0) by.mult *= 0.6;
    const amount = this.damage(by, g, mv) * (0.9 + this.rng.next() * 0.1);
    this.events.push({ t: 'damage', id: g.id, amount: Math.max(1, Math.round(amount)), eff: effectivenessLabel(typeMultiplier(mv.type, g.types)), crit: false, type: mv.type });
    for (const ef of mv.effects) {
      if (ef.kind === 'status' && this.rng.chance(ef.chance)) this.setStatus(g, ef.status);
      if (ef.kind === 'stage' && ef.who === 'target' && this.rng.chance(ef.chance ?? 1)) this.stage(g, ef.stat, ef.amount);
      if (ef.kind === 'drain') this.heal(d, amount * ef.fraction);
    }
    this.hurt(g, amount);
  }

  private batter(d: DimUnit, b: Build): void {
    if (d.lock > 0 || d.weary > 0) return;
    const mv = this.dimAttacks(d).filter((m) => (d.ready[m.id] ?? 0) <= 0).sort((a, z) => z.power - a.power)[0];
    if (!mv) return;
    this.spend(d, mv);
    const by = this.striker(d);
    const amount = baseDamage(by.level, mv.power, Math.max(by.atk, by.mag), WALL_DEFENSE) * by.mult * (d.types.includes('stone') ? STONE_VS_WALLS : 1);
    this.hurtBuild(b, amount);
  }

  private reachFire(d: DimUnit): void {
    const out = Math.min(this.flames, d.boss ? BOSS_FLAMES : 1);
    this.flames -= out;
    this.stats.flamesTo[d.glim.species] = (this.stats.flamesTo[d.glim.species] ?? 0) + out;
    this.dims = this.dims.filter((q) => q !== d);
    this.events.push({ t: 'flame', id: d.id, left: this.flames });
    if (this.flames > 0) return;
    this.result = { won: false, stars: 0 };
    this.events.push({ t: 'dark' });
  }

  /** Moves a Dim back the way it came. */
  private push(d: DimUnit, tiles: number): void {
    const next = nextStep(this.grid, d.flies ? this.maps.air : this.maps.ground, this.tile(Math.round(d.x), Math.round(d.y)), d.flies ? undefined : this.toll);
    if (next === null) return;
    const far = tiles * (d.boss ? 0.3 : 1);
    const dx = d.x - (next % this.grid.w);
    const dy = d.y - Math.floor(next / this.grid.w);
    const k = far / Math.max(0.1, Math.hypot(dx, dy));
    const to = { x: Math.min(this.grid.w - 1, d.x + dx * k), y: d.y + dy * k };
    if (this.solidAt(to.x, to.y) || (!d.flies && this.at.has(this.tile(Math.round(to.x), Math.round(to.y))))) return;
    d.x = to.x;
    d.y = to.y;
  }

  // ── Shared ──────────────────────────────────────────────

  /** A Dazed fighter may lose its turn and a little HP. */
  private stumbles(f: GlimUnit | DimUnit): boolean {
    const s = f.status && STATUSES[f.status.id].stumble;
    if (!s || !this.rng.chance(s.chance)) return false;
    f.lock = Math.max(f.lock, 1);
    this.hurt(f, f.maxHp / s.hpLoss / (f.side === 'dim' && f.boss ? BOSS_HP : 1));
    return true;
  }

  private immune(f: Fighter, s: StatusId): boolean {
    const type = STATUSES[s].immune;
    return (!!type && f.types.includes(type)) || (s === 'sleep' && f.awake > 0);
  }

  private setStatus(f: GlimUnit | DimUnit, s: StatusId): void {
    if (f.status || f.hp <= 0 || this.immune(f, s)) return;
    f.status = { id: s, left: statusSeconds(s) * (f.side === 'dim' && f.boss ? 0.5 : 1) };
    f.dazeTimer = 1;
    this.events.push({ t: 'status', id: f.id, status: s });
  }

  private stage(f: Fighter, stat: StageKey, amount: number): void {
    const n = Math.max(-3, Math.min(3, (f.stages[stat]?.n ?? 0) + amount));
    if (n) f.stages[stat] = { n, left: BUFF_SECONDS };
    else delete f.stages[stat];
  }

  private heal(f: Fighter, amount: number): void {
    const real = Math.min(f.maxHp - f.hp, amount);
    if (real <= 0 || f.hp <= 0) return;
    f.hp += real;
    this.events.push({ t: 'heal', id: f.id, amount: Math.max(1, Math.round(real)) });
  }

  /** `by` is who gets the credit, if not whoever hit it last. */
  private hurt(f: GlimUnit | DimUnit, amount: number, by?: number): void {
    if (f.hp <= 0) return;
    f.hp -= amount;
    if (f.hp > 0) return;
    f.hp = 0;
    f.status = null;
    if (f.side === 'glim') {
      this.stats.fainted++;
      this.events.push({ t: 'faint', id: f.id });
      this.leave(f, REST_SECONDS);
      return;
    }
    this.stats.reminded++;
    if (!f.boss) this.friends.push(f.glim);
    else {
      this.stats.giants++;
      if (this.night.endless && this.flames < this.maxFlames) this.events.push({ t: 'relit', left: ++this.flames });
    }
    const owner = this.owners.get(by ?? f.lastHit?.by ?? 0);
    if (typeof owner === 'number') this.stats.byGlim[owner] = (this.stats.byGlim[owner] ?? 0) + 1;
    else if (owner) this.stats.byBuild[owner] = (this.stats.byBuild[owner] ?? 0) + 1;
    this.light += f.boss ? BOSS_LIGHT : DIM_LIGHT;
    this.dims = this.dims.filter((d) => d !== f);
    this.events.push({ t: 'reminded', id: f.id });
  }

  private leave(g: GlimUnit, rest: number): void {
    this.glims = this.glims.filter((q) => q !== g);
    const r = this.roster[g.slot];
    r.unit = null;
    r.rest = rest;
  }

  private toFire(f: { x: number; y: number }): number {
    return this.maps.air[this.tile(Math.round(f.x), Math.round(f.y))];
  }

  private tile(x: number, y: number): number {
    return y * this.grid.w + x;
  }
}
