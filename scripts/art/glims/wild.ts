import { Canvas, col, INK } from '../canvas';
import { buzzbatBattle, cocoilBattle, filamiteBattle, kitefinchBattle, mimicrateBattle, puffkinBattle, rivetoadBattle, scarfoxBattle, snailorBattle } from './detailedWild';
import type { GlimArt } from './types';
import { os } from './util';

// ── Filamite — caterpillar with a glowing bulb filament ──────
export const filamite: GlimArt = {
  battle: filamiteBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.circle(13, 12, 2.5), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(10, 12 - b, 3), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(5, 10, 3.5), 'gold', { levels: [0, 1, 2, 2] });
      c.set(3, 9, INK(0)); c.set(3, 10, INK(0));
      c.flat(c.rect(4, 5, 3, 1), col('slate', 1));
      os(c, c.ellipse(5.5, 3, 2.5, 2.5), 'frost');
      c.set(5, 3, col('gold', 2));
    } else {
      os(c, c.circle(8, 13, 2.5), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(8, 10.5 - b, 3.2), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(8, 8, 3.8), 'gold', { levels: [0, 1, 2, 2] });
      if (dir === 'down') { c.set(6, 8, INK(0)); c.set(10, 8, INK(0)); c.set(6, 7, INK(0)); c.set(10, 7, INK(0)); }
      c.flat(c.rect(7, 3, 3, 1), col('slate', 1));
      os(c, c.ellipse(8.5, 1.5, 2.5, 2), 'frost');
      c.set(8, 1, col('gold', 2));
    }
    c.outline();
    return c;
  },
};

// ── Cocoil — humming copper-coil cocoon ──────────────────────
export const cocoil: GlimArt = {
  battle: cocoilBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    os(c, c.ellipse(8, 14.5, 5, 1.5), 'slate', { levels: [0, 1, 2] });
    for (const [y, rx] of [[3, 3], [6, 4.5], [9, 5], [12, 4]] as const) {
      os(c, c.ellipse(8, y, rx, 1.8), 'brown', { levels: [1, 2, 3, 4] });
      c.set(7, y - 1, col('gold', 1));
    }
    if (dir === 'down') { c.set(6, 8, col('gold', 2)); c.set(9, 8, col('gold', 2)); }
    if (dir === 'side') c.set(5, 8, col('gold', 2));
    if (t) c.set(14, 4, col('gold', 2));
    else c.set(2, 6, col('gold', 2));
    c.outline();
    return c;
  },
};

// ── Rivetoad — riveted stone toad ────────────────────────────
export const rivetoad: GlimArt = {
  battle: rivetoadBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      os(c, c.ellipse(16, 19, 4.5, 3.5), 'slate', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(12, 17 - b, 8.5, 5), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.circle(7, 12 - b, 2.5), 'slate', { levels: [0, 1, 2, 2] });
      c.set(6, 12 - b, col('red', 2));
      c.line(4, 18 - b, 11, 19 - b, col('slate', 0));
      for (const x of [11, 15, 18]) c.set(x, 14 - b, col('ink', 4));
      os(c, c.capsule(6, 20, 4, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    } else {
      os(c, c.ellipse(12, 17 - b, 8.5, 5.5), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.circle(8, 12 - b, 2.5), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.circle(16, 12 - b, 2.5), 'slate', { levels: [0, 1, 2, 2] });
      if (dir === 'down') {
        c.set(8, 12 - b, col('red', 2)); c.set(16, 12 - b, col('red', 2));
        c.line(7, 19 - b, 17, 19 - b, col('slate', 0));
      } else {
        for (const x of [9, 12, 15]) c.set(x, 16 - b, col('ink', 4));
      }
      os(c, c.capsule(5, 20, 3, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.capsule(19, 20, 21, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    }
    c.outline();
    return c;
  },
};

// ── Puffkin — tiny puffball mushroom ─────────────────────────
export const puffkin: GlimArt = {
  battle: puffkinBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    os(c, c.ellipse(8, 12, 4, 3.2), 'brown', { levels: [3, 4, 5, 5] });
    os(c, c.ellipse(8, 7 + b * 0.5, 6.5, 4.5), 'pink');
    c.set(6, 5, INK(5)); c.set(10, 6, INK(5)); c.set(8, 4, INK(5));
    if (dir === 'down') { c.line(6, 12, 7, 12, col('brown', 1)); c.line(9, 12, 10, 12, col('brown', 1)); }
    if (dir === 'side') c.line(5, 12, 6, 12, col('brown', 1));
    c.outline();
    return c;
  },
};

// ── Kitefinch — finch with a ribboned kite tail ──────────────
export const kitefinch: GlimArt = {
  battle: kitefinchBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      c.line(11, 9, 14, 3, col('ink', 4));
      os(c, c.poly([[14, 0], [16, 2], [14, 5], [12, 2]]), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8, 10 - b, 4.5, 3.5), 'teal');
      os(c, c.circle(5, 7 - b, 3), 'teal');
      c.set(2, 7 - b, col('gold', 1)); c.set(1, 7 - b, col('gold', 1)); c.set(4, 6 - b, INK(0));
      c.set(7, 14, col('gold', 0)); c.set(9, 14, col('gold', 0));
    } else {
      c.line(8, 9, 12, 2, col('ink', 4));
      os(c, c.poly([[12, 0], [14, 2], [12, 5], [10, 2]]), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8, 10 - b, 4.5, 3.5), 'teal');
      os(c, c.circle(8, 6 - b, 3), 'teal');
      if (dir === 'down') { c.set(6, 6 - b, INK(0)); c.set(10, 6 - b, INK(0)); c.set(8, 7 - b, col('gold', 1)); c.set(8, 10 - b, col('gold', 2)); }
      c.set(7, 14, col('gold', 0)); c.set(9, 14, col('gold', 0));
    }
    c.outline();
    return c;
  },
};

