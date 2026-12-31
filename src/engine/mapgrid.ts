// Turns MapData (ASCII + objects) into tile layers, collision and habitats.
// Pure: used by the game, the tests and the map preview tool.
import type { Cond, Habitat, MapData } from '../data/mapSchema';
import { windsOf, type Breeze } from './wind';

export interface BuiltMap {
  w: number;
  h: number;
  ground: Int16Array;
  deco: Int16Array;
  over: Int16Array;
  solid: Uint8Array;
  habitats: Habitat[][];
  anims: Array<{ i: number; layer: 'ground' | 'deco'; frames: number[] }>;
  slick: Uint8Array; // ice that people slide on
  door: Uint8Array; // door/warp tiles (no spawning nearby)
  winds: Map<number, Breeze>;
  windTiles: Array<{ i: number; wind: Breeze; frames: number[]; stirring: number; calm: number }>;
}

type Kind = 'shallows' | 'tide' | 'grass' | 'flowers' | 'fern' | 'path' | 'sand' | 'water' | 'dock' | 'floor' | 'tree' | 'ice' | 'slick' | 'icefloor' | 'icewall' | 'inherit' | 'interior';

interface CharDef {
  kind: Kind;
  deco?: string;
  solid?: boolean;
  habitat?: Habitat;
  tile?: string; // fixed ground tile
  slick?: boolean; // people slide on it
  anim?: string[];
}

const OUT: Record<string, CharDef> = {
  '.': { kind: 'grass', habitat: 'grass' },
  ',': { kind: 'flowers', habitat: 'garden' },
  '"': { kind: 'fern', habitat: 'fern' },
  ':': { kind: 'path' },
  s: { kind: 'sand', habitat: 'sand' },
  e: { kind: 'sand', deco: 'shell', habitat: 'sand' },
  '~': { kind: 'water', solid: true, habitat: 'water' },
  d: { kind: 'dock', tile: 'dock', habitat: 'dock' },
  D: { kind: 'water', deco: 'dock_edge', solid: true },
  P: { kind: 'dock', tile: 'dock_plank_loose', habitat: 'dock' },
  '=': { kind: 'water', deco: 'bridge' },
  O: { kind: 'water', deco: 'stepstone' },
  _: { kind: 'floor', habitat: 'floor' },
  m: { kind: 'floor', tile: 'mushrooms', habitat: 'floor' },
  T: { kind: 'tree', solid: true },
  b: { kind: 'inherit', deco: 'bush', solid: true },
  h: { kind: 'inherit', deco: 'hedge_secret' },
  r: { kind: 'inherit', deco: 'rock', solid: true },
  x: { kind: 'path', deco: 'boulder', solid: true },
  l: { kind: 'path', deco: 'lamp_base', solid: true },
  S: { kind: 'inherit', deco: 'sign', solid: true },
  f: { kind: 'inherit', deco: 'fence_h', solid: true },
  F: { kind: 'inherit', deco: 'fence_v', solid: true },
  o: { kind: 'inherit', deco: 'stump', solid: true },
  c: { kind: 'sand', deco: 'crate', solid: true },
  k: { kind: 'sand', deco: 'barrel', solid: true },
  n: { kind: 'sand', deco: 'nets', solid: true },
  p: { kind: 'sand', deco: 'tidepool', solid: true },
  C: { kind: 'grass', deco: 'campfire', solid: true, anim: ['campfire', 'campfire2'] },
  a: { kind: 'inherit', deco: 'coal', solid: true },
  G: { kind: 'inherit', deco: 'gears', solid: true },
  v: { kind: 'inherit', deco: 'vent', solid: true, anim: ['vent', 'vent2'] },
  // The same things standing on a boardwalk instead of on the ground.
  L: { kind: 'dock', deco: 'lamp_base', solid: true },
  W: { kind: 'dock', deco: 'crate', solid: true },
  K: { kind: 'dock', deco: 'barrel', solid: true },
  N: { kind: 'dock', deco: 'nets', solid: true },
  u: { kind: 'dock', deco: 'planter', solid: true },
  H: { kind: 'dock', solid: true },
  R: { kind: 'dock', deco: 'rail', solid: true },
  w: { kind: 'shallows', habitat: 'shallows' },
  t: { kind: 'tide' }, // deep water, or a wet street while the tide is low
  // The frozen sea, which is there only while the tide is "low": smooth ice, a rock, and heaped-up slabs.
  Z: { kind: 'tide', slick: true },
  U: { kind: 'tide', deco: 'searock', solid: true },
  J: { kind: 'tide', deco: 'icefloe', solid: true },
  // Galehook: rope bridges that run sideways, and things that move in the wind.
  i: { kind: 'water', deco: 'bridge_h' },
  V: { kind: 'inherit', deco: 'windsock', solid: true, anim: ['windsock', 'windsock2'] },
  j: { kind: 'inherit', deco: 'pinwheel', solid: true, anim: ['pinwheel', 'pinwheel2'] },
  // Palefrost: a frozen pond, and things that stand in the snow.
  I: { kind: 'ice', habitat: 'ice' },
  z: { kind: 'slick', slick: true }, // smooth ice: people slide until something stops them (src/engine/ice.ts)
  E: { kind: 'icewall', solid: true },
  q: { kind: 'icefloor' },
  g: { kind: 'icefloor', deco: 'crystal', solid: true },
  Y: { kind: 'inherit', deco: 'tagpost', solid: true },
  M: { kind: 'inherit', deco: 'postbox', solid: true },
  X: { kind: 'inherit', deco: 'woodpile', solid: true },
  B: { kind: 'grass', solid: true },
  A: { kind: 'grass', solid: true },
  Q: { kind: 'grass', solid: true },
};

