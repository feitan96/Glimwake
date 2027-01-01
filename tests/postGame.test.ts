// After the story: the two Glims of which there is only one, the Low Well, and the wild Glims that have grown.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AREA_LIST } from '../src/data/areas';
import { MAPS } from '../src/data/maps';
import { causeway } from '../src/data/maps/causeway';
import { lowWell } from '../src/data/maps/lowWell';
import { sunkenStreets } from '../src/data/maps/sunkenStreets';
import { lighthouseCrown } from '../src/data/maps/theCrown';
import { GROWN_XP } from '../src/data/maps/theEnding';
import type { Cmd, Cond, MapData } from '../src/data/mapSchema';
import { SPECIES, SPECIES_LIST } from '../src/data/species';
import { Battle, type PartyRef } from '../src/engine/battle';
import { createGlim, MAX_LEVEL } from '../src/engine/glim';
import { spawnsAt } from '../src/engine/daytime';
import { glimsOf, placesOf } from '../src/engine/journal';
import { buildMap, reachable } from '../src/engine/mapgrid';
import { bondChance, lanternMultiplier } from '../src/engine/progression';
import { dueQuests } from '../src/engine/quests';
import { Rng } from '../src/engine/rng';
import { deserialize } from '../src/engine/save';
import { isNight, markBonded, type GameState } from '../src/engine/state';
import { tideIsLow } from '../src/engine/tide';
import { releaseBlock } from '../src/engine/vault';

const load = (name: string) => deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', `${name}.json`), 'utf8'));
const tiles = (m: MapData) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', `${m.tileset}.json`), 'utf8')) as Record<string, number>;

function holds(s: GameState, c?: Cond): boolean {
  if (!c) return true;
  if ('flag' in c) return !!s.flags[c.flag];
  if ('not' in c) return !holds(s, c.not);
  if ('all' in c) return c.all.every((q) => holds(s, q));
  if ('any' in c) return c.any.some((q) => holds(s, q));
  if ('var' in c) return (s.flags[c.var] ?? false) === c.eq;
  if ('item' in c) return (s.bag[c.item] ?? 0) > 0;
  if ('bonded' in c) return s.journal.bonded.includes(c.bonded);
  if ('night' in c) return isNight(s.clock) === c.night;
  if ('quest' in c) {
    const q = s.quests[c.quest];
    return !!q && (c.done === undefined || q.done === c.done) && (c.stage === undefined || q.stage === c.stage);
  }
  return false;
}

/** Runs what changes the journey. Every choice is the first one, unless `pick` says otherwise. Battles with a legend end as told. */
function run(s: GameState, cmds: Cmd[], end = 1, pick = 0): Cmd[] {
  const legends: Cmd[] = [];
  for (const c of cmds) {
    if ('if' in c) legends.push(...run(s, holds(s, c.if) ? c.then : c.else ?? [], end, pick));
    else if ('set' in c) s.flags[c.set] = c.value ?? true;
    else if ('unset' in c) delete s.flags[c.unset];
    else if ('choice' in c) s.flags[c.into] = pick;
    else if ('quest' in c) s.quests[c.quest] = { stage: c.stage ?? s.quests[c.quest].stage, done: c.done ?? false };
    else if ('legend' in c) {
      legends.push(c);
      s.flags[c.into] = end;
      if (end === 0) markBonded(s, c.legend);
    }
  }
  return legends;
}

const after = () => {
  const s = load('m5-story-done');
  for (const q of dueQuests(s)) s.quests[q] = { stage: 0, done: false };
  return s;
};
const lamp = lighthouseCrown.interacts!.find((i) => i.x === 8 && i.y === 5)!.script;
const at = (m: MapData, x: number, y: number) => m.interacts!.find((i) => i.x === x && i.y === y)!.script;
const lampTile = (s: GameState) => lighthouseCrown.objects!.filter((o) => o.x === 8 && o.y === 2 && holds(s, o.cond)).map((o) => o.tile);

