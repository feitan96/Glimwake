// Low tide opens some streets at night, and the sea round the lighthouse freezes over. At dawn the water comes back,
// but never while that would strand anyone.
import type { Cond, MapData } from '../data/mapSchema';
import { buildMap, reachable } from './mapgrid';

const TIDE_CHAR = 't';

export function hasTide(map: MapData): boolean {
  return map.tileset !== 'interior' && map.rows.some((r) => r.includes(TIDE_CHAR));
}

/** Whether someone standing here could still walk to an exit with the tide in. */
export function canLeaveAtHighTide(map: MapData, names: Record<string, number>, check: (c: Cond) => boolean, x: number, y: number): boolean {
  const high = buildMap(map, names, check, false);
  if (high.solid[y * high.w + x]) return false;
  const seen = reachable(high, x, y);
  return map.warps.some((w) => seen[w.y * high.w + w.x] === 1);
}

/** Low at night, and after dawn for as long as the player still needs the streets to get out. */
export function tideIsLow(map: MapData, names: Record<string, number>, check: (c: Cond) => boolean, x: number, y: number, night: boolean): boolean {
  return hasTide(map) && (night || !canLeaveAtHighTide(map, names, check, x, y));
}
