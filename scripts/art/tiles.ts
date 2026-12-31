// 16x16 tilesets. Each area gets its own palette and some unique tiles.
// Output: one PNG per area plus a JSON name→index map the map builder uses.
import { Canvas, col, INK } from './canvas';
import { cliffTown, skyLift, skyTile } from './galehookTiles';
import { lightIsle } from './lighthouseTiles';
import { towerRooms } from './towerTiles';
import { pine, snowCap, snowGround, snowTown } from './palefrostTiles';
import type { RampName } from '../../src/data/palette';

const T = 16;
export function hash(x: number, y: number, s = 0): number {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type C = number;
interface AreaPal {
  grass: [C, C, C, C]; // dark, base, light, highlight
  path: [C, C, C, C]; // dark, base, light, detail
  pathStyle: 'cobble' | 'dirt';
  sand: [C, C, C];
  water: [C, C, C, C]; // deep, base, light, foam
  bank: [C, C]; // bank colour (wet), lip
  flower: [C, C, C];
  tree: { ramp: RampName; trunk: [C, C] };
  bankKind: 'sand' | 'grass';
  bush: number[]; // shades of tree.ramp
  hedge: number[]; // a little lighter than a bush, so careful eyes spot the gap
  mossyRocks?: boolean;
  rocky?: boolean; // bare stone ground and crags instead of grass and trees
  sky?: boolean; // open sky below cliffs instead of water
  snowy?: boolean; // snow on the ground, the roofs and the pines
  frond?: [C, C, C]; // tall grass that is not the color of the ground
  /** Trees stand alone here, on the same ground as everything else, instead of on a dark forest floor. */
  openTrees?: boolean;
  bridge: { ramp: RampName; dark: number; light: number };
  wall: RampName;
  roofs: Record<'R' | 'T' | 'B', RampName>;
}

const WOOD_BRIDGE = { ramp: 'brown', dark: 1, light: 3 } as const;
const ROOFS = { R: 'red', T: 'teal', B: 'blue' } as const;

const PAL: Record<string, AreaPal> = {
  wickham: {
    grass: [col('green', 2), col('green', 3), col('green', 4), col('green', 5)],
    path: [col('ink', 2), col('ink', 3), col('ink', 4), col('brown', 3)],
    pathStyle: 'cobble',
    sand: [col('brown', 3), col('brown', 4), col('brown', 5)],
    water: [col('blue', 1), col('blue', 2), col('blue', 3), col('blue', 5)],
    bank: [col('brown', 3), col('brown', 4)],
    flower: [col('pink', 2), col('gold', 2), col('ink', 5)],
    tree: { ramp: 'green', trunk: [col('brown', 1), col('brown', 2)] },
    bankKind: 'sand', bush: [1, 2, 3, 4], hedge: [2, 3, 4, 5], bridge: WOOD_BRIDGE, wall: 'brown', roofs: ROOFS,
  },
  mossback: {
    grass: [col('green', 1), col('green', 2), col('green', 3), col('teal', 2)],
    path: [col('brown', 1), col('brown', 2), col('brown', 3), col('brown', 4)],
    pathStyle: 'dirt',
    sand: [col('brown', 2), col('brown', 3), col('brown', 4)],
    water: [col('teal', 0), col('teal', 1), col('blue', 3), col('blue', 5)],
    bank: [col('brown', 1), col('green', 1)],
    flower: [col('purple', 3), col('pink', 2), col('gold', 2)],
    tree: { ramp: 'green', trunk: [col('brown', 0), col('brown', 1)] },
    bankKind: 'grass', bush: [0, 1, 2, 3], hedge: [1, 2, 3, 4], mossyRocks: true, bridge: WOOD_BRIDGE, wall: 'brown', roofs: ROOFS,
  },
  cindermouth: {
    grass: [col('ink', 0), col('ink', 1), col('ink', 2), col('red', 2)],
    path: [col('brown', 1), col('brown', 2), col('brown', 3), col('brown', 1)],
    pathStyle: 'cobble',
    sand: [col('ink', 2), col('ink', 3), col('ink', 4)],
    water: [col('red', 1), col('red', 2), col('red', 3), col('red', 4)], // lava
    bank: [col('red', 0), col('ink', 0)],
    flower: [col('red', 3), col('gold', 1), col('red', 4)],
    tree: { ramp: 'ink', trunk: [col('ink', 0), col('ink', 1)] },
    bankKind: 'grass', bush: [0, 1, 2, 3], hedge: [1, 2, 3, 4], rocky: true, bridge: { ramp: 'slate', dark: 0, light: 1 }, wall: 'ink', roofs: { R: 'red', T: 'slate', B: 'brown' },
  },
  market: {
    grass: [col('teal', 0), col('green', 2), col('green', 3), col('teal', 2)],
    path: [col('slate', 0), col('slate', 1), col('slate', 2), col('slate', 0)],
    pathStyle: 'cobble',
    sand: [col('brown', 2), col('brown', 3), col('brown', 4)],
    water: [col('teal', 0), col('teal', 1), col('teal', 2), col('blue', 5)],
    bank: [col('slate', 0), col('slate', 1)],
    flower: [col('gold', 2), col('pink', 2), col('ink', 5)],
    tree: { ramp: 'green', trunk: [col('brown', 0), col('brown', 1)] },
    bankKind: 'grass', bush: [1, 2, 3, 4], hedge: [2, 3, 4, 5], bridge: WOOD_BRIDGE, wall: 'brown', roofs: { R: 'red', T: 'slate', B: 'blue' },
  },
  galehook: {
    grass: [col('green', 3), col('green', 4), col('green', 5), col('gold', 2)],
    path: [col('slate', 1), col('slate', 2), INK(4), col('slate', 1)],
    pathStyle: 'cobble',
    sand: [col('brown', 3), col('brown', 4), col('brown', 5)],
    water: [col('blue', 3), col('blue', 4), col('blue', 5), INK(5)],
    bank: [col('slate', 0), col('slate', 1)],
    flower: [col('purple', 3), INK(5), col('blue', 3)],
    tree: { ramp: 'green', trunk: [col('brown', 1), col('brown', 2)] },
    bankKind: 'grass', bush: [1, 2, 3, 4], hedge: [2, 3, 4, 5], sky: true, bridge: WOOD_BRIDGE, wall: 'ink', roofs: ROOFS,
  },
  palefrost: {
    grass: [col('frost', 0), col('frost', 1), INK(5), col('blue', 5)],
    path: [col('slate', 1), col('slate', 2), col('frost', 0), col('slate', 1)],
    pathStyle: 'cobble',
    sand: [col('slate', 2), col('frost', 0), col('frost', 1)],
    water: [col('blue', 1), col('blue', 2), col('blue', 3), col('blue', 5)],
    bank: [col('slate', 2), col('frost', 0)],
    flower: [col('purple', 3), col('blue', 3), col('pink', 1)],
    tree: { ramp: 'teal', trunk: [col('brown', 0), col('brown', 1)] },
    bankKind: 'grass', bush: [0, 0, 1, 2], hedge: [0, 1, 2, 2], snowy: true, frond: [col('teal', 0), col('teal', 1), col('teal', 2)],
    bridge: WOOD_BRIDGE, wall: 'brown', roofs: { R: 'red', T: 'purple', B: 'blue' },
  },
  lighthouse: {
    grass: [col('slate', 0), col('slate', 1), col('slate', 2), col('gold', 2)],
    path: [INK(2), INK(3), INK(4), col('slate', 0)],
    pathStyle: 'cobble',
    sand: [col('slate', 2), col('frost', 0), col('frost', 1)],
    water: [col('blue', 0), col('blue', 1), col('blue', 2), col('blue', 4)],
    bank: [col('slate', 0), col('slate', 2)],
    flower: [col('gold', 1), INK(5), col('gold', 1)],
    tree: { ramp: 'blue', trunk: [col('brown', 0), col('brown', 1)] },
    bankKind: 'grass', bush: [0, 1, 1, 2], hedge: [0, 1, 2, 3], frond: [col('brown', 2), col('gold', 0), col('gold', 1)], openTrees: true,
    bridge: WOOD_BRIDGE, wall: 'ink', roofs: { R: 'red', T: 'slate', B: 'blue' },
  },
};

// ── Terrain painters ────────────────────────────────────────

function grass(c: Canvas, p: AreaPal, ox: number, oy: number, v: number, seed: number) {
  if (p.snowy) return snowGround(c, ox, oy, v, seed);
  c.fillRect(ox, oy, T, T, p.grass[1]);
  if (p.rocky) return basalt(c, p, ox, oy, v, seed);
  for (let i = 0; i < 7 + v * 2; i++) {
    const x = Math.floor(hash(i, v, seed) * 14) + 1;
    const y = Math.floor(hash(v, i, seed + 1) * 13) + 2;
    c.set(ox + x, oy + y, p.grass[0]);
    c.set(ox + x, oy + y - 1, p.grass[2]);
    if (hash(i, seed, v) > 0.6) c.set(ox + x + 1, oy + y - 1, p.grass[2]);
  }
  if (v === 3) {
    c.set(ox + 4, oy + 5, p.grass[3]); c.set(ox + 11, oy + 10, p.grass[3]);
  }
}

/** Bare volcanic ground: pebbles, short cracks and now and then a live ember. */
function basalt(c: Canvas, p: AreaPal, ox: number, oy: number, v: number, seed: number) {
  for (let i = 0; i < 4; i++) {
    const x = 1 + Math.floor(hash(i, v, seed) * 12);
    const y = 2 + Math.floor(hash(v, i, seed + 1) * 12);
    if (i % 2) c.line(ox + x, oy + y, ox + x + 2, oy + y + 1, p.grass[0]);
    else { c.set(ox + x, oy + y, p.grass[2]); c.set(ox + x + 1, oy + y, p.grass[2]); c.set(ox + x + 1, oy + y + 1, p.grass[0]); }
  }
  if (v === 3) { c.set(ox + 5, oy + 6, p.grass[3]); c.set(ox + 6, oy + 6, col('red', 3)); }
}

function flowers(c: Canvas, p: AreaPal, ox: number, oy: number, v: number) {
  grass(c, p, ox, oy, 1, 7 + v);
  const spots = v === 0 ? [[3, 4], [10, 3], [6, 10], [13, 12]] : [[4, 12], [11, 7], [2, 2], [8, 5]];
  spots.forEach(([x, y], i) => {
    const pc = p.flower[(i + v) % 3];
    c.set(ox + x, oy + y, pc); c.set(ox + x - 1, oy + y, pc); c.set(ox + x + 1, oy + y, pc); c.set(ox + x, oy + y - 1, pc); c.set(ox + x, oy + y + 1, p.grass[0]);
    c.set(ox + x, oy + y, col('gold', 2));
  });
}

function fern(c: Canvas, p: AreaPal, ox: number, oy: number, topOnly: boolean) {
  if (!topOnly) {
    c.fillRect(ox, oy, T, T, p.grass[0]);
    for (let i = 0; i < 10; i++) c.set(ox + Math.floor(hash(i, 3) * 16), oy + Math.floor(hash(3, i) * 16), p.grass[1]);
  }
  // fronds
  const [low, mid, tip] = p.frond ?? p.grass.slice(1);
  // Two staggered rows, so neighbouring tiles knit into one thicket instead of stripes.
  const fronds: Array<[number, number, number]> = [[2, 8, -1], [6, 9, 1], [10, 8, -1], [14, 9, 1], [0, 15, 1], [4, 15, -1], [8, 15, 1], [12, 15, -1], [15, 15, 0]];
  for (const [bx, by, lean] of fronds) {
    const h = 8 + Math.floor(hash(bx, by) * 2);
    for (let k = 0; k < h; k++) {
      const y = by - k;
      if (topOnly && y < 9) continue;
      const x = bx + Math.round(lean * (k / h) * 2);
      c.set(ox + x, oy + y, k > h - 3 ? tip : k > h / 2 ? mid : low);
      if (k % 3 === 1 && k < h - 1) { c.set(ox + x - 1, oy + y, mid); c.set(ox + x + 1, oy + y - 1, low); }
    }
  }
}

/** Edge-blending autotile. mask bits: 1=N 2=E 4=S 8=W are SAME terrain. */
function edgeMask(x: number, y: number, mask: number, depth: (along: number) => number): boolean {
  const n = !(mask & 1), e = !(mask & 2), s = !(mask & 4), w = !(mask & 8);
  if (n && y < depth(x)) return true;
  if (s && y > 15 - depth(x + 31)) return true;
  if (w && x < depth(y + 61)) return true;
  if (e && x > 15 - depth(y + 97)) return true;
  // rounded outer corners
  const r = 5;
  if (n && w && (x - r) ** 2 + (y - r) ** 2 > (r - 1.5) ** 2 && x < r && y < r) return true;
  if (n && e && (x - (15 - r)) ** 2 + (y - r) ** 2 > (r - 1.5) ** 2 && x > 15 - r && y < r) return true;
  if (s && w && (x - r) ** 2 + (y - (15 - r)) ** 2 > (r - 1.5) ** 2 && x < r && y > 15 - r) return true;
  if (s && e && (x - (15 - r)) ** 2 + (y - (15 - r)) ** 2 > (r - 1.5) ** 2 && x > 15 - r && y > 15 - r) return true;
  return false;
}

function pathTile(c: Canvas, p: AreaPal, ox: number, oy: number, mask: number, kind: 'path' | 'sand') {
  grass(c, p, ox, oy, mask % 3, 11);
  const depth = (a: number) => 2 + Math.floor(hash(a, mask, 5) * 2);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      if (edgeMask(x, y, mask, depth)) continue;
      let v: number;
      if (kind === 'sand') {
        v = p.sand[1];
        const h = hash(x, y, 9 + mask);
        if (h > 0.93) v = p.sand[2];
        else if (h < 0.05) v = p.sand[0];
      } else if (p.pathStyle === 'cobble') {
        // cobblestones: offset brick grid with rounded stones
        const row = Math.floor(y / 4);
        const xo = (x + (row % 2) * 3) % 6;
        const yo = y % 4;
        const mortar = xo === 0 || yo === 0;
        v = mortar ? p.path[3] : yo === 1 && xo < 3 ? p.path[2] : xo === 5 || yo === 3 ? p.path[0] : p.path[1];
      } else {
        v = p.path[1];
        const h = hash(x, y, 13 + mask);
        if (h > 0.9) v = p.path[2];
        else if (h < 0.08) v = p.path[0];
        else if (h > 0.84) v = p.path[3];
      }
      c.set(ox + x, oy + y, v);
    }
  // shadow lip where grass overhangs (top and left of path area)
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      if (edgeMask(x, y, mask, depth)) continue;
      if (edgeMask(x, y - 1, mask, depth) && y > 0) c.set(ox + x, oy + y, kind === 'sand' ? p.sand[0] : p.path[0]);
    }
}

