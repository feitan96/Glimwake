import { Canvas, col, eye, INK } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

// ── Teakit — kitten shaped like a teapot ─────────────────────
const POT = { levels: [2, 3, 4, 5] };

export const teakit: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // tail curls like a pot handle
    c.shade(c.curve([43, 52], [61, 50], [54, 34 + b], 3, 2.4), 'ink', POT);
    c.shade(c.curve([54, 34 + b], [50, 29 + b], [45, 34 + b], 2.4, 2), 'red', { levels: [1, 2, 3, 3] });
    // round pot body
    c.shade(c.ellipse(32, 46, 14, 12), 'ink', POT);
    c.shade(c.ellipse(32, 57, 10, 2.6), 'red', { levels: [1, 2, 3, 3], inner: 'none' });
    // painted flowers
    for (const [x, y] of [[37, 47], [28, 51]] as const) {
      for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]] as const) c.fillRect(x + dx, y + dy, 2, 2, col('red', 3));
      c.fillRect(x, y, 2, 2, col('gold', 2));
    }
    // spout paw, lifted
    c.shade(c.curve([22, 46], [13, 47], [11, 38 + b], 3.4, 2.4), 'ink', POT);
    c.shade(c.ellipse(11, 37 + b, 3, 1.6), 'red', { levels: [1, 2, 3, 3], inner: 'none' });
    // head
    c.shade(c.poly([[18, 25 + b], [17, 11 + b], [28, 19 + b]]), 'ink', { ...POT, round: 1.5 });
    c.shade(c.poly([[34, 18 + b], [44, 10 + b], [44, 25 + b]]), 'ink', { ...POT, round: 1.5 });
    c.flat(c.poly([[20, 22 + b], [19.5, 15 + b], [25, 19 + b]]), col('red', 3));
    c.flat(c.poly([[38, 18 + b], [42.5, 14 + b], [42.5, 22 + b]]), col('red', 3));
    c.shade(c.ellipse(31, 28 + b, 14, 10), 'ink', POT);
    // lid with a knob
    c.shade(c.ellipse(31, 19 + b, 9, 3), 'red', { levels: [1, 2, 3, 4] });
    c.shade(c.circle(31, 14 + b, 2.6), 'gold');
    // face
    eye(c, 21, 26 + b, { w: 4, h: 5, look: -1, iris: col('brown', 0) });
    eye(c, 33, 26 + b, { w: 4, h: 5, look: -1, iris: col('brown', 0) });
    c.fillRect(28, 31 + b, 2, 1, col('red', 2));
    c.set(27, 33 + b, INK(1)); c.set(28, 32 + b, INK(1)); c.set(29, 32 + b, INK(1)); c.set(30, 33 + b, INK(1));
    c.fillRect(18, 32 + b, 2, 1, col('red', 4)); c.fillRect(38, 32 + b, 2, 1, col('red', 4));
    c.outline();
    // steam from the spout
    for (const [x, y] of t ? [[10, 30], [8, 26], [10, 22]] as const : [[9, 31], [11, 27], [9, 23]] as const) { c.set(x, y, INK(5)); c.set(x + 1, y - 1, INK(4)); }
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.curve([10, 13], [15, 12], [13, 7], 1.4, 1.1), 'red', { levels: [1, 2, 3, 3] });
      os(c, c.ellipse(8, 11.5, 4.4, 3.4), 'ink', POT);
      os(c, c.curve([4, 12], [2, 12], [1.5, 9 + b], 1.3, 1), 'ink', POT);
      os(c, c.poly([[3, 6], [4, 1], [7, 5]]), 'ink', POT);
      os(c, c.poly([[8, 5], [11, 1], [11, 6]]), 'ink', POT);
      os(c, c.ellipse(7, 7, 4.2, 3), 'ink', POT);
      c.set(5, 7, INK(0));
    } else {
      os(c, c.ellipse(8, 11.5, 4.8, 3.5), 'ink', POT);
      os(c, c.poly([[3, 6], [3.5, 1], [7, 5]]), 'ink', POT);
      os(c, c.poly([[9, 5], [12.5, 1], [13, 6]]), 'ink', POT);
      os(c, c.ellipse(8, 7, 4.8, 3.2), 'ink', POT);
      if (dir === 'down') { c.set(6, 7, INK(0)); c.set(10, 7, INK(0)); c.set(8, 8, col('red', 2)); c.fillRect(8, 11, 1, 2, col('red', 3)); c.fillRect(7, 12, 3, 1, col('red', 3)); }
      else os(c, c.curve([8, 13], [12, 13], [11, 9], 1.2, 1), 'red', { levels: [1, 2, 3, 3] });
    }
    c.fillRect(6, 4, dir === 'side' ? 3 : 5, 1, col('red', 3)); c.set(dir === 'side' ? 7 : 8, 3, col('gold', 1));
    c.set(6 - b, 15, col('red', 2)); c.set(10 + b, 15, col('red', 2));
    c.outline();
    return c;
  },
};

// ── Samovarr — grand samovar cat that hosts everyone ─────────
const BRASS = { levels: [0, 1, 1, 2] };

