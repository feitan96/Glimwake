// Visible wild Glims: spawning by habitat, and a small behaviour machine for
// each personality. Species data decides everything; no species is named here.
import { SPECIES } from '../data/species';
import type { Behavior } from '../data/schema';
import type { SpawnRule } from '../data/mapSchema';
import { ALT_PALETTE_ODDS } from '../engine/glim';
import { spawnsAt } from '../engine/daytime';
import type { Facing } from '../engine/state';
import { Actor, DIRS, EMOTE, OPP, dirTo } from './actor';
import { audio } from './audio';
import { check, session } from './session';
import { wildLevel } from '../engine/glim';
import { glimKey } from './sprites';
import type { World } from './scenes/World';

type Mode = 'idle' | 'alert' | 'chase' | 'flee' | 'sleep' | 'hidden' | 'approach';
const ALL: Facing[] = ['up', 'down', 'left', 'right'];
const DISGUISE = { crate: 0, shadow: 2, ripple: 4, bush: 6 } as const;
/** A Glim this many levels below your strongest keeps away. */
export const WEAK_GAP = 6;

export class Wild extends Actor {
  mode: Mode = 'idle';
  timer = 0;
  wait = Math.random() * 1.5;
  partner: Wild | null = null;
  leader = true;
  calm = 0; // seconds during which it ignores the player
  stuck = 0;
  behavior: Behavior;
  sight: number;
  pace: number;
  home: Set<string>;
  xpRate = 1;

  constructor(private w: World, public species: string, public level: number, public alt: boolean, x: number, y: number, rule: SpawnRule) {
    super(w, glimKey(w, species, alt, true), x, y, ALL[Math.floor(Math.random() * 4)], 2);
    const o = SPECIES[species].overworld;
    this.behavior = o.behavior;
    this.sight = o.sight;
    this.pace = o.speed;
    this.home = new Set(rule.habitat);
    if (this.behavior === 'sleepy') this.mode = 'sleep';
    if (this.behavior === 'hidden') this.mode = 'hidden';
    if (o.size > 16) this.shadow.setScale(1.4, 1.2);
    this.place();
  }

  override place(): void {
    super.place();
    if (this.mode === 'hidden' && this.sprite.active) {
      const d = SPECIES[this.species].overworld.disguise ?? 'bush';
      const peek = Math.floor(this.scene.time.now / 260) % 12 === 0 ? 1 : 0;
      this.sprite.setTexture('ui/disguise', DISGUISE[d] + peek);
    } else if (this.sprite.active && this.sprite.texture.key === 'ui/disguise') {
      this.sprite.setTexture(this.key);
      super.place();
    }
  }

  reveal(): void {
    if (this.mode !== 'hidden') return;
    this.mode = 'alert';
    this.place();
    this.scene.tweens.add({ targets: this, hop: 8, duration: 110, yoyo: true });
  }
}

export class WildManager {
  list: Wild[] = [];
  private spawnTimer = 0;
  private sparkle = 0;

  constructor(private w: World) {}

  at(x: number, y: number): Wild | undefined {
    return this.list.find((g) => g.x === x && g.y === y);
  }

  clear(): void {
    for (const g of this.list) g.destroy();
    this.list = [];
  }

  remove(g: Wild): void {
    if (g.partner) {
      g.partner.partner = null;
      g.partner.leader = true;
    }
    g.destroy();
    this.list = this.list.filter((o) => o !== g);
  }

  calmAll(seconds: number): void {
    for (const g of this.list) {
      g.calm = Math.max(g.calm, seconds);
      if (g.mode === 'chase' || g.mode === 'alert' || g.mode === 'approach') g.mode = 'idle';
    }
  }

  // ── spawning ─────────────────────────────────────────────

  /** Keeps 4-8 Glims around the player. `initial` may place them on screen. */
  fill(initial: boolean): void {
    const m = this.w.map;
    if (!m.spawns?.length) return;
    const max = Math.min(8, m.maxWild ?? 6);
    for (let n = 0; n < (initial ? 60 : 6) && this.list.length < max; n++) this.trySpawn(initial, max);
  }

  private trySpawn(initial: boolean, max: number): void {
    const { map, built, player } = this.w;
    const rng = session.rng;
    const rules = map.spawns!.filter((r) => spawnsAt(r, session.state.clock) && check(r.cond));
    if (!rules.length) return;
    const r = rng.weighted(rules, (q) => q.weight);
    if (this.list.filter((g) => g.species === r.species).length >= 3) return;
    const rg = r.region ?? { x: 0, y: 0, w: built.w, h: built.h };
    for (let i = 0; i < 24; i++) {
      const x = rng.int(rg.x, rg.x + rg.w - 1);
      const y = rng.int(rg.y, rg.y + rg.h - 1);
      if (!this.okTile(x, y, r)) continue;
      const dx = Math.abs(x - player.x);
      const dy = Math.abs(y - player.y);
      if (dx > 26 || dy > 20) continue;
      if (initial ? dx + dy < 7 : this.w.onScreen(x, y)) continue;
      const g = this.create(r, x, y);
      if (r.pair && this.list.length < max && rng.chance(r.pair)) {
        const spot = ALL.map((d) => [x + DIRS[d][0], y + DIRS[d][1]]).find(([a, b]) => this.okTile(a, b, r));
        if (spot) {
          const p = this.create(r, spot[0], spot[1]);
          g.partner = p;
          p.partner = g;
          p.leader = false;
        }
      }
      return;
    }
  }

