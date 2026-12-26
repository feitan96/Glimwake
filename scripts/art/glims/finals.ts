import { Canvas, col, INK } from '../canvas';
import { belfrightBattle, foundrakeBattle, hearthornBattle, moorwhalBattle, verdantomeBattle, yarnulfBattle } from './detailedFinal';
import type { GlimArt } from './types';
import { os } from './util';

// ── Hearthorn — elk with a fireplace between its antlers ─────
const PELT = { levels: [1, 2, 3, 4] };
const FAR = { levels: [0, 0, 1, 1] };

export const hearthorn: GlimArt = {
  battle: hearthornBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const hearth = (x: number, y: number) => {
      c.fillRect(x + 2, y + 2, 9, 7, INK(0));
      if (dir === 'up') for (let k = 0; k < 7; k += 2) c.fillRect(x + 2, y + 2 + k, 9, 1, col('slate', 0));
      else { c.fillRect(x + 4, y + 5 - t, 5, 4 + t, col('red', 3)); c.fillRect(x + 5, y + 6, 3, 3, col('gold', 2)); }
      for (const px of [x, x + 11]) os(c, c.rect(px, y + 2, 2, 8), 'slate', { levels: [0, 1, 2, 2], round: 1 });
      c.fillRect(x - 2, y, 17, 2, col('brown', 4)); c.fillRect(x - 2, y + 1, 17, 1, col('brown', 2));
      c.line(x - 1, y + 7, x - 4, y + 4, col('slate', 2)); c.line(x + 13, y + 7, x + 16, y + 4, col('slate', 2));
    };
    if (dir === 'side') {
      for (const x of [15 + b, 25 - b]) os(c, c.capsule(x, 23, x, 29, 1.4, 1.2), 'brown', FAR);
      os(c, c.capsule(15, 20, 25, 20, 5, 4.8), 'brown', PELT);
      for (const x of [18, 22, 26]) c.fillRect(x, 15, 2, 1, col('red', 3));
      for (const x of [13 - b, 27 + b]) os(c, c.capsule(x, 23, x, 29, 1.7, 1.3), 'brown', PELT);
      os(c, c.poly([[8, 14], [16, 13], [18, 23], [12, 25]]), 'red', { levels: [1, 2, 3, 4] });
      hearth(6, 2);
      os(c, c.poly([[7, 11], [15, 11], [15, 16], [4, 19], [2, 17]]), 'brown', PELT);
      c.fillRect(8, 13, 2, 1, INK(0)); c.set(2, 17, INK(0));
    } else {
      for (const x of [11, 20]) os(c, c.capsule(x, 23, x, 29 + (x === 11 ? -b : b - 1), 1.8, 1.4), 'brown', PELT);
      os(c, c.ellipse(15.5, 20, 7, 5.6), 'brown', PELT);
      if (dir === 'down') os(c, c.poly([[9, 16], [22, 16], [19, 24], [15.5, 27], [12, 24]]), 'red', { levels: [1, 2, 3, 4] });
      else for (const y of [17, 20, 23]) c.fillRect(15, y, 2, 1, col('red', 3));
      hearth(9, 1);
      os(c, c.poly([[11, 10], [21, 10], [19, 19], [13, 19]]), 'brown', PELT);
      if (dir === 'down') { c.fillRect(13, 13, 2, 2, INK(0)); c.fillRect(18, 13, 2, 2, INK(0)); c.set(13, 13, col('red', 4)); c.set(18, 13, col('red', 4)); c.fillRect(14, 17, 4, 2, INK(1)); }
    }
    c.outline();
    return c;
  },
};

