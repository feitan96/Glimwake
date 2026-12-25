// What changes with the time of day: resting, spawns and where villagers stand.
import type { NpcDef, SpawnRule } from '../data/mapSchema';
import { timeOfDay } from './state';

export type RestTarget = 'morning' | 'night';

const DAY = 1440;
const REST_CLOCK: Record<RestTarget, number> = { morning: 6 * 60, night: 21 * 60 };

/** Times you can rest until: never the part of the day it already is. */
export function restTargets(clock: number): RestTarget[] {
  return (['morning', 'night'] as const).filter((t) => t !== timeOfDay(clock));
}

/** The clock after resting until the next morning or night. */
export function restUntil(clock: number, target: RestTarget): number {
  const now = Math.floor(clock);
  return now + ((REST_CLOCK[target] - (now % DAY) + DAY) % DAY || DAY);
}

export function spawnsAt(rule: Pick<SpawnRule, 'time'>, clock: number): boolean {
  return !rule.time || rule.time.includes(timeOfDay(clock));
}

/** The villager as they are right now, or null if they have gone home. */
export function npcNow(def: NpcDef, night: boolean): NpcDef | null {
  if (!night || def.night === undefined) return def;
  return def.night === 'home' ? null : { ...def, wander: undefined, ...def.night };
}

/** Only these villagers are moved when night falls or ends. Scripts control the rest. */
export function followsClock(def: NpcDef): boolean {
  return def.night !== undefined || (!!def.cond && 'night' in def.cond);
}
