import { Canvas, col, eye, INK, type Mask } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

const WAX = { levels: [3, 4, 5, 5] };
const WAX_DARK = { levels: [2, 3, 4, 4] };

/** Diagonal birthday-candle stripes painted inside a shape. */
function stripes(c: Canvas, m: Mask, gap: number, wide: number): void {
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!m.d[y * m.w + x]) continue;
    const k = (x + y * 2) % gap;
    if (k < wide) c.set(x, y, col('pink', k === 0 ? 2 : 1));
  }
}

// Cindle — a wax pup with a lit wick on its head (birthday candle memory).
export const cindle: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // drip tail and far feet
    c.shade(c.curve([44, 50], [55, 50 - b], [54, 40 - b], 3.6, 2.4), 'brown', WAX_DARK);
    c.shade(c.ellipse(43, 56, 6.5, 3.2), 'brown', WAX_DARK);
    c.shade(c.capsule(33, 46 + b, 34, 56, 3.4, 3.2), 'brown', WAX_DARK);
    // striped candle body, sitting
    const body = c.ellipse(35, 46 + b, 11.5, 11);
    c.shade(body, 'brown', WAX);
    stripes(c, body, 9, 3);
    // near front leg, haunch
    c.shade(c.ellipse(41, 53, 7, 5.5), 'brown', WAX);
    c.shade(c.capsule(27, 45 + b, 25, 56, 3.8, 3.6), 'brown', WAX);
    for (const [x, y] of [[23, 58], [26, 58], [32, 58], [38, 58], [41, 58]] as const) c.set(x, y, col('brown', 2));
    // far ear, head, melted cap, near ear
    c.shade(c.curve([15, 21 + b], [7, 24 + b], [8, 36 + b], 3.4, 2.8), 'brown', WAX_DARK);
    c.shade(c.ellipse(25, 28 + b, 14, 11.5), 'brown', WAX);
    c.shade(c.ellipse(16, 33 + b, 6.5, 4.6), 'brown', { levels: [4, 5, 5, 5], inner: 'none' });
    c.shade(c.curve([34, 21 + b], [44, 25 + b], [41, 40 + b], 4.6, 3.8), 'brown', WAX_DARK);
    c.shade(c.ellipse(26, 18.5 + b, 9.5, 3.4), 'pink');
    for (const [x, y] of [[18, 24], [23, 22], [29, 25], [34, 22]] as const) c.shade(c.capsule(x, 19 + b, x, y + b, 1.8, 1.8), 'pink', { inner: 'none' });
    // face
    eye(c, 13, 25 + b, { w: 3, h: 5, look: -1 });
    eye(c, 23, 26 + b, { w: 4, h: 6, look: -1 });
    c.fillRect(11, 31 + b, 3, 2, INK(0)); c.set(11, 31 + b, INK(3));
    for (const [x, y] of [[13, 35], [14, 36], [15, 36], [16, 35], [17, 36], [18, 36], [19, 35]] as const) c.set(x, y + b, col('brown', 1));
    c.fillRect(28, 33 + b, 3, 2, col('pink', 2));
    // wick and flame
    c.fillRect(26, 13 + b, 2, 4, INK(1));
    const f = t ? [27, 8, 3.6, 6.6] : [26.5, 9, 4.2, 6];
    c.shade(c.ellipse(f[0], f[1] + 1, f[2], f[3]), 'red', { levels: [2, 3, 3, 4], inner: 'none' });
    c.shade(c.ellipse(f[0], f[1] + 3, 2, 3.2), 'gold', { levels: [1, 2, 2], inner: 'none' });
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    const flame = (x: number) => {
      c.set(x, 3, INK(1));
      c.set(x, 0, col('red', 3)); c.set(x, 1, col('gold', 2)); c.set(x, 2, col('gold', 2));
      c.set(x - 1, 2, col('red', 3)); c.set(x + 1, 1 + b, col('red', 3));
    };
    const feet = (l: number, r: number) => {
      c.set(l, 14, col('brown', 3)); c.set(l + 1, 14, col('brown', 3)); c.set(r, 14, col('brown', 3)); c.set(r + 1, 14, col('brown', 3));
    };
    if (dir === 'side') {
      os(c, c.capsule(13, 11, 14, 9, 1), 'brown', WAX_DARK);
      os(c, c.ellipse(9, 11.5, 4, 2.8), 'brown', WAX);
      for (const x of [8, 11]) { c.set(x, 13, col('pink', 1)); c.set(x + 1, 11, col('pink', 1)); c.set(x, 12, col('pink', 1)); }
      os(c, c.ellipse(5.5, 7.5, 4, 3.4), 'brown', WAX);
      c.fillRect(4, 4, 5, 1, col('pink', 1)); c.set(5, 5, col('pink', 1));
      os(c, c.capsule(9, 6, 9, 9, 1.2), 'brown', WAX_DARK);
      c.set(4, 7, INK(0)); c.set(4, 8, INK(0)); c.set(1, 9, INK(0));
      feet(5 + b, 11 - b);
      flame(6);
    } else {
      os(c, c.ellipse(8, 11.5, 4, 3), 'brown', WAX);
      for (const [x, y] of [[6, 13], [7, 12], [9, 13], [10, 12]] as const) c.set(x, y, col('pink', 1));
      os(c, c.ellipse(8, 7.5, 4.6, 3.6), 'brown', WAX);
      os(c, c.capsule(3, 6, 3, 9, 1.2), 'brown', WAX_DARK);
      os(c, c.capsule(13, 6, 13, 9, 1.2), 'brown', WAX_DARK);
      c.fillRect(6, 4, 5, 1, col('pink', 1)); c.set(6, 5, col('pink', 1)); c.set(9, 5, col('pink', 1));
      if (dir === 'down') {
        c.set(6, 7, INK(0)); c.set(6, 8, INK(0)); c.set(10, 7, INK(0)); c.set(10, 8, INK(0)); c.set(8, 9, INK(0));
      } else c.set(8, 12, col('brown', 4));
      c.set(5, 14 - b, col('brown', 3)); c.set(6, 14 - b, col('brown', 3)); c.set(10, 13 + b, col('brown', 3)); c.set(11, 13 + b, col('brown', 3));
      flame(8);
    }
    c.outline();
    return c;
  },
};