function waterTile(c: Canvas, p: AreaPal, ox: number, oy: number, mask: number, frame: number, bankKind: 'sand' | 'grass') {
  if (p.sky) return skyTile(c, ox, oy, mask, frame, p.grass);
  if (bankKind === 'grass') grass(c, p, ox, oy, 2, 21);
  else c.fillRect(ox, oy, T, T, p.sand[1]);
  const depth = (a: number) => 3 + Math.floor(hash(a, mask, 3) * 1.6);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      if (edgeMask(x, y, mask, depth)) continue;
      let v = p.water[1];
      // gentle wave marks
      const w = (x + y * 2 + frame * 4) % 16;
      if ((y % 6 === 2 && w < 3) || (y % 6 === 5 && (w + 8) % 16 < 2)) v = p.water[2];
      if (hash(x, y, 2) < 0.04) v = p.water[0];
      c.set(ox + x, oy + y, v);
    }
  // foam lip and wet bank
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const inW = !edgeMask(x, y, mask, depth);
      if (!inW) continue;
      const nearLand = edgeMask(x, y - 1, mask, depth) || edgeMask(x - 1, y, mask, depth) || edgeMask(x + 1, y, mask, depth) || edgeMask(x, y + 1, mask, depth);
      if (nearLand) c.set(ox + x, oy + y, (x + y + frame) % 4 === 0 ? p.water[2] : p.water[3]);
    }
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      if (!edgeMask(x, y, mask, depth)) continue;
      const nearW = !edgeMask(x, y + 1, mask, depth) || !edgeMask(x + 1, y, mask, depth) || !edgeMask(x - 1, y, mask, depth) || !edgeMask(x, y - 1, mask, depth);
      if (nearW) c.set(ox + x, oy + y, p.bank[0]);
    }
}

/** Ankle-deep water you can walk through. Sides that face deep water (mask bit off) darken into it. */
function shallowTile(c: Canvas, p: AreaPal, ox: number, oy: number, mask: number, frame: number) {
  waterTile(c, p, ox, oy, 15, frame, p.bankKind);
  const depth = (a: number) => 2 + Math.floor(hash(a, mask, 7) * 3);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      if (edgeMask(x, y, mask, depth)) continue;
      const wave = (x + y * 3 + frame * 5) % 16;
      const h = hash(x, y, 19);
      c.set(ox + x, oy + y, y % 5 === 1 && wave < 4 ? p.water[3] : h > 0.95 ? p.sand[1] : h < 0.06 ? p.water[1] : p.water[2]);
    }
}

/** A street the sea gives back at low tide: dark wet cobbles and puddles, or a hint of them through deep water. */
function tideStreet(c: Canvas, p: AreaPal, ox: number, oy: number, mask: number) {
  shallowTile(c, p, ox, oy, mask, 0);
  const depth = (a: number) => 2 + Math.floor(hash(a, mask, 9) * 2);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      if (edgeMask(x, y, mask, depth)) continue;
      const row = Math.floor(y / 4);
      const xo = (x + (row % 2) * 3) % 6;
      const gap = xo === 0 || y % 4 === 0;
      const puddle = ((x - 11) / 4) ** 2 + ((y - 10) / 2.6) ** 2 < 1;
      c.set(ox + x, oy + y, puddle ? p.water[(x + y) % 7 === 0 ? 3 : 2] : gap ? p.path[0] : y % 4 === 1 && xo < 3 ? p.path[2] : p.path[1]);
    }
}

function drownedStreet(c: Canvas, p: AreaPal, ox: number, oy: number, frame: number) {
  waterTile(c, p, ox, oy, 15, frame, p.bankKind);
  for (let y = 0; y < T; y += 4) for (let x = 0; x < T; x++) if ((x + frame) % 3) c.set(ox + x, oy + y, p.water[0]);
  for (let y = 0; y < T; y++) if ((y + (y >> 2) * 3) % 5 < 3) c.set(ox + ((y >> 2) % 2 ? 4 : 11), oy + y, p.water[0]);
}

/** Inner-corner overlay: a small piece of bank in one corner (transparent elsewhere). */
function innerCorner(c: Canvas, ox: number, oy: number, corner: 'ne' | 'se' | 'sw' | 'nw', land: C, lip: C) {
  const cx = corner.includes('e') ? 15 : 0;
  const cy = corner.includes('s') ? 15 : 0;
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < 3.2) c.set(ox + x, oy + y, land);
      else if (d < 4.4) c.set(ox + x, oy + y, lip);
    }
}

