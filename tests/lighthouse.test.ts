// The floors of the lighthouse: every puzzle has a way through, the echoes show it, and nobody gets stuck.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { causeway } from '../src/data/maps/causeway';
import { LAST_LAMPS, lighthouse1, lighthouse2, lighthouse3, RUG_START, RUG_WAY, RUGS, winterSun } from '../src/data/maps/lighthouse';
import { lighthouseCrown } from '../src/data/maps/theCrown';
import { palefrostInn } from '../src/data/maps/palefrost';
import type { Cmd, Cond, MapData } from '../src/data/mapSchema';
import { beamPath } from '../src/engine/beam';
import { buildMap, reachable } from '../src/engine/mapgrid';

const names = JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', 'tower.json'), 'utf8')) as Record<string, number>;

interface State { flags: Record<string, unknown>; quests: Record<string, { stage: number; done: boolean }>; warps: string[] }
const fresh = (stage = 5): State => ({ flags: {}, quests: { light: { stage, done: false } }, warps: [] });

function holds(s: State, c?: Cond): boolean {
  if (!c) return true;
  if ('flag' in c) return !!s.flags[c.flag];
  if ('not' in c) return !holds(s, c.not);
  if ('all' in c) return c.all.every((q) => holds(s, q));
  if ('any' in c) return c.any.some((q) => holds(s, q));
  if ('var' in c) return s.flags[c.var] === c.eq;
  if ('quest' in c) {
    const q = s.quests[c.quest];
    return !!q && (c.done === undefined || q.done === c.done) && (c.stage === undefined || q.stage === c.stage);
  }
  return false;
}

const room = (s: State, m: MapData) => buildMap(m, names, (c) => holds(s, c));
const litNow = (s: State) => beamPath(winterSun, room(s, lighthouse2), (f) => !!s.flags[f]).lit;

/** Runs the parts of a script that change something. Every battle is won. */
function run(s: State, cmds: Cmd[], pick = 0): void {
  for (const c of cmds) {
    if ('if' in c) run(s, holds(s, c.if) ? c.then : c.else ?? [], pick);
    else if ('beam' in c) { if (litNow(s)) run(s, c.beam, pick); }
    else if ('set' in c) s.flags[c.set] = true;
    else if ('unset' in c) delete s.flags[c.unset];
    else if ('choice' in c) s.flags[c.into] = pick;
    else if ('warp' in c) s.warps.push(c.warp);
    else if ('quest' in c) s.quests[c.quest] = { stage: c.stage ?? s.quests[c.quest].stage, done: c.done ?? false };
  }
}

const use = (s: State, m: MapData, x: number, y: number, pick = 0) => run(s, m.interacts!.find((i) => i.x === x && i.y === y)!.script, pick);
/** Steps on a tile: runs what waits there, as the game does. */
const step = (s: State, m: MapData, x: number, y: number) => {
  const t = m.triggers!.find((q) => x >= q.x && x < q.x + (q.w ?? 1) && y >= q.y && y < q.y + (q.h ?? 1) && holds(s, q.cond) && !(q.once && s.flags[q.once]));
  if (!t) return false;
  if (t.once) s.flags[t.once] = true;
  run(s, t.script);
  return true;
};
/** Whether somebody at the bottom of the floor can walk to the stairs up. */
const canClimb = (s: State, m: MapData, x: number) => {
  const b = room(s, m);
  return reachable(b, m.warps[0].x, m.warps[0].y)[b.w + x] === 1;
};

describe('the lighthouse door', () => {
  it('opens for Tamsin and the last line, also in a save from before the tower was built', () => {
    const s = fresh(3);
    const tamsin = palefrostInn.npcs.find((n) => n.id === 'tamsin')!;
    s.flags.chapter5 = true;
    expect(holds(s, tamsin.cond)).toBe(true);
    run(s, tamsin.script!);
    expect(s.quests.light.stage).toBe(4);
    expect(holds(s, tamsin.cond)).toBe(false);
    expect(holds(s, causeway.npcs.find((n) => n.id === 'tamsin')!.cond)).toBe(true);
    expect(step(s, causeway, 22, 49)).toBe(false);
    step(s, causeway, 23, 50);
    expect(s.quests.light.stage).toBe(5);
    step(s, causeway, 23, 49);
    expect(s.warps).toEqual(['lighthouse_1']);
  });
});