// ── Snailor — snail with a sailor's-knot shell ───────────────
export const snailor: GlimArt = {
  battle: snailorBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.capsule(3, 13, 13, 13.5, 2.2, 1.5), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.capsule(4, 13, 3, 8 + b, 2), 'blue', { levels: [1, 2, 3, 4] });
      c.set(2, 6 + b, col('frost', 1)); c.set(4, 6 + b, col('frost', 1));
      os(c, c.circle(9.5, 8.5, 5), 'brown', { levels: [2, 3, 4, 5] });
      c.set(9, 8, col('brown', 1)); c.set(10, 7, col('brown', 1)); c.set(11, 9, col('brown', 1)); c.set(8, 10, col('brown', 1));
    } else {
      os(c, c.ellipse(8, 13, 4, 2.4), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.circle(8, 8, 5), 'brown', { levels: [2, 3, 4, 5] });
      c.set(7, 7, col('brown', 1)); c.set(9, 8, col('brown', 1)); c.set(8, 10, col('brown', 1));
      if (dir === 'down') {
        os(c, c.capsule(8, 13, 8, 10 + b, 1.8), 'blue', { levels: [1, 2, 3, 4] });
        c.set(6, 9 + b, col('frost', 1)); c.set(10, 9 + b, col('frost', 1));
        c.set(6, 10 + b, INK(0)); c.set(10, 10 + b, INK(0));
      }
    }
    c.outline();
    return c;
  },
};

// ── Scarfox — fox in a hand-knitted scarf ────────────────────
export const scarfox: GlimArt = {
  battle: scarfoxBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.curve([10, 12], [15, 12], [14, 7], 2.2, 1.6), 'red', { levels: [1, 2, 3, 3] });
      c.set(14, 6, INK(5));
      os(c, c.ellipse(8, 11, 4, 3.4), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(5, 6.5, 3.5, 3), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[3, 6], [0, 8], [3, 9]]), 'ink', { levels: [4, 5, 5, 5] });
      os(c, c.poly([[4, 4], [5, 0], [7, 4]]), 'red', { levels: [1, 2, 3, 4] });
      c.set(3, 6, INK(0)); c.set(0, 8, INK(0));
      c.flat(c.rect(4, 9, 6, 2), col('gold', 1)); c.set(9, 11, col('gold', 1)); c.set(9, 12, col('gold', 1));
      c.set(6 + b, 14, col('red', 1)); c.set(10 - b, 14, col('red', 1));
    } else {
      os(c, c.ellipse(8, 11, 4, 3.4), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8, 6.5, 4, 3), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[4, 5], [5, 0], [7, 4]]), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[9, 4], [11, 0], [12, 5]]), 'red', { levels: [1, 2, 3, 4] });
      c.flat(c.rect(4, 9, 8, 2), col('gold', 1));
      if (dir === 'down') { c.set(6, 6, INK(0)); c.set(10, 6, INK(0)); c.set(8, 8, INK(0)); c.set(11, 11, col('gold', 1)); c.set(11, 12, col('gold', 1)); }
      else { os(c, c.curve([8, 13], [11, 14], [12, 11], 1.8, 1.4), 'red', { levels: [1, 2, 3, 3] }); }
      c.set(5, 14 - b, col('red', 1)); c.set(11, 13 + b, col('red', 1));
    }
    c.outline();
    return c;
  },
};

// ── Buzzbat — telegraph-wire bat with a bell clapper tail ────
export const buzzbat: GlimArt = {
  battle: buzzbatBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const wy = t ? -2 : 0;
    os(c, c.poly([[6, 7], [0, 3 + wy], [1, 9 + wy], [5, 10]]), 'slate', { levels: [0, 1, 1] });
    os(c, c.poly([[10, 7], [16, 3 + wy], [15, 9 + wy], [11, 10]]), 'slate', { levels: [0, 1, 1] });
    c.line(6, 7, 0, 3 + wy, col('gold', 0)); c.line(10, 7, 15, 3 + wy, col('gold', 0));
    os(c, c.ellipse(8, 8, 3.5, 4), 'slate', { levels: [0, 1, 2] });
    c.set(6, 3, col('frost', 1)); c.set(10, 3, col('frost', 1));
    if (dir !== 'up') { c.set(7, 7, col('gold', 2)); c.set(9, 7, col('gold', 2)); }
    c.set(8, 13, col('gold', 1)); c.set(8, 12, col('gold', 0));
    c.outline();
    return c;
  },
};

// ── Mimicrate — crab hiding in a cargo crate ─────────────────
export const mimicrate: GlimArt = {
  battle: mimicrateBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    os(c, c.rect(2, 4, 12, 9), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    c.flat(c.rect(2, 3, 12, 2), col('brown', 4));
    c.line(2, 8, 13, 8, col('brown', 1));
    c.set(2, 4, col('slate', 1)); c.set(13, 4, col('slate', 1)); c.set(2, 12, col('slate', 1)); c.set(13, 12, col('slate', 1));
    if (dir !== 'up') { c.set(5, 5, INK(5)); c.set(9, 5, INK(5)); c.set(5 + (dir === 'side' ? -1 : 0), 5, INK(5)); }
    c.set(3, 14 - b, col('red', 2)); c.set(6, 14, col('red', 2)); c.set(9, 14, col('red', 2)); c.set(12, 14 - (1 - b), col('red', 2));
    if (dir === 'side') { c.set(0, 9, col('red', 3)); c.set(1, 9, col('red', 2)); c.set(0, 8, col('red', 3)); }
    c.outline();
    return c;
  },
};