function tree(c: Canvas, p: AreaPal, ox: number, oy: number, variant: number) {
  // 32x32 drawn into a 2x2 block
  const t = new Canvas(32, 32);
  t.fillRect(0, 0, 32, 32, 0);
  // shadow at base
  t.shade(t.ellipse(16, 29, 12, 3.5), p.openTrees ? 'slate' : 'green', { levels: [0, 0, 1, 1], flat: true });
  t.shade(t.rect(13, 20, 6, 10), 'brown', { levels: [0, 1, 2, 2], round: 2 });
  const lv = variant ? [1, 2, 3, 4] : [0, 1, 2, 3];
  t.shade(Canvas.union(t.circle(16, 12, 12), t.circle(8, 16, 7), t.circle(24, 16, 7), t.circle(16, 6, 8)), p.tree.ramp, { levels: lv });
  // leaf clusters
  for (let i = 0; i < 18; i++) {
    const x = 5 + Math.floor(hash(i, variant, 41) * 22);
    const y = 3 + Math.floor(hash(variant, i, 42) * 17);
    if (t.get(x, y)) { t.set(x, y, col(p.tree.ramp, lv[2])); t.set(x + 1, y + 1, col(p.tree.ramp, lv[0])); }
  }
  t.outline({ lit: true });
  // forest floor beneath
  const bg = new Canvas(32, 32);
  if (p.openTrees) for (let i = 0; i < 4; i++) grass(bg, p, (i % 2) * T, Math.floor(i / 2) * T, 0, i);
  else for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) bg.set(x, y, (hash(x, y, 77) < 0.1) !== !!p.sky ? p.grass[1] : p.grass[0]);
  bg.blit(t, 0, 0);
  c.blit(bg, ox, oy);
}

/** Basalt columns with a glowing seam, in place of trees. 32x32, drawn into a 2x2 block. */
function crag(c: Canvas, p: AreaPal, ox: number, oy: number, variant: number) {
  for (let i = 0; i < 4; i++) c.fillRect(ox + (i % 2) * 16, oy + Math.floor(i / 2) * 16, 16, 16, p.grass[0]);
  const t = new Canvas(32, 32);
  const columns = variant ? [[1, 12, 9], [21, 9, 10], [10, 3, 12], [4, 19, 9], [19, 18, 10], [12, 14, 9]] : [[0, 9, 10], [10, 6, 10], [20, 3, 11], [5, 16, 10], [23, 17, 8], [14, 14, 10]];
  for (const [x, y, w] of columns) {
    t.shade(t.poly([[x, y + 3], [x + w * 0.35, y], [x + w, y + 2], [x + w, 31], [x, 31]]), 'ink', { levels: [0, 1, 2, 3], round: 3 });
    t.shade(t.poly([[x + 1, y + 3], [x + w * 0.35, y + 1], [x + w - 1, y + 2.5], [x + w * 0.6, y + 5]]), 'ink', { levels: [2, 3, 3, 4], inner: 'none', round: 1 });
  }
  const sx = variant ? 11 : 15;
  for (let y = 19; y < 31; y++) t.set(sx + Math.round(Math.sin(y * 0.8)), y, col('red', y % 4 === 0 ? 3 : 2));
  t.outline({ lit: true });
  c.blit(t, ox, oy);
}

/** Riveted iron plates of the old foundry. */
function ironFloor(c: Canvas, ox: number, oy: number, v: number) {
  c.fillRect(ox, oy, T, T, col('slate', 0));
  c.fillRect(ox, oy, T, 1, col('slate', 1)); c.fillRect(ox, oy, 1, T, col('slate', 1));
  c.fillRect(ox, oy + 15, T, 1, col('ink', 0)); c.fillRect(ox + 15, oy, 1, T, col('ink', 0));
  for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]] as const) { c.set(ox + x, oy + y, col('ink', 3)); c.set(ox + x, oy + y + 1, col('ink', 0)); }
  if (v) { c.line(ox + 6, oy + 9, ox + 9, oy + 7, col('brown', 1)); c.set(ox + 8, oy + 10, col('brown', 2)); c.set(ox + 9, oy + 10, col('brown', 1)); }
}

function floorTile(c: Canvas, p: AreaPal, ox: number, oy: number, v: number) {
  if (p.rocky) return ironFloor(c, ox, oy, v);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const h = hash(x, y, 31 + v);
    c.set(ox + x, oy + y, h < 0.9 ? p.path[0] : h < 0.96 ? p.path[1] : p.grass[0]);
  }
  const leaves = v ? [[3, 4, 1], [10, 11, 2]] : [[2, 9, 2], [11, 4, 2]];
  const lc = [col('red', 2), p.path[2], p.grass[1]];
  for (const [x, y, k] of leaves) { c.set(ox + x, oy + y, lc[k]); c.set(ox + x + 1, oy + y, lc[k]); c.set(ox + x, oy + y + 1, p.path[0]); }
}

// ── Object tiles (drawn on top of grass unless noted) ─────

function onGrass(c: Canvas, p: AreaPal, ox: number, oy: number, draw: (t: Canvas) => void, base: 'grass' | 'sand' | 'path' | 'none' = 'none') {
  const t = new Canvas(16, 16);
  draw(t);
  t.outline({ lit: true });
  if (base === 'grass') grass(c, p, ox, oy, 0, 3);
  else if (base === 'sand') c.fillRect(ox, oy, T, T, p.sand[1]);
  else if (base === 'path') pathTile(c, p, ox, oy, 15, 'path');
  c.blit(t, ox, oy);
}

// ── Building tiles ─────────────────────────────────────────

function roof(c: Canvas, ox: number, oy: number, ramp: RampName, row: 't' | 'm' | 'b', colPos: 'l' | 'c' | 'r') {
  const r = (d: number) => col(ramp, d);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      // shingle rows
      const sy = y % 4;
      const sx = (x + (Math.floor(y / 4) % 2) * 4) % 8;
      let v = sy === 3 ? r(1) : sx === 0 ? r(1) : sy === 0 ? r(3) : r(2);
      if (row === 't' && y < 4) v = y < 2 ? r(1) : r(3); // ridge
      if (row === 'b' && y > 12) v = y === 15 ? r(0) : r(1); // eave shadow
      if (colPos === 'l' && x < 2) v = x === 0 ? r(0) : r(1);
      if (colPos === 'r' && x > 13) v = x === 15 ? r(0) : r(1);
      c.set(ox + x, oy + y, v);
    }
}

function wall(c: Canvas, ox: number, oy: number, kind: 'l' | 'c' | 'r' | 'window' | 'door' | 'sign' | 'base', wallRamp: RampName) {
  const w = (d: number) => col(wallRamp, d);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      let v = (y % 5 === 4) ? w(3) : w(4);
      if (y < 2) v = col('brown', 1); // top beam shadow
      if (kind === 'l' && x < 2) v = col('brown', 2);
      if (kind === 'r' && x > 13) v = col('brown', 1);
      if (y > 13) v = col('ink', 2); // foundation
      c.set(ox + x, oy + y, v);
    }
  if (kind === 'window') {
    c.fillRect(ox + 3, oy + 3, 10, 9, col('brown', 1));
    c.fillRect(ox + 4, oy + 4, 8, 7, col('blue', 3));
    c.fillRect(ox + 4, oy + 4, 3, 3, col('blue', 5));
    c.fillRect(ox + 7, oy + 4, 1, 7, col('brown', 2));
    c.fillRect(ox + 4, oy + 7, 8, 1, col('brown', 2));
    c.fillRect(ox + 2, oy + 12, 12, 2, col('brown', 3));
    c.set(ox + 4, oy + 11, col('pink', 2)); c.set(ox + 6, oy + 11, col('red', 3)); c.set(ox + 10, oy + 11, col('pink', 2));
  }
  if (kind === 'door') {
    c.fillRect(ox + 3, oy + 2, 10, 14, col('brown', 0));
    c.fillRect(ox + 4, oy + 3, 8, 13, col('brown', 2));
    for (let y = 4; y < 16; y += 3) c.fillRect(ox + 4, oy + y, 8, 1, col('brown', 1));
    c.fillRect(ox + 4, oy + 3, 1, 13, col('brown', 3));
    c.set(ox + 10, oy + 9, col('gold', 2));
  }
  if (kind === 'sign') {
    c.fillRect(ox + 2, oy + 3, 12, 8, col('brown', 1));
    c.fillRect(ox + 3, oy + 4, 10, 6, col('brown', 3));
    // lantern emblem
    c.fillRect(ox + 7, oy + 5, 2, 1, col('ink', 1));
    c.fillRect(ox + 6, oy + 6, 4, 3, col('gold', 2));
    c.set(ox + 7, oy + 7, col('red', 3)); c.set(ox + 8, oy + 7, col('red', 4));
  }
}

// ── Interior tiles ─────────────────────────────────────────

