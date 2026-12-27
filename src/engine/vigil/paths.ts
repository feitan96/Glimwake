// How Dims find the fire. One flood from the fire gives every tile its distance, so any number of Dims can share it.

export const UNREACHABLE = Infinity;
const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

export interface PathGrid {
  w: number;
  h: number;
  solid: Uint8Array;
}

/** Cost of the way to the nearest goal from every tile. `extra` is what it costs to enter a tile, on top of 1. */
export function distanceMap(g: PathGrid, goals: number[], extra: (i: number) => number = () => 0): Float64Array {
  const dist = new Float64Array(g.w * g.h).fill(UNREACHABLE);
  const open = new Set<number>(goals);
  for (const i of goals) dist[i] = 0;
  while (open.size) {
    let at = -1;
    for (const i of open) if (at < 0 || dist[i] < dist[at]) at = i;
    open.delete(at);
    for (const j of neighbors(g, at)) {
      // Walking from j to `at`, so what counts is entering `at`.
      const d = dist[at] + 1 + extra(at);
      if (d < dist[j]) {
        dist[j] = d;
        open.add(j);
      }
    }
  }
  return dist;
}

export function neighbors(g: PathGrid, i: number): number[] {
  const x = i % g.w;
  const y = Math.floor(i / g.w);
  const out: number[] = [];
  for (const [dx, dy] of STEPS) {
    const nx = x + dx;
    const ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue;
    const j = ny * g.w + nx;
    if (!g.solid[j]) out.push(j);
  }
  return out;
}

/** The next tile on the way, or null at the goal and where there is no way. */
export function nextStep(g: PathGrid, dist: Float64Array, i: number, extra: (i: number) => number = () => 0): number | null {
  let best: number | null = null;
  let least = dist[i];
  if (least === 0) return null;
  for (const j of neighbors(g, i)) {
    const d = dist[j] + extra(j);
    if (d < least) {
      least = d;
      best = j;
    }
  }
  return best;
}
