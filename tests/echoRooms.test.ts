// The echoes show how each of their rooms is solved, so what they show has to be right.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { echoRooms, SKATED } from '../src/data/maps/echoRooms';
import { snowfields } from '../src/data/maps/snowfields';
import { lastEcho } from '../src/data/maps/theSnow';
import type { Cmd, Cond } from '../src/data/mapSchema';
import { slidePath } from '../src/engine/ice';
import { buildMap } from '../src/engine/mapgrid';
import type { Facing } from '../src/engine/state';

type Quests = Record<string, { stage: number; done: boolean }>;
interface World { flags: Record<string, unknown>; quests: Quests }

function holds(w: World, c: Cond): boolean {
  if ('flag' in c) return !!w.flags[c.flag];
  if ('not' in c) return !holds(w, c.not);
  if ('all' in c) return c.all.every((q) => holds(w, q));
  if ('any' in c) return c.any.some((q) => holds(w, q));
  if ('var' in c) return w.flags[c.var] === c.eq;
  if ('quest' in c) {
    const q = w.quests[c.quest];
    return !!q && (c.done === undefined || q.done === c.done) && (c.stage === undefined || q.stage === c.stage);
  }
  return false;
}

/** Runs the parts of a script that change something. `pick` answers every choice. */
function run(w: World, cmds: Cmd[], pick = 0): void {
  for (const c of cmds) {
    if ('if' in c) run(w, holds(w, c.if) ? c.then : c.else ?? [], pick);
    else if ('set' in c) w.flags[c.set] = true;
    else if ('unset' in c) delete w.flags[c.unset];
    else if ('choice' in c) w.flags[c.into] = pick;
    else if ('quest' in c) w.quests[c.quest] = { stage: c.stage ?? w.quests[c.quest]?.stage ?? 0, done: c.done ?? false };
  }
}

const fresh = (stage = 2): World => ({ flags: {}, quests: { fourth_note: { stage, done: false } } });
const at = (x: number, y: number) => echoRooms.interacts!.find((i) => i.x === x && i.y === y)!.script;
const [RED, WHITE, BLUE] = [at(8, 21), at(3, 21), at(5, 27)];

describe('the humming door', () => {
  const door = snowfields.interacts!.find((i) => i.x === 23 && i.y === 5)!.script;
  it('begins the quest, waits for the tune, and opens only for the low note', () => {
    const w: World = { flags: {}, quests: {} };
    run(w, door, 2);
    expect(w.quests.fourth_note.stage).toBe(0);
    run(w, door, 2);
    expect(w.flags.echo_open).toBeUndefined();
    w.quests.fourth_note.stage = 1;
    for (const wrong of [0, 1]) run(w, door, wrong);
    expect(w.flags.echo_open).toBeUndefined();
    run(w, door, 2);
    expect(w.flags.echo_open).toBe(true);
    expect(w.quests.fourth_note.stage).toBe(2);
  });
});

describe('the landing lamps', () => {
  it('stay lit in the order the echo names them', () => {
    const w = fresh();
    for (const l of [RED, WHITE, BLUE]) run(w, l);
    expect(w.flags.echo_lamps).toBe(true);
  });
  it('go out in any other order, and can be tried again', () => {
    for (const wrong of [[RED, BLUE, WHITE], [WHITE, RED, BLUE], [WHITE, BLUE, RED], [BLUE, RED, WHITE], [BLUE, WHITE, RED]]) {
      const w = fresh();
      for (const l of wrong) run(w, l);
      expect(w.flags.echo_lamps).toBeUndefined();
      for (const l of ['red', 'white', 'blue']) delete w.flags[`echo_lamp_${l}`];
      for (const l of [RED, WHITE, BLUE]) run(w, l);
      expect(w.flags.echo_lamps).toBe(true);
    }
  });
});

describe('the skaters', () => {
  it('show a way over the ice that really works', () => {
    const names = JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', 'palefrost.json'), 'utf8')) as Record<string, number>;
    const b = buildMap(echoRooms, names, () => false);
    const D: Record<string, [Facing, number]> = { U: ['up', -b.w], D: ['down', b.w], L: ['left', -1], R: ['right', 1] };
    let i = 18 * b.w + 19;
    let rest = SKATED;
    while (rest) {
      const [dir, step] = D[rest[0]];
      expect(b.solid[i + step]).toBe(0);
      const path = slidePath(b, i + step, dir);
      expect(rest.slice(0, path.length)).toBe(rest[0].repeat(path.length));
      rest = rest.slice(path.length);
      i = path.at(-1)!;
    }
    expect([i % b.w, Math.floor(i / b.w)]).toEqual([20, 7]);
  });
});

describe('the last door', () => {
  it('clears once all three echoes are free, in any order', () => {
    const skates = at(22, 4);
    const biscuit = at(31, 27);
    const lamps = [...RED, ...WHITE, ...BLUE];
    for (const order of [[lamps, skates, biscuit], [biscuit, lamps, skates], [skates, biscuit, lamps]]) {
      const w = fresh();
      for (const s of order) {
        run(w, at(19, 3));
        expect(w.quests.fourth_note.done).toBe(false);
        run(w, s);
      }
      expect(w.quests.fourth_note.stage).toBe(3);
      run(w, at(19, 3));
      expect(w.quests.fourth_note.done).toBe(true);
    }
  });

  const edda = echoRooms.npcs.find((n) => n.id === 'edda')!.script!;
  it('brings the Hush once the echoes are free, with or without reading the almanac', () => {
    for (const stage of [0, 1]) for (const script of [edda, at(19, 3)]) for (const pick of [0, 1]) {
      const w = fresh(3);
      w.quests.snow = { stage, done: false };
      run(w, edda);
      expect(w.quests.snow.stage).toBe(stage);
      run(w, at(19, 3));
      expect(w.quests.fourth_note.done).toBe(true);
      expect(w.quests.snow.stage).toBe(stage);
      run(w, script, pick);
      expect(w.flags.rowan_met).toBe(true);
      expect(w.quests.snow.stage).toBe(2);
    }
  });

  it('opens for Warden Edda, and stays open', () => {
    const w: World = { flags: { rowan_met: true }, quests: { fourth_note: { stage: 3, done: true }, snow: { stage: 2, done: false } } };
    run(w, at(19, 3));
    expect(w.flags.last_door_open).toBeUndefined();
    run(w, edda);
    expect(w.flags.last_door_open).toBe(true);
    expect(w.quests.snow.stage).toBe(3);
    run(w, edda);
    expect(w.quests.snow.stage).toBe(3);
    for (const t of lastEcho.triggers!) run(w, t.script);
    const lantern = lastEcho.interacts!.find((i) => i.x === 14 && i.y === 6)!.script;
    run(w, lantern);
    expect(w.quests.snow.stage).toBe(4);
  });
});