function interior(c: Canvas, ox: number, oy: number, name: string) {
  const wood = (x: number, y: number) => {
    const plank = Math.floor(y / 4);
    const seam = (x + plank * 5) % 16 === 0;
    return y % 4 === 3 ? col('brown', 2) : seam ? col('brown', 2) : hash(x, y, plank) > 0.92 ? col('brown', 4) : col('brown', 3);
  };
  const fillFloor = () => { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) c.set(ox + x, oy + y, wood(x, y)); };
  const obj = (draw: (t: Canvas) => void, floor = true) => {
    if (floor) fillFloor();
    const t = new Canvas(16, 16);
    draw(t);
    t.outline({ lit: true });
    c.blit(t, ox, oy);
  };
  switch (name) {
    case 'i_floor': return fillFloor();
    case 'i_void': return c.fillRect(ox, oy, T, T, col('ink', 0));
    case 'i_wall_top': c.fillRect(ox, oy, T, T, col('ink', 1)); c.fillRect(ox, oy + 13, T, 3, col('brown', 1)); return;
    case 'i_wall': case 'i_wall_window': case 'i_wall_shelf': case 'i_wall_picture': case 'i_wall_clock': {
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) c.set(ox + x, oy + y, y > 10 ? (y === 11 ? col('brown', 4) : col('brown', 2)) : (x % 4 === 0 ? col('gold', 0) : col('red', 2)));
      // wallpaper stripes are warm red; wainscot below
      for (let y = 0; y < 11; y++) for (let x = 0; x < T; x++) c.set(ox + x, oy + y, x % 4 === 0 ? col('pink', 0) : col('red', 1));
      if (name === 'i_wall_window') { c.fillRect(ox + 3, oy + 2, 10, 8, col('brown', 1)); c.fillRect(ox + 4, oy + 3, 8, 6, col('blue', 4)); c.fillRect(ox + 4, oy + 3, 3, 2, col('blue', 5)); c.fillRect(ox + 7, oy + 3, 1, 6, col('brown', 2)); }
      if (name === 'i_wall_picture') { c.fillRect(ox + 4, oy + 2, 8, 7, col('gold', 1)); c.fillRect(ox + 5, oy + 3, 6, 5, col('teal', 1)); c.fillRect(ox + 5, oy + 6, 6, 2, col('green', 3)); c.set(ox + 9, oy + 4, col('gold', 2)); }
      if (name === 'i_wall_clock') { c.fillRect(ox + 5, oy + 2, 6, 7, col('brown', 2)); c.fillRect(ox + 6, oy + 3, 4, 4, col('ink', 5)); c.set(ox + 8, oy + 4, INK(0)); c.set(ox + 8, oy + 5, INK(0)); c.set(ox + 7, oy + 5, INK(0)); }
      if (name === 'i_wall_shelf') { c.fillRect(ox + 1, oy + 6, 14, 2, col('brown', 2)); c.fillRect(ox + 2, oy + 2, 3, 4, col('blue', 2)); c.fillRect(ox + 6, oy + 3, 2, 3, col('green', 3)); c.fillRect(ox + 10, oy + 1, 4, 5, col('gold', 1)); c.set(ox + 11, oy + 3, col('red', 3)); }
      return;
    }
    case 'i_mat': fillFloor(); c.fillRect(ox + 2, oy + 4, 12, 10, col('red', 1)); c.fillRect(ox + 3, oy + 5, 10, 8, col('red', 2)); for (let x = 3; x < 13; x += 2) c.set(ox + x, oy + 9, col('gold', 1)); return;
    case 'i_rug': fillFloor(); c.fillRect(ox, oy + 1, T, 14, col('teal', 1)); c.fillRect(ox, oy + 3, T, 10, col('teal', 2)); for (let x = 1; x < 16; x += 4) c.set(ox + x, oy + 8, col('gold', 2)); return;
    case 'i_bed_t': return obj((t) => { t.shade(t.rect(1, 1, 14, 15), 'brown', { levels: [1, 2, 3, 4], round: 2 }); t.shade(t.rect(3, 3, 10, 6), 'frost', { round: 2 }); t.shade(t.rect(2, 10, 12, 6), 'blue', { levels: [1, 2, 3, 4], round: 1 }); });
    case 'i_bed_b': return obj((t) => { t.shade(t.rect(2, 0, 12, 12), 'blue', { levels: [1, 2, 3, 4], round: 2 }); t.shade(t.rect(1, 11, 14, 4), 'brown', { levels: [1, 2, 3, 4], round: 1 }); for (let x = 3; x < 13; x += 3) t.set(x, 5, col('gold', 2)); });
    case 'i_table_l': return obj((t) => { t.shade(t.rect(1, 3, 15, 8), 'brown', { levels: [2, 3, 4, 5], round: 1.5 }); t.fillRect(2, 11, 2, 4, col('brown', 1)); t.shade(t.ellipse(8, 6, 3, 2), 'ink', { levels: [3, 4, 5, 5] }); });
    case 'i_table_r': return obj((t) => { t.shade(t.rect(0, 3, 15, 8), 'brown', { levels: [2, 3, 4, 5], round: 1.5 }); t.fillRect(12, 11, 2, 4, col('brown', 1)); t.fillRect(5, 4, 3, 3, col('red', 2)); t.set(6, 3, col('ink', 5)); });
    case 'i_chair': return obj((t) => { t.shade(t.rect(4, 2, 8, 6), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.shade(t.rect(4, 8, 8, 4), 'brown', { levels: [2, 3, 4, 4], round: 1 }); t.fillRect(4, 12, 1, 3, col('brown', 1)); t.fillRect(11, 12, 1, 3, col('brown', 1)); });
    case 'i_shelf_t': return obj((t) => { t.shade(t.rect(1, 0, 14, 16), 'brown', { levels: [0, 1, 2, 3], round: 1 }); for (const [x, w, r] of [[2, 3, 'blue'], [5, 2, 'red'], [8, 3, 'green'], [11, 3, 'gold']] as const) t.shade(t.rect(x, 3, w, 10), r, { round: 1 }); t.fillRect(2, 13, 12, 2, col('brown', 2)); }, false);
    case 'i_shelf_b': return obj((t) => { t.shade(t.rect(1, 0, 14, 14), 'brown', { levels: [0, 1, 2, 3], round: 1 }); for (const [x, w, r] of [[2, 4, 'purple'], [7, 2, 'teal'], [10, 4, 'brown']] as const) t.shade(t.rect(x, 2, w, 9), r, { round: 1 }); t.fillRect(2, 11, 12, 2, col('brown', 2)); });
    case 'i_hearth_t': return obj((t) => { t.shade(t.rect(1, 0, 14, 16), 'ink', { levels: [1, 2, 3, 3], round: 1 }); t.fillRect(3, 3, 10, 13, col('ink', 0)); t.fillRect(1, 0, 14, 3, col('brown', 2)); }, false);
    case 'i_hearth_b': case 'i_hearth_b2': return obj((t) => {
      t.shade(t.rect(1, 0, 14, 14), 'ink', { levels: [1, 2, 3, 3], round: 1 });
      t.fillRect(3, 0, 10, 10, col('ink', 0));
      const f = name === 'i_hearth_b2' ? 1 : 0;
      t.shade(t.ellipse(8, 7 - f, 4, 5 + f), 'red', { levels: [2, 3, 4, 4], inner: 'none' });
      t.shade(t.ellipse(8, 8, 2, 2.5), 'gold', { inner: 'none' });
      t.fillRect(4, 9, 8, 2, col('brown', 1));
    });
    case 'i_plant': return obj((t) => { t.shade(t.rect(5, 10, 6, 5), 'red', { levels: [0, 1, 2, 2], round: 1.5 }); t.shade(Canvas.union(t.circle(8, 6, 4), t.circle(5, 8, 3), t.circle(11, 8, 3)), 'green', { levels: [1, 2, 3, 4] }); });
    case 'i_counter': return obj((t) => { t.shade(t.rect(0, 2, 16, 13), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.fillRect(0, 2, 16, 3, col('brown', 4)); });
    case 'i_barrel': return obj((t) => { t.shade(t.ellipse(8, 8, 6, 7), 'brown', { levels: [1, 2, 3, 4] }); t.fillRect(2, 4, 12, 1, col('slate', 1)); t.fillRect(2, 11, 12, 1, col('slate', 1)); });
    case 'i_crate': return obj((t) => { t.shade(t.rect(2, 2, 12, 12), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.line(3, 3, 12, 12, col('brown', 1)); t.line(3, 12, 12, 3, col('brown', 1)); });
    case 'i_pedestal': return obj((t) => {
      t.shade(t.rect(4, 9, 8, 6), 'ink', { levels: [2, 3, 4, 5], round: 1.5 });
      t.shade(t.ellipse(8, 5, 4, 4.5), 'frost', { inner: 'none' });
      t.fillRect(6, 0, 4, 2, col('brown', 1));
      t.set(8, 5, col('gold', 2)); t.set(7, 6, col('gold', 1));
    });
    case 'i_lantern_rack': return obj((t) => { t.fillRect(1, 2, 14, 1, col('brown', 1)); for (const x of [3, 8, 13]) { t.fillRect(x - 1, 4, 3, 5, col('gold', 1)); t.set(x, 6, col('red', 3)); t.set(x, 3, col('ink', 1)); } t.shade(t.rect(1, 10, 14, 4), 'brown', { levels: [1, 2, 3, 4], round: 1 }); });
    case 'i_stove': return obj((t) => { t.shade(t.rect(1, 2, 14, 13), 'slate', { levels: [0, 1, 2], round: 1.5 }); t.fillRect(3, 3, 4, 2, col('ink', 1)); t.fillRect(9, 3, 4, 2, col('ink', 1)); t.fillRect(4, 8, 8, 5, col('ink', 1)); t.set(7, 10, col('red', 3)); t.set(8, 11, col('gold', 2)); });
    case 'i_bread': return obj((t) => { t.shade(t.rect(0, 4, 16, 11), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.fillRect(0, 4, 16, 2, col('brown', 4)); for (const x of [2, 7, 11]) t.shade(t.ellipse(x + 1.5, 3, 2.5, 2), 'gold', { levels: [0, 1, 2] }); });
    case 'i_desk': return obj((t) => { t.shade(t.rect(0, 3, 16, 9), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.fillRect(3, 4, 6, 4, col('ink', 5)); t.line(4, 5, 7, 5, col('ink', 3)); t.line(4, 6, 8, 6, col('ink', 3)); t.fillRect(11, 2, 2, 4, col('gold', 1)); t.fillRect(1, 12, 2, 3, col('brown', 1)); t.fillRect(13, 12, 2, 3, col('brown', 1)); });
    case 'i_nets': return obj((t) => { for (let i = 0; i < 16; i += 3) { t.line(i, 1, i + 4, 14, col('ink', 4)); t.line(i + 4, 1, i, 14, col('ink', 4)); } t.fillRect(0, 0, 16, 2, col('brown', 2)); }, true);
    case 'i_anvil': return obj((t) => { t.shade(t.rect(4, 11, 8, 4), 'brown', { levels: [0, 1, 2, 3], round: 1 }); t.fillRect(6, 8, 4, 3, col('slate', 0)); t.shade(t.poly([[0, 4], [4, 3], [15, 3], [15, 8], [5, 8], [3, 6]]), 'slate', { round: 2 }); t.line(6, 4, 11, 4, col('red', 3)); t.set(8, 4, col('red', 4)); });
    default: throw new Error(`unknown interior tile ${name}`);
  }
}

// ── Tileset assembly ───────────────────────────────────────

export interface Tileset {
  canvas: Canvas;
  names: Record<string, number>;
}

class Builder {
  names: Record<string, number> = {};
  draws: Array<(c: Canvas, ox: number, oy: number) => void> = [];
  add(name: string, fn: (c: Canvas, ox: number, oy: number) => void) {
    this.names[name] = this.draws.length;
    this.draws.push(fn);
  }
  /** 2x2 block: adds four named tiles from a 32x32 painter. */
  add2x2(base: string, fn: (c: Canvas, ox: number, oy: number) => void) {
    const big = new Canvas(32, 32);
    fn(big, 0, 0);
    const parts = [['tl', 0, 0], ['tr', 16, 0], ['bl', 0, 16], ['br', 16, 16]] as const;
    for (const [n, x, y] of parts) this.add(`${base}_${n}`, (c, ox, oy) => { for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 16; xx++) { const v = big.get(x + xx, y + yy); if (v) c.set(ox + xx, oy + yy, v); } });
  }
  build(cols = 16): Tileset {
    const rows = Math.ceil(this.draws.length / cols);
    const c = new Canvas(cols * T, rows * T);
    this.draws.forEach((fn, i) => fn(c, (i % cols) * T, Math.floor(i / cols) * T));
    return { canvas: c, names: this.names };
  }
}

function outdoor(area: string): Tileset {
  const p = PAL[area];
  const b = new Builder();
  for (let v = 0; v < 4; v++) b.add(`grass_${v}`, (c, x, y) => grass(c, p, x, y, v, 1));
  b.add('flowers_0', (c, x, y) => flowers(c, p, x, y, 0));
  b.add('flowers_1', (c, x, y) => flowers(c, p, x, y, 1));
  for (let v = 0; v < 2; v++) b.add(`floor_${v}`, (c, x, y) => floorTile(c, p, x, y, v));
  b.add('fern', (c, x, y) => fern(c, p, x, y, false));
  b.add('fern_top', (c, x, y) => fern(c, p, x, y, true));
  for (let m = 0; m < 16; m++) b.add(`path_${m}`, (c, x, y) => pathTile(c, p, x, y, m, 'path'));
  for (let m = 0; m < 16; m++) b.add(`sand_${m}`, (c, x, y) => pathTile(c, p, x, y, m, 'sand'));
  const { bankKind } = p;
  for (let f = 0; f < 2; f++) for (let m = 0; m < 16; m++) b.add(`water_${m}_${f}`, (c, x, y) => waterTile(c, p, x, y, m, f, bankKind));
  for (let f = 0; f < 2; f++) for (let m = 0; m < 16; m++) b.add(`shallows_${m}_${f}`, (c, x, y) => shallowTile(c, p, x, y, m, f));
  for (const k of ['ne', 'se', 'sw', 'nw'] as const) {
    b.add(`water_ic_${k}`, (c, x, y) => p.sky ? undefined : innerCorner(c, x, y, k, bankKind === 'sand' ? p.sand[1] : p.grass[1], p.bank[0]));
    b.add(`path_ic_${k}`, (c, x, y) => innerCorner(c, x, y, k, p.grass[1], p.grass[0]));
    b.add(`sand_ic_${k}`, (c, x, y) => innerCorner(c, x, y, k, p.grass[1], p.grass[0]));
  }
  b.add2x2('tree', (c, x, y) => p.snowy ? pine(c, x, y, 0) : (p.rocky ? crag : tree)(c, p, x, y, 0));
  b.add2x2('treeb', (c, x, y) => p.snowy ? pine(c, x, y, 1) : (p.rocky ? crag : tree)(c, p, x, y, 1));
  b.add('bush', (c, x, y) => onGrass(c, p, x, y, (t) => {
    t.shade(Canvas.union(t.circle(8, 9, 6), t.circle(4, 10, 4), t.circle(12, 10, 4)), p.tree.ramp, { levels: p.bush });
    if (p.snowy) t.flat(Canvas.union(t.ellipse(8, 5.5, 5, 2.6), t.ellipse(3.6, 8, 2.6, 1.4), t.ellipse(12.4, 8, 2.6, 1.4)), INK(5));
  }));
  b.add('hedge_secret', (c, x, y) => onGrass(c, p, x, y, (t) => {
    t.shade(Canvas.union(t.circle(8, 9, 6), t.circle(4, 10, 4), t.circle(12, 10, 4)), p.tree.ramp, { levels: p.hedge });
    t.set(8, 12, col(p.tree.ramp, 0)); t.set(7, 13, col(p.tree.ramp, 0)); t.set(9, 13, col(p.tree.ramp, 0));
  }));
  b.add('rock', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(t.ellipse(8, 9, 6.5, 5.5), 'ink', { levels: [1, 2, 3, 4] }); if (p.mossyRocks) t.shade(t.ellipse(6, 5.5, 4, 2), 'green', { levels: [2, 3, 4, 4], inner: 'none' }); if (p.snowy) t.flat(t.ellipse(7.5, 5.4, 4.6, 1.8), INK(5)); }));
  b.add('boulder', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(Canvas.union(t.ellipse(6, 9, 6, 6), t.ellipse(11, 7, 5, 6)), 'brown', { levels: [0, 1, 2, 3] }); }));
  b.add('stump', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(t.rect(3, 6, 10, 8), 'brown', { levels: [0, 1, 2, 3], round: 2 }); t.shade(t.ellipse(8, 6, 5, 2.5), 'brown', { levels: [2, 3, 4, 5], inner: 'none' }); t.set(8, 6, col('brown', 2)); }));
  b.add('log_l', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(t.rect(2, 5, 14, 8), 'brown', { levels: [0, 1, 2, 3], round: 2.5 }); t.shade(t.ellipse(3, 9, 2, 4), 'brown', { levels: [3, 4, 5, 5], inner: 'none' }); t.set(3, 9, col('brown', 2)); }));
  b.add('log_r', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(t.rect(0, 5, 14, 8), 'brown', { levels: [0, 1, 2, 3], round: 2.5 }); t.shade(t.ellipse(8, 6, 3, 1), 'green', { levels: [3, 4, 5, 5], inner: 'none' }); }));
  b.add('mushrooms', (c, x, y) => { floorTile(c, p, x, y, 1); const t = new Canvas(16, 16); for (const [mx, my, r] of [[4, 10, 2.5], [10, 12, 2], [12, 6, 2.2]] as const) { t.fillRect(mx, my, 1, 3, col('ink', 5)); t.shade(t.ellipse(mx + 0.5, my, r, r * 0.7), 'pink', { inner: 'none' }); t.set(mx, my - 1, col('ink', 5)); } t.outline(); c.blit(t, x, y); });
  b.add('fence_h', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(0, 6, 16, 2, col('brown', 4)); t.fillRect(0, 10, 16, 2, col('brown', 3)); t.fillRect(2, 4, 3, 11, col('brown', 3)); t.fillRect(11, 4, 3, 11, col('brown', 3)); t.fillRect(2, 4, 3, 1, col('brown', 5)); t.fillRect(11, 4, 3, 1, col('brown', 5)); }));
  b.add('fence_v', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(6, 0, 3, 16, col('brown', 3)); t.fillRect(6, 0, 1, 16, col('brown', 4)); }));
  b.add('sign', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(7, 9, 2, 6, col('brown', 1)); t.shade(t.rect(2, 2, 12, 8), 'brown', { levels: [2, 3, 4, 5], round: 1 }); t.line(4, 5, 11, 5, col('brown', 1)); t.line(4, 7, 9, 7, col('brown', 1)); }));
  b.add('lamp_base', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(7, 0, 2, 13, col('slate', 0)); t.fillRect(7, 0, 1, 13, col('slate', 1)); t.fillRect(5, 13, 6, 2, col('slate', 0)); }));
  b.add('lamp_top', (c, x, y) => { const t = new Canvas(16, 16); t.fillRect(7, 10, 2, 6, col('slate', 0)); t.shade(t.rect(4, 3, 8, 8), 'gold', { round: 2 }); t.fillRect(5, 1, 6, 2, col('slate', 0)); t.set(7, 6, col('red', 4)); t.set(8, 7, col('ink', 5)); t.outline(); c.blit(t, x, y); });
  b.add('crate', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(t.rect(2, 2, 12, 12), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.line(3, 7, 12, 7, col('brown', 1)); t.fillRect(2, 2, 2, 2, col('slate', 1)); t.fillRect(12, 12, 2, 2, col('slate', 1)); t.line(7, 9, 7, 12, col('ink', 4)); }));
  b.add('barrel', (c, x, y) => onGrass(c, p, x, y, (t) => { t.shade(t.ellipse(8, 8, 6, 7), 'brown', { levels: [1, 2, 3, 4] }); t.fillRect(2, 4, 12, 1, col('slate', 1)); t.fillRect(2, 11, 12, 1, col('slate', 1)); }, 'none'));
  b.add('nets', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(1, 1, 2, 14, col('brown', 2)); t.fillRect(13, 1, 2, 14, col('brown', 2)); for (let i = 3; i < 13; i += 2) for (let j = 3; j < 14; j += 2) t.set(i + (j % 4 === 3 ? 1 : 0), j, col('ink', 4)); t.fillRect(3, 2, 10, 1, col('ink', 3)); }, 'none'));
  b.add('dock', (c, x, y) => { for (let yy = 0; yy < T; yy++) for (let xx = 0; xx < T; xx++) c.set(x + xx, y + yy, yy % 4 === 3 ? col('brown', 1) : (xx + Math.floor(yy / 4) * 7) % 16 === 0 ? col('brown', 2) : hash(xx, yy, 4) > 0.94 ? col('brown', 4) : col('brown', 3)); });
  b.add('dock_edge', (c, x, y) => { waterTile(c, p, x, y, 15, 0, bankKind); for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < T; xx++) c.set(x + xx, y + yy, yy === 7 ? col('brown', 0) : yy % 4 === 3 ? col('brown', 1) : col('brown', 3)); c.fillRect(x + 2, y + 8, 3, 6, col('brown', 1)); c.fillRect(x + 11, y + 8, 3, 6, col('brown', 1)); c.fillRect(x + 2, y + 13, 3, 1, p.water[3]); c.fillRect(x + 11, y + 13, 3, 1, p.water[3]); });
  b.add('dock_plank_loose', (c, x, y) => { for (let yy = 0; yy < T; yy++) for (let xx = 0; xx < T; xx++) c.set(x + xx, y + yy, yy % 4 === 3 ? col('brown', 1) : col('brown', 3)); c.fillRect(x + 3, y + 4, 10, 3, col('brown', 4)); c.set(x + 4, y + 5, col('ink', 1)); c.set(x + 11, y + 5, col('ink', 1)); });
  b.add('bridge', (c, x, y) => { waterTile(c, p, x, y, 15, 0, bankKind); for (let yy = 0; yy < T; yy++) for (let xx = 2; xx < 14; xx++) c.set(x + xx, y + yy, col(p.bridge.ramp, yy % 3 === 2 ? p.bridge.dark : p.bridge.light)); c.fillRect(x + 1, y, 1, 16, col(p.bridge.ramp, 0)); c.fillRect(x + 14, y, 1, 16, col(p.bridge.ramp, 0)); });
  b.add('stepstone', (c, x, y) => { waterTile(c, p, x, y, 15, 0, bankKind); const t = new Canvas(16, 16); t.shade(t.ellipse(8, 8, 6, 5), 'ink', { levels: [2, 3, 4, 5] }); t.outline(); c.blit(t, x, y); });
  b.add('tidepool', (c, x, y) => { c.fillRect(x, y, T, T, p.sand[1]); const t = new Canvas(16, 16); t.shade(t.ellipse(8, 8, 6, 4.5), 'ink', { levels: [2, 3, 3, 4] }); t.flat(t.ellipse(8, 8, 4, 2.6), col('blue', 3)); t.set(6, 7, col('blue', 5)); t.set(10, 9, col('pink', 1)); t.outline(); c.blit(t, x, y); });
  b.add('shell', (c, x, y) => { pathTile(c, p, x, y, 15, 'sand'); c.set(x + 5, y + 6, col('pink', 2)); c.set(x + 6, y + 6, col('ink', 5)); c.set(x + 5, y + 7, col('pink', 1)); c.set(x + 11, y + 11, col('ink', 5)); c.set(x + 12, y + 11, col('pink', 2)); });
  // buildings
  for (const key of ['R', 'T', 'B'] as const)
    for (const row of ['t', 'm', 'b'] as const) for (const cp of ['l', 'c', 'r'] as const) b.add(`roof${key}_${row}${cp}`, (c, x, y) => { roof(c, x, y, p.roofs[key], row, cp); if (p.snowy && row !== 'b') snowCap(c, x, y, row === 't' ? 12 : 3); });
  for (const k of ['l', 'c', 'r', 'window', 'door', 'sign'] as const) b.add(`wall_${k}`, (c, x, y) => wall(c, x, y, k, p.wall));
  b.add('chimney', (c, x, y) => { roof(c, x, y, 'red', 'm', 'c'); c.fillRect(x + 4, y, 8, 12, col('brown', 1)); c.fillRect(x + 4, y, 8, 2, col('ink', 1)); c.fillRect(x + 5, y + 2, 6, 10, col('red', 1)); });
  // shrine 3x2 and tent 2x2 (Mossback); also generic dark tile
  b.add2x2('tent', (c, x, y) => {
    grass(c, p, x, y, 0, 9); grass(c, p, x + 16, y, 1, 9); grass(c, p, x, y + 16, 2, 9); grass(c, p, x + 16, y + 16, 0, 9);
    const t = new Canvas(32, 32);
    t.shade(t.poly([[16, 2], [30, 28], [2, 28]]), 'gold', { levels: [0, 1, 2], round: 3 });
    t.shade(t.poly([[16, 8], [21, 28], [11, 28]]), 'brown', { levels: [0, 1, 1, 2], round: 1 });
    t.line(16, 1, 16, 28, col('brown', 1));
    t.outline();
    c.blit(t, x, y);
  });
  b.add('campfire', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(3, 11, 10, 2, col('brown', 1)); t.line(3, 13, 12, 10, col('brown', 2)); t.shade(t.ellipse(8, 8, 3.5, 4.5), 'red', { levels: [2, 3, 4, 4], inner: 'none' }); t.shade(t.ellipse(8, 9, 1.6, 2), 'gold', { inner: 'none' }); }));
  b.add('campfire2', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(3, 11, 10, 2, col('brown', 1)); t.line(3, 13, 12, 10, col('brown', 2)); t.shade(t.ellipse(8, 7, 3, 5.5), 'red', { levels: [2, 3, 4, 4], inner: 'none' }); t.shade(t.ellipse(8, 9, 1.6, 2.4), 'gold', { inner: 'none' }); }));
  const shrine = (lit: boolean) => (c: Canvas, x: number, y: number) => {
    for (let i = 0; i < 4; i++) grass(c, p, x + (i % 2) * 16, y + Math.floor(i / 2) * 16, i, 15);
    const t = new Canvas(32, 32);
    t.shade(t.rect(4, 20, 24, 10), 'ink', { levels: [1, 2, 3, 4], round: 2 });
    t.shade(t.rect(9, 6, 14, 16), 'ink', { levels: [2, 3, 4, 5], round: 2 });
    t.shade(t.ellipse(16, 6, 7, 3), 'ink', { levels: [2, 3, 4, 5], inner: 'none' });
    t.shade(t.ellipse(8, 22, 4, 2), 'green', { levels: [2, 3, 4, 4], inner: 'none' });
    t.fillRect(12, 10, 8, 8, col('ink', 1));
    if (lit) {
      t.shade(t.ellipse(16, 13, 3, 4.5), 'red', { levels: [2, 3, 4, 4], inner: 'none' });
      t.shade(t.ellipse(16, 14, 1.5, 2), 'gold', { inner: 'none' });
    } else {
      t.set(16, 15, col('slate', 1)); t.set(16, 14, col('slate', 2)); t.set(16, 16, col('ink', 3));
    }
    t.outline();
    c.blit(t, x, y);
  };
  b.add2x2('shrine', shrine(false));
  b.add2x2('shrinelit', shrine(true));
  if (p === PAL.wickham || p === PAL.cindermouth || p === PAL.market || p === PAL.galehook || p === PAL.palefrost) for (const lit of [false, true]) b.add2x2(lit ? 'waylamplit' : 'waylamp', (c) => waylamp(c, lit));
  b.add('dark', (c, x, y) => c.fillRect(x, y, T, T, col('green', 0)));
  if (area === 'mossback') b.add2x2('rockslide', (c, x, y) => rockslide(c, p, x, y));
  if (area === 'cindermouth') forgeTown(b, p);
  if (area === 'market') { marketTown(b, p); skyLift(b); }
  if (area === 'galehook') cliffTown(b);
  if (area === 'palefrost') snowTown(b);
  if (area === 'lighthouse') lightIsle(b, (c, x, y, frame) => waterTile(c, p, x, y, 15, frame, bankKind));
  if (area === 'market' || area === 'wickham') ferry(b);
  return b.build();
}