  create(r: SpawnRule, x: number, y: number, alt = session.rng.chance(1 / ALT_PALETTE_ODDS)): Wild {
    const now = r.later && check(r.later.cond) ? r.later : r;
    const g = new Wild(this.w, r.species, wildLevel(now.levels, session.state.party, session.rng), alt, x, y, r);
    g.xpRate = now.xp ?? 1;
    this.list.push(g);
    return g;
  }

  private okTile(x: number, y: number, r: SpawnRule): boolean {
    const b = this.w.built;
    if (x < 1 || y < 1 || x >= b.w - 1 || y >= b.h - 1) return false;
    if (!b.habitats[y * b.w + x].some((h) => r.habitat.includes(h)) || this.w.blocked(x, y) || this.at(x, y) || this.w.windy(x, y)) return false;
    // Keep doors clear and never plug a narrow path.
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (b.door[(y + dy) * b.w + x + dx]) return false;
    let open = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!b.solid[(y + dy) * b.w + x + dx]) open++;
    return open >= 7;
  }

  // ── behaviour ────────────────────────────────────────────

  update(dt: number): void {
    const p = this.w.player;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 1.2;
      for (const g of [...this.list]) if (Math.abs(g.x - p.x) > 30 || Math.abs(g.y - p.y) > 24) this.remove(g);
      this.fill(false);
    }
    this.sparkle -= dt;
    const rare = this.list.find((g) => g.alt && g.mode !== 'hidden' && this.w.onScreen(g.x, g.y));
    if (rare && this.sparkle <= 0) {
      this.sparkle = 1.8;
      rare.showEmote(EMOTE.sparkle, 260);
      this.w.time.delayedCall(260, () => rare.sprite.active && rare.showEmote(EMOTE.sparkle2, 340));
      audio.sfx('sparkle');
    }
    for (const g of this.list) {
      g.calm = Math.max(0, g.calm - dt);
      g.timer -= dt;
      if (!g.moving) this.think(g, dt);
      if (this.w.busy) return; // contact made
    }
  }

  private weak(g: Wild): boolean {
    return Math.max(0, ...session.state.party.map((q) => q.level)) >= g.level + WEAK_GAP;
  }

  /** Eyes work in front; ears work all around, but only hear running feet. */
  private notices(g: Wild): boolean {
    if (g.calm > 0 || this.w.safe > 0) return false;
    const p = this.w.player;
    const dx = p.x - g.x;
    const dy = p.y - g.y;
    const d = Math.abs(dx) + Math.abs(dy);
    if (this.w.running && d <= g.sight + 1) return true;
    if (d > g.sight) return false;
    const [fx, fy] = DIRS[g.facing];
    const ahead = dx * fx + dy * fy;
    const side = Math.abs(dx * fy) + Math.abs(dy * fx);
    return ahead > 0 && side <= ahead + 1 && this.clear_(g.x, g.y, p.x, p.y);
  }

  private clear_(x0: number, y0: number, x1: number, y1: number): boolean {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 1; i < n; i++) if (this.w.solid(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n))) return false;
    return true;
  }

  private think(g: Wild, dt: number): void {
    const p = this.w.player;
    const dist = Math.abs(p.x - g.x) + Math.abs(p.y - g.y);
    switch (g.mode) {
      case 'sleep':
        g.wait -= dt;
        if (g.wait <= 0) {
          g.wait = 3;
          if (this.w.onScreen(g.x, g.y)) g.showEmote(EMOTE.sleep, 1300);
        }
        // Only running right beside a sleeper wakes it.
        if (this.w.running && dist <= g.sight && this.w.safe <= 0) {
          g.showEmote(EMOTE.alert);
          audio.sfx('alert');
          this.toFlee(g, 1.6);
        }
        return;
      case 'hidden':
        if (dist <= g.sight && g.calm <= 0 && this.w.safe <= 0) {
          g.reveal();
          g.timer = 0.45;
          g.showEmote(EMOTE.alert, 600);
          audio.sfx('alert');
          if (this.weak(g)) this.toFlee(g, 2.5);
        }
        return;
      case 'alert':
        g.face(dirTo(g.x, g.y, p.x, p.y));
        if (g.timer <= 0) {
          g.mode = 'chase';
          g.timer = 5;
        }
        return;
      case 'chase':
        if (g.timer <= 0 || dist > g.sight + 5 || g.stuck > 3 || this.w.safe > 0) {
          g.mode = 'idle';
          g.stuck = 0;
          g.calm = 3;
          g.wait = 1;
          g.showEmote(EMOTE.question);
          return;
        }
        this.toward(g, p.x, p.y, g.pace);
        return;
      case 'flee':
        if (g.timer <= 0) {
          g.mode = g.behavior === 'sleepy' ? 'sleep' : 'idle';
          g.wait = 1;
          return;
        }
        this.away(g);
        return;
      case 'approach':
        if (g.timer <= 0 || dist > g.sight + 3 || this.w.safe > 0) {
          g.mode = 'idle';
          g.calm = 4;
          return;
        }
        if (this.w.running && dist <= 3) {
          g.showEmote(EMOTE.alert);
          return this.toFlee(g, 1.2);
        }
        if (dist <= 2) {
          g.face(dirTo(g.x, g.y, p.x, p.y));
          g.wait -= dt;
          if (g.wait <= 0) {
            g.wait = 1.6;
            g.showEmote(EMOTE.heart);
            this.w.tweens.add({ targets: g, hop: 4, duration: 110, yoyo: true, repeat: 1 });
          }
        } else this.toward(g, p.x, p.y, g.pace);
        return;
      case 'idle':
        break;
    }

    if (!g.leader && g.partner) {
      // Followers keep close to their friend.
      const q = g.partner;
      if (Math.abs(q.x - g.x) + Math.abs(q.y - g.y) > 1) return this.toward(g, q.x, q.y, Math.max(2.5, q.speed));
    }
    if (this.notices(g)) {
      if (this.weak(g) || g.behavior === 'timid') {
        g.showEmote(EMOTE.alert);
        if (this.w.onScreen(g.x, g.y)) audio.sfx('question');
        return this.toFlee(g, 2.2);
      }
      if (g.behavior === 'aggressive' || g.behavior === 'hidden') {
        g.mode = 'alert';
        g.timer = 0.6;
        g.showEmote(EMOTE.alert);
        audio.sfx('alert');
        return;
      }
      g.mode = 'approach';
      g.timer = 7;
      g.wait = 0.3;
      g.showEmote(EMOTE.question);
      return;
    }
    g.wait -= dt;
    if (g.wait > 0) return;
    g.wait = 0.5 + Math.random() * 2.2;
    const d = ALL[Math.floor(Math.random() * 4)];
    if (Math.random() < 0.3) return g.face(d);
    const x = g.x + DIRS[d][0];
    const y = g.y + DIRS[d][1];
    if (this.free(x, y) && this.isHome(g, x, y)) g.step(d, 2);
    else g.face(d);
  }

  private isHome(g: Wild, x: number, y: number): boolean {
    const b = this.w.built;
    return b.habitats[y * b.w + x].some((h) => g.home.has(h));
  }

  private toFlee(g: Wild, secs: number): void {
    g.mode = 'flee';
    g.timer = secs;
    g.place();
  }

  private free(x: number, y: number): boolean {
    const b = this.w.built;
    return !this.w.blocked(x, y) && !this.at(x, y) && !this.w.windy(x, y) && !b.door[y * b.w + x] && !(this.w.player.x === x && this.w.player.y === y);
  }

  private toward(g: Wild, tx: number, ty: number, speed: number): void {
    const dx = tx - g.x;
    const dy = ty - g.y;
    const h: Facing = dx > 0 ? 'right' : 'left';
    const v: Facing = dy > 0 ? 'down' : 'up';
    const order = Math.abs(dx) >= Math.abs(dy) ? [h, ...(dy ? [v] : [])] : [v, ...(dx ? [h] : [])];
    for (const d of order as Facing[]) {
      const x = g.x + DIRS[d][0];
      const y = g.y + DIRS[d][1];
      const p = this.w.player;
      if (p.x === x && p.y === y) {
        g.face(d);
        if (g.mode === 'chase') void this.w.engage(g, false, d);
        return;
      }
      if (this.free(x, y)) {
        g.stuck = 0;
        g.step(d, speed);
        return;
      }
    }
    g.stuck += 0.05;
  }

  private away(g: Wild): void {
    const p = this.w.player;
    const best = ALL.map((d) => ({ d, x: g.x + DIRS[d][0], y: g.y + DIRS[d][1] }))
      .filter((o) => this.free(o.x, o.y))
      .map((o) => ({ ...o, s: Math.hypot(o.x - p.x, o.y - p.y) + Math.random() * 0.4 - (o.d === OPP[g.facing] ? 0.3 : 0) }))
      .sort((a, b) => b.s - a.s)[0];
    if (best) g.step(best.d, g.pace);
    else g.timer = 0; // cornered
  }
}