const IN: Record<string, CharDef> = {
  '#': { kind: 'interior', tile: 'i_wall_top', solid: true },
  ' ': { kind: 'interior', tile: 'i_void', solid: true },
  W: { kind: 'interior', tile: 'i_wall', solid: true },
  w: { kind: 'interior', tile: 'i_wall_window', solid: true },
  P: { kind: 'interior', tile: 'i_wall_picture', solid: true },
  K: { kind: 'interior', tile: 'i_wall_clock', solid: true },
  H: { kind: 'interior', tile: 'i_wall_shelf', solid: true },
  '.': { kind: 'interior', tile: 'i_floor' },
  m: { kind: 'interior', tile: 'i_mat' },
  r: { kind: 'interior', tile: 'i_rug' },
  B: { kind: 'interior', tile: 'i_bed_t', solid: true },
  b: { kind: 'interior', tile: 'i_bed_b', solid: true },
  t: { kind: 'interior', tile: 'i_table_l', solid: true },
  T: { kind: 'interior', tile: 'i_table_r', solid: true },
  c: { kind: 'interior', tile: 'i_chair', solid: true },
  S: { kind: 'interior', tile: 'i_shelf_t', solid: true },
  s: { kind: 'interior', tile: 'i_shelf_b', solid: true },
  F: { kind: 'interior', tile: 'i_hearth_t', solid: true },
  f: { kind: 'interior', tile: 'i_hearth_b', solid: true, anim: ['i_hearth_b', 'i_hearth_b2'] },
  p: { kind: 'interior', tile: 'i_plant', solid: true },
  C: { kind: 'interior', tile: 'i_counter', solid: true },
  k: { kind: 'interior', tile: 'i_barrel', solid: true },
  x: { kind: 'interior', tile: 'i_crate', solid: true },
  Q: { kind: 'interior', tile: 'i_pedestal', solid: true },
  L: { kind: 'interior', tile: 'i_lantern_rack', solid: true },
  O: { kind: 'interior', tile: 'i_stove', solid: true },
  R: { kind: 'interior', tile: 'i_bread', solid: true },
  D: { kind: 'interior', tile: 'i_desk', solid: true },
  N: { kind: 'interior', tile: 'i_nets', solid: true },
  A: { kind: 'interior', tile: 'i_anvil', solid: true },
  // The lighthouse: Lise's rugs, and the stairs between the floors.
  ...Object.fromEntries([1, 2, 3, 4].map((n) => [String(n), { kind: 'interior', tile: `i_patch_${n}` } as CharDef])),
  U: { kind: 'interior', tile: 'i_stairs_up' },
  V: { kind: 'interior', tile: 'i_stairs_down' },
};

