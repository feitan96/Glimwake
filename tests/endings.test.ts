// The end of the story: the choice counts once, the epilogues change nothing, and everybody is where they should be.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import { EPILOGUES, theChoice, whatIf } from '../src/data/maps/theEnding';
import { lighthouseCrown } from '../src/data/maps/theCrown';
import type { Cmd, Cond, EndingId, MapData } from '../src/data/mapSchema';
import { SONGS } from '../src/data/music';
import { npcNow } from '../src/engine/daytime';
import { buildMap, reachable } from '../src/engine/mapgrid';
import { deserialize } from '../src/engine/save';
import { isNight, type GameState } from '../src/engine/state';

const load = () => deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', 'm5-lantern-down.json'), 'utf8'));
const ENDS = ['relit', 'chosen'] as const satisfies readonly EndingId[];
const tiles = (m: MapData) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', `${m.tileset}.json`), 'utf8')) as Record<string, number>;

function holds(s: GameState, c?: Cond): boolean {
  if (!c) return true;
  if ('flag' in c) return !!s.flags[c.flag];
  if ('not' in c) return !holds(s, c.not);
  if ('all' in c) return c.all.every((q) => holds(s, q));
  if ('any' in c) return c.any.some((q) => holds(s, q));
  if ('var' in c) return (s.flags[c.var] ?? false) === c.eq;
  if ('item' in c) return (s.bag[c.item] ?? 0) > 0;
  if ('night' in c) return isNight(s.clock) === c.night;
  if ('quest' in c) {
    const q = s.quests[c.quest];
    return !!q && (c.done === undefined || q.done === c.done) && (c.stage === undefined || q.stage === c.stage);
  }
  return false;
}

/** Runs what changes the journey, and lists the epilogues, cards and saves in order. */
function run(s: GameState, cmds: Cmd[], picks: number[], log: string[] = []): string[] {
  for (const c of cmds) {
    if ('if' in c) run(s, holds(s, c.if) ? c.then : c.else ?? [], picks, log);
    else if ('set' in c) s.flags[c.set] = c.value ?? true;
    else if ('unset' in c) delete s.flags[c.unset];
    else if ('choice' in c) s.flags[c.into] = picks.shift()!;
    else if ('quest' in c) s.quests[c.quest] = { stage: c.stage ?? s.quests[c.quest].stage, done: c.done ?? false };
    else if ('watch' in c) log.push(`watch ${c.watch}`);
    else if ('theEnd' in c) log.push(`card ${c.theEnd}`);
    else if ('autosave' in c) log.push('save');
    else if ('warp' in c) log.push(c.warp);
  }
  return log;
}

const ended = (id: EndingId) => {
  const s = load();
  run(s, theChoice, [0, ENDS.indexOf(id), 0]);
  return s;
};
const people = (s: GameState, m: MapData, night: boolean) => m.npcs.filter((n) => holds(s, n.cond)).flatMap((n) => npcNow(n, night) ?? []);

describe('the choice at the lamp', () => {
  it.each(ENDS)('%s: counts once, is saved before the epilogue, and leads to Wickham', (id) => {
    const s = load();
    const log = run(s, theChoice, [0, ENDS.indexOf(id), 0]);
    expect(ENDS.filter((e) => s.flags[`ending_${e}`])).toEqual([id]);
    expect(s.flags.chapter6).toBe(true);
    expect(s.quests.light.done).toBe(true);
    expect(s.flags.ending_choice).toBeUndefined();
    expect(log).toEqual(['save', `watch ${id}`, `card ${id}`, 'wickham', 'save']);
  });

  it.each([[[1]], [[0, 2]], [[0, 0, 1]], [[0, 1, 1]]])('"not yet" changes nothing (answers %j)', (picks) => {
    const s = load();
    expect(run(s, theChoice, [...picks])).toEqual([]);
    expect(s).toEqual(load());
  });
});