/** A tall lamp on round stone steps. It stands on whatever ground is under it. */
function waylamp(c: Canvas, lit: boolean) {
  const t = new Canvas(32, 32);
  t.shade(t.ellipse(16, 28, 11, 3.2), 'slate', { levels: [0, 1, 1, 2] });
  t.shade(t.rect(11, 22, 10, 5), 'slate', { levels: [0, 1, 2, 2], round: 1 });
  // stone pillar with a brass band
  t.shade(t.poly([[13, 15], [19, 15], [20, 23], [12, 23]]), 'slate', { levels: [0, 1, 2, 2], round: 2 });
  t.fillRect(13, 18, 6, 1, col('gold', 1));
  // six-sided lantern: brass foot, glass panes, pointed roof
  t.shade(t.rect(10, 14, 12, 2), 'gold');
  t.shade(t.poly([[11, 6], [21, 6], [22, 14], [10, 14]]), lit ? 'gold' : 'slate', { levels: lit ? [1, 2, 2] : [0, 0, 1], round: 2 });
  if (lit) { t.flat(t.ellipse(16, 10, 2.4, 3.4), col('ink', 5)); t.fillRect(15, 12, 2, 1, col('red', 4)); }
  else t.line(12, 8, 13, 11, col('slate', 2));
  t.fillRect(13, 6, 1, 8, col('brown', 1)); t.fillRect(18, 6, 1, 8, col('brown', 1));
  t.shade(t.poly([[8, 6], [13, 2], [19, 2], [24, 6]]), 'teal', { levels: [0, 1, 2], round: 1 });
  t.fillRect(15, 0, 2, 2, col('gold', 1));
  t.outline();
  c.blit(t, 0, 0);
}

