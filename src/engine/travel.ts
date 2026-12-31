// The travel map: which places the player has found, and which Waylamps can take them there.
import { MAPS } from '../data/maps';
import { foundFlag, lampFlag, PLACE_LIST, PLACES, type PlaceData } from '../data/places';
import { QUEST_LIST } from '../data/quests';
import { currentQuest } from './quests';
import type { Facing, GameState } from './state';

/** Set once a save knows about the map, so old saves are only filled in a single time. */
const MAP_READY = 'travel_map';

/** The marker a map belongs to. Houses count as the town around them, and the lighthouse as its island. */
export function placeOf(map: string): PlaceData | undefined {
  const area = MAPS[map]?.area;
  return PLACES[map] ?? PLACES[area] ?? PLACE_LIST.find((p) => MAPS[p.map].area === area);
}

export const isFound = (s: Pick<GameState, 'flags'>, map: string): boolean => !!s.flags[foundFlag(map)];
export const isLit = (s: Pick<GameState, 'flags'>, map: string): boolean => !!s.flags[lampFlag(map)];

export function markFound(s: Pick<GameState, 'flags'>, map: string): void {
  const p = placeOf(map);
  if (p) s.flags[foundFlag(p.map)] = true;
}

/** Why someone cannot travel to a place, or null if they can. */
export function travelBlock(s: Pick<GameState, 'flags'>, map: string, indoors: boolean): 'no_lamp' | 'dark' | 'indoors' | null {
  if (!PLACES[map]?.lamp) return 'no_lamp';
  if (!isLit(s, map)) return 'dark';
  return indoors ? 'indoors' : null;
}

/** Where a traveller appears: just below the lamp. */
export function arrivalAt(map: string): { x: number; y: number } {
  const { x, y } = PLACES[map].lamp!;
  return { x, y: y + 2 };
}

/** The place the followed quest leads to, even if it has not been found yet. */
export function questPlace(s: Pick<GameState, 'quests' | 'pinned'>): string | null {
  const now = currentQuest(s);
  return now ? now.quest.at[s.quests[now.quest.id].stage] : null;
}

/** The nearest of some places in a direction, or the same one if there is none. */
export function nextPlace(from: PlaceData, dir: Facing, among: PlaceData[]): PlaceData {
  const side = dir === 'left' || dir === 'right';
  const sign = dir === 'left' || dir === 'up' ? -1 : 1;
  const SIDEWAYS_COST = 2;
  let best = from;
  let cost = Infinity;
  for (const p of among) {
    const [dx, dy] = [p.x - from.x, p.y - from.y];
    const ahead = sign * (side ? dx : dy);
    const c = ahead + SIDEWAYS_COST * Math.abs(side ? dy : dx);
    if (ahead > 0 && c < cost) [best, cost] = [p, c];
  }
  return best;
}

/** Saves from before the map: finds the places the player must have been to, and lights their Waylamps. */
export function fillTravelMap(s: GameState): void {
  if (s.flags[MAP_READY]) return;
  s.flags[MAP_READY] = true;
  const been = new Set<string>(['wickham']);
  const add = (map: string | undefined) => {
    for (let p = map ? placeOf(map) : undefined; p; p = p.from ? PLACES[p.from] : undefined) been.add(p.map);
  };
  add(s.pos.map);
  add(s.lastHeal.map);
  for (const m of Object.values(MAPS)) {
    if (m.items?.some((it) => s.picked.includes(it.id)) || m.npcs.some((n) => n.trainer && s.flags[`beat_${n.trainer}`])) add(m.id);
  }
  for (const q of QUEST_LIST) {
    const now = s.quests[q.id];
    // Quests that begin by themselves say nothing about where the player has been.
    if (now && !(q.after && now.stage === 0 && !now.done)) add(PLACE_LIST.find((p) => MAPS[p.map].name === q.area)?.map);
  }
  for (const p of PLACE_LIST) if (p.proof && s.flags[p.proof]) add(p.map);
  for (const map of been) {
    markFound(s, map);
    if (PLACES[map].lamp) s.flags[lampFlag(map)] = true;
  }
}
