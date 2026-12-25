import { Canvas, col, INK } from '../canvas';
import { conchordBattle, figurehauntBattle, lampretBattle, riggleBattle, shroudsailBattle } from './detailedLater';
import type { GlimArt } from './types';
import { os } from './util';

// ── Riggle — ghost jellyfish tangled in ship rope ────────────
const BELL = { levels: [1, 2, 3, 4] };

export const riggle: GlimArt = {
  battle: riggleBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    for (const [x, d] of [[4, 1], [7, -1], [10, 1], [12, -1]] as const) c.line(x, 9, x + (t ? d : -d), 14, col('purple', 3));
    os(c, Canvas.inter(c.ellipse(8, 7, 6, 6), c.rect(0, 0, 16, 10)), 'purple', BELL);
    for (let x = 2; x < 15; x++) c.set(x, 6 + (x > 5 && x < 11 ? 1 : 0), col('brown', x % 3 ? 4 : 2));
    if (dir === 'down') { c.fillRect(5, 8, 1, 2, col('gold', 2)); c.fillRect(10, 8, 1, 2, col('gold', 2)); }
    if (dir === 'side') c.fillRect(4, 8, 1, 2, col('gold', 2));
    c.outline();
    return c;
  },
};

// ── Shroudsail — hooded ghost of barnacled sailcloth ─────────
const CLOTH = { levels: [2, 3, 4, 5] };

export const shroudsail: GlimArt = {
  battle: shroudsailBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    os(c, c.poly([[6, 11], [17, 11], [20, 20], [17, 22 - b], [14, 20], [11, 23 - b], [8, 20], [5, 22 - b], [3, 19]]), 'ink', CLOTH);
    os(c, c.poly([[4, 13 + b], [5, 5 + b], [11, 1 + b], [18, 5 + b], [19, 13 + b], [11, 15 + b]]), 'ink', CLOTH);
    c.fillRect(6, 16, 12, 1, col('brown', 4));
    if (dir === 'down') { c.flat(c.ellipse(11.5, 9 + b, 4.6, 4), col('purple', 0)); c.fillRect(8, 8 + b, 2, 2, col('teal', 2)); c.fillRect(13, 8 + b, 2, 2, col('teal', 2)); }
    if (dir === 'side') { c.flat(c.ellipse(8, 9 + b, 3.6, 4), col('purple', 0)); c.fillRect(6, 8 + b, 2, 2, col('teal', 2)); os(c, c.poly([[17, 9], [23, 12], [21, 19], [17, 17]]), 'ink', { levels: [1, 2, 3, 3] }); }
    c.fillRect(16, 5 + b, 2, 2, col('frost', 1)); c.fillRect(15, 18, 2, 2, col('frost', 1));
    c.outline();
    return c;
  },
};

// ── Figurehaunt — a ship's figurehead come to mournful life ──

export const figurehaunt: GlimArt = {
  battle: figurehauntBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    if (dir === 'side') {
      os(c, c.poly([[10, 22], [29, 16], [30, 27], [21, 30], [11, 29]]), 'brown', { levels: [0, 1, 2, 2] });
      os(c, c.poly([[9, 14 + b], [18, 14 + b], [24, 23], [18, 28], [9, 28]]), 'teal', { levels: [0, 0, 1, 2] });
      os(c, c.curve([15, 5 + b], [24, 6 + b], [23, 18 + b], 3, 1.6), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(12, 8 + b, 5, 5.4), 'brown', { levels: [2, 3, 4, 5] });
      os(c, c.poly([[8, 5 + b], [12, 2 + b], [18, 4 + b], [18, 9 + b]]), 'brown', { levels: [0, 1, 1, 2] });
      c.fillRect(8, 8 + b, 2, 2, INK(0)); c.fillRect(8, 10 + b, 1, 2, col('blue', 4));
      os(c, c.ellipse(6, 18 + b, 2.2, 3), 'teal');
    } else {
      os(c, c.poly([[6, 22], [25, 22], [22, 30], [9, 30]]), 'brown', { levels: [0, 1, 2, 2] });
      os(c, c.poly([[10, 14 + b], [21, 14 + b], [24, 26], [7, 26]]), 'teal', { levels: [0, 0, 1, 2] });
      os(c, c.ellipse(15.5, 8 + b, 6.4, 6), 'brown', dir === 'up' ? { levels: [0, 1, 1, 2] } : { levels: [2, 3, 4, 5] });
      for (const s of [-1, 1]) os(c, c.curve([15.5 + s * 5, 5 + b], [15.5 + s * 9, 9 + b], [15.5 + s * 7, 18 + b], 2.2, 1.4), 'brown', { levels: [0, 1, 1, 2] });
      if (dir === 'down') {
        os(c, c.ellipse(15.5, 3.6 + b, 6, 2), 'brown', { levels: [0, 1, 1, 2] });
        c.fillRect(12, 8 + b, 2, 2, INK(0)); c.fillRect(18, 8 + b, 2, 2, INK(0)); c.fillRect(12, 10 + b, 1, 2, col('blue', 4)); c.fillRect(19, 10 + b, 1, 2, col('blue', 4));
        os(c, c.ellipse(15.5, 19 + b, 2.2, 3), 'teal');
      } else os(c, c.poly([[11, 6 + b], [20, 6 + b], [19, 20 + b], [12, 20 + b]]), 'brown', { levels: [0, 1, 1, 2] });
    }
    for (const x of dir === 'side' ? [9, 12, 15] : [11, 15, 19]) c.fillRect(x, 1 + b, 2, 3, col('gold', 1));
    c.outline();
    return c;
  },
};

