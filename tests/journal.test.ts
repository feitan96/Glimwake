import { describe, expect, it } from 'vitest';
import { AREA_LIST } from '../src/data/areas';
import { ITEMS } from '../src/data/items';
import { MAPS } from '../src/data/maps';
import type { SpawnRule } from '../src/data/mapSchema';
import type { QuestData } from '../src/data/quests';
import { areaProgress, claimAreas, glimsOf, glimTimes, groupedPlaces, placesOf, timesText } from '../src/engine/journal';
import { currentQuest } from '../src/engine/quests';
import { deserialize, serialize } from '../src/engine/save';
import { markBonded, newGameState, type TimeOfDay } from '../src/engine/state';

const rule = (species: string, weight: number, time?: TimeOfDay[]): SpawnRule => ({ species, weight, time, habitat: ['grass'], levels: [3, 5] });
const when = (...rules: SpawnRule[]) => timesText(glimTimes(rules, 'a')!);

describe('when a Glim appears', () => {
  it('says it in plain words', () => {
    expect(when(rule('a', 5))).toBe('Any time');
    expect(when(rule('a', 5, ['night']))).toBe('At night');
    expect(when(rule('a', 5, ['morning', 'day']))).toBe('In the morning and by day');
    expect(when(rule('a', 5), rule('a', 5, ['evening']))).toBe('Any time, mostly in the evening');
    expect(when(rule('a', 5, ['morning', 'day']), rule('a', 9, ['evening']))).toBe('Not at night, mostly in the evening');
  });

  it('is null where the Glim does not live', () => {
    expect(glimTimes([rule('b', 5)], 'a')).toBeNull();
  });

  it('finds every wild Glim somewhere', () => {
    for (const m of Object.values(MAPS)) for (const id of glimsOf(m)) expect(placesOf(id).map((p) => p.name)).toContain(m.name);
  });
});

describe('finishing an area', () => {
  it('has a page with a real gift for every map with wild Glims', () => {
    expect(AREA_LIST.map((a) => a.map).sort()).toEqual(Object.values(MAPS).filter((m) => m.spawns?.some((r) => !r.visitor)).map((m) => m.id).sort());
    for (const a of AREA_LIST) expect(ITEMS[a.reward.item], a.map).toBeDefined();
  });

  it('pays the gift once, and only for a full page', () => {
    const s = newGameState('Wren', 0);
    const [a] = AREA_LIST;
    const glims = glimsOf(MAPS[a.map]);
    glims.slice(1).forEach((id) => markBonded(s, id));
    expect(claimAreas(s)).toEqual([]);
    expect(areaProgress(s, a)).toEqual({ bonded: glims.length - 1, total: glims.length, rewarded: false });
    markBonded(s, glims[0]);
    expect(claimAreas(s)).toEqual([a]);
    expect(s.bag[a.reward.item]).toBe(a.reward.n);
    expect(claimAreas(s)).toEqual([]);
    expect(s.bag[a.reward.item]).toBe(a.reward.n);
    expect(areaProgress(s, a).rewarded).toBe(true);
  });
});

describe('visiting Glims', () => {
  it('show where they live but do not count toward the area page', () => {
    const map = { ...MAPS.mossback, spawns: [rule('puffkin', 5), { ...rule('toadstoic', 5, ['night']), visitor: true }] };
    expect(glimsOf(map)).toEqual(['puffkin']);
    expect(placesOf('toadstoic', [map])).toEqual([{ name: map.name, when: 'At night', brief: 'At night' }]);
    expect(placesOf('scarfox').map((p) => p.brief)).toContain('Mostly in the evening');
    const at = (name: string, brief: string) => ({ name, when: brief, brief });
    expect(groupedPlaces([at('A', 'By day'), at('B', 'At night'), at('C', 'By day')])).toEqual([{ names: 'A, C', brief: 'By day' }, { names: 'B', brief: 'At night' }]);
  });
  it('still count where another rule makes them residents', () => {
    expect(glimsOf({ ...MAPS.mossback, spawns: [rule('puffkin', 5), { ...rule('puffkin', 5), visitor: true }] })).toEqual(['puffkin']);
  });
});

describe('the followed quest', () => {
  const quest = (id: string): QuestData => ({ id, name: id, kind: 'side', area: '', at: ['wickham', 'wickham'], stages: [`${id}0`, `${id}1`], doneText: '' });
  const list = [quest('a'), quest('b')];

  it('is the pinned one while open, then the first open one', () => {
    const s = newGameState('Wren', 0);
    s.pinned = 'b';
    expect(currentQuest(s, list)).toBeNull();
    s.quests = { a: { stage: 0, done: false }, b: { stage: 1, done: false } };
    expect(currentQuest(s, list)?.objective).toBe('b1');
    s.quests.b.done = true;
    expect(currentQuest(s, list)?.objective).toBe('a0');
  });

  it('is unset in saves from before pinning', () => {
    const old: Partial<ReturnType<typeof newGameState>> = newGameState('Wren', 0);
    delete old.pinned;
    expect(deserialize(serialize(old as ReturnType<typeof newGameState>)).pinned).toBeNull();
  });
});