function rockslide(c: Canvas, p: AreaPal, x: number, y: number) {
  for (let i = 0; i < 4; i++) pathTile(c, p, x + (i % 2) * 16, y + Math.floor(i / 2) * 16, 15, 'path');
  const t = new Canvas(32, 32);
  for (const [cx, cy, rx, ry] of [[9, 9, 9, 8], [23, 8, 8, 7], [16, 18, 10, 9], [6, 24, 6, 6], [26, 23, 6, 7]] as const) t.shade(t.ellipse(cx, cy, rx, ry), 'brown', { levels: [0, 1, 2, 3] });
  t.outline({ lit: true });
  c.blit(t, x, y);
}

/** Tiles only Cindermouth has: the Great Anvil, steam vents, coal and spare gears. */
function forgeTown(b: Builder, p: AreaPal) {
  b.add2x2('anvil', (c, x, y) => {
    for (let i = 0; i < 4; i++) pathTile(c, p, x + (i % 2) * 16, y + Math.floor(i / 2) * 16, 15, 'path');
    const t = new Canvas(32, 32);
    t.shade(t.rect(4, 25, 24, 6), 'brown', { levels: [0, 1, 2, 3], round: 1.5 });
    t.shade(t.poly([[11, 14], [21, 14], [20, 20], [25, 26], [7, 26], [12, 20]]), 'slate', { levels: [0, 0, 1] });
    t.shade(t.poly([[1, 7], [8, 5], [30, 5], [30, 14], [10, 15], [6, 11]]), 'slate', { levels: [0, 1, 2], round: 3 });
    t.fillRect(9, 5, 20, 1, col('ink', 5));
    t.line(14, 9, 19, 9, col('red', 3)); t.line(16, 10, 22, 10, col('red', 4));
    t.outline();
    c.blit(t, x, y);
  });
  // The bell in the foundry: still in its mould, and later hung and shining.
  for (const done of [false, true]) b.add2x2(done ? 'bellhung' : 'bellmould', (c, x, y) => {
    for (let i = 0; i < 4; i++) ironFloor(c, x + (i % 2) * 16, y + Math.floor(i / 2) * 16, 0);
    const t = new Canvas(32, 32);
    t.shade(t.rect(1, 4, 4, 27), 'brown', { levels: [0, 1, 2, 3], round: 1 });
    t.shade(t.rect(27, 4, 4, 27), 'brown', { levels: [0, 1, 2, 3], round: 1 });
    t.shade(t.rect(0, 1, 32, 4), 'brown', { levels: [1, 2, 3, 3], round: 1 });
    const bell = t.poly([[13, 6], [19, 6], [22, 11], [23, 20], [26, 25], [6, 25], [9, 20], [10, 11]]);
    t.shade(bell, done ? 'gold' : 'slate', { round: 5 });
    if (done) { t.shade(t.circle(16, 27, 2.4), 'ink', { levels: [2, 3, 4, 5] }); t.fillRect(9, 19, 14, 1, col('gold', 0)); }
    else { t.shade(t.rect(7, 25, 18, 6), 'ink', { levels: [1, 2, 3, 3], round: 1 }); t.line(12, 13, 15, 18, col('ink', 0)); }
    t.outline();
    c.blit(t, x, y);
  });
  for (const f of [0, 1]) b.add(f ? 'vent2' : 'vent', (c, x, y) => onGrass(c, p, x, y, (t) => {
    t.shade(t.ellipse(8, 13, 5, 2.6), 'ink', { levels: [2, 3, 3, 4] });
    t.flat(t.ellipse(8, 12.6, 3, 1.2), col('red', 2));
    for (const [px, py, r] of f ? [[9, 8, 2.4], [6, 4, 1.8]] : [[7, 9, 2], [9, 5, 2.4], [7, 1.5, 1.4]]) t.shade(t.circle(px, py, r), 'ink', { levels: [3, 4, 4, 5], inner: 'none' });
  }));
  b.add('coal', (c, x, y) => onGrass(c, p, x, y, (t) => {
    for (const [px, py, r] of [[4, 11, 3], [11, 11, 3.5], [8, 7, 3.5], [8, 12, 2.5]] as const) t.shade(t.circle(px, py, r), 'slate', { levels: [0, 0, 1] });
    t.set(7, 9, col('red', 3)); t.set(12, 13, col('red', 2));
  }));
  b.add('gears', (c, x, y) => onGrass(c, p, x, y, (t) => {
    for (const [px, py, r] of [[10, 5, 4], [6, 10.5, 5]] as const) {
      for (let a = 0; a < 8; a++) t.shade(t.circle(px + Math.cos((a * Math.PI) / 4) * r, py + Math.sin((a * Math.PI) / 4) * r, 1.2), 'gold', { flat: true });
      t.shade(t.circle(px, py, r), 'gold');
      t.flat(t.circle(px, py, 1.4), col('brown', 0));
    }
  }));
}

