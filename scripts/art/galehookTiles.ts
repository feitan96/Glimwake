// Tiles for Galehook: open sky with cliffs above it, and the things that move in the wind.
import { Canvas, col, INK } from './canvas';

type Painter = (c: Canvas, x: number, y: number) => void;
interface TileBuilder {
  add(name: string, fn: Painter): void;
  add2x2(base: string, fn: Painter): void;
}

const T = 16;
const noise = (x: number, y: number, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };

/** Open sky. mask bits: 1=N 2=E 4=S 8=W are also sky. Land to the north shows its cliff face. */
export function skyTile(c: Canvas, ox: number, oy: number, mask: number, frame: number, land: number[]): void {
  const [grassDark, grass, grassLight] = land;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    // one faint streak that drifts; the real clouds are objects on the map
    const u = (x + frame * 3) % T;
    c.set(ox + x, oy + y, y === 7 && u > 4 && u < 8 ? col('blue', 5) : col('blue', 4));
  }
  const [n, e, s, w] = [!(mask & 1), !(mask & 2), !(mask & 4), !(mask & 8)];
  if (w || e) for (let y = 0; y < T; y++) for (let k = 0; k < 3; k++) {
    if (w && k < 2 + noise(y, 3)) c.set(ox + k, oy + y, col('slate', k === 0 ? 1 : 0));
    if (e && k < 2 + noise(y, 5)) c.set(ox + 15 - k, oy + y, col('slate', k === 0 ? 2 : 1));
  }
  if (n) for (let x = 0; x < T; x++) {
    const depth = 10 + Math.round(Math.sin(x * 0.9) * 1.6 + noise(x, 1) * 2) - (w && x < 3 ? 3 - x : 0) - (e && x > 12 ? x - 12 : 0);
    for (let y = 0; y < depth; y++) {
      const crack = (x * 5 + Math.floor(y / 4) * 3) % 11 === 0;
      const ledge = (y + (x >> 2)) % 5 === 4;
      c.set(ox + x, oy + y, y > depth - 2 ? col('slate', 0) : crack ? col('slate', 0) : ledge ? col('slate', 2) : col('slate', 1));
    }
    const lip = 2 + (noise(x, 2) > 0.6 ? 1 : 0);
    for (let y = 0; y < lip; y++) c.set(ox + x, oy + y, y === lip - 1 ? grassDark : grass);
  }
  if (s) for (let x = 0; x < T; x++) {
    const rise = 2 + (noise(x, 7) > 0.5 ? 1 : 0);
    for (let y = T - rise; y < T; y++) c.set(ox + x, oy + y, y === T - rise ? grassLight : grass);
  }
}

/** The cable car, hanging from its line, and the post at the station. Both tilesets with a lift need them. */
export function skyLift(b: TileBuilder): void {
  b.add2x2('gondola', (c) => {
    const t = new Canvas(32, 32);
    t.shade(t.poly([[4, 12], [28, 12], [26, 29], [6, 29]]), 'red', { levels: [0, 1, 2, 3], round: 3 });
    t.fillRect(4, 20, 24, 2, col('gold', 1));
    for (const x of [7, 14, 21]) { t.fillRect(x, 13, 5, 6, col('blue', 2)); t.fillRect(x, 13, 2, 3, col('blue', 5)); }
    t.fillRect(13, 22, 7, 7, col('brown', 1)); t.fillRect(14, 23, 5, 6, col('brown', 3)); t.set(18, 26, col('gold', 2));
    t.shade(t.rect(2, 9, 28, 4), 'teal', { levels: [0, 1, 2], round: 1 });
    t.fillRect(15, 3, 2, 7, col('slate', 0));
    t.shade(t.rect(11, 1, 10, 3), 'slate', { round: 1 });
    t.outline();
    for (let x = 0; x < 32; x++) if (!t.get(x, 1)) t.set(x, 1, INK(0));
    c.blit(t, 0, 0);
  });
  b.add2x2('liftpost', (c) => {
    const t = new Canvas(32, 32);
    t.shade(t.poly([[13, 3], [19, 3], [22, 31], [10, 31]]), 'brown', { levels: [0, 1, 2, 3], round: 2 });
    for (const y of [10, 18, 26]) t.line(12, y, 20, y + 3, col('brown', 0));
    t.shade(t.rect(3, 1, 26, 4), 'slate', { round: 1 });
    for (const x of [6, 26]) { t.shade(t.circle(x, 6, 3), 'gold'); t.set(x, 6, INK(0)); }
    t.outline();
    for (let x = 0; x < 32; x++) if (!t.get(x, 1)) t.set(x, 1, INK(0));
    c.blit(t, 0, 0);
  });
}

