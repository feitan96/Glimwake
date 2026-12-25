import { describe, expect, it } from 'vitest';
import type { NpcDef } from '../src/data/mapSchema';
import { followsClock, npcNow, restTargets, restUntil, spawnsAt } from '../src/engine/daytime';
import { timeOfDay } from '../src/engine/state';

const at = (day: number, h: number, m = 0) => day * 1440 + h * 60 + m;

describe('resting', () => {
  it('never offers the part of the day it already is', () => {
    expect(restTargets(at(0, 6))).toEqual(['night']);
    expect(restTargets(at(0, 12))).toEqual(['morning', 'night']);
    expect(restTargets(at(0, 18))).toEqual(['morning', 'night']);
    expect(restTargets(at(0, 23))).toEqual(['morning']);
    expect(restTargets(at(1, 3))).toEqual(['morning']);
  });
  it('wakes you at the next morning or night', () => {
    expect(restUntil(at(0, 8), 'night')).toBe(at(0, 21));
    expect(restUntil(at(0, 8), 'morning')).toBe(at(1, 6));
    expect(restUntil(at(1, 3, 20), 'morning')).toBe(at(1, 6));
    expect(restUntil(at(1, 23) + 0.7, 'morning')).toBe(at(2, 6));
  });
  it('always moves time forward, to the part of the day you chose', () => {
    for (let c = 0; c < 2880; c += 7.3) for (const t of restTargets(c)) {
      const to = restUntil(c, t);
      expect(to).toBeGreaterThan(c);
      expect(to - c).toBeLessThanOrEqual(1440);
      expect(timeOfDay(to)).toBe(t);
    }
  });
});

describe('spawn times', () => {
  it('follow the clock, or any time when left out', () => {
    expect(spawnsAt({}, at(0, 2))).toBe(true);
    expect(spawnsAt({ time: ['evening'] }, at(0, 18))).toBe(true);
    expect(spawnsAt({ time: ['evening'] }, at(3, 12))).toBe(false);
    expect(spawnsAt({ time: ['morning', 'day'] }, at(3, 12))).toBe(true);
  });
});

describe('villagers at night', () => {
  const npc: NpcDef = { id: 'a', sprite: 'mara', name: 'A', x: 1, y: 2, facing: 'down', wander: 2 };
  it('stay put unless they have night plans', () => {
    expect(npcNow(npc, true)).toBe(npc);
    expect(followsClock(npc)).toBe(false);
    expect(followsClock({ ...npc, cond: { night: true } })).toBe(true);
  });
  it('move or go home after dark, and stand still there', () => {
    const mover: NpcDef = { ...npc, night: { x: 5, y: 6, facing: 'up' } };
    expect(npcNow(mover, false)).toBe(mover);
    expect(npcNow(mover, true)).toMatchObject({ id: 'a', x: 5, y: 6, facing: 'up', wander: undefined });
    expect(npcNow({ ...npc, night: 'home' }, true)).toBeNull();
    expect(followsClock(mover)).toBe(true);
  });
});
