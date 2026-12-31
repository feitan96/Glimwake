import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import { REMATCH_LIST, REMATCH_TABS } from '../src/data/rematches';
import { TRAINER_LIST, TRAINERS } from '../src/data/trainers';
import { Battle, type Action } from '../src/engine/battle';
import { createGlim, MAX_LEVEL } from '../src/engine/glim';
import { formAtLevel } from '../src/engine/progression';
import { availableRematches, isDouble, rematchLevels, rematchTrainer } from '../src/engine/rematch';
import { Rng } from '../src/engine/rng';
import { deserialize } from '../src/engine/save';

const team = (...levels: number[]) => levels.map((level) => ({ level }));
const load = (name: string) => deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', `${name}.json`), 'utf8'));
const ids = (name: string) => availableRematches(load(name)).map((r) => r.trainer);

describe('rebattle list', () => {
  it('has every trainer once, in a known place and tab', () => {
    const listed = REMATCH_LIST.flatMap((r) => [r.trainer, r.with, r.ally]).filter(Boolean);
    expect([...listed].sort()).toEqual(TRAINER_LIST.map((t) => t.id).sort());
    for (const r of REMATCH_LIST) {
      expect(MAPS[r.map], r.trainer).toBeDefined();
      expect(REMATCH_TABS).toContain(r.tab);
    }
  });

  it('shows what older saves have won', () => {
    expect(ids('m2-mid-chapter1')).toEqual(['tamsin_1', 'pip', 'twins']);
    expect(ids('m2-chapter1-done')).toEqual(['tamsin_1', 'pip', 'lyle', 'jory', 'sel', 'twins', 'hush_a']);
    expect(ids('m3-chapter3-done')).toEqual(expect.arrayContaining(['brannoc', 'ysolde', 'hush_c', 'tamsin_2']));
  });

  it('shows story battles that were lost once the story has moved on', () => {
    const done = { stage: 3, done: true };
    expect(availableRematches({ flags: {}, quests: {} })).toEqual([]);
    expect(availableRematches({ flags: { got_starter: true, shrine_done: true }, quests: { embers: done } }).map((r) => r.trainer)).toEqual(['tamsin_1', 'hush_a', 'tamsin_2']);
    expect(availableRematches({ flags: {}, quests: { embers: { stage: 2, done: false } } })).toEqual([]);
  });

  it('knows which battles are doubles', () => {
    expect(REMATCH_LIST.filter(isDouble).map((r) => r.trainer)).toEqual(['brannoc', 'ysolde', 'kestra', 'edda', 'rowan', 'orlo', 'twins', 'hush_a', 'haul_crew', 'lamp_patrol', 'rope_team', 'hush_e', 'firewood_crew', 'hush_g', 'lamp_walkers', 'hush_k']);
  });
});

describe('Orlo', () => {
  it('is only offered after the ending, not right after the last battle', () => {
    const offered = (flags: Record<string, boolean>) => availableRematches({ flags, quests: {} }).some((r) => r.trainer === 'orlo');
    expect(offered({ beat_orlo: true })).toBe(false);
    expect(offered({ beat_orlo: true, chapter6: true })).toBe(true);
    expect(offered({ chapter6: true })).toBe(false);
  });
});

describe('rebattle levels', () => {
  it('trainers match the average of the party', () => {
    expect(rematchLevels(TRAINERS.pip, team(30, 28, 20, 22))).toEqual([25, 26]);
    expect(rematchLevels(TRAINERS.vera, team(24, 20))).toEqual([22, 22, 22]);
    for (const t of TRAINER_LIST.filter((q) => q.ai !== 'warden')) {
      const lv = rematchLevels(t, team(33, 21, 12));
      expect(Math.abs(lv.reduce((a, b) => a + b) / lv.length - 22), t.id).toBeLessThanOrEqual(0.5);
    }
  });

  it('Wardens are never more than 2 levels below the strongest Glim', () => {
    expect(rematchLevels(TRAINERS.brannoc, team(30, 5))).toEqual([28, 28, 28, 30]);
    expect(rematchLevels(TRAINERS.ysolde, team(30, 12, 9))).toEqual([28, 28, 29, 30]);
  });

  it('stays between level 1 and the highest level', () => {
    for (const t of TRAINER_LIST) for (const p of [team(1), team(MAX_LEVEL, MAX_LEVEL)]) for (const lv of rematchLevels(t, p)) {
      expect(lv).toBeGreaterThanOrEqual(1);
      expect(lv).toBeLessThanOrEqual(MAX_LEVEL);
    }
  });

  it('builds a team that can fight at any level', () => {
    for (const t of TRAINER_LIST) for (let level = 5; level <= MAX_LEVEL; level++) for (const g of rematchTrainer(t, team(level)).team) {
      const made = createGlim(g.species === '$rival' ? formAtLevel('cindle', g.level) : g.species, g.level, new Rng(1), { moves: g.moves });
      expect(made.moves.length, `${t.id} at ${level}`).toBeGreaterThan(0);
    }
  });

  it('grows early Glims and their moves, but keeps the moves of a Warden', () => {
    const [snail, bulb] = rematchTrainer(TRAINERS.twins, team(30)).team;
    expect([snail.moves, bulb.moves, bulb.species]).toEqual([undefined, undefined, 'porchmoth']);
    expect(rematchTrainer(TRAINERS.twins, team(9)).team.map((g) => g.moves)).toEqual(TRAINERS.twins.team.map((g) => g.moves));
    expect(rematchTrainer(TRAINERS.ysolde, team(50)).team.map((g) => g.moves)).toEqual(TRAINERS.ysolde.team.map((g) => g.moves));
  });
});

describe('practice battles', () => {
  const start = (practice: boolean) => {
    const mine = createGlim('wickhound', 30, new Rng(2));
    const foe = createGlim('puffkin', 5, new Rng(3));
    const b = new Battle({ kind: 'trainer', format: 'single', seed: 5, practice, player: { name: 'P', glims: [mine], controller: 'player', ai: 'trainer' }, enemies: [{ name: 'E', glims: [foe], controller: 'ai', ai: 'trainer' }] });
    b.start();
    return { b, mine };
  };

  it('give no XP and leave friendship alone', () => {
    for (const practice of [true, false]) {
      const { b, mine } = start(practice);
      const before = { xp: mine.xp, friendship: mine.friendship };
      while (!b.result) b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: mine.moves[0], target: '1-0' }]]));
      expect(b.result.winner).toBe(0);
      if (practice) expect({ xp: mine.xp, friendship: mine.friendship }).toEqual(before);
      else expect(mine.xp).toBeGreaterThan(before.xp);
    }
  });

  it('can be given up at any time, unlike other trainer battles', () => {
    expect(start(false).b.canRun()).toBe(false);
    const { b } = start(true);
    expect(b.canRun()).toBe(true);
    b.submitTurn(new Map<string, Action>([['0-0', { kind: 'run' }]]));
    expect(b.result?.reason).toBe('run');
  });
});