// ── Moorwhal — whale with a jetty on its back ────────────────
export const moorwhal: GlimArt = {
  battle: moorwhalBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const lamp = (x: number, y: number) => { c.fillRect(x, y, 1, 6, col('brown', 1)); c.fillRect(x - 1, y - 3, 3, 3, col('gold', 2)); c.fillRect(x - 1, y - 4, 3, 1, col('slate', 0)); };
    if (dir === 'side') {
      os(c, c.poly([[25, 20], [27, 14 - b], [24, 11 - b], [28, 12 - b], [31, 10 - b], [31, 17 - b], [29, 23]]), 'blue', { levels: [0, 1, 2, 3] });
      os(c, c.ellipse(14.5, 21 + b / 2, 13.5, 7.5), 'blue', { levels: [0, 1, 2, 3], round: 5 });
      os(c, c.ellipse(11, 25.5, 9, 2.8), 'frost');
      c.line(1, 22, 8, 23, INK(0)); c.fillRect(9, 19, 2, 2, INK(0)); c.set(9, 19, INK(5));
      os(c, c.capsule(15, 26, 12, 29 + b, 2.2, 1.4), 'blue', { levels: [0, 1, 2, 3] });
      for (const x of [8, 15, 21]) c.fillRect(x, 13, 2, 4, col('brown', 1));
      os(c, c.rect(5, 11, 20, 3), 'brown', { levels: [2, 3, 4, 5], round: 1 });
      lamp(9, 6);
      os(c, c.rect(18, 7, 4, 4), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    } else {
      if (dir === 'down') os(c, c.poly([[9, 8], [15.5, 11], [22, 8], [19, 14], [12, 14]]), 'blue', { levels: [0, 1, 2, 3] });
      os(c, c.capsule(5, 21, 3, 26 - b, 2.4, 1.6), 'blue', { levels: [0, 1, 1, 2] }); os(c, c.capsule(26, 21, 28, 26 - b, 2.4, 1.6), 'blue', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(15.5, 20.5, 10.5, 9), 'blue', { levels: [0, 1, 2, 3], round: 5 });
      if (dir === 'down') {
        os(c, c.ellipse(15.5, 26, 8, 3.4), 'frost');
        c.line(8, 23, 23, 23, INK(0));
        for (const x of [7, 22]) { c.fillRect(x, 19, 2, 2, INK(0)); c.set(x, 19, INK(5)); }
      } else {
        os(c, c.poly([[7, 30], [15.5, 25], [24, 30], [20, 31], [15.5, 29], [11, 31]]), 'blue', { levels: [1, 2, 3, 3] });
      }
      for (const x of [9, 21]) c.fillRect(x, 13, 2, 4, col('brown', 1));
      os(c, c.rect(7, 8, 18, 6), 'brown', { levels: [2, 3, 4, 5], round: 1 });
      for (const x of [11, 15, 19]) c.line(x, 8, x, 13, col('brown', 1));
      lamp(10, 4);
    }
    c.outline();
    return c;
  },
};

// ── Verdantome — owl spirit with open-book wings ─────────────
export const verdantome: GlimArt = {
  battle: verdantomeBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const f = t ? -2 : 0;
    const back = dir === 'up';
    if (dir === 'side') {
      os(c, c.poly([[14, 14], [22, 9 + f], [31, 9 + f], [30, 23 + f], [22, 26 + f], [15, 24]]), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[15, 15], [22, 11 + f], [28, 11 + f], [28, 21 + f], [22, 24 + f], [16, 22]]), 'brown', { levels: [3, 4, 5, 5] });
      for (const y of [14, 17, 20]) c.line(18, y + 1, 26, y - 1 + f, INK(2));
      os(c, c.ellipse(13, 20, 5, 7), 'brown', { levels: [0, 1, 2, 3] });
      for (const y of [18, 21, 24]) os(c, c.ellipse(10.5, y, 2.6, 1.8), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(11.5, 10, 6.5, 5.6), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[13, 6], [18, 1], [17, 8]]), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8.5, 11, 3.6, 3.8), 'brown', { levels: [3, 4, 5, 5] });
      c.fillRect(7, 9, 3, 3, col('gold', 2)); c.fillRect(7, 10, 2, 2, INK(0)); c.fillRect(4, 12, 2, 2, col('gold', 0));
    } else {
      for (const s of [-1, 1]) {
        const X = (d: number) => 15.5 + s * d;
        os(c, c.poly([[X(3), 13], [X(9), 9 + f], [X(15.5), 8 + f], [X(15.5), 23 + f], [X(9), 27 + f], [X(3), 25]]), 'green', { levels: [1, 2, 3, 4] });
        if (!back) {
          os(c, c.poly([[X(3), 14], [X(9), 11 + f], [X(13.5), 10 + f], [X(13.5), 21 + f], [X(9), 24 + f], [X(3), 23]]), 'brown', { levels: [3, 4, 5, 5] });
          for (const y of [14, 17, 20]) c.line(X(6), y + f / 2, X(12), y - 1 + f, INK(2));
        }
      }
      os(c, c.ellipse(15.5, 20.5, 5.4, 7), 'brown', { levels: [0, 1, 2, 3] });
      if (!back) for (const [x, y] of [[13, 19], [18, 19], [15.5, 22], [15.5, 26]] as const) os(c, c.ellipse(x, y, 2.4, 1.8), 'green', { levels: [1, 2, 3, 4] });
      for (const s of [-1, 1]) os(c, c.poly([[15.5 + s * 3, 6], [15.5 + s * 9, 1], [15.5 + s * 7, 9]]), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(15.5, 10, 7.4, 5.8), 'green', { levels: [1, 2, 3, 4] });
      if (!back) {
        os(c, c.ellipse(15.5, 11, 5.8, 4), 'brown', { levels: [3, 4, 5, 5] });
        for (const x of [11, 17]) { c.fillRect(x, 9, 4, 4, col('gold', 2)); c.fillRect(x + 1, 10, 2, 2, INK(0)); }
        c.fillRect(15, 13, 2, 2, col('gold', 0));
      }
    }
    for (const x of [13, 17]) c.fillRect(x, 28, 2, 2, col('brown', 2));
    c.outline();
    return c;
  },
};

