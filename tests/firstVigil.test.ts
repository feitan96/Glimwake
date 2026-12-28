// Brannoc's part of the story: his defeat, three nights by the Great Anvil, and the ferry ticket at the end.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import type { Cmd } from '../src/data/mapSchema';
import { NIGHT_LIST } from '../src/data/vigil/nights';
import { deserialize, serialize } from '../src/engine/save';
import { addItem, type GameState } from '../src/engine/state';
import { check, session } from '../src/game/session';

const load = (name: string) => deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', `${name}.json`), 'utf8'));
const NIGHTS = NIGHT_LIST.map((n) => n.id);
const HOLD = 0;
const NOT_NOW = 1;

/** Talks to Brannoc as the world does. `wins` are the nights won if a Vigil begins. Returns what was said. */
function talk(s: GameState, choice: number, wins: string[] = []): { said: string[]; vigils: number } {
  session.state = s;
  const out = { said: [] as string[], vigils: 0 };
  const run = (cmds: Cmd[]): void => cmds.forEach((c) => {
    if ('say' in c) out.said.push(...[c.say].flat());
    else if ('if' in c) run((check(c.if) ? c.then : c.else) ?? []);
    else if ('choice' in c) s.flags[c.into] = choice;
    else if ('set' in c) s.flags[c.set] = c.value ?? true;
    else if ('unset' in c) delete s.flags[c.unset];
    else if ('give' in c) addItem(s, c.give, c.n ?? 1);
    else if ('vigil' in c) {
      out.vigils++;
      for (const id of wins) s.vigil.stars[id] = 1;
    } else if ('quest' in c) {
      const cur = s.quests[c.quest];
      if (cur?.done || (!c.done && cur && (c.stage ?? 0) <= cur.stage)) return;
      s.quests[c.quest] = { stage: c.stage ?? cur?.stage ?? 0, done: !!c.done };
    }
  });
  run(MAPS.cinder_smithy.npcs.find((n) => n.id === 'brannoc')!.script!);
  return out;
}

function beforeBrannoc(): GameState {
  const s = load('m2-chapter1-done');
  s.quests.embers = { stage: 3, done: false };
  return s;
}

describe('the first Vigil', () => {
  it('follows Brannoc\'s defeat, which gives no ticket any more', () => {
    const s = beforeBrannoc();
    expect(talk(s, NOT_NOW).vigils).toBe(0);
    expect(s.flags.chapter2).toBe(true);
    expect(s.quests.embers.done).toBe(true);
    expect(s.quests.first_vigil).toEqual({ stage: 0, done: false });
    expect(s.bag.ferry_ticket).toBeUndefined();
    expect(s.flags.vigil_choice).toBeUndefined();
  });

  it('moves on night by night and ends with one ticket', () => {
    const s = beforeBrannoc();
    expect(talk(s, HOLD).vigils).toBe(1); // lost, or left at once
    expect(s.quests.first_vigil.stage).toBe(0);
    talk(s, HOLD, [NIGHTS[0]]);
    expect(s.quests.first_vigil.stage).toBe(1);
    talk(s, HOLD, [NIGHTS[1]]);
    expect(s.quests.first_vigil.stage).toBe(2);
    expect(s.bag.ferry_ticket).toBeUndefined();
    talk(s, HOLD, [NIGHTS[2]]);
    expect(s.quests.first_vigil.done).toBe(true);
    expect(s.bag.ferry_ticket).toBe(1);
    // He still offers more nights, and has no second ticket.
    expect(talk(s, HOLD).vigils).toBe(1);
    expect(s.bag.ferry_ticket).toBe(1);
  });

  it('can be held in one go', () => {
    const s = beforeBrannoc();
    talk(s, HOLD, NIGHTS);
    expect(s.quests.first_vigil.done).toBe(true);
    expect(s.bag.ferry_ticket).toBe(1);
  });

  it('gives the ticket later if the game was closed in between', () => {
    const s = beforeBrannoc();
    talk(s, NOT_NOW);
    for (const id of NIGHTS) s.vigil.stars[id] = 1;
    const again = deserialize(serialize(s));
    expect(talk(again, NOT_NOW).vigils).toBe(0);
    expect(again.bag.ferry_ticket).toBe(1);
    expect(again.quests.first_vigil.done).toBe(true);
  });

  it('is there for older saves too, which keep their one ticket', () => {
    const s = load('m3-chapter2-done');
    s.quests.first_vigil = { stage: 0, done: false };
    expect(talk(s, NOT_NOW).said.join()).toContain('Skipper Juno');
    talk(s, HOLD, NIGHTS);
    expect(s.quests.first_vigil.done).toBe(true);
    expect(s.bag.ferry_ticket).toBe(1);
  });
});
