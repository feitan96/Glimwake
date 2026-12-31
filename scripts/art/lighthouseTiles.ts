// Tiles for the lighthouse island: the frozen sea, the tower, and what the keepers left behind.
import { Canvas, col, INK } from './canvas';

type Painter = (c: Canvas, x: number, y: number) => void;
type Water = (c: Canvas, x: number, y: number, frame: number) => void;
interface TileBuilder {
  add(name: string, fn: Painter): void;
  add2x2(base: string, fn: Painter): void;
}

const T = 16;
const WHITE = INK(5);
const noise = (x: number, y: number, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };

/** How far a pixel is from the nearest side that is not the same ground, along a ragged line. mask bits: 1=N 2=E 4=S 8=W are the same. */
function inside(x: number, y: number, mask: number, deep: number): number {
  const bank = (a: number, s: number) => deep + Math.round(noise(a, s, mask) * 2);
  const [n, e, s, w] = [mask & 1 ? 9 : y - bank(x, 1), mask & 2 ? 9 : 15 - x - bank(y, 2), mask & 4 ? 9 : 15 - y - bank(x, 3), mask & 8 ? 9 : x - bank(y, 4)];
  const [v, h] = [Math.min(n, s), Math.min(e, w)];
  return v < 3 && h < 3 && v + h < 3 ? -1 : Math.min(v, h);
}

/** Sea ice under a dusting of snow, rough enough to walk on. */
function seaIce(c: Canvas, ox: number, oy: number, mask: number, water: Water): void {
  water(c, ox, oy, 0);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const d = inside(x, y, mask, 1);
    if (d < 0) continue;
    const drift = Math.sin(x * 0.55 + mask) + Math.sin(y * 0.8 + x * 0.2);
    c.set(ox + x, oy + y, d === 0 ? WHITE : drift > 1.45 ? col('frost', 1) : noise(x, y, 6) > 0.96 ? col('blue', 4) : col('frost', 0));
  }
  if (mask === 15) { c.line(ox + 2, oy + 12, ox + 6, oy + 10, col('blue', 4)); c.line(ox + 6, oy + 10, ox + 9, oy + 12, col('blue', 4)); }
}

/** Ice the wind has polished. People slide on it. */
function smoothIce(c: Canvas, ox: number, oy: number, mask: number, water: Water): void {
  seaIce(c, ox, oy, 15, water);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const d = inside(x, y, mask, 1);
    if (d < 0) continue;
    const shine = (x + y * 2) % 32;
    c.set(ox + x, oy + y, d === 0 ? col('blue', 4) : shine < 2 || (shine >= 5 && shine < 9) ? col('blue', 3) : col('blue', 2));
  }
  if (mask === 15) c.line(ox + 3, oy + 11, ox + 7, oy + 9, WHITE);
}

/** Black winter water with a few small floes on it. */
function coldSea(c: Canvas, ox: number, oy: number, frame: number, water: Water): void {
  water(c, ox, oy, frame);
  for (const [x, y, w] of [[2, 4, 4], [10, 9, 3], [5, 13, 2]] as const) {
    c.fillRect(ox + x + frame, oy + y, w, 1, col('frost', 0)); c.fillRect(ox + x + frame, oy + y + 1, w - 1, 1, col('blue', 3));
  }
}

const standing = (draw: (t: Canvas) => void): Painter => (c, x, y) => { const t = new Canvas(16, 16); draw(t); t.outline(); c.blit(t, x, y); };
const big = (draw: (t: Canvas) => void): Painter => (c) => { const t = new Canvas(32, 32); draw(t); t.outline(); c.blit(t, 0, 0); };

/** The tower is this many 2x2 objects wide and tall. */
const TOWER = { w: 3, h: 5 };

