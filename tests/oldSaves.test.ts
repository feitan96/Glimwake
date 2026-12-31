// Real saves: two from the finished Milestone 2 build, one from the end of Chapter 2. They must keep loading and moving forward.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AREA_LIST } from '../src/data/areas';
import { MAPS } from '../src/data/maps';
import type { Cmd, Cond } from '../src/data/mapSchema';
import { SPECIES } from '../src/data/species';
import { createGlim, xpForLevel } from '../src/engine/glim';
import { areaProgress, claimAreas, glimsOf } from '../src/engine/journal';
import { buildMap, reachable } from '../src/engine/mapgrid';
import { evolutionTarget, evolve, formAtLevel, gainXp } from '../src/engine/progression';
import { currentQuest, dueQuests } from '../src/engine/quests';
import { Rng } from '../src/engine/rng';
import { deserialize, serialize } from '../src/engine/save';
import { markBonded, type GameState } from '../src/engine/state';

const load = (name: string) => deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', `${name}.json`), 'utf8'));

describe('older saves', () => {
  for (const name of ['m2-mid-chapter1', 'm2-chapter1-done', 'm3-chapter2-done', 'm3-chapter3-done', 'm4-chapter4-done', 'm4-chapter5-done', 'm5-door-barred', 'm5-rowan-stairs', 'm5-under-the-hatch', 'm5-lantern-down', 'm5-story-done'])
    it(`${name} loads and survives another save`, () => {
      const s = load(name);
      expect(MAPS[s.pos.map]).toBeDefined();
      expect(MAPS[s.lastHeal.map]).toBeDefined();
      expect(s.party.length).toBeGreaterThan(1);
      expect(deserialize(serialize(s))).toEqual(s);
    });

  it('from before Brannoc offered his light get none, and keep the rest of their Vigil', () => {
    const s = load('m4-chapter5-done');
    s.vigil.stars.cindermouth_1 = 2;
    const { losses, helped, ...before } = s.vigil;
    expect([losses, helped]).toEqual([{}, []]);
    const old = deserialize(serialize({ ...s, vigil: before } as GameState));
    expect(old.vigil).toEqual(s.vigil);
  });

  it('stand where the names say in the story', () => {
    expect(load('m2-mid-chapter1').flags.chapter1).toBeUndefined();
    const done = load('m2-chapter1-done');
    expect(done.flags.chapter1).toBe(true);
    expect(done.quests.main.done).toBe(true);
    const next = load('m3-chapter2-done');
    expect(next.flags.chapter2).toBe(true);
    expect(next.quests.embers.done).toBe(true);
    expect(next.bag.ferry_ticket).toBe(1);
  });

  it('keep a full journal page full, and paid only once', () => {
    const s = load('m2-chapter1-done');
    const area = AREA_LIST.find((a) => a.map === 'mossback')!;
    // The Glims that filled this page in Milestone 2.
    const m2 = ['filamite', 'cocoil', 'rivetoad', 'puffkin', 'kitefinch', 'scarfox', 'buzzbat'];
    expect(glimsOf(MAPS.mossback)).toEqual(m2);
    for (const id of m2) markBonded(s, id);
    s.flags.area_done_mossback = true;
    expect(areaProgress(s, area)).toEqual({ bonded: m2.length, total: m2.length, rewarded: true });
    expect(claimAreas(s).map((a) => a.map)).not.toContain('mossback');
  });

  it('find the Cinder Road blocked until Chapter 1 is done, and open after', () => {
    const names = JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', 'mossback.json'), 'utf8')) as Record<string, number>;
    const roadOpen = (name: string) => {
      const { flags } = load(name);
      const check = (c: Cond): boolean => ('flag' in c ? !!flags[c.flag] : 'not' in c ? !check(c.not) : false);
      const built = buildMap(MAPS.mossback, names, check);
      return reachable(built, 6, 38)[40] === 1;
    };
    expect(roadOpen('m2-mid-chapter1')).toBe(false);
    expect(roadOpen('m2-chapter1-done')).toBe(true);
    expect(MAPS.mossback.warps.filter((w) => w.to === 'cindermouth').map((w) => [w.x, w.y])).toEqual([[40, 0], [41, 0]]);
  });

  /** Runs a script the way the game does, choosing the first option, and says where it leads. */
  const sail = (cmds: Cmd[], s: GameState): string | null => {
    const check = (c: Cond): boolean => ('item' in c ? !!s.bag[c.item] : 'flag' in c ? !!s.flags[c.flag] : 'var' in c ? s.flags[c.var] === c.eq : false);
    for (const c of cmds) {
      if ('warp' in c) return c.warp;
      if ('choice' in c) s.flags[c.into] = 0;
      if ('if' in c) {
        const to = sail((check(c.if) ? c.then : c.else) ?? [], s);
        if (to) return to;
      }
    }
    return null;
  };

  it('can sail to the Drowned Market and back only with a ticket', () => {
    const skipper = (map: string) => MAPS[map].npcs.find((n) => n.id === 'juno')!.script!;
    expect(sail(skipper('wickham'), load('m2-mid-chapter1'))).toBeNull();
    expect(sail(skipper('wickham'), load('m2-chapter1-done'))).toBeNull();
    expect(sail(skipper('wickham'), load('m3-chapter2-done'))).toBe('drowned_market');
    // Nobody is ever stuck on the far side, whatever is in their Bag.
    expect(sail(skipper('drowned_market'), load('m2-mid-chapter1'))).toBe('wickham');
  });

  it('can ride the sky-lift to Galehook once Chapter 3 is done, and always ride back', () => {
    const keeper = (map: string) => MAPS[map].npcs.find((n) => n.id === 'wim')!.script!;
    expect(sail(keeper('drowned_market'), load('m2-chapter1-done'))).toBeNull();
    expect(sail(keeper('drowned_market'), load('m3-chapter2-done'))).toBeNull();
    expect(sail(keeper('drowned_market'), load('m3-chapter3-done'))).toBe('galehook');
    expect(sail(keeper('galehook'), load('m2-mid-chapter1'))).toBe('drowned_market');
  });

  it('find the pass to Palefrost shut until Chapter 4 is done and the snow is dug out', () => {
    const names = JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', 'galehook.json'), 'utf8')) as Record<string, number>;
    const cliffs = MAPS.galehook_cliffs;
    const open = (s: GameState) => {
      const check = (c: Cond): boolean => ('flag' in c ? !!s.flags[c.flag] : 'not' in c ? !check(c.not) : 'all' in c ? c.all.every(check) : false);
      const seen = reachable(buildMap(cliffs, names, check), 28, 3);
      return cliffs.warps.filter((w) => w.to === 'palefrost').map((w) => seen[w.y * cliffs.rows[0].length + w.x] === 1);
    };
    expect(open(load('m3-chapter3-done'))).toEqual([false, false]);
    const s = load('m4-chapter4-done');
    expect(open(s)).toEqual([false, false]);
    // The snow gives way at the first knock.
    const dig = (cmds: Cmd[]): void => cmds.forEach((c) => { if ('if' in c) dig('flag' in c.if && s.flags[c.if.flag] ? c.then : c.else ?? []); else if ('set' in c) s.flags[c.set] = true; });
    dig(cliffs.interacts!.find((i) => i.x === 29 && i.y === 1)!.script);
    expect(open(s)).toEqual([true, true]);
  });

  it('get the ropes to the Snowfields opened by saying hello to Birk, by day or night', () => {
    const town = MAPS.palefrost;
    const names = JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', 'palefrost.json'), 'utf8')) as Record<string, number>;
    const s = load('m4-chapter4-done');
    const check = (c: Cond): boolean => ('flag' in c ? !!s.flags[c.flag] : 'not' in c ? !check(c.not) : 'all' in c ? c.all.every(check) : false);
    const open = () => {
      const seen = reachable(buildMap(town, names, check), 21, 38);
      return town.warps.filter((w) => w.to === 'snowfields').map((w) => seen[w.y * town.rows[0].length + w.x] === 1);
    };
    expect(open()).toEqual([false, false]);
    const talk = (cmds: Cmd[]): void => cmds.forEach((c) => { if ('if' in c) talk(check(c.if) ? c.then : c.else ?? []); else if ('set' in c) s.flags[c.set] = true; });
    talk(town.npcs.find((n) => n.id === 'birk')!.script!);
    expect(open()).toEqual([true, true]);
  });

  it('begin Act 2 once Chapter 1 is done, and only once', () => {
    expect(dueQuests(load('m2-mid-chapter1'))).toEqual([]);
    const s = load('m2-chapter1-done');
    expect(dueQuests(s)).toEqual(['embers']);
    s.quests.embers = { stage: 0, done: false };
    expect(dueQuests(s)).toEqual([]);
    s.quests.embers = { stage: 3, done: true };
    expect(dueQuests(s)).not.toContain('embers');
  });

  /** Begins every quest that is due, as entering a map does. */
  const begin = (s: GameState): string[] => {
    const due = dueQuests(s);
    for (const q of due) s.quests[q] = { stage: 0, done: false };
    return due;
  };

  it('begin Act 3 with the ticket they already have, and the Vigil beside it', () => {
    expect(dueQuests(load('m2-chapter1-done'))).not.toContain('low_tide');
    const s = load('m3-chapter2-done');
    expect(begin(s)).toEqual(['low_tide', 'first_vigil']);
    expect(currentQuest(s)?.quest.id).toBe('low_tide');
    expect(dueQuests(s)).toEqual([]);
    const done = load('m3-chapter3-done');
    expect(done.flags.chapter3).toBe(true);
    expect(begin(done)).toEqual(['wind', 'first_vigil']); // and so begins Act 4
    expect(currentQuest(done)?.quest.id).toBe('wind');
    expect(dueQuests(done)).toEqual([]);
  });

  it('hold the first Vigil before Act 3 if they have no ticket yet', () => {
    const s = load('m3-chapter2-done');
    delete s.bag.ferry_ticket;
    expect(begin(s)).toEqual(['first_vigil']);
    expect(sail(MAPS.wickham.npcs.find((n) => n.id === 'juno')!.script!, s)).toBeNull();
    s.quests.first_vigil.done = true;
    expect(begin(s)).toEqual(['low_tide']);
  });

  it('begin Act 5 once Chapter 4 is done', () => {
    const s = load('m4-chapter4-done');
    expect(begin(s)).toEqual(['snow', 'first_vigil']);
    expect(currentQuest(s)?.quest.id).toBe('snow');
    expect(dueQuests(s)).toEqual([]);
  });

  it('begin Act 6 once Chapter 5 is done, and get the rope to the sea taken down by Birk', () => {
    const s = load('m4-chapter5-done');
    expect(begin(s)).toEqual(['light', 'first_vigil']);
    expect(currentQuest(s)?.quest.id).toBe('light');
    const names = JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', 'palefrost.json'), 'utf8')) as Record<string, number>;
    const town = MAPS.palefrost;
    const check = (c: Cond): boolean => {
      if ('flag' in c) return !!s.flags[c.flag];
      if ('not' in c) return !check(c.not);
      if ('all' in c) return c.all.every(check);
      if ('any' in c) return c.any.some(check);
      if (!('quest' in c)) return false;
      const q = s.quests[c.quest];
      return !!q && (c.stage === undefined || q.stage === c.stage) && (c.done === undefined || q.done === c.done);
    };
    const run = (cmds: Cmd[]): void => cmds.forEach((c) => {
      if ('if' in c) run(check(c.if) ? c.then : c.else ?? []);
      else if ('set' in c) s.flags[c.set] = true;
      else if ('quest' in c) s.quests[c.quest] = { stage: c.stage ?? s.quests[c.quest].stage, done: !!c.done };
    });
    const birk = town.npcs.find((n) => n.id === 'birk')!.script!;
    const open = () => {
      const seen = reachable(buildMap(town, names, check), 21, 38);
      return town.warps.filter((w) => w.to === 'causeway').map((w) => seen[w.y * town.rows[0].length + w.x] === 1);
    };
    run(birk);
    expect(open()).toEqual([false, false]); // he has nothing to say about Orlo until the letter is read
    expect(MAPS.lamp_house.npcs.filter((n) => n.id === 'orlo' && check(n.cond!))).toEqual([]);
    run(MAPS.lamp_house.interacts!.find((i) => i.x === 11 && i.y === 4)!.script);
    expect(s.quests.light).toEqual({ stage: 1, done: false });
    run(birk);
    expect(open()).toEqual([true, true]);
    expect(s.quests.light).toEqual({ stage: 2, done: false });
  });

  it('meet Tamsin with a starter grown to its level', () => {
    for (const [first, second] of [['cindle', 'wickhound'], ['corkle', 'dispatter'], ['pressprig', 'thornquill']]) {
      expect(formAtLevel(first, 5)).toBe(first);
      expect(formAtLevel(first, 11)).toBe(first);
      expect(formAtLevel(first, 19)).toBe(second);
    }
    expect(formAtLevel('teakit', 40)).toBe('teakit'); // needs an item
  });

  it('evolve by item only with the right Glim and the right item', () => {
    const [kit, toad] = [createGlim('teakit', 12, new Rng(1)), createGlim('rivetoad', 12, new Rng(1))];
    const using = (item?: string) => ({ area: 'cindermouth', time: 'day' as const, item });
    expect(evolutionTarget(kit, using('hearth_coal'))).toBe('samovarr');
    expect(evolutionTarget(kit, using())).toBeNull();
    expect(evolutionTarget(kit, using('salve'))).toBeNull();
    expect(evolutionTarget(toad, using('hearth_coal'))).toBeNull();
  });

  it('grow a Snailor and a Shroudsail with the two new items', () => {
    const using = (item?: string) => ({ area: 'sunken_streets', time: 'night' as const, item });
    const [snail, ghost] = [createGlim('snailor', 16, new Rng(1)), createGlim('shroudsail', 22, new Rng(1))];
    expect(evolutionTarget(snail, using('song_shell'))).toBe('conchord');
    expect(evolutionTarget(ghost, using('old_compass'))).toBe('figurehaunt');
    expect(evolutionTarget(snail, using('old_compass'))).toBeNull();
    expect(evolutionTarget(ghost, using())).toBeNull();
    expect(formAtLevel('riggle', 17)).toBe('riggle');
    expect(formAtLevel('riggle', 18)).toBe('shroudsail');
  });

  it('keep the Wickham journal page as it was, though Riggle now visits', () => {
    expect(MAPS.wickham.spawns!.find((s) => s.species === 'riggle')).toMatchObject({ visitor: true, time: ['night'], cond: { flag: 'chapter1' } });
    expect(glimsOf(MAPS.wickham)).not.toContain('riggle');
  });

  it('let a Glim already past its new evolution level evolve at the next level-up', () => {
    for (const [from, into, level] of [['puffkin', 'toadstoic', 20], ['rivetoad', 'bellowtoad', 20], ['cocoil', 'porchmoth', 25], ['mimicrate', 'cargolem', 30]] as const) {
      const g = createGlim(from, level, new Rng(1));
      expect(gainXp(g, xpForLevel(level + 1) - g.xp).levelsGained).toEqual([level + 1]);
      expect(evolutionTarget(g, { area: 'mossback', time: 'day' })).toBe(into);
      const moves = [...g.moves];
      evolve(g, into, SPECIES);
      expect(g.moves).toEqual(moves);
    }
  });
});
