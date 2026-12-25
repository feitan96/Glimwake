import { Canvas, col, INK, type Pt } from '../canvas';
import { bellowtoadBattle, cargolemBattle, porchmothBattle } from './detailedLater';
import { toadstoicBattle } from './detailedWild';
import type { GlimArt } from './types';
import { os } from './util';

// ── Toadstoic — hermit toadstool with a lantern-gill hat ─────
const CAP = { levels: [0, 1, 2, 3] };
const ROBE = { levels: [2, 3, 4, 5] };

export const toadstoic: GlimArt = {
  battle: toadstoicBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    os(c, c.poly([[9, 11], [15, 11], [18, 22], [6, 22]]), 'brown', ROBE);
    os(c, c.poly([[8, 14], [16, 14], [17, 18], [12, 17], [7, 18]]), 'green', { levels: [1, 2, 3, 4] });
    c.flat(c.ellipse(12, 10 + b, 7, 2), col('gold', t ? 2 : 1));
    if (dir === 'down') { c.fillRect(9, 12 + b, 2, 1, INK(0)); c.fillRect(13, 12 + b, 2, 1, INK(0)); }
    if (dir === 'side') { c.fillRect(8, 12 + b, 2, 1, INK(0)); c.fillRect(12, 12 + b, 1, 1, INK(0)); }
    os(c, c.poly([[1, 11 + b], [4, 6 + b], [12, 2 + b], [20, 6 + b], [23, 11 + b], [12, 8.5 + b]]), 'purple', { ...CAP, round: 3 });
    for (const [x, y] of [[8, 5], [14, 4], [17, 7], [5, 8]] as const) { c.set(x, y + b, col('purple', 4)); c.set(x + 1, y + b, col('purple', 4)); }
    const sx = dir === 'up' ? 20 : 4;
    c.line(sx, 13, sx, 22, col('brown', 1)); c.line(sx + 1, 13, sx + 1, 22, col('brown', 2));
    c.outline();
    return c;
  },
};

// ── Bellowtoad — toad whose throat is a forge bellows ────────
const HIDE = { levels: [0, 1, 1, 2] };