/** The ferry: 64x32, drawn as two 2x2 blocks that sit side by side in the water. */
function ferry(b: Builder) {
  const t = new Canvas(64, 32);
  t.shade(t.poly([[1, 14], [63, 14], [57, 28], [8, 28]]), 'teal', { levels: [0, 0, 1, 1], round: 3 });
  t.fillRect(3, 14, 58, 2, col('gold', 1));
  t.shade(t.rect(12, 6, 34, 9), 'brown', { levels: [3, 4, 5, 5], round: 1.5 });
  for (const x of [15, 22, 29, 36]) { t.fillRect(x, 8, 5, 4, col('blue', 1)); t.fillRect(x, 8, 2, 1, col('blue', 4)); }
  t.shade(t.rect(10, 4, 38, 3), 'red', { levels: [0, 1, 2, 2], round: 1 });
  t.shade(t.rect(26, 0, 7, 5), 'red', { levels: [0, 1, 2, 3], round: 1 });
  t.fillRect(26, 1, 7, 1, col('ink', 5));
  t.fillRect(54, 4, 1, 10, col('brown', 1));
  t.shade(t.rect(52, 4, 5, 6), 'gold', { round: 1 });
  for (let x = 6; x < 60; x += 9) t.flat(t.circle(x + 1, 19, 1.8), col('ink', 1));
  t.outline();
  for (let x = 6; x < 60; x++) if (x % 5 < 3) t.set(x, 29, col('blue', 5));
  for (const [name, ox] of [['ferry_bow', 32], ['ferry_stern', 0]] as const)
    b.add2x2(name, (c) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) c.set(x, y, t.get(ox + x, y)); });
}