// ── Foundrake — squat dragon of cooling slag ─────────────────
const CRUST = { levels: [0, 0, 1, 2] };

export const foundrake: GlimArt = {
  battle: foundrakeBattle,
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const hot = col('red', t ? 4 : 3);
    const chimney = (x: number, y: number) => { os(c, c.rect(x, y, 3, 6), 'slate', { levels: [0, 1, 2, 2], round: 1 }); c.fillRect(x, y, 3, 1, hot); };
    if (dir === 'side') {
      os(c, c.curve([24, 24], [32, 26], [28, 15], 2.6, 1.4), 'slate', CRUST);
      os(c, c.rect(25, 11, 6, 4), 'slate', { levels: [0, 1, 2, 2], round: 1 }); c.fillRect(26, 11, 4, 1, hot);
      for (const [x, y] of [[15, 10], [20, 12], [24, 16]] as const) os(c, c.poly([[x - 3, y + 5], [x, y - 1], [x + 3, y + 6]]), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.ellipse(16.5, 21, 9.5, 7), 'slate', { ...CRUST, round: 4 });
      os(c, c.ellipse(10, 23.5, 4, 4), 'red', { levels: [2, 3, 4, 4] }); c.line(7, 22, 13, 22, INK(0)); c.line(7, 25, 13, 25, INK(0));
      for (const [x, y] of [[17, 18], [18, 19], [18, 20], [22, 21], [21, 22]] as const) c.set(x, y, hot);
      os(c, c.capsule(9, 26, 8 + b, 29, 2.4), 'slate', { levels: [0, 1, 1, 2] }); os(c, c.capsule(22, 26, 23 - b, 29, 2.6), 'slate', { levels: [0, 1, 1, 2] });
      chimney(10, 4); chimney(14, 5);
      os(c, c.ellipse(8.5, 13, 7, 4.6), 'slate', { ...CRUST, round: 3 });
      c.line(2, 15, 11, 16, hot); c.fillRect(6, 11, 3, 2, col('gold', 1)); c.set(6, 12, INK(0)); c.set(2, 12, hot);
    } else {
      for (const x of [6, 25]) os(c, c.capsule(x, 23, x, 28 + (x === 6 ? -b : b - 1), 3), 'slate', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(15.5, 20.5, 10, 7.5), 'slate', { ...CRUST, round: 4 });
      if (dir === 'down') { os(c, c.ellipse(15.5, 23.5, 5.4, 4), 'red', { levels: [2, 3, 4, 4] }); c.line(10, 22, 20, 22, INK(0)); c.line(10, 25, 20, 25, INK(0)); }
      chimney(9, 3); chimney(19, 3);
      os(c, c.ellipse(15.5, 12.5, 8.5, 5.4), 'slate', { ...CRUST, round: 3 });
      if (dir === 'down') {
        c.line(8, 15, 23, 15, hot);
        for (const x of [9, 19]) { c.fillRect(x, 11, 3, 2, col('gold', 1)); c.set(x + 1, 12, INK(0)); }
        for (const x of [14, 17]) c.set(x, 13, hot);
      } else for (const y of [12, 17, 22]) { os(c, c.poly([[12, y + 3], [15.5, y - 3], [19, y + 3]]), 'slate', { levels: [0, 1, 2, 2] }); c.fillRect(14, y + 3, 4, 1, hot); }
    }
    c.outline();
    return c;
  },
};

// ── Belfright — belfry ghoul-bat ─────────────────────────────
export const belfright: GlimArt = {
  battle: belfrightBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const f = t ? -2 : 0;
    const wing = (s: number, x: number) => {
      os(c, c.poly([[x, 10], [x + s * 5, 5 + f], [x + s * 9, 5 + f], [x + s * 9, 19 + f], [x + s * 6, 15 + f], [x + s * 4, 20 + f], [x, 17]]), 'purple', { levels: [0, 0, 1, 2] });
      c.line(x, 10, x + s * 5, 5 + f, col('gold', 0)); c.line(x + s * 5, 5 + f, x + s * 9, 5 + f, col('gold', 0));
    };
    if (dir === 'side') wing(1, 13); else { wing(-1, 9); wing(1, 14); }
    const x = dir === 'side' ? 7 : 8;
    os(c, c.poly([[x + 1, 19], [x + 7, 19], [x + 6, 23 - t], [x + 4, 21], [x + 2, 23 - t]]), 'purple', { levels: [0, 0, 1, 1] });
    os(c, c.rect(x, 11, 8, 8), 'slate', { levels: [0, 1, 2, 2], round: 1 });
    if (dir !== 'up') {
      c.fillRect(x + 2, 12, 4, 6, INK(0)); c.fillRect(x + 3 + (t ? 1 : 0) - (dir === 'side' ? 1 : 0), 13, 2, 3, col('gold', 1)); c.fillRect(x + 2, 16, 4, 1, col('gold', 2));
    } else for (const y of [13, 16]) c.fillRect(x + 1, y, 6, 1, col('slate', 0));
    os(c, c.ellipse(x + 4, 8.5, 4.6, 3), 'slate', { levels: [0, 1, 2, 2] });
    os(c, c.poly([[x - 2, 7], [x + 4.5, 0], [x + 10, 7]]), 'purple', { levels: [0, 1, 2, 3] });
    c.line(x - 1, 7, x + 9, 7, col('gold', 1));
    if (dir === 'down') { c.fillRect(x + 1, 9, 2, 1, col('gold', 2)); c.fillRect(x + 5, 9, 2, 1, col('gold', 2)); }
    if (dir === 'side') c.fillRect(x, 9, 3, 1, col('gold', 2));
    c.outline();
    return c;
  },
};