export const bellowtoad: GlimArt = {
  battle: bellowtoadBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const p = t * 0.8;
    os(c, c.ellipse(dir === 'side' ? 15 : 12, 17, 7.5, 5.5), 'slate', HIDE);
    if (dir === 'up') {
      os(c, c.ellipse(12, 9, 7, 5), 'slate', { levels: [0, 1, 2, 2] });
      for (const y of [8, 13, 18]) { c.fillRect(11, y, 3, 2, col('ink', 3)); c.set(12, y, col('red', 3)); }
    } else {
      const x = dir === 'side' ? 9 : 12;
      for (const [y, r] of [[20, 5], [17.5, 6 + p], [15, 5.5 + p]] as const) {
        os(c, c.ellipse(x, y + 1, r - 1, 1.4), 'red', { levels: [2, 3, 4, 4] });
        os(c, c.ellipse(x, y, r, 1.3), 'brown', { levels: [1, 2, 3, 4] });
      }
      os(c, c.ellipse(x + 0.5, 9.5, 7, 4.2), 'slate', { levels: [0, 1, 2, 2] });
      c.line(x - 5, 11, x + 5, 11, col('red', 3));
    }
    for (const x of dir === 'side' ? [7, 13] : [8, 16]) {
      os(c, c.circle(x, 5.5, 2.4), 'slate', { levels: [0, 1, 2, 2] });
      if (dir !== 'up') { c.set(x - 1, 5, col('red', 2)); c.set(x, 5, INK(0)); }
    }
    if (dir === 'side') {
      os(c, c.ellipse(1.5, 11, 1.5, 1.2), 'gold');
      c.set(18, 11, col('red', 3)); c.set(20, 14, col('red', 3));
    }
    os(c, c.capsule(dir === 'side' ? 13 : 4, 19, dir === 'side' ? 12 : 3, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    os(c, c.capsule(20, 19, 21, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    c.outline();
    return c;
  },
};

// ── Porchmoth — great moth carrying a porch lamp ─────────────
const WING = { levels: [2, 3, 4, 5] };
const mirror = (pts: Pt[], axis: number): Pt[] => pts.map(([x, y]) => [axis * 2 - x, y]);

export const porchmoth: GlimArt = {
  battle: porchmothBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const f = t * 3;
    if (dir === 'side') {
      os(c, c.poly([[11, 11], [14, 1 + f], [22, 3 + f], [23, 10 + f], [16, 14]]), 'brown', WING);
      os(c, c.poly([[12, 12], [20, 12 + f / 2], [20, 17], [14, 16]]), 'gold');
      c.fillRect(17, 5 + f, 3, 3, col('gold', 2)); c.set(18, 6 + f, col('purple', 1));
      os(c, c.capsule(9, 12, 14, 16, 2.6, 2), 'brown', { levels: [1, 2, 3, 4] });
      os(c, c.circle(8, 11, 3), 'ink', { levels: [3, 4, 5, 5] });
      os(c, c.circle(5.5, 8.5, 3), 'brown', WING);
      c.fillRect(4, 8, 2, 2, col('purple', 0));
      c.line(5, 5, 2, 2, col('brown', 4)); c.line(7, 5, 7, 2, col('brown', 4));
    } else {
      for (const s of [-1, 1]) {
        const at = (pts: Pt[]) => (s < 0 ? pts : mirror(pts, 12));
        os(c, c.poly(at([[11, 11], [4, 13 + f / 2], [4, 18], [9, 17]])), 'gold');
        os(c, c.poly(at([[11, 11], [7, 3 + f], [1, 2 + f], [0, 9 + f], [5, 13 + f / 2]])), 'brown', WING);
        c.fillRect(s < 0 ? 3 : 18, 5 + f, 3, 3, col('gold', 2)); c.set(s < 0 ? 4 : 19, 6 + f, col('purple', 1));
      }
      os(c, c.ellipse(12, 14, 2.6, 4), 'brown', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(12, 10.5, 3.6, 2.4), 'ink', { levels: [3, 4, 5, 5] });
      os(c, c.circle(12, 7, 3), 'brown', WING);
      if (dir === 'down') { c.fillRect(10, 7, 1, 2, col('purple', 0)); c.fillRect(13, 7, 1, 2, col('purple', 0)); }
      c.line(11, 4, 9, 1, col('brown', 4)); c.line(13, 4, 15, 1, col('brown', 4));
    }
    const lx = dir === 'side' ? 9 : 10;
    c.fillRect(lx, 18, 4, 1, col('slate', 0)); c.fillRect(lx, 19, 4, 3, col('gold', 2)); c.set(lx + 1, 20, INK(5)); c.fillRect(lx, 22, 4, 1, col('slate', 1));
    c.outline();
    return c;
  },
};

// ── Cargolem — golem of stacked cargo and nets ───────────────
export const cargolem: GlimArt = {
  battle: cargolemBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const box = (x: number, y: number, w: number, h: number) => {
      os(c, c.rect(x, y, w, h), 'brown', { levels: [1, 2, 3, 4], round: 1 });
      c.line(x + 1, y + Math.floor(h / 2), x + w - 2, y + Math.floor(h / 2), col('brown', 1));
      for (const [cx, cy] of [[x, y], [x + w - 2, y], [x, y + h - 1], [x + w - 2, y + h - 1]] as const) c.fillRect(cx, cy, 2, 1, col('slate', 1));
    };
    for (const [x, y] of [[7, 30 - b], [17, 29 + b]] as const) {
      os(c, c.rect(x, 23, 8, y - 23), 'brown', { levels: [0, 1, 2, 3] });
      c.line(x, 27, x + 7, 27, col('slate', 1));
    }
    box(7, 12, 18, 12);
    for (let y = 12; y < 24; y++) for (let x = 16; x < 25; x++) if ((x + y) % 5 === 0 || (x - y + 40) % 5 === 0) c.set(x, y, col('teal', 2));
    box(9, 4 + b, 14, 8);
    c.fillRect(9, 3 + b, 14, 2, col('brown', 5));
    if (dir !== 'up') {
      const e = dir === 'side' ? [10, 15] : [11, 18];
      for (const x of e) { c.fillRect(x, 5 + b, 3, 3, INK(5)); c.fillRect(dir === 'side' ? x : x + 1, 6 + b, 1, 2, INK(0)); }
    }
    const cx = dir === 'up' ? 27 : 4;
    os(c, c.capsule(dir === 'up' ? 25 : 7, 14, cx, 18, 1.8), 'gold', { levels: [0, 1, 2] });
    os(c, c.circle(cx, 21, 3.4), 'red');
    c.line(cx, 21, cx, 24, col('red', 0));
    if (dir !== 'side') box(dir === 'up' ? 2 : 25, 16, 6, 7);
    c.outline();
    return c;
  },
};