describe('Phaross', () => {
  it('can only be asked after the story', () => {
    expect(run(load('m5-lantern-down'), lamp)).toEqual([]);
    expect(run(after(), lamp)).toMatchObject([{ legend: 'phaross', level: 50 }]);
    expect(run(after(), lamp, 1, 1)).toEqual([]);
  });

  it('can be asked again after a win, a loss or an escape, until it comes along', () => {
    const s = after();
    for (const end of [1, 2, 3]) {
      expect(run(s, lamp, end)).toHaveLength(1);
      expect(lampTile(s)).toEqual(['greatlamp_lit']);
    }
    expect(run(s, lamp, 0)).toHaveLength(1);
    expect(run(s, lamp)).toEqual([]);
    expect(lampTile(s)).toEqual(['greatlamp_flame']);
    expect(Object.keys(s.flags).filter((f) => /legend_result|crown_choice/.test(f))).toEqual([]);
  });
});

describe('The Deepest Tide', () => {
  const things: Array<[number, number]> = [[3, 8], [26, 8], [8, 18]];

  it('begins by itself after the story, and not before', () => {
    expect(dueQuests(load('m5-lantern-down'))).not.toContain('deep_tide');
    expect(dueQuests(load('m5-story-done')).concat(Object.keys(load('m5-story-done').quests))).toContain('deep_tide');
  });

  it('the stair is only there with the quest, and leads down whether or not Corvin was asked first', () => {
    const stair = sunkenStreets.triggers!.find((t) => t.y === 31)!;
    expect(holds(load('m5-lantern-down'), stair.cond)).toBe(false);
    for (const stage of [0, 1, 2, 3]) {
      const s = after();
      s.quests.deep_tide = { stage, done: false };
      expect(holds(s, stair.cond)).toBe(true);
      run(s, stair.script);
      expect(s.quests.deep_tide.stage).toBe(Math.max(2, stage));
    }
  });

  it.each([[[0, 1, 2]], [[2, 0, 1]], [[1, 2, 0]]])('the three things can be found in any order (%j)', (order: number[]) => {
    const s = after();
    s.quests.deep_tide = { stage: 2, done: false };
    for (const i of order) {
      expect(run(s, at(lowWell, 14, 6))).toEqual([]);
      run(s, at(lowWell, ...things[i]));
    }
    for (const end of [1, 2, 3]) expect(run(s, at(lowWell, 14, 6), end)).toMatchObject([{ legend: 'mournwell', level: 52 }]);
    expect(s.quests.deep_tide).toEqual({ stage: 3, done: false });
    expect(run(s, lowWell.npcs[0].script!, 0)).toHaveLength(1);
    expect(s.quests.deep_tide.done).toBe(true);
    expect(run(s, at(lowWell, 14, 6))).toEqual([]);
    expect(holds(s, lowWell.npcs[0].cond)).toBe(false);
  });

  it('everything in the well can be reached, before and after Mournwell rises', () => {
    for (const called of [false, true]) {
      const s = after();
      if (called) for (const f of ['well_key', 'well_bell', 'well_tin', 'well_called']) s.flags[f] = true;
      const b = buildMap(lowWell, tiles(lowWell), (c) => holds(s, c));
      if (called) b.solid[lowWell.npcs[0].y * b.w + lowWell.npcs[0].x] = 1;
      expect(b.solid[18 * b.w + 14]).toBeFalsy();
      const seen = reachable(b, 14, 18);
      const near = (x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen[(y + dy) * b.w + x + dx]);
      for (const p of [...lowWell.interacts!, ...lowWell.items!, ...(called ? lowWell.npcs : [])]) expect(near(p.x, p.y), `${p.x},${p.y}`).toBe(true);
    }
  });

  it('nobody who comes up by day is caught by the tide', () => {
    const { tx, ty } = lowWell.warps[0];
    const s = after();
    expect(tideIsLow(sunkenStreets, tiles(sunkenStreets), (c) => holds(s, c), tx, ty, false)).toBe(true);
    const b = buildMap(sunkenStreets, tiles(sunkenStreets), (c) => holds(s, c), true);
    const seen = reachable(b, tx, ty);
    expect(seen[1 * b.w + 24]).toBe(1);
    expect([4, 5].every((x) => seen[31 * b.w + x])).toBe(true);
  });
});