/** A windmill four tiles wide and tall. Its sails turn an eighth of the way between frames. */
function windmill(turn: number): Canvas {
  const t = new Canvas(64, 64);
  t.shade(t.poly([[22, 22], [42, 22], [49, 62], [15, 62]]), 'ink', { levels: [2, 3, 4, 5], round: 7 });
  for (let y = 28; y < 62; y += 6) for (let x = 16 + (y % 12 ? 0 : 4); x < 49; x += 8) if (t.get(x, y) && t.get(x + 4, y)) t.fillRect(x, y, 4, 1, INK(3));
  t.fillRect(27, 49, 10, 13, col('brown', 1)); t.fillRect(28, 50, 8, 12, col('brown', 2)); t.set(34, 56, col('gold', 2));
  for (const [x, y] of [[23, 40], [38, 40]] as const) { t.fillRect(x, y, 5, 5, col('brown', 1)); t.fillRect(x + 1, y + 1, 3, 3, col('blue', 4)); }
  t.shade(t.poly([[18, 24], [32, 7], [46, 24]]), 'red', { levels: [0, 1, 2, 3], round: 4 });
  t.outline();
  const sails = new Canvas(64, 64);
  for (let k = 0; k < 4; k++) {
    const a = turn + (k * Math.PI) / 2;
    const [ux, uy, vx, vy] = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)];
    const at = (d: number, o: number): [number, number] => [32 + ux * d + vx * o, 22 + uy * d + vy * o];
    sails.shade(sails.poly([at(6, 0), at(21, 0), at(21, 7), at(6, 5)]), 'brown', { levels: [3, 4, 5, 5], round: 1 });
    for (const d of [10, 14, 18]) sails.line(...at(d, 0), ...at(d, 6), col('red', 2));
    sails.line(...at(0, 0), ...at(21, 0), col('brown', 1));
  }
  sails.shade(sails.circle(32, 22, 3), 'gold');
  sails.outline();
  t.blit(sails, 0, 0);
  return t;
}

const standing = (draw: (t: Canvas) => void): Painter => (c, x, y) => { const t = new Canvas(16, 16); draw(t); t.outline(); c.blit(t, x, y); };

/** Clouds that lie below the cliffs. */
function cloud(puffs: Array<[number, number, number]>): Painter {
  return (c) => {
    const t = new Canvas(32, 32);
    const all = puffs.map(([x, y, r]) => t.ellipse(x, y, r * 1.3, r * 0.8));
    for (const m of all) t.flat(m, col('frost', 0));
    for (const [x, y, r] of puffs) t.flat(t.ellipse(x, y - 1.5, r * 1.25, r * 0.7), col('frost', 1));
    for (const [x, y, r] of puffs) t.flat(t.ellipse(x - 1, y - 2.5, r, r * 0.45), INK(5));
    c.blit(t, 0, 0);
  };
}

/** Lanes of wind: streaks that run with it, a stir before a gust, and flattened grass when it is still. */
function windTiles(b: TileBuilder): void {
  // position across the lane, start along it, length, brightness
  const STREAKS = [[2, 1, 7, 1], [6, 9, 5, 0], [9, 4, 8, 1], [13, 12, 6, 0]] as const;
  for (const dir of ['up', 'down', 'left', 'right'] as const) {
    const flat = dir === 'left' || dir === 'right';
    const back = dir === 'up' || dir === 'left';
    const put = (c: Canvas, x: number, y: number, along: number, across: number, v: number) => {
      const a = ((back ? T - 1 - along : along) % T + T) % T;
      c.set(x + (flat ? a : across), y + (flat ? across : a), v);
    };
    for (let f = 0; f < 4; f++) b.add(`wind_${dir}_${f}`, (c, x, y) => {
      for (const [across, start, len, lit] of STREAKS) for (let k = 0; k < len; k++) put(c, x, y, (start + f * 4 + k) % T, across + (k === 0 ? 1 : 0), lit && k > 1 ? INK(5) : col('frost', 1));
    });
    b.add(`wind_stir_${dir}`, (c, x, y) => { for (const [across, start] of STREAKS) for (let k = 0; k < 3; k++) put(c, x, y, start + k, across, INK(5)); });
  }
  for (const flat of [true, false]) b.add(`wind_calm_${flat ? 'h' : 'v'}`, (c, x, y) => {
    for (const [across, start] of STREAKS) for (let k = 0; k < 3; k++) c.set(x + (flat ? (start + k) % T : across), y + (flat ? across : (start + k) % T), col('blue', 5));
  });
}

