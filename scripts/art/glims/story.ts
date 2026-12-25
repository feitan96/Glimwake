import { Canvas, col, INK } from '../canvas';
import { hollowstagBattle } from './detailed';
import type { GlimArt } from './types';
import { os } from './util';

// ── Hollowstag — a deer made of a hollow log full of fireflies ──
const BARK = { levels: [0, 1, 2, 3] };

export const hollowstag: GlimArt = {
  battle: hollowstagBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const leaf = (x: number, y: number) => os(c, c.ellipse(x, y, 1.6, 1.2), 'green', { levels: [2, 3, 4, 4] });
    if (dir === 'side') {
      for (const x of [13 + b, 24 - b]) os(c, c.capsule(x, 21, x, 29, 1.2, 1), 'brown', { levels: [0, 0, 1, 1] });
      os(c, c.capsule(13, 19, 24, 19, 5, 4.6), 'brown', BARK);
      c.flat(c.ellipse(19, 19.5, 5.4, 2.6), col('purple', 0));
      os(c, c.ellipse(19, 14.6, 5.4, 1.4), 'green', { levels: [1, 2, 3, 4] });
      for (const x of [11 - b, 26 + b]) os(c, c.capsule(x, 22, x, 29, 1.5, 1.1), 'brown', BARK);
      os(c, c.poly([[9, 20], [15, 16], [12, 8], [7, 9]]), 'brown', BARK);
      os(c, c.poly([[12, 6], [12, 11], [3, 12], [2, 10], [7, 6]]), 'brown', { levels: [1, 2, 3, 4] });
      c.fillRect(6, 8, 1, 2, INK(0)); c.set(2, 10, INK(1));
      for (const [x0, y0, x1, y1] of [[11, 6, 16, 3], [16, 3, 19, 1], [9, 6, 8, 2], [8, 3, 5, 1]] as const) c.line(x0, y0, x1, y1, col('brown', 4));
      leaf(19, 2); leaf(5, 2);
    } else {
      for (const x of [12, 19]) os(c, c.capsule(x, 22, x, 29 + (x === 12 ? -b : b - 1), 1.5, 1.2), 'brown', BARK);
      os(c, c.ellipse(15.5, 19, 6, 5.4), 'brown', BARK);
      if (dir === 'up') {
        c.flat(c.ellipse(15.5, 20, 3.8, 3.4), col('purple', 0));
        os(c, c.ellipse(15.5, 14.4, 5, 1.6), 'green', { levels: [1, 2, 3, 4] });
      }
      os(c, c.poly([[11, 17], [20, 17], [18, 9], [13, 9]]), 'brown', BARK);
      os(c, c.poly([[11, 6], [20, 6], [18, 14], [13, 14]]), 'brown', { levels: [1, 2, 3, 4] });
      for (const s of [-1, 1]) {
        const X = (d: number) => Math.round(15.5 + s * d);
        c.line(X(3), 6, X(7), 3, col('brown', 4)); c.line(X(7), 3, X(7), 1, col('brown', 4)); c.line(X(7), 3, X(11), 3, col('brown', 4));
        os(c, c.ellipse(X(6), 8, 2, 1.2), 'brown', { levels: [1, 2, 3, 3] });
        leaf(X(11), 3); leaf(X(7), 1);
      }
      if (dir === 'down') { c.fillRect(12, 8, 1, 2, INK(0)); c.fillRect(18, 8, 1, 2, INK(0)); c.fillRect(14, 12, 3, 2, INK(1)); }
    }
    c.outline();
    const lights = dir === 'side' ? (t ? [[16, 20], [20, 18], [23, 20]] : [[17, 18], [21, 20], [23, 18]]) : dir === 'up' ? (t ? [[14, 19], [17, 21]] : [[14, 21], [17, 19]]) : [[7 + t, 14], [23 - t, 11]];
    for (const [x, y] of lights) c.set(x, y, col('gold', 2));
    return c;
  },
};
