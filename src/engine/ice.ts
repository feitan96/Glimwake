// Slick ice: whoever steps on it slides on until something is in the way or the ice ends.
import type { BuiltMap } from './mapgrid';
import type { Facing } from './state';

const STEP: Record<Facing, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** The tile someone sliding this way reaches from tile `i`, or null if they come to rest there. */
export function slideOn(b: BuiltMap, i: number, dir: Facing): number | null {
  if (!b.slick[i]) return null;
  const [dx, dy] = STEP[dir];
  const x = (i % b.w) + dx;
  const y = Math.floor(i / b.w) + dy;
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return null;
  const n = y * b.w + x;
  return b.solid[n] ? null : n;
}

/** Every tile someone crosses who arrives on tile `i` going this way. The last one is where they come to rest. */
export function slidePath(b: BuiltMap, i: number, dir: Facing): number[] {
  const path = [i];
  for (let n = slideOn(b, i, dir); n !== null; n = slideOn(b, n, dir)) path.push(n);
  return path;
}