/** A brass arrow on a stone foot, with a handle to turn it. */
const vane = (turn: number): Painter => (c) => {
  const t = new Canvas(32, 32);
  t.shade(t.ellipse(16, 28, 10, 3.6), 'slate', { round: 2 });
  t.shade(t.rect(14, 14, 4, 15), 'slate', { levels: [0, 1, 2], round: 1 });
  t.line(18, 23, 24, 20, col('brown', 1)); t.line(18, 24, 24, 21, col('brown', 3)); t.shade(t.circle(25, 20, 2.2), 'red', { round: 1 });
  const at = (d: number, o: number): [number, number] => [16 + Math.cos(turn) * d - Math.sin(turn) * o, 13 + Math.sin(turn) * d + Math.cos(turn) * o];
  t.shade(t.poly([at(-10, -1.4), at(4, -1.4), at(4, 1.4), at(-10, 1.4)]), 'gold', { levels: [0, 1, 1, 2], round: 1 });
  t.shade(t.poly([at(12, 0), at(3, -6.5), at(3, 6.5)]), 'red', { levels: [1, 2, 3, 4], round: 2 });
  t.shade(t.poly([at(-6, 0), at(-12, -5.5), at(-9, 0), at(-12, 5.5)]), 'gold', { round: 1 });
  t.shade(t.circle(16, 13, 2.6), 'gold', { round: 1 });
  t.outline();
  c.blit(t, 0, 0);
};