// ── Yarnulf — wolf whose fur unravels into yarn ──────────────
const FLEECE = { levels: [0, 0, 1, 1] };

export const yarnulf: GlimArt = {
  battle: yarnulfBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    const sock = (x: number, y: number, ramp: 'red' | 'teal' | 'slate') => c.fillRect(x, y, 3, 2, col(ramp, 1));
    if (dir === 'side') {
      os(c, c.curve([18, 14], [23, 13], [21, 6], 2.4, 1.6), 'frost', FLEECE);
      for (const x of [9 + b, 17 - b]) { os(c, c.capsule(x, 16, x, 20, 1.4), 'slate', { levels: [1, 1, 2, 2] }); sock(x - 1, 20, 'slate'); }
      os(c, c.ellipse(13, 14, 7, 4.4), 'frost', FLEECE);
      for (const x of [13, 16]) { c.set(x, 13, col('slate', 2)); c.set(x + 1, 14, col('slate', 2)); c.set(x + 2, 13, col('slate', 2)); }
      for (const [x, r] of [[8 - b, 'teal'], [18 + b, 'red']] as const) { os(c, c.capsule(x, 16, x, 20, 1.6), 'frost', FLEECE); sock(x - 1, 20, r); }
      os(c, c.ellipse(8, 12, 4, 4.4), 'frost', FLEECE);
      os(c, c.ellipse(6, 7, 4.2, 3.4), 'frost', FLEECE);
      os(c, c.poly([[4, 6], [0, 8.5], [4, 10]]), 'ink', { levels: [4, 5, 5, 5] });
      os(c, c.poly([[6, 5], [8, 0], [10, 6]]), 'frost', FLEECE);
      c.set(4, 6, INK(0)); c.set(0, 8, INK(0)); c.set(5, 4, col('red', 3));
      c.fillRect(5, 10, 7, 2, col('gold', 1)); c.set(7, 10, col('red', 2)); c.set(10, 11, col('red', 2)); c.fillRect(12, 9 - b, 4, 2, col('gold', 1));
    } else {
      for (const [x, r] of [[9, 'teal'], [15, 'red']] as const) { const y = 20 - (x === 9 ? b : 1 - b); os(c, c.capsule(x, 16, x, y, 1.8), 'frost', FLEECE); sock(x - 1, y, r); }
      os(c, c.ellipse(12, 14, 6.4, 5), 'frost', FLEECE);
      if (dir === 'up') os(c, c.curve([12, 15], [16, 17], [13, 21], 2.4, 1.6), 'frost', FLEECE);
      for (const x of [9, 13]) { c.set(x, 15, col('slate', 2)); c.set(x + 1, 16, col('slate', 2)); c.set(x + 2, 15, col('slate', 2)); }
      os(c, c.poly([[7, 6], [7, 0], [11, 4]]), 'frost', FLEECE); os(c, c.poly([[13, 4], [17, 0], [17, 6]]), 'frost', FLEECE);
      os(c, c.ellipse(12, 7, 5.4, 4), 'frost', FLEECE);
      c.fillRect(7, 10, 10, 2, col('gold', 1)); for (const x of [8, 11, 14]) c.set(x, 10 + (x % 2), col('red', 2));
      if (dir === 'down') {
        c.fillRect(9, 6, 1, 2, INK(0)); c.fillRect(14, 6, 1, 2, INK(0)); c.fillRect(11, 8, 2, 1, INK(0)); c.set(12, 4, col('red', 3)); c.set(11, 4, col('red', 3));
        c.fillRect(15, 12, 2, 4, col('gold', 1)); c.set(15, 13, col('red', 2));
      }
    }
    c.outline();
    return c;
  },
};
