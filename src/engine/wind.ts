// Lanes of wind that carry the player along, even across open sky. Vanes turn them by changing a flag.
import type { Cond, MapData, WindDef } from '../data/mapSchema';
import type { BuiltMap } from './mapgrid';
import type { Facing } from './state';

/** Seconds of stillness before a gust during which its lane already stirs, so nobody is caught without warning. */
export const GUST_WARNING = 0.5;

/** How fast people move, in tiles per second. */
export const PACE = { walk: 4.6, run: 8, wind: 10, slide: 9 };

const STEP: Record<Facing, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export interface Breeze {
  dir: Facing;
  /** The wind blows here now. A lane that is turned off still shows on the ground. */
  on: boolean;
  pulse?: WindDef['pulse'];
}

/** The wind on each tile (by index), for the vanes as they stand. */
export function windsOf(map: MapData, check: (c: Cond) => boolean): Map<number, Breeze> {
  const w = map.rows[0].length;
  const out = new Map<number, Breeze>();
  for (const d of map.winds ?? []) {
    const on = !d.cond || check(d.cond);
    const [dx, dy] = STEP[d.dir];
    for (let k = 0; k < d.len; k++) {
      const i = (d.y + dy * k) * w + d.x + dx * k;
      // Two lanes may share tiles when a vane decides which of them blows.
      if (on || !out.has(i)) out.set(i, { dir: d.dir, on, pulse: d.pulse });
    }
  }
  return out;
}

/** What a gust is doing after `t` seconds. Steady wind always blows. */
export function gustState(b: Breeze, t: number): 'calm' | 'stirring' | 'blowing' {
  if (!b.on) return 'calm';
  if (!b.pulse) return 'blowing';
  const { off, on } = b.pulse;
  const at = t % (off + on);
  return at >= off ? 'blowing' : at >= off - GUST_WARNING ? 'stirring' : 'calm';
}

/** The tile the wind carries someone to from tile `i`, or null if it cannot move them. */
export function windPush(b: BuiltMap, i: number, dir: Facing): number | null {
  const [dx, dy] = STEP[dir];
  const x = (i % b.w) + dx;
  const y = Math.floor(i / b.w) + dy;
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return null;
  const n = y * b.w + x;
  // Only wind holds anyone up over the sky.
  return b.solid[n] && !b.winds.get(n)?.on ? null : n;
}

/** Where someone who steps on tile `i` comes to rest. `gusts` says whether timed gusts blow. */
export function restingTile(b: BuiltMap, i: number, gusts = true): number {
  let at = i;
  for (let k = 0; k <= b.winds.size; k++) {
    const wind = b.winds.get(at);
    const next = wind?.on && (gusts || !wind.pulse) ? windPush(b, at, wind.dir) : null;
    if (next === null) return at;
    at = next;
  }
  throw new Error('This wind blows in a circle');
}