describe('the epilogues', () => {
  /** Commands that only show something. An epilogue may use no others. */
  const HARMLESS = ['say', 'show', 'hide', 'face', 'emote', 'move', 'wait', 'sfx'];
  it.each(ENDS)('%s: only shows things, with people who are really there', (id) => {
    const s = ended(id);
    for (const { map, x, y, hour, script } of EPILOGUES[id]) {
      const m = MAPS[map];
      const night = isNight(hour * 60);
      const b = buildMap(m, tiles(m), (c) => holds({ ...s, clock: hour * 60 }, c));
      const at = new Map(people(s, m, night).map((n) => [n.id, `${n.x},${n.y}`]));
      const seen = (n: string) => Math.abs(Number(n.split(',')[0]) - x) < 14 && Math.abs(Number(n.split(',')[1]) - y) < 8;
      for (const c of script) {
        expect(Object.keys(c).filter((k) => HARMLESS.includes(k)), `${map}: ${JSON.stringify(c)}`).toHaveLength(1);
        if ('show' in c) {
          const n = m.npcs.find((q) => q.id === c.show)!;
          expect([...at.values()], `${n.id} on somebody else`).not.toContain(`${n.x},${n.y}`);
          expect(b.solid[n.y * b.w + n.x], `${n.id} in a wall`).toBeFalsy();
          const twin = people(s, m, night).find((q) => q.id !== n.id && !!q.sprite && q.sprite === n.sprite);
          expect(!!twin && seen(`${twin.x},${twin.y}`), `${n.id} is there twice`).toBe(false);
          at.set(n.id, `${n.x},${n.y}`);
        }
        for (const k of ['face', 'emote', 'move'] as const) if (k in c) {
          const who = (c as Record<string, string>)[k];
          expect(at.has(who), `${map}: ${who}`).toBe(true);
          expect(seen(at.get(who)!), `${map}: ${who} is out of view`).toBe(true);
        }
      }
    }
    expect(SONGS.epilogue).toBeDefined();
  });

  it.each(ENDS)('the echo at the crown shows either one and changes nothing (%s)', (id) => {
    const other = ENDS.find((e) => e !== id)!;
    for (const [pick, shown] of [[0, [`watch ${other}`, 'lighthouse_crown']], [1, [`watch ${id}`, 'lighthouse_crown']], [2, []]] as const) {
      const s = ended(id);
      expect(run(s, whatIf.script!, [pick])).toEqual(shown);
      expect(s).toEqual(ended(id));
    }
  });
});

describe('after the story', () => {
  const home = ['orlo', 'rowan', 'tamsin', 'phaross'];
  const where = (s: GameState, night: boolean) => Object.values(MAPS).flatMap((m) => people(s, m, night).filter((n) => home.includes(n.sprite ?? n.glim ?? '')).map((n) => `${m.id}: ${n.id}`)).sort();

  it('Orlo, Rowan and Tamsin are home, each in one place, by day and by night', () => {
    for (const night of [false, true]) expect(where(ended('relit'), night)).toEqual(['lamp_house: orlo', 'wickham: rowanDock', 'wickham: tamsinDock']);
  });

  it('nobody has moved before the light burns again', () => {
    expect(where(load(), false)).toEqual(['lighthouse_3: rowanHome', 'lighthouse_3: tamsinHome', 'lighthouse_crown: orloAfter', 'lighthouse_crown: pharossAfter']);
  });

  it.each([['wickham', 20, 22], ['lamp_house', 9, 7], ['lighthouse_crown', 8, 10]] as const)('everybody in %s can be reached', (id, x, y) => {
    const m = MAPS[id];
    for (const night of [false, true]) {
      const s = { ...ended('chosen'), clock: night ? 0 : 720 };
      const b = buildMap(m, tiles(m), (c) => holds(s, c));
      const there = people(s, m, night);
      for (const n of there) b.solid[n.y * b.w + n.x] = 1;
      expect(b.solid[y * b.w + x], 'the start is free').toBeFalsy();
      const seen = reachable(b, x, y);
      for (const n of there) expect([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen[(n.y + dy) * b.w + n.x + dx]), `${n.id}, night ${night}`).toBe(true);
      if (id === 'wickham') for (const w of m.warps) expect(seen[w.y * b.w + w.x] || seen[(w.y + 1) * b.w + w.x], `way out ${w.x},${w.y}`).toBeTruthy();
    }
  });

  it('the great lamp burns', () => {
    const lamps = (s: GameState) => lighthouseCrown.objects!.filter((o) => /^greatlamp_?(lit|asleep)?$/.test(o.tile) && holds(s, o.cond)).map((o) => o.tile);
    expect(lamps(load())).toEqual(['greatlamp']);
    expect(lamps(ended('chosen'))).toEqual(['greatlamp_lit']);
  });
});