/** Rooms use other tile letters than the world outside. */
export const isRoom = (map: Pick<MapData, 'tileset'>): boolean => map.tileset === 'interior' || map.tileset === 'tower';

export function charDefs(map: MapData): Record<string, CharDef> {
  return isRoom(map) ? IN : OUT;
}

const PATH_SAME = new Set([':', 'l', 'B', 's', 'e', 'x', '=', 'i', 'd', 'S', 'H', 't']);
const SAND_SAME = new Set(['s', 'e', 'p', '~', 'd', 'D', 'P', 'c', 'k', 'n', '=', 'O', ':', 'S', 'r', 'w']);
const WATER_SAME = new Set(['~', 'd', 'D', 'P', '=', 'i', 'O', 'L', 'W', 'K', 'N', 'u', 'H', 'R', 'w', 't', 'Z', 'U', 'J']);
/** What counts as deep water next to a shallow or a tide street. */
const DEEP = new Set(['~', 'D']);
/** Tiles that come and go with the tide. */
const TIDAL = new Set(['t', 'Z', 'U', 'J']);

function hash(x: number, y: number, s = 0): number {
  let h = (x * 374761393 + y * 668265263 + s * 974711) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function buildMap(map: MapData, names: Record<string, number>, check: (c: Cond) => boolean = () => true, low = false): BuiltMap {
  const h = map.rows.length;
  const w = map.rows[0].length;
  const N = w * h;
  const ground = new Int16Array(N).fill(-1);
  const deco = new Int16Array(N).fill(-1);
  const over = new Int16Array(N).fill(-1);
  const solid = new Uint8Array(N);
  const slick = new Uint8Array(N);
  const door = new Uint8Array(N);
  const habitats: Habitat[][] = Array.from({ length: N }, () => []);
  const anims: BuiltMap['anims'] = [];
  const defs = charDefs(map);
  const ch = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? null : map.rows[y][x]);
  const id = (name: string) => {
    const v = names[name];
    if (v === undefined) throw new Error(`Tile "${name}" missing from ${map.tileset} tileset (map ${map.id})`);
    return v;
  };

  const kindAt = (x: number, y: number): Kind | null => {
    const c = ch(x, y);
    if (c === null) return null;
    const d = defs[c];
    if (!d) return null;
    if (d.kind !== 'inherit') return d.kind;
    // inherit from neighbours (most common non-inherit kind)
    const counts: Record<string, number> = {};
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const n = ch(x + dx, y + dy);
      const nd = n !== null ? defs[n] : undefined;
      if (nd && nd.kind !== 'inherit' && nd.kind !== 'tree') counts[nd.kind] = (counts[nd.kind] ?? 0) + 1;
    }
    let best: Kind = 'grass';
    let bc = 0;
    for (const [k, v] of Object.entries(counts)) if (v > bc && (k === 'grass' || k === 'sand' || k === 'floor' || k === 'path' || k === 'dock' || k === 'shallows')) { best = k as Kind; bc = v; }
    return best === 'path' ? 'grass' : best;
  };

  const auto = (x: number, y: number, same: (c: string | null) => boolean) =>
    (same(ch(x, y - 1)) ? 1 : 0) | (same(ch(x + 1, y)) ? 2 : 0) | (same(ch(x, y + 1)) ? 4 : 0) | (same(ch(x - 1, y)) ? 8 : 0);

  const innerCorners = (x: number, y: number, kind: string, same: (c: string | null) => boolean) => {
    const out: string[] = [];
    const s = (dx: number, dy: number) => same(ch(x + dx, y + dy));
    if (s(0, -1) && s(1, 0) && !s(1, -1)) out.push('ne');
    if (s(0, 1) && s(1, 0) && !s(1, 1)) out.push('se');
    if (s(0, 1) && s(-1, 0) && !s(-1, 1)) out.push('sw');
    if (s(0, -1) && s(-1, 0) && !s(-1, -1)) out.push('nw');
    return out.map((k) => `${kind}_ic_${k}`);
  };

  const notDeep = (c: string | null) => c === null || !(DEEP.has(c) || (TIDAL.has(c) && !low));
  const sameOrEdge = (set: Set<string>) => (c: string | null) => c === null || set.has(c);

  for (let y = 0; y < h; y++) {
    if (map.rows[y].length !== w) throw new Error(`Map ${map.id} row ${y} has width ${map.rows[y].length}, expected ${w}`);
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const c = map.rows[y][x];
      const d = defs[c];
      if (!d) throw new Error(`Map ${map.id} has unknown char "${c}" at ${x},${y}`);
      if (d.solid || (d.kind === 'tide' && !low)) solid[i] = 1;
      if (d.slick && !solid[i]) slick[i] = 1;
      if (c === 't' && low) habitats[i].push(map.frozenSea ? 'ice' : 'shallows');
      if (d.habitat) habitats[i].push(d.habitat);
      const k = kindAt(x, y)!;
      let g: string;
      if (d.tile) g = c === '#' && y > 0 ? 'i_void' : d.tile;
      else
        switch (k) {
          case 'grass': g = `grass_${Math.floor(hash(x, y) * 4)}`; break;
          case 'flowers': g = `flowers_${Math.floor(hash(x, y, 1) * 2)}`; break;
          case 'fern': g = 'fern'; over[i] = id('fern_top'); break;
          case 'floor': g = `floor_${Math.floor(hash(x, y, 2) * 2)}`; break;
          case 'dock': g = 'dock'; break;
          case 'path': g = `path_${auto(x, y, sameOrEdge(PATH_SAME))}`; break;
          case 'sand': g = `sand_${auto(x, y, sameOrEdge(SAND_SAME))}`; break;
          case 'water': {
            const m = auto(x, y, sameOrEdge(WATER_SAME));
            g = `water_${m}_0`;
            anims.push({ i, layer: 'ground', frames: [id(`water_${m}_0`), id(`water_${m}_1`)] });
            break;
          }
          case 'shallows': {
            const m = auto(x, y, notDeep);
            g = `shallows_${m}_0`;
            anims.push({ i, layer: 'ground', frames: [id(`shallows_${m}_0`), id(`shallows_${m}_1`)] });
            break;
          }
          case 'ice': g = `ice_${auto(x, y, (c) => c === null || c === 'I')}`; break;
          case 'slick': g = `slick_${auto(x, y, (c) => c === null || c === 'z')}`; break;
          case 'icefloor': g = `icefloor_${Math.floor(hash(x, y, 2) * 3)}`; break;
          case 'icewall': g = ch(x, y + 1) === null || ch(x, y + 1) === c ? 'icewall_top' : 'icewall'; break;
          case 'tide':
            if (!low) g = 'tidedeep_0';
            else if (d.slick) g = `tideslick_${auto(x, y, (q) => q === null || q === c)}`;
            else g = `tidestreet_${auto(x, y, notDeep)}`;
            if (!low) anims.push({ i, layer: 'ground', frames: [id('tidedeep_0'), id('tidedeep_1')] });
            break;
          case 'tree': {
            const bx = x >> 1;
            const by = y >> 1;
            const variant = hash(bx, by, 9) > 0.5 ? 'treeb' : 'tree';
            g = `${variant}_${y % 2 ? 'b' : 't'}${x % 2 ? 'r' : 'l'}`;
            break;
          }
          default: g = `grass_0`;
        }
      ground[i] = id(g);
      if (k === 'water' && !d.deco) for (const ic of innerCorners(x, y, 'water', sameOrEdge(WATER_SAME))) deco[i] = id(ic);
      if (k === 'path' && !d.deco) for (const ic of innerCorners(x, y, 'path', sameOrEdge(PATH_SAME))) deco[i] = id(ic);
      if (k === 'sand' && !d.deco) for (const ic of innerCorners(x, y, 'sand', sameOrEdge(SAND_SAME))) deco[i] = id(ic);
      if (d.deco) deco[i] = id(d.deco);
      if (d.anim) anims.push({ i, layer: d.deco ? 'deco' : 'ground', frames: d.anim.map(id) });
      if (d.deco === 'lamp_base' && y > 0) over[(y - 1) * w + x] = id('lamp_top');
    }
  }

  // Buildings
  for (const b of map.buildings ?? []) {
    const roofRows = b.h - 2;
    for (let yy = 0; yy < b.h; yy++)
      for (let xx = 0; xx < b.w; xx++) {
        const i = (b.y + yy) * w + (b.x + xx);
        const cp = xx === 0 ? 'l' : xx === b.w - 1 ? 'r' : 'c';
        let t: string;
        if (yy < roofRows) {
          const row = yy === 0 ? 't' : yy === roofRows - 1 ? 'b' : 'm';
          t = `roof${b.roof}_${row}${cp}`;
          if (yy === 0 && b.chimney === xx) t = 'chimney';
        } else if (yy === roofRows) {
          t = b.sign === xx ? 'wall_sign' : cp === 'c' ? (xx % 2 === 1 ? 'wall_window' : 'wall_c') : `wall_${cp}`;
        } else {
          t = b.door === xx ? 'wall_door' : cp === 'c' ? 'wall_c' : `wall_${cp}`;
        }
        deco[i] = id(t);
        solid[i] = 1;
        if (b.door === xx && yy === b.h - 1) door[i] = 1;
      }
  }

  // Multi-tile objects
  for (const o of map.objects ?? []) {
    if (o.cond && !check(o.cond)) continue;
    if (o.small) {
      deco[o.y * w + o.x] = id(o.tile);
      solid[o.y * w + o.x] = 1;
      continue;
    }
    for (const [n, dx, dy] of [['tl', 0, 0], ['tr', 1, 0], ['bl', 0, 1], ['br', 1, 1]] as const) {
      const i = (o.y + dy) * w + (o.x + dx);
      deco[i] = id(`${o.tile}_${n}`);
      if (o.frames) anims.push({ i, layer: 'deco', frames: [o.tile, ...o.frames].map((t) => id(`${t}_${n}`)) });
      if (!o.walk || !dy) solid[i] = 1;
    }
  }

  // Warps make their tile walkable and mark doors.
  for (const wp of map.warps) {
    const i = wp.y * w + wp.x;
    solid[i] = 0;
    door[i] = 1;
  }

  const winds = windsOf(map, check);
  const windTiles: BuiltMap['windTiles'] = [];
  for (const [i, wind] of winds) {
    const calm = id(`wind_calm_${wind.dir === 'left' || wind.dir === 'right' ? 'h' : 'v'}`);
    const frames = [0, 1, 2, 3].map((f) => id(`wind_${wind.dir}_${f}`));
    deco[i] = calm;
    windTiles.push({ i, wind, frames, stirring: id(`wind_stir_${wind.dir}`), calm });
  }

  // Derived habitats: shore (next to water) and rock (next to rocks).
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (solid[i]) continue;
      let nearWater = false;
      let nearRock = false;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const c = ch(x + dx, y + dy);
          if (c === '~') nearWater = true;
          if (c === 'r') nearRock = true;
        }
      if (nearWater && map.rows[y][x] !== 'w' && map.rows[y][x] !== 't' && !isRoom(map)) habitats[i].push('shore');
      if (nearRock) habitats[i].push('rock');
    }

  return { w, h, ground, deco, over, solid, habitats, anims, slick, door, winds, windTiles };
}

/** Tiles reachable from (sx, sy) given collision (and optional extra blockers). */
export function reachable(b: BuiltMap, sx: number, sy: number, blocked: (x: number, y: number) => boolean = () => false): Uint8Array {
  const seen = new Uint8Array(b.w * b.h);
  const q: number[] = [sy * b.w + sx];
  seen[q[0]] = 1;
  while (q.length) {
    const i = q.shift()!;
    const x = i % b.w;
    const y = Math.floor(i / b.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= b.w || ny >= b.h) continue;
      const j = ny * b.w + nx;
      if (seen[j] || b.solid[j] || blocked(nx, ny)) continue;
      seen[j] = 1;
      q.push(j);
    }
  }
  return seen;
}