/** The Unlit Lighthouse, 96x160. The door fills the bottom middle block. */
function tower(open = false, lit = false): Canvas {
  const t = new Canvas(96, 160);
  const half = (y: number) => 23 + ((y - 50) / 110) * 20; // it widens toward the ground
  const wall = t.poly([[48 - half(50), 50], [48 + half(50), 50], [48 + half(156), 156], [48 - half(156), 156]]);
  t.shade(wall, 'slate', { levels: [0, 1, 2, 2], round: 14 });
  // two bands of old blue paint, and courses of stone
  for (const [y0, y1] of [[64, 80], [102, 118]] as const) for (let y = y0; y < y1; y++) for (let x = 0; x < 96; x++) {
    const at = (x - (48 - half(y))) / (half(y) * 2);
    if (t.get(x, y) && at > 0.02 && at < 0.98) t.set(x, y, noise(x, y, 8) > 0.93 ? col('slate', 1) : col('blue', at < 0.3 ? 2 : at < 0.72 ? 1 : 0));
  }
  for (let y = 56; y < 156; y += 8) for (let x = 0; x < 96; x++) if (t.get(x, y) && (x + (y >> 3) * 5) % 13 < 9) t.set(x, y, col('slate', x < 40 ? 1 : 0));
  t.shade(t.rect(3, 152, 90, 7), 'slate', { levels: [0, 0, 1, 2], round: 2 });
  // small windows; somebody has a light on the first landing
  for (const [x, y, lit] of [[44, 58, 0], [58, 88, 0], [34, 106, 1]] as const) {
    t.fillRect(x - 1, y - 1, 9, 13, col('slate', 0)); t.fillRect(x, y, 7, 11, lit ? col('gold', 1) : INK(0)); t.fillRect(x + 3, y, 1, 11, col('slate', 0));
    if (lit) { t.fillRect(x + 1, y + 2, 2, 6, col('gold', 2)); t.fillRect(x + 4, y + 2, 2, 6, col('gold', 2)); }
  }
  // gallery with a rail
  t.shade(t.poly([[18, 44], [78, 44], [72, 51], [24, 51]]), 'slate', { levels: [0, 1, 2, 2], round: 3 });
  t.fillRect(16, 36, 64, 1, col('gold', 1)); for (let x = 17; x < 80; x += 6) t.fillRect(x, 36, 1, 8, col('gold', 0));
  // the lantern room: tall panes with nothing behind them
  t.shade(t.rect(29, 19, 38, 25), lit ? 'gold' : 'blue', { levels: lit ? [1, 2, 2] : [0, 0, 1], round: 4 });
  if (lit) t.flat(t.ellipse(48, 32, 13, 9), WHITE);
  for (let x = 29; x <= 66; x += 9) t.fillRect(x, 19, 2, 25, col('slate', 1));
  for (const x of [33, 42, 51]) t.line(x, 28, x + 4, 22, lit ? WHITE : col('blue', 3));
  t.shade(t.poly([[24, 20], [32, 8], [48, 3], [64, 8], [72, 20]]), 'blue', { levels: [0, 1, 2, 3], round: 8 });
  t.fillRect(24, 19, 49, 1, col('gold', 1)); t.fillRect(47, 0, 2, 4, col('gold', 1));
  // the door, as tall as three people, with light under it
  t.shade(t.poly([[33, 158], [33, 136], [39, 129], [48, 127], [57, 129], [63, 136], [63, 158]]), 'slate', { levels: [0, 1, 2], round: 2 });
  t.shade(t.poly([[36, 158], [36, 138], [41, 132], [48, 130], [55, 132], [60, 138], [60, 158]]), 'brown', { levels: [0, 1, 2, 3], round: 3 });
  for (const x of [42, 47, 48, 54]) t.fillRect(x, 133, 1, 24, col('brown', 0));
  for (const y of [139, 150]) t.fillRect(37, y, 23, 2, col('gold', 0));
  t.fillRect(45, 145, 2, 3, col('gold', 2)); t.fillRect(50, 145, 2, 3, col('gold', 2)); t.fillRect(37, 157, 23, 2, col('gold', 2));
  if (open) { // stairs going up, and light from the first landing
    t.flat(t.poly([[36, 158], [36, 138], [41, 132], [48, 130], [55, 132], [60, 138], [60, 158]]), INK(0));
    for (let i = 0; i < 6; i++) t.fillRect(38 + i, 155 - i * 4, 21 - i * 2, 3, col(i < 3 ? 'gold' : 'brown', i < 3 ? 1 - (i >> 1) : 2)); t.fillRect(38, 157, 21, 2, col('gold', 2));
  }
  t.outline();
  return t;
}

