import { Canvas, col, eye, INK } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

// ── Hollowstag — a deer made of a hollow log full of fireflies ──
const BARK = { levels: [0, 1, 2, 3] };
const FLIES: Array<Array<[number, number]>> = [
  [[33, 36], [39, 40], [45, 35], [36, 42], [48, 40], [42, 37]],
  [[34, 39], [40, 36], [46, 38], [37, 35], [49, 37], [43, 41]],
];

export const hollowstag: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // far legs
    for (const [x0, x1] of [[30, 28], [50, 52]] as const) c.shade(c.capsule(x0, 44, x1, 60, 2.2, 1.4), 'brown', { levels: [0, 0, 1, 1] });
    // log body, open along the side
    c.shade(c.capsule(28, 38, 50, 38, 10, 9), 'brown', { ...BARK, round: 7 });
    c.flat(c.ellipse(41, 38, 11.5, 5.6), col('brown', 0));
    c.flat(c.ellipse(41.5, 38.5, 10, 4.4), col('purple', 0));
    for (const [x0, x1] of [[24, 30], [47, 55]] as const) c.line(x0, 32, x1, 31, col('brown', 1));
    // moss on the back, stub of a tail
    c.shade(c.ellipse(42, 29, 11, 2.6), 'green', { levels: [1, 2, 3, 4] });
    for (const x of [35, 41, 48]) c.fillRect(x, 31, 2, 3, col('green', 2));
    c.shade(c.poly([[56, 33], [62, 29 + b], [59, 38]]), 'green', { levels: [1, 2, 3, 4] });
    // near legs with dark hooves
    for (const [x0, x1] of [[24, 22], [54, 56]] as const) {
      c.shade(c.capsule(x0, 43, x1, 59, 3, 1.7), 'brown', BARK);
      c.fillRect(x1 - 2, 59, 4, 2, INK(1));
    }
    // neck and head
    c.shade(c.poly([[20, 40], [32, 32], [25, 17 + b], [15, 19 + b]]), 'brown', { ...BARK, round: 4 });
    c.shade(c.poly([[23, 16 + b], [31, 12 + b], [27, 19 + b]]), 'brown', { levels: [1, 2, 3, 3], round: 1.5 });
    c.shade(c.poly([[25, 13 + b], [26, 21 + b], [16, 25 + b], [7, 24 + b], [6, 20 + b], [15, 14 + b]]), 'brown', { levels: [1, 2, 3, 4], round: 3 });
    c.fillRect(6, 20 + b, 3, 3, INK(1));
    eye(c, 15, 17 + b, { w: 4, h: 4, look: -1, iris: col('gold', 1) });
    // antlers: living branches
    const branch = (pts: Array<[number, number, number, number]>, lv: number[]) => { for (const [x0, y0, x1, y1] of pts) c.shade(c.capsule(x0, y0 + b, x1, y1 + b, 1.3, 0.8), 'brown', { levels: lv, inner: 'none' }); };
    branch([[23, 13, 32, 8], [32, 8, 38, 1], [32, 8, 41, 8], [28, 10, 29, 2]], [1, 2, 3, 3]);
    branch([[18, 13, 15, 7], [15, 7, 18, 1], [15, 7, 8, 5], [15, 9, 10, 11]], [2, 3, 4, 4]);
    for (const [x, y] of [[38, 2], [42, 8], [29, 2], [18, 2], [8, 5]] as const) c.shade(c.ellipse(x, y + b, 2.4, 1.6), 'green', { levels: [2, 3, 4, 4], inner: 'none' });
    c.outline();
    // fireflies glow over everything
    for (const [x, y] of FLIES[t]) { c.fillRect(x, y, 2, 2, col('gold', 2)); c.set(x - 1, y, col('gold', 1)); c.set(x + 2, y + 1, col('gold', 1)); }
    for (const [x, y] of t ? [[52, 22], [24, 4]] as const : [[54, 19], [25, 5]] as const) c.fillRect(x, y, 2, 2, col('gold', 2));
    return c;
  },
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