describe('the only ones of their kind', () => {
  it('cannot be released, and are the last two in a journal of 40', () => {
    const rare = SPECIES_LIST.filter((sp) => sp.rarity === 'legendary').map((sp) => sp.id);
    expect(rare).toEqual(['phaross', 'mournwell']);
    expect(SPECIES_LIST).toHaveLength(40);
    const s = after();
    for (const id of rare) {
      const g = createGlim(id, 50, new Rng(1));
      s.vault.push(g);
      expect(releaseBlock(s, g)).toBe('only');
    }
  });

  it('are hard to bond with, but a good lantern and a sleeping foe help', () => {
    for (const id of ['phaross', 'mournwell']) {
      const chance = (item: string) => bondChance({ hp: 10, maxHp: 200, catchRate: SPECIES[id].catchRate, lantern: lanternMultiplier(item), status: 'sleep', timing: 'good' });
      expect(chance('silver_lantern')).toBeGreaterThan(0.25);
      expect(chance('silver_lantern')).toBeLessThan(0.35);
      expect(chance('starglass_lantern')).toBeGreaterThan(0.45);
      expect(chance('starglass_lantern')).toBeLessThan(0.6);
    }
  });
});

describe('wild Glims after the story', () => {
  it('give more XP once they have grown, and only then', () => {
    const rates = (s: GameState, m: MapData) => m.spawns!.filter((r) => holds(s, r.cond)).map((r) => (r.later && holds(s, r.later.cond) ? r.later.xp : r.xp) ?? 1);
    const [before, now] = [load('m5-lantern-down'), after()];
    before.clock = now.clock = 23 * 60;
    for (const m of [causeway, sunkenStreets]) expect(new Set(rates(before, m))).toEqual(new Set([1]));
    expect(new Set(rates(now, causeway))).toEqual(new Set([GROWN_XP]));
    for (const r of sunkenStreets.spawns!) expect(r.xp ?? 1, r.species).toBe(r.levels[0] >= 45 ? GROWN_XP : 1);
  });

  it('never lift a Glim past the highest level', () => {
    const gained = (level: number, xpRate?: number) => {
      const mine = createGlim('hearthorn', level, new Rng(2));
      const foe = createGlim('kitefinch', 50, new Rng(3));
      foe.hp = 1;
      const xp = mine.xp;
      const party = (name: string, g: typeof mine): PartyRef => ({ name, glims: [g], controller: 'ai', ai: 'trainer' });
      const b = new Battle({ kind: 'wild', format: 'single', seed: 4, xpRate, player: party('P', mine), enemies: [party('Wild', foe)] });
      b.start();
      for (let i = 0; i < 60 && !b.result; i++) b.submitTurn(new Map());
      expect(b.result?.winner).toBe(0);
      return { xp: mine.xp - xp, level: mine.level };
    };
    const plain = gained(52).xp;
    expect(plain).toBeGreaterThan(0);
    expect(Math.abs(gained(52, 2).xp - 2 * plain)).toBeLessThanOrEqual(1);
    expect(gained(MAX_LEVEL, 2)).toEqual({ xp: 0, level: MAX_LEVEL });
  });

  const levels = (s: GameState, m: MapData) => m.spawns!.filter((r) => spawnsAt(r, s.clock) && holds(s, r.cond)).map((r) => (r.later && holds(s, r.later.cond) ? r.later.levels : r.levels));

  it('grow on the Sea Road at any hour, and in the Sunken Streets at night', () => {
    for (const hour of [8, 12, 19, 23]) {
      const [before, now] = [load('m5-lantern-down'), after()];
      before.clock = now.clock = hour * 60;
      expect(Math.max(...levels(before, causeway).flat())).toBeLessThan(45);
      expect(Math.min(...levels(now, causeway).flat())).toBeGreaterThanOrEqual(45);
      expect(Math.max(...levels(before, sunkenStreets).flat())).toBeLessThan(25);
      expect(Math.max(...levels(now, sunkenStreets).flat()) >= 45).toBe(isNight(now.clock));
    }
  });

  it('leave the journal pages as they were, and every Glim can still be found', () => {
    expect(glimsOf(sunkenStreets).sort()).toEqual(['lampret', 'mimicrate', 'riggle', 'scarfox', 'shroudsail', 'snailor', 'kitefinch'].sort());
    expect(placesOf('conchord').map((p) => p.name)).not.toContain('The Sunken Streets');
    const s = after();
    for (const { map } of AREA_LIST) for (const id of glimsOf(MAPS[map])) {
      const found = [8, 12, 19, 23].some((h) => {
        s.clock = h * 60;
        return MAPS[map].spawns!.some((r) => r.species === id && spawnsAt(r, s.clock) && holds(s, r.cond));
      });
      expect(found, `${id} in ${map}`).toBe(true);
    }
  });
});
