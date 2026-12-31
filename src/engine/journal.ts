// What the journal knows: where and when each Glim appears, and how full each area's page is.
import { AREA_LIST, type AreaData } from '../data/areas';
import { MAPS } from '../data/maps';
import type { MapData, SpawnRule } from '../data/mapSchema';
import { SPECIES_LIST } from '../data/species';
import { addItem, type GameState, type TimeOfDay } from './state';

const TIMES: TimeOfDay[] = ['morning', 'day', 'evening', 'night'];
const AT: Record<TimeOfDay, string> = { morning: 'in the morning', day: 'by day', evening: 'in the evening', night: 'at night' };
const NOT: Record<TimeOfDay, string> = { morning: 'Not in the morning', day: 'Not by day', evening: 'Not in the evening', night: 'Not at night' };

export interface GlimTimes {
  times: TimeOfDay[]; // when it appears at all
  best: TimeOfDay[]; // when it is more common than usual; empty if it never changes
}

/** When a Glim appears on a map, or null if it does not live there. */
export function glimTimes(spawns: SpawnRule[], species: string): GlimTimes | null {
  const rules = spawns.filter((r) => r.species === species && !r.quiet);
  if (!rules.length) return null;
  const weight = (t: TimeOfDay) => rules.reduce((n, r) => n + (!r.time || r.time.includes(t) ? r.weight : 0), 0);
  const times = TIMES.filter((t) => weight(t) > 0);
  const least = Math.min(...times.map(weight));
  return { times, best: times.filter((t) => weight(t) > least) };
}

/** "Not at night, mostly in the evening" */
export function timesText({ times, best }: GlimTimes): string {
  const missing = TIMES.filter((t) => !times.includes(t));
  const words = times.map((t) => AT[t]).join(' and ');
  const when = !missing.length ? 'Any time' : missing.length === 1 ? NOT[missing[0]] : words[0].toUpperCase() + words.slice(1);
  return best.length ? `${when}, mostly ${best.map((t) => AT[t]).join(' and ')}` : when;
}

/** Every map where a Glim lives in the wild. `brief` is only its best time, for pages with little room. */
export function placesOf(species: string, maps: MapData[] = Object.values(MAPS)): Array<{ name: string; when: string; brief: string }> {
  return maps.flatMap((m) => {
    const t = glimTimes(m.spawns ?? [], species);
    return t ? [{ name: m.name, when: timesText(t), brief: t.best.length ? `Mostly ${t.best.map((b) => AT[b]).join(' and ')}` : timesText(t) }] : [];
  });
}

/** The same places for a crowded page: those with the same best time share one line. */
export function groupedPlaces(places: ReturnType<typeof placesOf>): Array<{ names: string; brief: string }> {
  const briefs = [...new Set(places.map((p) => p.brief))];
  return briefs.map((brief) => ({ brief, names: places.filter((p) => p.brief === brief).map((p) => p.name).join(', ') }));
}

/** Glims that count toward a map's journal page, in journal order. Visitors do not. */
export function glimsOf(map: MapData): string[] {
  return SPECIES_LIST.filter((sp) => map.spawns?.some((r) => r.species === sp.id && !r.visitor)).sort((a, b) => a.num - b.num).map((sp) => sp.id);
}

const rewardFlag = (a: AreaData) => `area_done_${a.map}`;

export function areaProgress(s: Pick<GameState, 'journal' | 'flags'>, a: AreaData): { bonded: number; total: number; rewarded: boolean } {
  const glims = glimsOf(MAPS[a.map]);
  return { bonded: glims.filter((id) => s.journal.bonded.includes(id)).length, total: glims.length, rewarded: !!s.flags[rewardFlag(a)] };
}

/** Pays the gift for every area finished since the last check, and returns those areas. */
export function claimAreas(s: GameState): AreaData[] {
  const done = AREA_LIST.filter((a) => {
    const p = areaProgress(s, a);
    return !p.rewarded && p.bonded === p.total;
  });
  for (const a of done) {
    s.flags[rewardFlag(a)] = true;
    addItem(s, a.reward.item, a.reward.n);
  }
  return done;
}
