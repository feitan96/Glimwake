// The travel map: markers, Waylamps, and saves from before either existed.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import { lampFlag, PLACE_LIST, PLACES } from '../src/data/places';
import { QUEST_LIST } from '../src/data/quests';
import type { Cond } from '../src/data/mapSchema';
import { npcNow } from '../src/engine/daytime';
import { buildMap, reachable } from '../src/engine/mapgrid';
import { deserialize, serialize } from '../src/engine/save';
import { newGameState, type Facing } from '../src/engine/state';
import { arrivalAt, fillTravelMap, isFound, isLit, markFound, nextPlace, placeOf, questPlace, travelBlock } from '../src/engine/travel';

const namesOf = (tileset: string) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', `${tileset}.json`), 'utf8')) as Record<string, number>;
const load = (name: string) => deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', `${name}.json`), 'utf8'));
const lamps = PLACE_LIST.filter((p) => p.lamp);

describe('the travel map', () => {
  it('has a marker for every outdoor map, and a Waylamp in every town', () => {
    expect(PLACE_LIST.map((p) => p.map).sort()).toEqual(Object.values(MAPS).filter((m) => !m.indoor).map((m) => m.id).sort());
    for (const p of PLACE_LIST) expect(!!p.lamp, p.map).toBe(p.kind === 'town');
    for (const m of Object.values(MAPS)) expect(placeOf(m.id), m.id).toBeDefined();
    expect(placeOf('market_inn')!.map).toBe('drowned_market');
    expect(placeOf('sunken_streets')!.map).toBe('sunken_streets');
  });

  for (const p of lamps) {
    it(`${p.map}: the lamp can be touched, blocks nobody, and you arrive on free ground`, () => {
      const m = MAPS[p.map];
      const at = arrivalAt(p.map);
      const { x, y } = p.lamp!;
      for (const lit of [false, true]) {
        const check = (c: Cond): boolean => ('flag' in c ? lit && c.flag === lampFlag(p.map) : 'not' in c ? !check(c.not) : false);
        const b = buildMap(m, namesOf(m.tileset), check);
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) expect(b.solid[(y + dy) * b.w + x + dx]).toBe(1);
        const seen = reachable(b, at.x, at.y);
        expect(m.warps.every((w) => seen[w.y * b.w + w.x])).toBe(true);
      }
      for (const n of m.npcs) for (const night of [false, true]) {
        const now = npcNow(n, night);
        if (!now) continue;
        expect([now.x, now.y], n.id).not.toEqual([at.x, at.y]);
        expect(now.x >= x && now.x <= x + 1 && now.y >= y && now.y <= y + 1, n.id).toBe(false);
      }
      expect(m.triggers?.some((t) => at.x >= t.x && at.x < t.x + (t.w ?? 1) && at.y >= t.y && at.y < t.y + (t.h ?? 1)) ?? false).toBe(false);
    });
  }

  it('travels only to lit Waylamps, and only from outdoors', () => {
    const s = newGameState('Wren', 0);
    expect(travelBlock(s, 'wickham', false)).toBe('dark');
    s.flags[lampFlag('wickham')] = true;
    expect(travelBlock(s, 'wickham', false)).toBeNull();
    expect(travelBlock(s, 'wickham', true)).toBe('indoors');
    expect(travelBlock(s, 'mossback', false)).toBe('no_lamp');
    expect(travelBlock(s, 'cindermouth', false)).toBe('dark');
  });

  it('can move the cursor to every found place, from any other', () => {
    for (let n = 1; n <= PLACE_LIST.length; n++) {
      const found = PLACE_LIST.slice(0, n);
      for (const start of found) {
        const seen = new Set([start]);
        for (const p of seen) for (const dir of ['up', 'down', 'left', 'right'] as Facing[]) seen.add(nextPlace(p, dir, found));
        expect(seen.size, start.map).toBe(n);
      }
    }
  });

  it('knows where every step of every quest leads', () => {
    for (const q of QUEST_LIST) {
      expect(q.at.length, q.id).toBe(q.stages.length);
      for (const map of q.at) expect(PLACES[map], `${q.id}: ${map}`).toBeDefined();
    }
    const s = newGameState('Wren', 0);
    expect(questPlace(s)).toBeNull();
    s.quests.main = { stage: 1, done: false };
    expect(questPlace(s)).toBe('mossback');
  });

  it('starts empty in a new game, and walking past a lamp does not light it', () => {
    const s = newGameState('Wren', 0);
    expect(PLACE_LIST.some((p) => isFound(s, p.map))).toBe(false);
    markFound(s, 'bree_house');
    const back = deserialize(serialize(s));
    expect(isFound(back, 'wickham')).toBe(true);
    expect(isLit(back, 'wickham')).toBe(false);
  });

  it('fills in saves from before the map', () => {
    const known = (name: string) => PLACE_LIST.filter((p) => isFound(load(name), p.map)).map((p) => p.map);
    expect(known('m2-mid-chapter1')).toEqual(['wickham', 'mossback']);
    expect(known('m2-chapter1-done')).toEqual(['wickham', 'mossback']); // Act 2 begins by itself, so it proves nothing
    expect(known('m3-chapter2-done')).toEqual(['wickham', 'mossback', 'cindermouth', 'cinder_depths']);
    const s = load('m3-chapter2-done');
    expect([isLit(s, 'wickham'), isLit(s, 'cindermouth'), isLit(s, 'drowned_market')]).toEqual([true, true, false]);

    const old = load('m3-chapter2-done');
    delete old.flags.travel_map;
    old.flags.met_ysolde = true;
    fillTravelMap(old);
    expect(isLit(old, 'drowned_market')).toBe(true);
    expect(isFound(old, 'sunken_streets')).toBe(false);
  });
});