/** Tiles only the lighthouse island has. */
export function lightIsle(b: TileBuilder, water: Water): void {
  for (let m = 0; m < 16; m++) { b.add(`tidestreet_${m}`, (c, x, y) => seaIce(c, x, y, m, water)); b.add(`tideslick_${m}`, (c, x, y) => smoothIce(c, x, y, m, water)); }
  for (const f of [0, 1]) b.add(`tidedeep_${f}`, (c, x, y) => coldSea(c, x, y, f, water));
  b.add('searock', standing((t) => {
    t.shade(t.poly([[1, 13], [3, 6], [7, 2], [12, 4], [15, 13], [8, 15]]), 'slate', { levels: [0, 0, 1, 2], round: 4 });
    t.flat(t.poly([[3, 7], [7, 2], [12, 4], [10, 6], [7, 5]]), WHITE);
  }));
  // slabs the sea has pushed up on end
  b.add('icefloe', standing((t) => {
    t.shade(t.poly([[0, 14], [2, 5], [8, 8], [9, 15]]), 'blue', { levels: [3, 4, 5, 5], round: 2 }); t.shade(t.poly([[6, 14], [9, 1], [15, 6], [15, 15]]), 'blue', { levels: [2, 3, 4, 5], round: 2 });
    t.line(2, 5, 8, 8, WHITE); t.line(9, 1, 15, 6, WHITE); t.fillRect(1, 14, 14, 1, col('frost', 0));
  }));
  // the lamps that marked the way over the ice
  for (const lit of [false, true]) b.add(lit ? 'marklamp_lit' : 'marklamp', standing((t) => {
    t.line(8, 9, 3, 15, col('brown', 1)); t.line(8, 9, 13, 15, col('brown', 1)); t.fillRect(7, 8, 2, 7, col('brown', 2)); t.fillRect(4, 13, 9, 1, col('brown', 1));
    t.shade(t.rect(4, 3, 8, 7), lit ? 'gold' : 'slate', { levels: lit ? [1, 2, 2] : [0, 0, 1], round: 2 }); if (lit) t.fillRect(6, 5, 3, 3, WHITE); else t.line(6, 5, 6, 7, col('slate', 2));
    t.fillRect(3, 2, 10, 1, col('gold', 0)); t.fillRect(6, 0, 4, 2, col('gold', 0));
  }));
  // a fishing boat that stayed out one night too long
  b.add2x2('wreck', big((t) => {
    t.shade(t.capsule(17, 20, 24, 1, 1.4), 'brown', { levels: [0, 1, 2, 3], round: 1 }); t.shade(t.poly([[23, 4], [30, 12], [21, 15]]), 'ink', { levels: [2, 3, 4], round: 2 });
    t.shade(t.poly([[0, 15], [8, 19], [24, 18], [31, 11], [28, 25], [22, 30], [8, 30], [2, 24]]), 'brown', { levels: [0, 1, 2, 3], round: 4 });
    for (const y of [22, 26]) t.line(3, y, 28, y - 2, col('brown', 0)); t.fillRect(11, 22, 4, 4, INK(0));
    t.flat(t.poly([[0, 28], [6, 26], [15, 29], [25, 26], [31, 28], [31, 31], [0, 31]]), WHITE); t.fillRect(1, 14, 5, 2, WHITE); t.fillRect(17, 17, 7, 1, WHITE);
  }));
  // a swing for somebody small
  b.add2x2('swing', big((t) => {
    for (const [x, d] of [[4, -3], [27, 3]] as const) { t.shade(t.capsule(x, 4, x + d, 30, 1.5), 'brown', { levels: [0, 1, 2, 3], round: 1 }); t.shade(t.capsule(x, 4, x - d, 30, 1.5), 'brown', { levels: [0, 1, 2], round: 1 }); }
    t.shade(t.rect(1, 2, 30, 3), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    t.line(12, 5, 11, 22, col('gold', 1)); t.line(20, 5, 21, 20, col('gold', 1)); t.shade(t.poly([[9, 22], [22, 20], [23, 23], [10, 25]]), 'red', { levels: [0, 1, 2, 3], round: 1 });
    t.fillRect(3, 1, 12, 1, WHITE); t.line(12, 21, 17, 20, WHITE);
  }));
  // one stone for every keeper
  b.add('keeperstone', standing((t) => {
    t.shade(t.poly([[3, 15], [3, 6], [5, 2], [8, 1], [11, 2], [13, 6], [13, 15]]), 'slate', { levels: [0, 1, 2, 2], round: 3 });
    t.fillRect(6, 7, 5, 1, col('slate', 0)); t.fillRect(6, 9, 4, 1, col('slate', 0)); t.fillRect(7, 4, 2, 2, col('gold', 1)); t.fillRect(5, 1, 5, 1, WHITE); t.fillRect(2, 14, 3, 1, WHITE);
  }));
  const openDoor = tower(true);
  b.add2x2('tower_open', (c) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) c.set(x, y, openDoor.get(32 + x, 128 + y)); });
  const shining = tower(false, true);
  for (const by of [0, 1]) for (let bx = 0; bx < TOWER.w; bx++) b.add2x2(`tower_lit_${bx}_${by}`, (c) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) c.set(x, y, shining.get(bx * 32 + x, by * 32 + y));
  });
  const whole = tower();
  for (let by = 0; by < TOWER.h; by++) for (let bx = 0; bx < TOWER.w; bx++) b.add2x2(`tower_${bx}_${by}`, (c) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) c.set(x, y, whole.get(bx * 32 + x, by * 32 + y));
  });
}
