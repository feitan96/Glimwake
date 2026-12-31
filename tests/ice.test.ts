// Slick ice carries people off, but must always let them come back.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import type { MapData } from '../src/data/mapSchema';
import { slideOn, slidePath } from '../src/engine/ice';
import { buildMap, type BuiltMap } from '../src/engine/mapgrid';
import type { Facing } from '../src/engine/state';

const DIRS: Array<[Facing, number, number]> = [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]];
const namesOf = (tileset: string) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', `${tileset}.json`), 'utf8')) as Record<string, number>;

/** People who can be met here, so no echoes and nobody who only appears during a scene. */
const standing = (m: MapData) => m.npcs.filter((n) => !n.echo && !(n.cond && 'flag' in n.cond && n.cond.flag === '__never__'));

/** The map after dark, with story gates open and everybody standing in their place. */
function peopled(m: MapData): BuiltMap {
  const b = buildMap(m, namesOf(m.tileset), () => false, true);
  for (const n of standing(m)) b.solid[n.y * b.w + n.x] = 1;
  return b;
}

/** Where one key press can take someone from tile `i`. */
function moves(b: BuiltMap, i: number): number[] {
  return DIRS.flatMap(([dir, dx, dy]) => {
    const x = (i % b.w) + dx;
    const y = Math.floor(i / b.w) + dy;
    if (x < 0 || y < 0 || x >= b.w || y >= b.h || b.solid[y * b.w + x]) return [];
    return [slidePath(b, y * b.w + x, dir).at(-1)!];
  });
}

/** Key presses to every tile somebody can stand still on. */
function presses(b: BuiltMap, from: number[]): Map<number, number> {
  const seen = new Map(from.map((i) => [i, 0]));
  for (const i of seen.keys()) for (const n of moves(b, i)) if (!seen.has(n)) seen.set(n, seen.get(i)! + 1);
  return seen;
}

const icy = Object.values(MAPS).filter((m) => peopled(m).slick.some(Boolean));

describe('sliding', () => {
  /** Five tiles of ice in a row, then snow. */
  const strip = (solid: number[] = []) => ({ w: 7, h: 1, slick: Uint8Array.from([0, 1, 1, 1, 1, 1, 0]), solid: Uint8Array.from([0, 1, 2, 3, 4, 5, 6], (i) => (solid.includes(i) ? 1 : 0)) }) as unknown as BuiltMap;
  it('carries on until the ice ends', () => expect(slidePath(strip(), 1, 'right')).toEqual([1, 2, 3, 4, 5, 6]));
  it('stops in front of a stone', () => expect(slidePath(strip([4]), 1, 'right')).toEqual([1, 2, 3]));
  it('goes nowhere on snow, or past the edge of the map', () => {
    expect(slideOn(strip(), 0, 'right')).toBeNull();
    expect(slideOn(strip(), 3, 'up')).toBeNull();
  });
});

describe('ice', () => {
  it('is in the Snowfields, the echo-rooms and on the frozen sea', () => expect(icy.map((m) => m.id).sort()).toEqual(['causeway', 'echo_rooms', 'snowfields']));

  for (const m of icy) {
    const b = peopled(m);
    const at = (x: number, y: number) => y * b.w + x;
    const doors = m.warps.map((w) => at(w.x, w.y));
    const reach = presses(b, doors);

    it(`${m.id}: never strands anyone`, () => {
      const back = new Map<number, number[]>();
      for (const i of reach.keys()) for (const n of moves(b, i)) back.set(n, [...(back.get(n) ?? []), i]);
      const home = new Set(doors);
      for (const i of home) for (const p of back.get(i) ?? []) home.add(p);
      expect([...reach.keys()].filter((i) => !home.has(i)).map((i) => [i % b.w, Math.floor(i / b.w)])).toEqual([]);
    });

    it(`${m.id}: everything worth reaching can be reached`, () => {
      const beside = (x: number, y: number) => DIRS.some(([, dx, dy]) => reach.has(at(x + dx, y + dy)));
      const missing = [
        ...(m.items ?? []).filter((o) => !reach.has(at(o.x, o.y)) && !(o.hidden && beside(o.x, o.y))).map((o) => o.id),
        ...standing(m).filter((o) => !beside(o.x, o.y)).map((o) => o.id),
        ...[...(m.interacts ?? []), ...(m.signs ?? [])].filter((o) => !reach.has(at(o.x, o.y)) && !beside(o.x, o.y)).map((o) => `${o.x},${o.y}`),
      ];
      expect(missing).toEqual([]);
    });
  }

  it('takes a little thought to cross the lake, both ways', () => {
    const b = peopled(MAPS.snowfields);
    const bank = (y: number) => Array.from({ length: 18 }, (_, k) => y * b.w + 15 + k).filter((i) => !b.solid[i]);
    // Over the ice only: the way round through the woods is shut for this one.
    for (const x of [6, 7]) b.solid[21 * b.w + x] = 1;
    const fewest = (from: number, to: number) => Math.min(...bank(to).map((i) => presses(b, bank(from)).get(i) ?? Infinity));
    for (const n of [fewest(28, 15), fewest(15, 28)]) {
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
    }
  });

  it('lies across the whole Sea Road, and takes a little thought too', () => {
    const b = peopled(MAPS.causeway);
    const row = (y: number) => Array.from({ length: b.w }, (_, x) => y * b.w + x).filter((i) => !b.solid[i]);
    const fewest = (from: number, to: number) => Math.min(...row(to).map((i) => presses(b, row(from)).get(i) ?? Infinity));
    for (const n of [fewest(17, 27), fewest(27, 17)]) {
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
    }
  });
});
