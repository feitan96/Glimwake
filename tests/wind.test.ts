// The wind opens the cliffs and must never leave anyone stranded.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import type { Cmd, Cond, MapData } from '../src/data/mapSchema';
import { buildMap, type BuiltMap } from '../src/engine/mapgrid';
import { gustState, GUST_WARNING, PACE, restingTile, windPush } from '../src/engine/wind';

const namesOf = (tileset: string) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', `${tileset}.json`), 'utf8')) as Record<string, number>;
const windy = Object.values(MAPS).filter((m) => m.winds?.length);

function flagsIn(c: Cond | undefined): string[] {
  if (!c) return [];
  return 'flag' in c ? [c.flag] : 'not' in c ? flagsIn(c.not) : [];
}
const turns = (cmds: Cmd[]): string[] => cmds.flatMap((c) => ('set' in c ? [c.set] : 'if' in c ? turns([...c.then, ...(c.else ?? [])]) : []));

/** Every way to move on a windy map, where a place is a tile together with how the vanes stand. */
class WindWalk {
  flags: string[];
  builds: BuiltMap[];
  size: number;
  private vanes: Array<{ i: number; bit: number }>;

  /** `gusts` false walks as if timed gusts were walls, so nothing depends on them. */
  constructor(private m: MapData, private gusts = true) {
    this.flags = [...new Set(m.winds!.flatMap((w) => flagsIn(w.cond)))];
    const names = namesOf(m.tileset);
    this.builds = Array.from({ length: 1 << this.flags.length }, (_, s) => {
      // Every other flag counts as set, so gates that belong to the story are open.
      const check = (c: Cond): boolean => ('not' in c ? !check(c.not) : 'flag' in c ? !this.flags.includes(c.flag) || !!(s & (1 << this.flags.indexOf(c.flag))) : false);
      return buildMap(m, names, check);
    });
    this.size = this.builds[0].w * this.builds[0].h;
    this.vanes = (m.interacts ?? []).flatMap((a) => [...new Set(turns(a.script))].filter((f) => this.flags.includes(f)).map((f) => ({ i: a.y * this.builds[0].w + a.x, bit: 1 << this.flags.indexOf(f) })));
  }

  key = (x: number, y: number, state = 0) => state * this.size + y * this.builds[0].w + x;

  /** Moves from a place, with the seconds they take at this pace. */
  next(place: number, pace = PACE.run): Array<{ to: number; cost: number }> {
    const state = Math.floor(place / this.size);
    const i = place % this.size;
    const b = this.builds[state];
    const out: Array<{ to: number; cost: number }> = [];
    const step = 1 / pace;
    const x = i % b.w;
    for (const [d, ok] of [[1, x < b.w - 1], [-1, x > 0], [b.w, i + b.w < this.size], [-b.w, i >= b.w]] as const) {
      const n = i + d;
      if (!ok) continue;
      for (const v of this.vanes) if (v.i === n) {
        const turned = state ^ v.bit;
        out.push({ to: turned * this.size + restingTile(this.builds[turned], i), cost: step });
      }
      if (b.solid[n]) continue;
      if (b.winds.get(n)?.pulse) {
        if (this.gusts) out.push({ to: state * this.size + n, cost: step }, { to: state * this.size + restingTile(b, n), cost: step });
        continue;
      }
      const rest = restingTile(b, n);
      const flown = Math.abs((rest % b.w) - (n % b.w)) + Math.abs(Math.floor(rest / b.w) - Math.floor(n / b.w));
      out.push({ to: state * this.size + rest, cost: step + flown / PACE.wind });
    }
    return out;
  }

  /** Fewest seconds to every place reachable from `start`. */
  costs(start: number, pace = PACE.run): Map<number, number> {
    const best = new Map([[start, 0]]);
    const open = [start];
    while (open.length) {
      let k = 0;
      for (let j = 1; j < open.length; j++) if (best.get(open[j])! < best.get(open[k])!) k = j;
      const [p] = open.splice(k, 1);
      for (const { to, cost } of this.next(p, pace)) {
        const c = best.get(p)! + cost;
        if (c >= (best.get(to) ?? Infinity)) continue;
        if (!open.includes(to)) open.push(to);
        best.set(to, c);
      }
    }
    return best;
  }
}

describe('gusts', () => {
  it('are calm, stir as a warning, then blow', () => {
    const gust = { dir: 'up' as const, on: true, pulse: { off: 2, on: 1 } };
    expect([0, 1.4, 2 - GUST_WARNING + 0.01, 2.1, 2.9, 3.1].map((t) => gustState(gust, t))).toEqual(['calm', 'calm', 'stirring', 'blowing', 'blowing', 'calm']);
    expect(gustState({ dir: 'up', on: true }, 7)).toBe('blowing');
    expect(gustState({ dir: 'up', on: false }, 7)).toBe('calm');
  });
});

