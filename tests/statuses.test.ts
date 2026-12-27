import { describe, expect, it } from 'vitest';
import { MOVES } from '../src/data/moves';
import { STATUS_IDS, STATUSES } from '../src/data/statuses';
import { TRAINER_LIST } from '../src/data/trainers';
import { TYPES } from '../src/data/types';
import type { StatusId } from '../src/data/schema';
import { Battle, type Action } from '../src/engine/battle';
import { createGlim } from '../src/engine/glim';
import { Rng } from '../src/engine/rng';
import { multiplierText, typeMultiplierSingle, typesAgainst, typesHit } from '../src/engine/typechart';
import { NUMBER_KEYS } from '../src/game/input';

/** Two bulky Glims that only Rest, so nothing but a status changes their HP. */
function duel(seed = 1, species = 'cargolem') {
  const glim = (n: number) => createGlim(species, 30, new Rng(n), { moves: ['bump'] });
  const b = new Battle({
    kind: 'trainer', format: 'single', seed,
    player: { name: 'P', controller: 'player', ai: 'trainer', glims: [glim(1)] },
    enemies: [{ name: 'E', controller: 'player', ai: 'trainer', glims: [glim(2)] }],
  });
  b.start();
  return { b, me: b.active[0][0]! };
}
const REST = new Map<string, Action>([['0-0', { kind: 'rest' }], ['1-0', { kind: 'rest' }]]);

describe('what the status page says is what happens', () => {
  it('lasts as long as it says', () => {
    for (const id of STATUS_IDS.filter((s) => s !== 'sleep')) {
      const { b, me } = duel();
      b.applyStatus(me, id);
      let turns = 0;
      while (b.statusOf(me) && turns < 9) {
        b.submitTurn(REST);
        turns++;
      }
      expect([id, turns]).toEqual([id, STATUSES[id].turns[1]]);
    }
  });

  it('Sleep skips one or two moves, then cannot come back at once', () => {
    const skipped = new Set<number>();
    for (let seed = 1; seed <= 30; seed++) {
      const { b, me } = duel(seed);
      b.applyStatus(me, 'sleep');
      let n = 0;
      while (b.statusOf(me) && n < 9) {
        const said = JSON.stringify(b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'bump', target: '1-0' }], ['1-0', { kind: 'rest' }]])));
        if (said.includes('fast asleep')) n++;
      }
      skipped.add(n);
      expect(b.applyStatus(me, 'sleep')).toBe(false);
    }
    expect([...skipped].sort()).toEqual([1, 2]);
  });

  it('Burn and Poison take the share they name', () => {
    for (const [id, share] of [['burn', 16], ['poison', 10]] as const) {
      const { b, me } = duel();
      b.applyStatus(me, id);
      const before = me.glim.hp;
      b.submitTurn(REST);
      expect(before - me.glim.hp).toBe(Math.floor(me.stats.hp / share));
      expect(STATUSES[id].effect).toContain(`1/${share} `);
    }
  });

  it('Chill halves Speed and adds one to every cost', () => {
    const { b, me } = duel();
    const [speed, cost] = [b.effectiveSpeed(me), b.moveCost(me, MOVES.bump)];
    b.applyStatus(me, 'chill');
    expect(b.effectiveSpeed(me)).toBeCloseTo(speed / 2);
    expect(b.moveCost(me, MOVES.bump)).toBe(cost + 1);
  });

  it('immune types are immune, and one status keeps others out', () => {
    for (const [id, species] of [['burn', 'teakit'], ['chill', 'yarnulf']] as Array<[StatusId, string]>) {
      const { b, me } = duel(1, species);
      expect(b.applyStatus(me, id)).toBe(false);
      expect(b.applyStatus(me, 'poison')).toBe(true);
      expect(b.applyStatus(me, 'daze')).toBe(false);
    }
  });
});

describe('type chart pages', () => {
  it('list every strong and resisted pair', () => {
    for (const t of TYPES) {
      const { strong, weak } = typesHit(t);
      for (const d of TYPES) expect(typeMultiplierSingle(t, d)).toBe(strong.includes(d) ? 1.5 : weak.includes(d) ? 0.67 : 1);
    }
    expect(typesAgainst(['stone', 'ember']).strong).toContain('tide');
    expect([1.5 * 1.5, 0.67, 1].map(multiplierText)).toEqual(['x2.25', 'x0.67', 'x1']);
  });
});

describe('Wardens and keys', () => {
  it('every Warden fights in pairs and says so', () => {
    const wardens = TRAINER_LIST.filter((t) => t.ai === 'warden' && t.music === 'warden');
    expect(wardens.length).toBeGreaterThanOrEqual(4);
    for (const w of wardens) expect([w.id, !!w.doublesSpecialist, !!w.waitForTwo?.length, w.team.length >= 4]).toEqual([w.id, true, true, true]);
  });

  it('number keys are all different', () => {
    expect(new Set(NUMBER_KEYS).size).toBe(10);
  });
});
