import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LEVEL_CAPS } from '../src/data/levelCaps';
import { TRAINERS } from '../src/data/trainers';
import { Battle, type Action } from '../src/engine/battle';
import { createGlim, MAX_LEVEL, xpForLevel } from '../src/engine/glim';
import { levelCap, xpProgress } from '../src/engine/levelCap';
import { gainXp } from '../src/engine/progression';
import { Rng } from '../src/engine/rng';
import { deserialize } from '../src/engine/save';

const glim = (level: number, species = 'wickhound') => createGlim(species, level, new Rng(level));
const best = (id: string) => Math.max(...TRAINERS[id].team.map((g) => g.level));

describe('level cap', () => {
  it('rises with each chapter, and Story has none', () => {
    const flags: Record<string, boolean> = {};
    const caps = [levelCap({ difficulty: 'normal', flags })];
    for (const f of ['chapter1', 'chapter2', 'chapter3', 'chapter4', 'chapter5']) {
      flags[f] = true;
      caps.push(levelCap({ difficulty: 'normal', flags }));
      expect(levelCap({ difficulty: 'story', flags })).toBe(MAX_LEVEL);
    }
    expect(caps).toEqual([15, 25, 30, 33, 38, 45]);
    flags.chapter6 = true;
    for (const difficulty of ['normal', 'hard'] as const) expect(levelCap({ difficulty, flags })).toBe(MAX_LEVEL);
    expect(LEVEL_CAPS.map((c) => c.caps.hard)).toEqual([13, 23, 28, 32, 37, 44]);
  });

  it('is the Warden’s strongest Glim on Hard, and on Normal 2 more or, from Kestra on, 1 more', () => {
    for (const [until, warden, above] of [['chapter2', 'brannoc', 2], ['chapter3', 'ysolde', 2], ['chapter4', 'kestra', 1], ['chapter5', 'edda', 1], ['chapter6', 'rowan', 1]] as const) {
      expect(LEVEL_CAPS.find((c) => c.until === until)!.caps).toEqual({ normal: best(warden) + above, hard: best(warden) });
    }
  });

  it('keeps late trainers from outranking the Warden of their chapter, with teams that fit the Rebattle screen', () => {
    for (const [warden, trainers] of [
      ['ysolde', ['clem', 'sedge', 'odo', 'perla', 'lamp_patrol', 'hush_d']],
      ['kestra', ['ansel', 'petra', 'cosmo', 'rope_team', 'nettie', 'hush_e', 'hush_f', 'tamsin_3']],
      ['edda', ['henrik', 'firewood_crew', 'ivar', 'saga', 'astrid', 'hush_g', 'hush_h']],
    ] as const) {
      for (const id of trainers) {
        expect(best(id), id).toBeLessThanOrEqual(best(warden));
        expect(TRAINERS[id].team.length, id).toBeLessThanOrEqual(6);
      }
    }
  });

  it('stops growth exactly at the cap and stores nothing', () => {
    const g = glim(24);
    expect(gainXp(g, 1e6, 25).levelsGained).toEqual([25]);
    expect(g.xp).toBe(xpForLevel(25));
    expect(gainXp(g, 1e6, 25).levelsGained).toEqual([]);
    expect(g.xp).toBe(xpForLevel(25));
    expect(gainXp(g, xpForLevel(26) - g.xp, 30).levelsGained).toEqual([26]);
  });

  it('never takes levels or XP from a Glim above it', () => {
    const g = glim(28);
    g.xp += 50;
    const before = structuredClone(g);
    gainXp(g, 5000, 25);
    expect(g).toEqual(before);
  });

  it('fills the XP bar at the cap', () => {
    expect(xpProgress({ level: 25, xp: xpForLevel(25) }, 25)).toBe(1);
    expect(xpProgress({ level: 25, xp: xpForLevel(25) }, 30)).toBe(0);
    expect(xpProgress(glim(MAX_LEVEL), MAX_LEVEL)).toBe(1);
  });

  it('lets the rest of the team catch up in battle, and tells of the cap once', () => {
    const [full, near, small] = [glim(25), glim(24, 'cocoil'), glim(10, 'puffkin')];
    near.xp = xpForLevel(25) - 1;
    const start = [full.xp, small.xp];
    const foe = createGlim('puffkin', 20, new Rng(3));
    foe.hp = 1;
    const b = new Battle({ kind: 'trainer', format: 'single', seed: 5, levelCap: 25, player: { name: 'P', glims: [full, near, small], controller: 'player', ai: 'trainer' }, enemies: [{ name: 'E', glims: [foe], controller: 'ai', ai: 'trainer' }] });
    b.start();
    const events = [];
    while (!b.result) events.push(...b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: full.moves[0], target: '1-0' }]])));
    expect(b.result.winner).toBe(0);
    expect(full.xp).toBe(start[0]);
    expect([near.level, near.xp]).toEqual([25, xpForLevel(25)]);
    expect(small.xp).toBeGreaterThan(start[1]);
    expect(events.filter((e) => e.t === 'xp').map((e) => e.uid)).toEqual([near.uid, small.uid]);
    expect(events.filter((e) => e.t === 'msg' && /level cap/.test(e.text))).toHaveLength(1);
  });

  it('fits the older saves without touching a level', () => {
    const caps = { 'm2-mid-chapter1': 15, 'm2-chapter1-done': 25, 'm3-chapter2-done': 30, 'm3-chapter3-done': 33, 'm4-chapter4-done': 38, 'm4-chapter5-done': 45 };
    const levels = { 'm2-mid-chapter1': [9, 9, 9, 7], 'm2-chapter1-done': [12, 12, 11, 11], 'm3-chapter2-done': [21, 20, 19, 18], 'm3-chapter3-done': [26, 25, 24, 23], 'm4-chapter4-done': [32, 31, 30, 29], 'm4-chapter5-done': [37, 36, 35, 34] };
    for (const name of Object.keys(caps) as Array<keyof typeof caps>) {
      const s = deserialize(readFileSync(join(process.cwd(), 'tests', 'fixtures', `${name}.json`), 'utf8'));
      expect(levelCap(s), name).toBe(caps[name]);
      expect(s.party.map((g) => g.level), name).toEqual(levels[name]);
    }
  });
});