/** Tiles only the Drowned Market has: stalls, planters, flooded rooftops, the old clock and the stairs into the water. */
function marketTown(b: Builder, p: AreaPal) {
  for (let m = 0; m < 16; m++) b.add(`tidestreet_${m}`, (c, x, y) => tideStreet(c, p, x, y, m));
  for (let f = 0; f < 2; f++) b.add(`tidedeep_${f}`, (c, x, y) => drownedStreet(c, p, x, y, f));
  b.add('rail', (c, x, y) => onGrass(c, p, x, y, (t) => { t.fillRect(0, 4, 16, 3, col('brown', 4)); t.fillRect(0, 7, 16, 1, col('brown', 1)); for (const rx of [1, 7, 13]) t.shade(t.rect(rx, 6, 2, 8), 'brown', { levels: [1, 2, 3, 3] }); t.fillRect(0, 13, 16, 3, col('brown', 2)); }));
  b.add2x2('mast', (c) => {
    const t = new Canvas(32, 32);
    t.shade(t.poly([[3, 7], [29, 7], [26, 14], [28, 21], [19, 18], [13, 23], [5, 19], [6, 13]]), 'ink', { levels: [2, 3, 4, 5], round: 5 });
    t.line(10, 9, 9, 18, col('ink', 3)); t.line(22, 9, 23, 17, col('ink', 3));
    t.shade(t.rect(14, 0, 4, 30), 'brown', { levels: [0, 1, 2, 3], round: 1.5 });
    t.shade(t.rect(1, 5, 30, 3), 'brown', { levels: [1, 2, 3, 3], round: 1 });
    t.shade(t.ellipse(16, 29, 6, 2.4), 'brown', { levels: [0, 1, 1, 2] });
    t.outline();
    c.blit(t, 0, 0);
  });
  const stall = (cloth: RampName, goods: (t: Canvas) => void) => (c: Canvas) => {
    const t = new Canvas(32, 32);
    t.fillRect(2, 8, 2, 22, col('brown', 1)); t.fillRect(28, 8, 2, 22, col('brown', 1));
    t.fillRect(4, 10, 24, 8, col('ink', 1));
    t.shade(t.rect(1, 18, 30, 12), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    t.fillRect(1, 18, 30, 2, col('brown', 5));
    for (let x = 6; x < 30; x += 6) t.fillRect(x, 22, 1, 7, col('brown', 1));
    goods(t);
    for (let x = 0; x < 32; x++) {
      const stripe = Math.floor(x / 4) % 2 === 0;
      const drop = 10 + (x % 4 === 1 || x % 4 === 2 ? 2 : 1);
      for (let y = 1; y < drop; y++) t.set(x, y, stripe ? col(cloth, y < 3 ? 3 : y > 9 ? 1 : 2) : col('ink', y > 9 ? 4 : 5));
    }
    t.outline();
    // a small lantern on the right post
    t.fillRect(26, 13, 4, 4, col('gold', 2)); t.fillRect(26, 12, 4, 1, col('slate', 0)); t.set(27, 15, col('red', 3));
    c.blit(t, 0, 0);
  };
  b.add2x2('stall_fish', stall('teal', (t) => { for (const [x, r] of [[6, 'blue'], [12, 'frost'], [18, 'blue']] as const) t.shade(t.ellipse(x + 1, 17, 3, 1.8), r, { round: 1 }); }));
  b.add2x2('stall_fruit', stall('red', (t) => { for (const [x, r] of [[5, 'red'], [9, 'gold'], [13, 'green'], [17, 'red'], [21, 'gold']] as const) t.shade(t.circle(x + 1, 16, 2.2), r); }));
  b.add2x2('stall_cloth', stall('blue', (t) => { for (const [x, r] of [[5, 'purple'], [11, 'teal'], [17, 'pink']] as const) t.shade(t.rect(x, 14, 5, 4), r, { round: 1 }); }));
  b.add2x2('stall_odds', stall('gold', (t) => { t.shade(t.rect(5, 13, 4, 5), 'purple', { round: 1 }); t.shade(t.circle(14, 15.5, 2.4), 'gold'); t.shade(t.rect(19, 14, 5, 4), 'slate', { round: 1 }); }));
  b.add('planter', (c, x, y) => onGrass(c, p, x, y, (t) => {
    t.shade(Canvas.union(t.circle(5, 6, 3.4), t.circle(11, 6, 3.4), t.circle(8, 4, 3.4)), 'green', { levels: [1, 2, 3, 4] });
    for (const [fx, fy, r] of [[4, 5, 'pink'], [8, 3, 'gold'], [12, 6, 'pink'], [8, 7, 'gold']] as const) t.set(fx, fy, col(r, 2));
    t.shade(t.rect(2, 9, 12, 6), 'brown', { levels: [0, 1, 2, 3], round: 1 });
  }));
  const foam = (t: Canvas, x0: number, x1: number, y: number) => { for (let x = x0; x < x1; x++) if ((x * 7) % 5 < 3) t.set(x, y + ((x >> 2) % 2), p.water[3]); };
  // Roofs of the old city that still stand above the water.
  for (const [name, ramp] of [['sunkroof', 'red'], ['sunkroofb', 'slate']] as const) b.add2x2(name, (c) => {
    const t = new Canvas(32, 32);
    const slope = t.poly([[8, 8], [25, 5], [31, 25], [1, 25]]);
    t.shade(slope, ramp, { levels: [0, 1, 1, 2], round: 2 });
    for (let y = 9; y < 25; y += 4) for (let x = 0; x < 32; x++) if (t.get(x, y)) t.set(x, y, col(ramp, 0));
    t.shade(t.rect(20, 1, 5, 9), 'brown', { levels: [0, 1, 2, 3], round: 1 });
    t.shade(t.ellipse(8, 22, 5, 2.5), 'green', { levels: [1, 2, 3, 3], inner: 'none' });
    t.outline();
    foam(t, 0, 32, 25);
    c.blit(t, 0, 0);
  });
  b.add2x2('oldclock', (c) => {
    const t = new Canvas(32, 32);
    t.shade(t.rect(5, 12, 22, 18), 'slate', { levels: [0, 1, 2], round: 1.5 });
    t.shade(t.poly([[16, 0], [29, 13], [3, 13]]), 'teal', { levels: [0, 0, 1, 2], round: 2 });
    t.flat(t.circle(16, 20, 6.5), col('gold', 0));
    t.flat(t.circle(16, 20, 5.2), col('ink', 5));
    t.line(16, 20, 18, 21, col('ink', 0)); t.line(16, 20, 16, 16, col('ink', 0)); t.line(16, 20, 19, 18, col('ink', 0));
    t.shade(t.ellipse(8, 28, 4, 2), 'green', { levels: [1, 2, 3, 3], inner: 'none' });
    t.outline();
    c.blit(t, 0, 0);
  });
  // The Low Well: a broad stone rim, dark water, and a small roof that has lost half its slates.
  b.add2x2('oldwell', (c) => {
    const t = new Canvas(32, 32);
    t.shade(t.poly([[2, 16], [30, 16], [28, 31], [4, 31]]), 'slate', { levels: [0, 1, 2, 2], round: 4 });
    for (let y = 20; y < 31; y += 4) for (let x = 0; x < 32; x++) if (t.get(x, y) && (x + y * 2) % 9 < 7) t.set(x, y, col('slate', 0));
    t.shade(t.ellipse(16, 16, 15, 6), 'slate', { levels: [1, 2, 2], round: 2 });
    t.flat(t.ellipse(16, 16, 11.5, 4), col('ink', 0)); t.flat(t.ellipse(16, 17, 9, 2.4), col('blue', 1)); t.fillRect(11, 16, 5, 1, col('blue', 4));
    for (const x of [3, 27]) t.shade(t.rect(x, 3, 2, 13), 'brown', { levels: [0, 1, 2], round: 1 });
    t.shade(t.poly([[0, 7], [16, 0], [31, 7], [31, 9], [0, 9]]), 'teal', { levels: [0, 0, 1, 2], round: 2 });
    t.shade(t.ellipse(6, 28, 4, 2.4), 'green', { levels: [1, 2, 3, 3], inner: 'none' });
    t.outline();
    c.blit(t, 0, 0);
  });
  // What people lost when the water came. They stand on whatever ground is below them.
  const kept = (name: string, draw: (t: Canvas) => void) => b.add(name, (c, ox, oy) => {
    const t = new Canvas(16, 16);
    draw(t);
    t.outline();
    for (const [x, y] of [[2, 3], [13, 5], [12, 1]] as const) t.set(x, y, col('gold', 2));
    c.blit(t, ox, oy);
  });
  kept('kept_key', (t) => { t.shade(t.circle(4.5, 8, 3.6), 'gold'); t.flat(t.circle(4.5, 8, 1.6), INK(0)); t.fillRect(8, 7, 7, 2, col('gold', 1)); t.fillRect(8, 7, 7, 1, col('gold', 2)); t.fillRect(10, 9, 1, 3, col('gold', 1)); t.fillRect(13, 9, 1, 4, col('gold', 1)); });
  kept('kept_bell', (t) => { t.shade(t.poly([[6, 5], [10, 5], [12, 12], [14, 13], [2, 13], [4, 12]]), 'gold', { round: 2 }); t.fillRect(7, 2, 2, 3, col('brown', 3)); t.fillRect(7, 13, 2, 2, col('gold', 0)); });
  kept('kept_tin', (t) => { t.shade(t.ellipse(8, 10, 6.5, 3.6), 'slate', { levels: [0, 1, 2] }); t.flat(t.ellipse(8, 9.4, 4.8, 2.2), col('slate', 0)); t.fillRect(5, 9, 5, 1, col('frost', 1)); });
  b.add2x2('stairsdown', (c) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const edge = x < 3 || x > 28 || y < 2;
      const step = Math.floor((y - 2) / 5);
      const lip = (y - 2) % 5 === 0;
      const stone = [col('slate', 2), col('slate', 1), col('slate', 0)][step];
      let v = stone === undefined ? ((x + y * 2) % 11 < 3 ? p.water[2] : p.water[1]) : lip ? col('ink', 4) : stone;
      if (step === 2 && (x * 5 + y) % 7 < 3) v = p.water[2];
      c.set(x, y, edge ? col('ink', x === 0 || x === 31 || y === 0 ? 1 : 3) : v);
    }
  });
}

function interiorSet(): Tileset {
  const b = new Builder();
  for (const n of INTERIOR_TILES) b.add(n, (c, x, y) => interior(c, x, y, n));
  return b.build();
}

/** The same furniture inside the lighthouse: blue plaster, darker boards, and what only the tower has. */
function towerSet(): Tileset {
  const b = new Builder();
  towerRooms(b, INTERIOR_TILES, (c, n) => interior(c, 0, 0, n));
  return b.build();
}

const INTERIOR_TILES = ['i_floor', 'i_void', 'i_wall_top', 'i_wall', 'i_wall_window', 'i_wall_shelf', 'i_wall_picture', 'i_wall_clock', 'i_mat', 'i_rug', 'i_bed_t', 'i_bed_b', 'i_table_l', 'i_table_r', 'i_chair', 'i_shelf_t', 'i_shelf_b', 'i_hearth_t', 'i_hearth_b', 'i_hearth_b2', 'i_plant', 'i_counter', 'i_barrel', 'i_crate', 'i_pedestal', 'i_lantern_rack', 'i_stove', 'i_bread', 'i_desk', 'i_nets', 'i_anvil'];

export function buildTilesets(): Record<string, Tileset> {
  return { wickham: outdoor('wickham'), mossback: outdoor('mossback'), cindermouth: outdoor('cindermouth'), market: outdoor('market'), galehook: outdoor('galehook'), palefrost: outdoor('palefrost'), lighthouse: outdoor('lighthouse'), interior: interiorSet(), tower: towerSet() };
}