export const samovarr: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // plume of a tail
    c.shade(c.curve([46, 54], [64, 48], [55, 24 + b], 4.5, 3.6), 'red', { levels: [0, 1, 2, 3] });
    c.shade(c.circle(55, 22 + b, 3.6), 'gold', BRASS);
    // footed base with a fire grate
    c.shade(c.poly([[18, 53], [46, 53], [50, 60], [14, 60]]), 'gold', { levels: [0, 0, 1, 1], round: 2 });
    for (let x = 24; x <= 38; x += 4) c.fillRect(x, 55, 2, 4, col('red', t ? 4 : 3));
    // urn body
    c.shade(c.poly([[20, 32], [44, 32], [48, 41], [42, 54], [22, 54], [16, 41]]), 'gold', { ...BRASS, round: 9 });
    c.shade(c.rect(17, 40, 31, 3), 'red', { levels: [1, 2, 2, 3], inner: 'none', round: 1 });
    // tap
    c.shade(c.capsule(24, 47, 17, 47, 2, 1.6), 'gold', { levels: [0, 1, 2] });
    c.fillRect(16, 47, 2, 4, col('gold', 0)); c.fillRect(20, 43, 2, 3, col('red', 2));
    // near paw offering a cup
    c.shade(c.curve([42, 42], [36, 52], [30, 50 + b], 3.4, 2.8), 'red', { levels: [0, 1, 2, 3] });
    c.shade(c.rect(24, 46 + b, 7, 5), 'ink', { levels: [3, 4, 5, 5], round: 1.5 });
    c.fillRect(25, 46 + b, 5, 1, col('brown', 2));
    // fluffy ruff and head
    c.shade(c.ellipse(32, 31 + b, 15, 6), 'ink', { levels: [3, 4, 5, 5] });
    c.shade(c.poly([[17, 21 + b], [15, 5 + b], [27, 13 + b]]), 'red', { levels: [0, 1, 2, 3], round: 1.5 });
    c.shade(c.poly([[36, 12 + b], [47, 5 + b], [46, 21 + b]]), 'red', { levels: [0, 1, 2, 3], round: 1.5 });
    c.shade(c.ellipse(31, 21 + b, 15, 10), 'red', { levels: [0, 1, 2, 3] });
    c.shade(c.ellipse(27, 26 + b, 7, 4.4), 'ink', { levels: [3, 4, 5, 5], inner: 'none' });
    // crown lid with a small teapot knob
    c.shade(c.ellipse(32, 11 + b, 8, 2.6), 'gold', BRASS);
    c.shade(c.ellipse(32, 7 + b, 3.6, 2.8), 'ink', { levels: [2, 3, 4, 5] });
    c.set(32, 3 + b, col('gold', 2));
    // content, half-closed eyes and whiskers
    eye(c, 19, 19 + b, { w: 5, h: 3, look: -1, iris: col('gold', 1), lid: col('red', 0) });
    eye(c, 32, 19 + b, { w: 5, h: 3, look: -1, iris: col('gold', 1), lid: col('red', 0) });
    c.fillRect(25, 24 + b, 3, 1, INK(1));
    c.set(23, 27 + b, INK(1)); c.fillRect(24, 28 + b, 2, 1, INK(1)); c.set(26, 27 + b, INK(1)); c.fillRect(27, 28 + b, 2, 1, INK(1)); c.set(29, 27 + b, INK(1));
    c.outline();
    c.line(14, 25 + b, 9, 24 + b, INK(4)); c.line(14, 27 + b, 9, 28 + b, INK(4));
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    const fur = { levels: [0, 1, 2, 3] };
    if (dir !== 'up') os(c, c.curve([16, 20], [23, 18], [20, 9 + b], 2, 1.5), 'red', fur);
    os(c, c.poly([[6, 12], [18, 12], [19, 17], [16, 22], [8, 22], [5, 17]]), 'gold', { ...BRASS, round: 4 });
    c.fillRect(6, 16, 13, 1, col('red', 2));
    os(c, c.ellipse(12, 12 + b, 6.5, 2.4), 'ink', { levels: [3, 4, 5, 5] });
    os(c, c.poly([[5, 8 + b], [4.5, 1 + b], [10, 5 + b]]), 'red', fur);
    os(c, c.poly([[14, 5 + b], [19.5, 1 + b], [19, 8 + b]]), 'red', fur);
    os(c, c.ellipse(12, 8 + b, 7, 4.6), 'red', fur);
    os(c, c.ellipse(12, 4 + b, 3.6, 1.4), 'gold', BRASS);
    c.set(12, 2 + b, INK(4));
    if (dir === 'down') {
      c.fillRect(8, 8 + b, 2, 1, INK(0)); c.fillRect(14, 8 + b, 2, 1, INK(0));
      os(c, c.ellipse(12, 10.5 + b, 3, 1.6), 'ink', { levels: [4, 5, 5, 5] }); c.set(12, 10 + b, INK(1));
      c.fillRect(11, 19, 3, 2, col('red', t ? 4 : 3));
    } else if (dir === 'side') {
      c.fillRect(6, 8 + b, 2, 1, INK(0));
      os(c, c.ellipse(7, 10.5 + b, 2.6, 1.5), 'ink', { levels: [4, 5, 5, 5] }); c.set(5, 10 + b, INK(1));
      c.fillRect(8, 19, 3, 2, col('red', t ? 4 : 3));
    } else os(c, c.curve([12, 20], [19, 20], [17, 11 + b], 2, 1.5), 'red', fur);
    c.outline();
    return c;
  },
};
