// Tiles for Palefrost: snow, pines, ice, and the paper tags that say what everything is.
import { Canvas, col, INK } from './canvas';

type Painter = (c: Canvas, x: number, y: number) => void;
interface TileBuilder {
  add(name: string, fn: Painter): void;
  add2x2(base: string, fn: Painter): void;
}

const T = 16;
const noise = (x: number, y: number, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const WHITE = INK(5);

/** Fresh snow: almost flat, with a few soft dips and a sparkle now and then. */
export function snowGround(c: Canvas, ox: number, oy: number, v: number, seed: number): void {
  c.fillRect(ox, oy, T, T, col('frost', 1));
  for (let i = 0; i < 2 + (v % 2); i++) {
    const x = 1 + Math.floor(noise(i, v, seed) * 10);
    const y = 2 + Math.floor(noise(v, i, seed + 1) * 12);
    c.fillRect(ox + x, oy + y, 4, 1, col('frost', 0));
    c.fillRect(ox + x + 1, oy + y - 1, 3, 1, WHITE);
  }
  if (v === 3) { c.set(ox + 11, oy + 5, col('blue', 4)); c.set(ox + 4, oy + 11, col('blue', 4)); }
}

/** A snow-covered pine, 32x32, drawn into a 2x2 block. */
export function pine(c: Canvas, ox: number, oy: number, variant: number): void {
  for (let i = 0; i < 4; i++) snowGround(c, ox + (i % 2) * T, oy + Math.floor(i / 2) * T, i, 5);
  const t = new Canvas(32, 32);
  t.flat(t.ellipse(16, 29, 11, 2.6), col('frost', 0));
  t.shade(t.rect(14, 24, 5, 6), 'brown', { levels: [0, 1, 1, 2], round: 1 });
  const lean = variant ? 1 : 0;
  for (const [top, wide, base] of [[13, 14, 27], [7, 11, 20], [0, 8, 13]] as const) {
    t.shade(t.poly([[16 + lean, top], [16 + wide, base], [16 + wide * 0.4, base - 1], [16, base + 1], [16 - wide * 0.4, base - 1], [16 - wide, base]]), 'teal', { levels: [0, 0, 1, 1], round: 4 });
    // snow lies along the left of every tier, where the light is
    t.flat(t.poly([[16 + lean, top], [16 + wide * 0.45, top + (base - top) * 0.5], [16 + 1, top + (base - top) * 0.62], [16 - wide * 0.35, base - 4], [16 - wide * 0.85, base - 2]]), col('frost', 1));
    t.flat(t.poly([[16 + lean, top], [16 + 1, top + (base - top) * 0.45], [16 - wide * 0.6, base - 4]]), WHITE);
  }
  t.outline();
  c.blit(t, ox, oy);
}

/** Snow on a tile's upper edge, for roofs. `deep` is how far it hangs down. */
export function snowCap(c: Canvas, ox: number, oy: number, deep: number): void {
  for (let x = 0; x < T; x++) {
    const d = deep + Math.round(Math.sin(x * 0.8) * 1.2 + noise(x, deep) * 1.6);
    for (let y = 0; y < d; y++) c.set(ox + x, oy + y, y === d - 1 ? col('frost', 0) : y < d - 4 ? WHITE : col('frost', 1));
  }
}

/** Ice you can walk on, or darker, polished ice you slide on. mask bits: 1=N 2=E 4=S 8=W are also ice. */
function iceTile(c: Canvas, ox: number, oy: number, mask: number, slick = false): void {
  const [rim, deep, light] = slick ? [col('blue', 2), col('blue', 3), col('blue', 4)] : [col('blue', 3), col('blue', 4), col('blue', 5)];
  snowGround(c, ox, oy, mask % 4, 9);
  const open = [!(mask & 1), !(mask & 2), !(mask & 4), !(mask & 8)];
  const bank = (a: number, s: number) => 2 + Math.round(noise(a, s) * 1.4);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const [n, e, s, w] = [open[0] ? y - bank(x, 1) : 9, open[1] ? 15 - x - bank(y, 2) : 9, open[2] ? 15 - y - bank(x, 3) : 9, open[3] ? x - bank(y, 4) : 9];
    const near = Math.min(n, e, s, w);
    // round off the corners of the pond
    if (near < 0 || (Math.min(n, s) < 3 && Math.min(e, w) < 3 && Math.min(n, s) + Math.min(e, w) < 3)) continue;
    const shine = (x + y * 2) % 32;
    c.set(ox + x, oy + y, near === 0 ? rim : shine < 2 ? (slick ? light : WHITE) : slick && shine >= 5 && shine < 9 ? light : (x * 3 + y) % 37 === 0 ? light : deep);
  }
  if (mask === 15) c.line(ox + 3, oy + 11, ox + 7, oy + 9, slick ? WHITE : light);
}

