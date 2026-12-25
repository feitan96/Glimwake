import { Canvas, col, INK } from '../canvas';
import { cindleBattle } from './detailed';
import type { GlimArt } from './types';
import { os } from './util';

const WAX = { levels: [3, 4, 5, 5] };
const WAX_DARK = { levels: [2, 3, 4, 4] };

// Cindle — a wax pup with a lit wick on its head (birthday candle memory).
export const cindle: GlimArt = {
  battle: cindleBattle,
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
