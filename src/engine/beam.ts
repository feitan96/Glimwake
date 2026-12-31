// A beam of light that mirrors turn round corners. Pure: used by the game and the tests.
import type { BeamDef } from '../data/mapSchema';
import type { Facing } from './state';

export interface BeamPath {
  points: Array<{ x: number; y: number }>; // where it starts, every corner, and where it ends
  lit: boolean; // it reached its goal
}

const STEP: Record<Facing, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
/** How the two ways a mirror can stand send light on. */
const LEANS_LEFT: Record<Facing, Facing> = { right: 'down', down: 'right', left: 'up', up: 'left' };
const LEANS_RIGHT: Record<Facing, Facing> = { right: 'up', up: 'right', left: 'down', down: 'left' };

/** Follows the beam from mirror to mirror until something stops it. */
export function beamPath(beam: BeamDef, room: { w: number; h: number; solid: Uint8Array }, turned: (flag: string) => boolean): BeamPath {
  let { x, y, dir } = beam;
  const points = [{ x, y }];
  const limit = room.w * room.h * 4;
  for (let n = 0; n < limit; n++) {
    const [nx, ny] = [x + STEP[dir][0], y + STEP[dir][1]];
    if (nx < 0 || ny < 0 || nx >= room.w || ny >= room.h) break;
    if (nx === beam.goal.x && ny === beam.goal.y) return { points: [...points, { x: nx, y: ny }], lit: true };
    const mirror = beam.mirrors.find((m) => m.x === nx && m.y === ny);
    if (!mirror && room.solid[ny * room.w + nx]) break;
    [x, y] = [nx, ny];
    if (!mirror) continue;
    points.push({ x, y });
    dir = (turned(mirror.flag) ? LEANS_RIGHT : LEANS_LEFT)[dir];
  }
  return { points: [...points, { x, y }], lit: false };
}