const standing = (draw: (t: Canvas) => void): Painter => (c, x, y) => { const t = new Canvas(16, 16); draw(t); t.outline(); c.blit(t, x, y); };
const big = (draw: (t: Canvas) => void): Painter => (c) => { const t = new Canvas(32, 32); draw(t); t.outline(); c.blit(t, 0, 0); };

/** Tiles only Palefrost has. */
export function snowTown(b: TileBuilder): void {
  for (let m = 0; m < 16; m++) { b.add(`ice_${m}`, (c, x, y) => iceTile(c, x, y, m)); b.add(`slick_${m}`, (c, x, y) => iceTile(c, x, y, m, true)); }
  // a stake with a paper tag on a string
  b.add('tagpost', standing((t) => {
    t.shade(t.rect(4, 3, 2, 12), 'brown', { levels: [1, 2, 3], round: 1 });
    t.line(6, 4, 9, 6, col('red', 2));
    t.shade(t.poly([[8, 6], [10, 5], [14, 7], [14, 13], [8, 12]]), 'brown', { levels: [4, 5, 5], round: 1 });
    t.line(10, 8, 12, 9, INK(1)); t.line(10, 10, 12, 11, INK(1));
  }));
  b.add('postbox', standing((t) => {
    t.shade(t.rect(6, 9, 4, 6), 'slate', { round: 1 });
    t.shade(t.rect(2, 3, 12, 8), 'red', { levels: [0, 1, 2, 3], round: 2 });
    t.fillRect(5, 6, 6, 1, INK(0)); t.fillRect(3, 1, 10, 2, WHITE); t.set(2, 2, col('frost', 1)); t.set(13, 2, col('frost', 1));
  }));
  b.add('woodpile', standing((t) => {
    for (const [x, y] of [[4, 12], [8, 12], [12, 12], [6, 8.5], [10, 8.5], [8, 5]] as const) { t.shade(t.circle(x, y, 2.4), 'brown', { levels: [1, 2, 3, 4], round: 1 }); t.set(Math.round(x), Math.round(y), col('brown', 5)); }
    t.fillRect(6, 2, 5, 1, WHITE); t.fillRect(3, 6, 3, 1, WHITE); t.fillRect(11, 6, 3, 1, WHITE);
  }));
  // Anders' snowman. Everything in town has a name tag except this, until somebody remembers.
  for (const named of [false, true]) b.add2x2(named ? 'snowman_named' : 'snowman', big((t) => {
    t.shade(t.ellipse(16, 24, 9.5, 7), 'frost', { levels: [0, 0, 1, 1], round: 6 }); t.shade(t.ellipse(16, 14.5, 6.6, 5.6), 'frost', { levels: [0, 1, 1, 1], round: 5 }); t.shade(t.circle(16, 7.5, 4.8), 'frost', { levels: [0, 1, 1, 1], round: 4 });
    t.line(9, 14, 3, 9, col('brown', 1)); t.line(23, 14, 29, 10, col('brown', 1)); t.line(4, 10, 2, 11, col('brown', 1)); t.line(28, 11, 30, 8, col('brown', 1));
    t.set(14, 7, INK(0)); t.set(18, 7, INK(0)); t.fillRect(15, 9, 5, 1, col('red', 3)); for (const y of [19, 22, 25]) t.set(16, y, INK(0));
    t.shade(t.rect(11, 11, 10, 2), 'purple', { levels: [1, 2, 3], round: 1 }); t.shade(t.rect(19, 12, 3, 7), 'purple', { levels: [1, 2, 3], round: 1 });
    t.shade(t.ellipse(16, 3.4, 6.4, 1.6), 'purple', { levels: [1, 2, 3], round: 1 }); t.shade(t.rect(13, 0, 7, 4), 'purple', { levels: [1, 2, 3], round: 1 }); t.fillRect(13, 2, 7, 1, col('gold', 1));
    if (named) { t.line(12, 13, 9, 17, col('red', 2)); t.shade(t.rect(4, 17, 9, 6), 'brown', { levels: [4, 5, 5], round: 1 }); t.line(6, 19, 10, 19, INK(1)); t.line(6, 21, 9, 21, INK(1)); }
  }));
  // a statue nobody remembers, with snow on its shoulders
  b.add2x2('statue', big((t) => {
    t.shade(t.rect(6, 23, 20, 8), 'slate', { round: 2 }); t.fillRect(11, 26, 10, 3, col('slate', 0));
    t.shade(t.poly([[12, 12], [20, 12], [23, 23], [9, 23]]), 'slate', { levels: [0, 1, 2, 2], round: 4 }); t.shade(t.circle(16, 7.5, 4.2), 'slate', { levels: [0, 1, 2, 2], round: 3 });
    t.shade(t.capsule(20, 14, 25, 9, 1.6), 'slate', { levels: [0, 1, 2], round: 1 }); t.shade(t.rect(23, 4, 5, 6), 'slate', { levels: [0, 0, 1], round: 1 });
    t.fillRect(13, 3, 7, 2, WHITE); t.fillRect(11, 11, 4, 2, WHITE); t.fillRect(23, 3, 5, 1, WHITE); t.fillRect(6, 22, 4, 2, WHITE); t.fillRect(22, 22, 4, 2, WHITE);
    t.line(9, 14, 8, 18, col('red', 2)); t.shade(t.rect(5, 18, 6, 4), 'brown', { levels: [4, 5, 5], round: 1 }); t.line(6, 20, 9, 20, INK(1));
  }));
  b.add2x2('sled', big((t) => {
    t.shade(t.curve([3, 27], [16, 30], [28, 27], 1.4), 'slate', { round: 1 }); t.shade(t.curve([26, 28], [31, 26], [29, 19], 1.4), 'slate', { round: 1 });
    for (const x of [8, 21]) t.fillRect(x, 22, 2, 6, col('brown', 1));
    t.shade(t.rect(4, 18, 24, 5), 'red', { levels: [0, 1, 2, 3], round: 1 });
    t.shade(t.rect(7, 10, 8, 8), 'brown', { levels: [2, 3, 4, 5], round: 1 }); t.shade(t.ellipse(20, 13, 5, 5), 'purple', { levels: [1, 2, 3, 4], round: 3 }); t.line(11, 10, 11, 17, col('red', 2)); t.line(18, 8, 21, 8, col('gold', 1));
  }));
  // a bench for two, with snow on one half
  b.add2x2('bench', big((t) => {
    t.flat(t.ellipse(16, 29, 14, 2), col('frost', 0));
    for (const x of [4, 25]) { t.shade(t.rect(x, 9, 3, 20), 'brown', { levels: [0, 1, 2], round: 1 }); t.fillRect(x, 8, 3, 1, WHITE); }
    for (const y of [10, 15]) t.shade(t.rect(2, y, 28, 4), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    t.shade(t.rect(1, 21, 30, 4), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    t.flat(t.poly([[16, 21], [19, 18], [25, 17], [30, 19], [31, 22], [16, 22]]), WHITE); t.fillRect(17, 22, 14, 1, col('frost', 0)); t.fillRect(3, 9, 9, 1, WHITE);
    t.line(7, 16, 8, 17, col('brown', 0)); t.line(10, 16, 12, 16, col('brown', 0)); t.fillRect(15, 16, 2, 2, col('red', 2)); t.line(19, 16, 21, 16, col('brown', 0)); t.line(23, 17, 24, 16, col('brown', 0));
  }));
  // a stone doorway, frozen shut
  b.add2x2('icedoor', big((t) => {
    t.shade(t.poly([[1, 31], [1, 9], [8, 2], [24, 2], [31, 9], [31, 31]]), 'slate', { levels: [0, 1, 2, 2], round: 4 });
    t.shade(t.poly([[7, 31], [7, 12], [11, 8], [21, 8], [25, 12], [25, 31]]), 'blue', { levels: [2, 3, 4, 5], round: 4 });
    t.line(11, 12, 9, 20, WHITE); t.line(12, 12, 10, 19, WHITE); t.line(18, 14, 15, 22, col('blue', 5)); t.line(15, 22, 19, 28, col('blue', 5)); t.line(21, 12, 20, 16, col('blue', 5));
    for (const [x, l] of [[8, 5], [12, 3], [17, 6], [22, 4]] as const) t.flat(t.poly([[x, 8], [x + 2, 8 + l], [x + 3, 8]]), WHITE);
    t.fillRect(8, 1, 16, 2, WHITE); t.fillRect(2, 7, 4, 2, WHITE); t.fillRect(27, 7, 4, 2, WHITE); t.fillRect(5, 29, 22, 2, col('frost', 1));
  }));
  // the same doorway once the ice has slid off it
  b.add2x2('icedoor_open', big((t) => {
    t.shade(t.poly([[1, 31], [1, 9], [8, 2], [24, 2], [31, 9], [31, 31]]), 'slate', { levels: [0, 1, 2, 2], round: 4 });
    t.flat(t.poly([[7, 31], [7, 12], [11, 8], [21, 8], [25, 12], [25, 31]]), INK(0)); t.flat(t.poly([[10, 31], [13, 20], [19, 20], [22, 31]]), col('blue', 0)); t.flat(t.poly([[13, 31], [15, 25], [17, 25], [19, 31]]), col('blue', 1));
    t.fillRect(8, 1, 16, 2, WHITE); t.fillRect(2, 7, 4, 2, WHITE); t.fillRect(27, 7, 4, 2, WHITE);
    for (const [x, y] of [[3, 29], [27, 28], [24, 30]] as const) t.shade(t.poly([[x - 2, y + 2], [x, y - 2], [x + 3, y + 2]]), 'blue', { levels: [3, 4, 5], round: 1 });
  }));
  // The echo-rooms: walls of old ice, a worn stone floor, and what stands about in there.
  b.add('icewall_top', (c, x, y) => { c.fillRect(x, y, T, T, col('blue', 0)); for (let i = 0; i < 3; i++) c.fillRect(x + Math.floor(noise(i, 3) * 13), y + 2 + i * 5, 2, 1, col('blue', 1)); });
  b.add('icewall', (c, x, y) => {
    for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) c.set(x + i, y + j, col('blue', j < 2 ? 5 : j > 13 ? 1 : (i + 3) % 8 === 0 ? 2 : (i + j * 2) % 16 < 2 ? 4 : (i + 3) % 8 < 3 ? 3 : 2));
    for (const [i, l] of [[2, 4], [7, 3], [11, 5]] as const) c.fillRect(x + i, y + 2, 1, l, WHITE);
  });
  for (let v = 0; v < 3; v++) b.add(`icefloor_${v}`, (c, x, y) => {
    c.fillRect(x, y, T, T, col('slate', 2));
    for (const [i, j] of v === 1 ? [[0, 15], [8, 7]] as const : [[0, 7], [8, 15]] as const) c.fillRect(x + i, y + j, 8, 1, col('slate', 1));
    c.fillRect(x + 7, y, 1, T, col('slate', 1));
    if (v === 2) { c.fillRect(x + 2, y + 3, 3, 1, col('frost', 0)); c.fillRect(x + 11, y + 10, 3, 1, col('frost', 0)); }
  });
  b.add('crystal', standing((t) => {
    for (const [x, top, w] of [[4, 7, 2.5], [12, 5, 2.5], [8, 1, 3.2]] as const) t.shade(t.poly([[x - w, 14], [x - w, top + 3], [x, top], [x + w, top + 3], [x + w, 14]]), 'blue', { levels: [2, 3, 4, 5], round: 2 });
    t.line(7, 4, 7, 10, WHITE);
  }));
  b.add('snowpile', standing((t) => { t.shade(t.poly([[1, 14], [3, 8], [7, 4], [11, 6], [15, 14]]), 'frost', { levels: [0, 0, 1, 1], round: 4 }); t.fillRect(5, 6, 4, 1, WHITE); t.fillRect(4, 9, 2, 1, WHITE); }));
  const hook = (t: Canvas): void => { t.shade(t.rect(3, 1, 2, 14), 'slate', { levels: [0, 1, 2], round: 1 }); t.fillRect(3, 1, 8, 2, col('slate', 1)); t.fillRect(1, 14, 6, 1, col('slate', 0)); };
  b.add('emptyhook', standing(hook));
  // the last echo: a child's bed made of frost, and a lantern for a small hand
  b.add2x2('smallbed', big((t) => {
    t.shade(t.rect(4, 3, 24, 9), 'blue', { levels: [2, 3, 4, 5], round: 3 }); t.fillRect(5, 3, 22, 2, WHITE);
    t.shade(t.rect(5, 9, 22, 20), 'frost', { levels: [0, 0, 1, 1], round: 4 });
    t.shade(t.rect(9, 8, 14, 6), 'frost', { levels: [1, 1, 1], round: 2 }); t.fillRect(10, 8, 12, 1, WHITE);
    t.fillRect(5, 16, 22, 2, WHITE); t.fillRect(5, 18, 22, 1, col('blue', 4));
    for (const [x, y] of [[9, 21], [16, 23], [22, 20], [12, 26], [20, 27]] as const) { t.set(x, y, col('blue', 4)); t.set(x + 1, y, WHITE); }
    for (const x of [3, 26]) t.shade(t.rect(x, 26, 3, 5), 'blue', { levels: [1, 2, 3], round: 1 });
  }));
  for (const lit of [false, true]) b.add(`smalllantern${lit ? '_lit' : ''}`, standing((t) => {
    t.shade(t.rect(3, 11, 10, 2), 'brown', { levels: [1, 2, 3], round: 1 }); for (const x of [4, 11]) t.fillRect(x, 13, 1, 2, col('brown', 1));
    t.fillRect(6, 2, 4, 1, col('gold', 0)); t.set(5, 3, col('gold', 0)); t.set(10, 3, col('gold', 0));
    t.shade(t.rect(5, 4, 6, 7), 'gold', { levels: [0, 0, 1], round: 1 }); t.fillRect(6, 5, 4, 5, lit ? col('gold', 2) : INK(1)); if (lit) t.fillRect(7, 6, 2, 3, WHITE);
    t.fillRect(11, 6, 3, 3, WHITE); t.set(12, 7, col('blue', 2)); // the tag
  }));
  b.add('greylantern', standing((t) => { hook(t); t.set(10, 3, INK(2)); t.shade(t.rect(7, 4, 7, 8), 'ink', { levels: [1, 2, 3], round: 1 }); t.fillRect(9, 6, 3, 4, INK(4)); t.set(10, 7, INK(5)); }));
  for (const [name, ramp, k] of [['red', 'red', 2], ['white', 'frost', 1], ['blue', 'blue', 3]] as const) for (const lit of [false, true]) b.add(`echolamp_${name}${lit ? '_lit' : ''}`, standing((t) => {
    t.shade(t.rect(7, 9, 2, 6), 'slate', { levels: [0, 1, 2], round: 1 }); t.fillRect(4, 14, 8, 1, col('slate', 0));
    t.shade(t.circle(8, 6, 4.6), ramp, { levels: name === 'white' ? [0, 1, 1] : [k - 1, k, k + 1], round: 3 });
    if (lit) { t.flat(t.circle(8, 6, 2.4), WHITE); t.set(8, 6, col('gold', 2)); } else t.fillRect(6, 4, 4, 4, col('slate', 0));
    t.fillRect(5, 1, 6, 1, col('slate', 1));
  }));
  // the north gate: two posts and a rope, with lanterns nobody has lit
  b.add2x2('snowgate', big((t) => {
    for (const x of [0, 26]) { t.shade(t.rect(x, 7, 6, 24), 'brown', { levels: [0, 1, 2, 3], round: 2 }); t.fillRect(x, 5, 6, 3, WHITE); t.fillRect(x, 8, 6, 1, col('frost', 0)); }
    for (const y of [14, 21]) for (let x = 6; x < 26; x++) { const s = Math.round(Math.sin(((x - 6) / 20) * Math.PI) * 3); t.fillRect(x, y + s, 1, 2, col('brown', x % 4 < 2 ? 4 : 3)); }
    t.shade(t.rect(11, 16, 10, 7), 'brown', { levels: [4, 5, 5], round: 1 }); t.line(13, 18, 18, 18, INK(1)); t.line(13, 20, 17, 20, INK(1));
  }));
}