// ── Lampret — lamprey of drowned lamplight ───────────────────

export const lampret: GlimArt = {
  battle: lampretBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      os(c, c.curve([6, 16], [14, 23 - b], [19, 15 + b], 3.4, 1.6), 'blue', { levels: [1, 2, 3, 4] });
      c.fillRect(18, 9 + b, 1, 6, col('slate', 1)); os(c, c.rect(16, 4 + b, 5, 6), 'gold');
      os(c, c.circle(7, 12 + b, 5), 'blue', { levels: [1, 2, 3, 4] });
      c.flat(c.circle(5, 13 + b, 2.4), col('red', 0)); c.set(5, 13 + b, col('gold', 2)); c.fillRect(9, 9 + b, 1, 2, INK(0));
      c.set(11, 18, col('gold', 2)); c.set(15, 18, col('gold', 2));
    } else {
      os(c, c.curve([12, 14], [5 + b * 3, 19], [14, 21], 4, 2), 'blue', { levels: [1, 2, 3, 4] });
      c.fillRect(17, 13 + b, 1, 7, col('slate', 1)); os(c, c.rect(15, 7 + b, 5, 6), 'gold');
      os(c, c.circle(10, 11 + b, 5.4), 'blue', { levels: [1, 2, 3, 4] });
      if (dir === 'down') { c.flat(c.circle(10, 13 + b, 2.8), col('red', 0)); c.fillRect(9, 12 + b, 2, 2, col('gold', 2)); c.fillRect(6, 8 + b, 1, 2, INK(0)); c.fillRect(13, 8 + b, 1, 2, INK(0)); }
      else c.fillRect(9, 7 + b, 2, 9, col('teal', 2));
    }
    c.outline();
    return c;
  },
};

// ── Conchord — conch that plays sea-shanties ─────────────────
const SHELL = { levels: [1, 1, 2, 2] };

export const conchord: GlimArt = {
  battle: conchordBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    const shell = { levels: [2, 3, 4, 5] };
    if (dir === 'side') {
      os(c, c.capsule(4, 21, 19, 21, 2.2, 1.6), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.circle(20, 7, 2.6), 'brown', shell); os(c, c.circle(17, 10, 4.4), 'brown', shell); os(c, c.circle(13, 14, 6), 'brown', shell);
      os(c, c.poly([[10, 8], [4, 5 + b], [2, 9 + b], [5, 16], [11, 18]]), 'pink', SHELL);
      os(c, c.circle(5, 17, 3.4), 'blue', { levels: [1, 2, 3, 4] });
      c.fillRect(4, 16, 1, 2, INK(0)); c.set(13, 12, col('brown', 1)); c.set(15, 14, col('brown', 1));
    } else {
      os(c, c.ellipse(12, 20, 7, 2.6), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.circle(12, 4, 2.6), 'brown', shell); os(c, c.circle(12, 8, 4.8), 'brown', shell); os(c, c.circle(12, 13, 7), 'brown', shell);
      c.fillRect(5, 10, 14, 1, col('brown', 2));
      if (dir === 'down') {
        os(c, c.ellipse(12, 15, 5.6, 4.6), 'pink', SHELL);
        os(c, c.ellipse(12, 17, 4, 3.2), 'blue', { levels: [1, 2, 3, 4] });
        c.fillRect(10, 16, 1, 2, INK(0)); c.fillRect(14, 16, 1, 2, INK(0)); c.set(12, 18 + b, INK(0));
      }
    }
    c.outline();
    return c;
  },
};