describe('the wind', () => {
  it('blows on the cliffs', () => expect(windy.map((m) => m.id)).toContain('galehook_cliffs'));

  for (const m of windy) {
    const walk = new WindWalk(m);
    const { w } = walk.builds[0];
    const start = walk.key(m.warps[0].x, m.warps[0].y);
    const reached = [...walk.costs(start).keys()];

    it(`${m.id}: always puts people down on solid ground`, () => {
      const bad: string[] = [];
      walk.builds.forEach((b, s) => {
        for (const [i, wind] of b.winds) {
          const at = `${i % w},${Math.floor(i / w)} (vanes ${s})`;
          if (b.solid[i] && m.rows[Math.floor(i / w)][i % w] !== '~') bad.push(`${at}: something stands in the lane`);
          if (b.solid[i] && wind.pulse) bad.push(`${at}: a gust over the sky would drop people`);
          if (!wind.on) continue;
          if (b.solid[restingTile(b, i)]) bad.push(`${at}: ends in the sky`);
          if (!b.solid[i] && !wind.pulse && windPush(b, i, wind.dir) === null) bad.push(`${at}: does not move anyone`);
        }
      });
      expect(bad).toEqual([]);
    });

    it(`${m.id}: from every tile, however the vanes stand, there is a way out`, () => {
      // Walk the moves backwards from the exits.
      const from = new Map<number, number[]>();
      for (const p of reached) for (const { to } of walk.next(p)) from.set(to, [...(from.get(to) ?? []), p]);
      const out = new Set(walk.builds.flatMap((_, s) => m.warps.map((q) => walk.key(q.x, q.y, s))));
      for (const p of out) for (const q of from.get(p) ?? []) out.add(q);
      expect(reached.filter((p) => !out.has(p)).map((p) => `${(p % walk.size) % w},${Math.floor((p % walk.size) / w)} vanes ${Math.floor(p / walk.size)}`)).toEqual([]);
    });

    it(`${m.id}: everything can be reached, and quests never need a timed gust`, () => {
      const spots = (g: boolean) => new Set([...(g ? reached : new WindWalk(m, false).costs(start).keys())].map((p) => p % walk.size));
      const near = (seen: Set<number>, x: number, y: number) => [0, 1, -1, w, -w].some((d) => seen.has(y * w + x + d));
      const [all, steady] = [spots(true), spots(false)];
      const errs: string[] = [];
      for (const it of m.items ?? []) if (!near(it.cond ? steady : all, it.x, it.y)) errs.push(`item ${it.id}`);
      for (const [kind, list] of [['npc', m.npcs], ['sign', m.signs ?? []], ['interact', m.interacts ?? []], ['warp', m.warps]] as const) for (const o of list) if (!near(steady, o.x, o.y)) errs.push(`${kind} ${o.x},${o.y}`);
      expect(errs).toEqual([]);
      const nooks = (m.items ?? []).filter((it) => !near(steady, it.x, it.y)).map((it) => it.id);
      expect(nooks.length).toBeGreaterThan(0);
    });

    it(`${m.id}: nobody stands in a lane, or watches one`, () => {
      const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      for (const b of walk.builds) for (const n of m.npcs) for (let k = 0; k <= (n.sight ?? 0); k++) {
        const i = (n.y + STEP[n.facing][1] * k) * w + n.x + STEP[n.facing][0] * k;
        expect(b.winds.has(i), `${n.id} +${k}`).toBe(false);
        if (k === 0) for (const [j, wind] of b.winds) expect(windPush(b, j, wind.dir), n.id).not.toBe(i);
      }
    });

    for (const r of m.races ?? []) it(`${m.id}: ${r.id} can be won by running, but not by strolling`, () => {
      const lose = r.lose.find((c): c is Extract<Cmd, { warp: string }> => 'warp' in c)!;
      const inGoal = (p: number) => { const [x, y] = [(p % walk.size) % w, Math.floor((p % walk.size) / w)]; return x >= r.goal.x && x < r.goal.x + r.goal.w && y >= r.goal.y && y < r.goal.y + r.goal.h; };
      for (let s = 0; s < walk.builds.length; s++) {
        const fastest = (pace: number) => Math.min(...[...walk.costs(walk.key(lose.x, lose.y, s), pace)].filter(([p]) => inGoal(p)).map(([, c]) => c));
        expect(fastest(PACE.run), `running, vanes ${s}`).toBeLessThan(r.seconds * 0.8);
        expect(fastest(PACE.walk), `walking, vanes ${s}`).toBeGreaterThan(r.seconds);
      }
    });
  }
});