describe('the Summer Kitchen', () => {
  const walk = (s: State, way: string) => {
    let [x, y] = RUG_START;
    let bitten = 0;
    for (const c of way) {
      x += c === 'R' ? 1 : c === 'L' ? -1 : 0;
      y += c === 'D' ? 1 : c === 'U' ? -1 : 0;
      const before = s.warps.length;
      step(s, lighthouse1, x, y);
      bitten += s.warps.length - before;
    }
    return { x, y, bitten };
  };

  it('lets those over who go where Lise went', () => {
    const s = fresh();
    expect(walk(s, RUG_WAY)).toMatchObject({ y: RUGS.y - 1, bitten: 0 });
    expect(s.flags.lh1_crossed).toBe(true);
  });

  it('snaps at everybody else, until somebody has crossed', () => {
    const s = fresh();
    for (let x = RUGS.x; x < RUGS.x + RUGS.w; x++) {
      // Straight up any column meets a crocodile.
      let bitten = 0;
      for (let y = RUGS.y + RUGS.h - 1; y >= RUGS.y; y--) { const n = s.warps.length; step(s, lighthouse1, x, y); bitten += s.warps.length - n; }
      expect(bitten, `column ${x}`).toBeGreaterThan(0);
    }
    s.flags.lh1_crossed = true;
    for (let x = RUGS.x; x < RUGS.x + RUGS.w; x++) for (let y = RUGS.y; y < RUGS.y + RUGS.h; y++) expect(step(s, lighthouse1, x, y)).toBe(false);
  });

  it('never offers a short cut between rugs that are far apart on the way', () => {
    let [x, y] = RUG_START;
    const at = [...RUG_WAY].map((c) => { x += c === 'R' ? 1 : c === 'L' ? -1 : 0; y += c === 'D' ? 1 : c === 'U' ? -1 : 0; return [x, y]; });
    expect(new Set(at.map(String)).size).toBe(at.length);
    for (const [i, p] of at.entries()) for (const q of at.slice(i + 2)) expect(Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1])).toBeGreaterThan(1);
  });
});

describe('the Long Winter', () => {
  const flags = winterSun.mirrors.map((m) => m.flag);
  const standing = (k: number): State => ({ ...fresh(), flags: Object.fromEntries(flags.filter((_, i) => (k >> i) & 1).map((f) => [f, true])) });
  const ways = Array.from({ length: 1 << flags.length }, (_, k) => k).filter((k) => litNow(standing(k)));

  it('has one way for the light to go, and it takes some turning', () => {
    const paths = new Set(ways.map((k) => { const s = standing(k); return JSON.stringify(beamPath(winterSun, room(s, lighthouse2), (f) => !!s.flags[f]).points); }));
    expect(paths.size).toBe(1);
    expect(Math.min(...ways.map((k) => k.toString(2).replaceAll('0', '').length))).toBeGreaterThanOrEqual(3);
  });

  it('can be solved by hand from any mess, and every mirror can be reached', () => {
    const b = room(fresh(), lighthouse2);
    const seen = reachable(b, 10, 13);
    for (const m of winterSun.mirrors) expect([1, -1, b.w, -b.w].some((d) => seen[m.y * b.w + m.x + d] === 1), `${m.x},${m.y}`).toBe(true);
    for (const from of [0, 90, 255]) {
      const s = standing(from);
      for (const [i, m] of winterSun.mirrors.entries()) if (((from ^ ways[0]) >> i) & 1) use(s, lighthouse2, m.x, m.y);
      expect(s.flags.lh2_star).toBe(true);
    }
  });

  it('a beam that goes in circles ends', () => {
    const mirrors = [[2, 1], [2, 3], [0, 3], [0, 1]].map(([x, y], i) => ({ x, y, flag: `m${i}` }));
    const open = { w: 4, h: 5, solid: new Uint8Array(20) };
    expect(beamPath({ x: 1, y: 1, dir: 'right', goal: { x: 3, y: 4 }, mirrors }, open, (f) => f === 'm1' || f === 'm3').lit).toBe(false);
  });
});

describe('the Last Night', () => {
  const light = (s: State, order: number[]) => order.forEach((k) => use(s, lighthouse3, LAST_LAMPS[k].x, LAST_LAMPS[k].y));
  it('comes back in the opposite order, and can be tried again', () => {
    const s = fresh();
    light(s, [0, 1, 2, 3, 4]);
    expect(s.flags.lh3_lamps).toBeUndefined();
    light(s, [4, 3, 1]);
    expect(LAST_LAMPS.some((_, k) => s.flags[`lh3_lamp_${k}`])).toBe(false);
    light(s, [4, 3, 2, 1, 0]);
    expect(s.flags.lh3_lamps).toBe(true);
  });
  it('the memory leaves every lamp dark behind it', () => {
    const s = fresh();
    light(s, [4, 3]);
    step(s, lighthouse3, 12, 10);
    expect(Object.keys(s.flags).filter((f) => /lamp_|glow_/.test(f))).toEqual([]);
  });
});

describe('the stairs', () => {
  it.each([[1, lighthouse1, 16, 'lh1_crossed', 19], [2, lighthouse2, 14, 'lh2_star', 18], [3, lighthouse3, 11, 'lh3_lamps', 20]] as const)('of floor %i clear after the puzzle and the agent', (floor, m, hook, solved, stairs) => {
    const s = fresh();
    expect(canClimb(s, m, stairs)).toBe(false);
    use(s, m, hook, 2);
    expect(s.flags[`lh${floor}_free`]).toBeUndefined();
    s.flags[solved] = true;
    use(s, m, hook, 2);
    expect(s.flags[`lh${floor}_free`]).toBe(true);
    expect(canClimb(s, m, stairs)).toBe(true);
  });
});