/** Tiles only Galehook has. */
export function cliffTown(b: TileBuilder): void {
  skyLift(b);
  b.add2x2('cloud', cloud([[9, 19, 6], [17, 14, 7], [24, 19, 5.5], [16, 21, 7]]));
  b.add2x2('cloudb', cloud([[10, 15, 5.5], [19, 17, 7.5]]));
  for (const [name, turn] of [['mill', 0.2], ['mill2', 0.2 + Math.PI / 4]] as const) {
    const mill = windmill(turn);
    for (const [part, px, py] of [['a', 0, 0], ['b', 32, 0], ['c', 0, 32], ['d', 32, 32]] as const)
      b.add2x2(`${name}_${part}`, (c) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) c.set(x, y, mill.get(px + x, py + y)); });
  }
  // rope bridge for walking sideways: upright planks, a rope along each edge
  b.add('bridge_h', (c, x, y) => {
    for (let xx = 0; xx < T; xx++) for (let yy = 2; yy < 14; yy++) c.set(x + xx, y + yy, col('brown', xx % 4 === 3 ? 1 : yy === 2 ? 4 : 3));
    for (const yy of [1, 14]) for (let xx = 0; xx < T; xx++) c.set(x + xx, y + yy, col('brown', xx % 8 === 0 ? 5 : 0));
  });
  for (const f of [0, 1]) {
    b.add(f ? 'windsock2' : 'windsock', standing((t) => {
      t.fillRect(3, 1, 2, 14, col('slate', 1)); t.fillRect(3, 1, 1, 14, col('slate', 2));
      const sock = f ? [[5, 2], [15, 5], [15, 7], [5, 7]] : [[5, 2], [15, 2], [15, 4], [5, 7]];
      t.shade(t.poly(sock as Array<[number, number]>), 'red', { levels: [2, 3, 3, 4], round: 1 });
      for (const sx of [8, 12]) for (let yy = 0; yy < 9; yy++) if (t.get(sx, yy)) t.set(sx, yy, INK(5));
    }));
    b.add(f ? 'pinwheel2' : 'pinwheel', standing((t) => {
      t.fillRect(8, 7, 1, 8, col('brown', 2));
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + (f ? Math.PI / 4 : 0);
        t.shade(t.poly([[8, 6], [8 + Math.cos(a) * 6, 6 + Math.sin(a) * 6], [8 + Math.cos(a + 0.8) * 4.4, 6 + Math.sin(a + 0.8) * 4.4]]), k % 2 ? 'gold' : 'pink', { round: 1 });
      }
      t.set(8, 6, INK(5));
    }));
    b.add2x2(f ? 'kitepole2' : 'kitepole', (c) => {
      const t = new Canvas(32, 32);
      t.shade(t.rect(14, 10, 3, 21), 'brown', { levels: [1, 2, 3, 4], round: 1 });
      const sway = f ? 1 : 0;
      for (const [kx, ky, r] of [[6, 7, 'red'], [25, 5, 'blue'], [22, 17, 'gold']] as const) {
        const y = ky + (r === 'blue' ? -sway : sway);
        t.line(15, 11, kx, y, INK(3));
        t.shade(t.poly([[kx, y - 5], [kx + 4, y], [kx, y + 5], [kx - 4, y]]), r, { round: 1 });
        t.set(kx + (sway ? 1 : -1), y + 7, col('pink', 2)); t.set(kx, y + 6, INK(4));
      }
      t.outline();
      c.blit(t, 0, 0);
    });
  }
  windTiles(b);
  for (const [dir, turn] of [['up', -Math.PI / 2], ['down', Math.PI / 2], ['left', Math.PI], ['right', 0]] as const) b.add2x2(`vane_${dir}`, vane(turn));
  // the summit bell in its frame
  b.add2x2('windbell', (c) => {
    const t = new Canvas(32, 32);
    for (const x of [1, 27]) t.shade(t.rect(x, 4, 4, 27), 'slate', { levels: [0, 1, 2], round: 1 });
    t.shade(t.rect(0, 1, 32, 5), 'brown', { levels: [1, 2, 3, 4], round: 2 });
    t.fillRect(15, 6, 2, 3, col('slate', 0));
    t.shade(t.poly([[13, 8], [19, 8], [22, 13], [23, 22], [26, 27], [6, 27], [9, 22], [10, 13]]), 'gold', { round: 4 });
    t.fillRect(8, 23, 16, 1, col('brown', 1)); t.fillRect(11, 14, 10, 1, col('brown', 1));
    t.shade(t.circle(16, 28, 2.4), 'slate', { round: 1 });
    t.outline();
    c.blit(t, 0, 0);
  });
  // a bank of snow between the gate posts, with a shovel standing in it
  b.add2x2('snowdrift', (c) => {
    const t = new Canvas(32, 32);
    for (const x of [0, 26]) { t.shade(t.rect(x, 5, 6, 26), 'slate', { round: 2 }); t.shade(t.rect(x, 2, 6, 4), 'slate', { levels: [1, 2, 2], round: 1 }); }
    t.shade(t.ellipse(16, 21, 14, 10), 'frost', { levels: [0, 0, 1, 1], round: 6 });
    t.shade(t.ellipse(9, 26, 8, 5), 'frost', { levels: [0, 1, 1, 1], round: 3 }); t.shade(t.ellipse(23, 27, 8, 4), 'frost', { levels: [0, 1, 1, 1], round: 3 });
    for (const [x, y] of [[12, 14], [18, 13], [15, 17], [9, 22], [22, 24]] as const) t.fillRect(x, y, 3, 1, INK(5));
    t.shade(t.rect(20, 3, 2, 15), 'brown', { levels: [1, 2, 3], round: 1 }); t.shade(t.rect(18, 1, 6, 2), 'brown', { levels: [1, 2, 3], round: 1 });
    t.fillRect(17, 8, 6, 5, INK(5)); t.fillRect(18, 9, 4, 1, col('slate', 1)); t.fillRect(18, 11, 3, 1, col('slate', 1));
    t.outline();
    c.blit(t, 0, 0);
  });
  // two stone posts and a barred gate
  b.add2x2('windgate', (c) => {
    const t = new Canvas(32, 32);
    for (const y of [10, 17, 24]) t.shade(t.rect(4, y, 24, 4), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    t.line(6, 27, 26, 11, col('brown', 1)); t.line(6, 28, 26, 12, col('brown', 3));
    for (const x of [0, 26]) { t.shade(t.rect(x, 5, 6, 26), 'slate', { round: 2 }); t.shade(t.rect(x, 2, 6, 4), 'slate', { levels: [1, 2, 2], round: 1 }); }
    t.shade(t.rect(13, 16, 6, 6), 'gold', { round: 1 }); t.set(16, 19, INK(0));
    t.outline();
    c.blit(t, 0, 0);
  });
}
