import { Canvas, col, INK } from '../canvas';
import { samovarrBattle, teakitBattle } from './detailedLater';
import type { GlimArt } from './types';
import { os } from './util';

// ── Teakit — kitten shaped like a teapot ─────────────────────
const POT = { levels: [2, 3, 4, 5] };

export const teakit: GlimArt = {
  battle: teakitBattle,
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
  battle: samovarrBattle,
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