describe('Rowan on the stairs', () => {
  const npc = (m: MapData, id: string) => m.npcs.find((n) => n.id === id)!;
  const talk = (s: State, m: MapData, id: string, pick = 0) => { expect(holds(s, npc(m, id).cond), id).toBe(true); run(s, npc(m, id).script!, pick); };
  const upstairs = (stage: number): State => ({ ...fresh(stage), flags: { lh3_free: true, tamsin_at_door: true, lighthouse_open: true } });

  it.each([0, 1])('is fetched by his sister, fights, and remembers (answers %i)', (pick) => {
    const s = upstairs(5);
    talk(s, lighthouse3, 'rowan', pick);
    expect(s.quests.light.stage).toBe(6);
    talk(s, lighthouse3, 'rowan');
    expect(s.quests.light.stage).toBe(7);
    talk(s, lighthouse3, 'rowan');
    expect(s.quests.light.stage).toBe(7);
    talk(s, causeway, 'tamsin', pick);
    expect(s.quests.light.stage).toBe(8);
    expect(s.warps).toEqual(pick ? [] : ['lighthouse_3']);
    expect(holds(s, npc(causeway, 'tamsin').cond)).toBe(false);
    // Wanting to rest first loses nothing.
    talk(s, lighthouse3, 'rowan', 1);
    expect(s.quests.light.stage).toBe(8);
    talk(s, lighthouse3, 'rowan', 0);
    expect(s.quests.light).toEqual({ stage: 9, done: false });
    for (const id of ['rowan', 'tamsin']) expect(holds(s, npc(lighthouse3, id).cond)).toBe(false);
    for (const id of ['rowanHome', 'tamsinHome']) talk(s, lighthouse3, id);
  });

  it('also comes up for those who skip his second talk', () => {
    const s = upstairs(6);
    talk(s, causeway, 'tamsin', 1);
    expect(s.quests.light.stage).toBe(8);
  });

  it('can be reached with Tamsin beside him, and frees the way to the hatch and the stove', () => {
    const before = room(upstairs(8), lighthouse3);
    const seen = reachable(before, 12, 12);
    expect(seen[3 * before.w + 20]).toBe(1);
    const s = { ...upstairs(9), flags: { ...upstairs(9).flags, rowan_remembers: true } };
    expect(canClimb(s, lighthouse3, 20)).toBe(true);
    const at = new Set(lighthouse3.npcs.filter((n) => holds(s, n.cond)).map((n) => `${n.x},${n.y}`));
    expect(['1,2', '2,3', '3,2'].some((p) => !at.has(p))).toBe(true);
    expect(at.has('2,3')).toBe(false);
    expect(step(s, lighthouse3, 20, 1)).toBe(true);
    expect(s.quests.light.stage).toBe(10);
    expect(s.warps).toEqual(['lighthouse_crown']);
    step(s, lighthouse3, 20, 1);
    expect(s.warps).toEqual(['lighthouse_crown', 'lighthouse_crown']);
  });
});

describe('Orlo in the lamp room', () => {
  const npc = (id: string) => lighthouseCrown.npcs.find((n) => n.id === id)!;
  const there = (s: State) => lighthouseCrown.npcs.filter((n) => holds(s, n.cond)).map((n) => n.id);
  const up = (): State => ({ ...fresh(10), flags: { rowan_remembers: true } });

  it.each([0, 1])('tells everything, loses nothing by a lost battle, and puts his lantern down after a won one (answers %i)', (pick) => {
    const s = up();
    expect(there(s)).toEqual(['orlo']);
    run(s, lighthouseCrown.triggers![0].script, pick); // the battle is lost: the flag for a won one is not set here
    expect(s.flags.orlo_told).toBe(true);
    expect(!!s.flags.orlo_lost_once).toBe(pick === 0);
    expect(s.quests.light.stage).toBe(10);
    expect(there(s)).toEqual(['orlo', 'phaross']);
    expect(step(s, lighthouseCrown, 8, 9)).toBe(false);
    run(s, npc('orlo').script!, 1);
    expect(s.quests.light.stage).toBe(10);
    s.flags.beat_orlo = true;
    run(s, npc('orlo').script!, 0);
    expect(s.quests.light).toEqual({ stage: 11, done: false });
    expect(there(s)).toEqual(['orloAfter', 'pharossAfter']);
    for (const id of there(s)) run(s, npc(id).script!);
  });

  it('everybody can be reached, and the way down stays open, at every step', () => {
    for (const [stage, told] of [[10, false], [10, true], [11, true]] as const) {
      const s = { ...fresh(stage), flags: { orlo_told: told } };
      const b = room(s, lighthouseCrown);
      const people = lighthouseCrown.npcs.filter((n) => holds(s, n.cond));
      for (const n of people) b.solid[n.y * b.w + n.x] = 1;
      const seen = reachable(b, 8, 10);
      const near = (x: number, y: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen[(y + dy) * b.w + x + dx]);
      for (const t of [...people, ...lighthouseCrown.interacts!, ...lighthouseCrown.warps]) expect(near(t.x, t.y), `${stage}: ${t.x},${t.y}`).toBe(true);
    }
  });
});
