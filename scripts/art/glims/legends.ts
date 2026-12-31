import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, streaks, stroke, tones } from '../detail';
import type { GlimArt } from './types';
import { os } from './util';

const FLAME = [col('red', 1), col('red', 2), col('red', 3), col('gold', 1), col('gold', 2), INK(5)];
const FLAME_FAR = [col('red', 0), col('red', 1), col('red', 2), col('red', 3), col('gold', 1)];
const FAR_WING = [col('red', 0), col('red', 0), col('red', 1), col('red', 1), col('red', 2)];
const DOWN = [...tones('gold', 0, 1, 2), INK(5), INK(5)];
const LIGHT = [col('gold', 1), col('gold', 2), INK(5), INK(5)];

/** One raised wing: long feathers that fan out from the shoulder and pale to white at the tips, like a beam of light. */
function wing(c: Canvas, from: Pt, tips: Pt[], ramp: number[], tip = INK(5)): void {
  tips.forEach(([x, y], i) => {
    const [dx, dy] = [x - from[0], y - from[1]];
    const len = Math.hypot(dx, dy);
    const [nx, ny] = [-dy / len, dx / len];
    const mid = (k: number, w: number): Pt => [from[0] + dx * k + nx * w, from[1] + dy * k + ny * w];
    c.paint(blob(c, [from, mid(0.45, 3.4), mid(0.8, 3), [x, y], mid(0.8, -2.4), mid(0.45, -3)]), ramp, { round: 3, bias: 0.05 * i, tex: streaks(Math.atan2(dy, dx), 5, 0.12, i + 2) });
    stroke(c, [mid(0.78, 0), [x, y]], tip);
  });
}

// ── Phaross: the light of the lighthouse, a great bird with a lamp for a heart ──
export const phaross: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    const w = t ? 2 : 0;
    // tail feathers, trailing like sparks
    for (const [x, y] of [[62, 50 - w], [60, 57], [53, 61 + b]] as Pt[]) c.paint(blob(c, [[36, 43 + b], [46, 45 + b], [x, y], [45, 52 + b], [37, 50 + b]]), FLAME_FAR, { round: 3, tex: streaks(0.4, 5, 0.14, x) });
    wing(c, [30, 33 + b], [[7, 5 + w], [15, 2 + w], [23, 4 + w]], FAR_WING, col('red', 3));
    // legs
    for (const x of [26, 34]) { c.paint(c.capsule(x, 50, x - 1, 60, 1.3), BRASS, { round: 1.5 }); c.fillRect(x - 5, 61, 8, 2, col('gold', 0)); c.fillRect(x - 5, 61, 7, 1, col('gold', 1)); }
    // body and the near wing
    c.paint(blob(c, [[20, 27 + b], [27, 24 + b], [36, 28 + b], [43, 37 + b], [42, 47 + b], [34, 54 + b], [24, 53 + b], [17, 45 + b], [16, 35 + b]]), FLAME, { round: 9, tex: streaks(1.1, 5, 0.14, 4) });
    wing(c, [36, 35 + b], [[60, 26 + w], [61, 16 + w], [56, 7 + w], [48, 2 + w], [40, 5 + w]], FLAME);
    c.paint(blob(c, [[31, 30 + b], [38, 27 + b], [43, 32 + b], [40, 39 + b], [33, 39 + b]]), DOWN, { round: 4, tex: streaks(0.9, 4, 0.12, 8) });
    // the lamp in its chest: brass cage, glass and flame
    c.paint(c.ellipse(24, 41 + b, 8, 9), BRASS, { round: 3 });
    c.paint(c.ellipse(24, 41 + b, 6, 7), LIGHT, { round: 5, line: false });
    c.flat(blob(c, [[24, 35 + b - t], [27, 41 + b], [26, 45 + b], [22, 45 + b], [21, 41 + b]]), col('gold', 2)); c.flat(c.ellipse(24, 42.5 + b, 1.6, 2.6), INK(5));
    for (const x of [20, 28]) c.line(x, 35 + b, x, 47 + b, col('gold', 0));
    c.fillRect(20, 32 + b, 9, 1, col('gold', 2)); c.fillRect(20, 50 + b, 9, 1, col('gold', 0));
    // neck, head, beak and crest
    c.paint(blob(c, [[17, 21 + b], [25, 19 + b], [29, 26 + b], [27, 33 + b], [20, 33 + b], [17, 28 + b]]), DOWN, { round: 4, tex: streaks(1.4, 4, 0.14, 6) });
    for (const [x, y] of [[33, 6 + b], [36, 11 + b], [35, 17 + b]] as Pt[]) c.paint(blob(c, [[21, 13 + b], [27, 12 + b], [x, y], [27, 18 + b]]), FLAME, { round: 2 });
    c.paint(blob(c, [[12, 18 + b], [15, 13 + b], [21, 11 + b], [26, 14 + b], [26, 20 + b], [21, 24 + b], [15, 23 + b]]), DOWN, { round: 5 });
    c.paint(c.poly([[13, 17 + b], [13, 22 + b], [9, 24 + b], [6, 21 + b], [9, 18 + b]]), BRASS, { round: 1.5 }); c.line(8, 21 + b, 13, 21 + b, col('brown', 1));
    c.flat(c.ellipse(17.5, 17.5 + b, 2, 2.3), INK(0)); c.fillRect(16, 16 + b, 2, 2, INK(5)); stroke(c, [[14, 15 + b], [17, 14 + b], [21, 15 + b]], col('red', 2));
    c.outline({ lit: false });
    // sparks that rise from the wings
    for (const [x, y] of (t ? [[4, 18], [36, 1], [62, 36], [11, 30]] : [[3, 14], [33, 3], [61, 33], [10, 34]])) c.fillRect(x, y, 2, 2, col('gold', 2));
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const lift = t ? 3 : 0;
    const fire = { levels: [1, 2, 3, 3] };
    const down = { levels: [1, 2, 2, 2] };
    const lamp = (x: number, y: number) => { os(c, c.ellipse(x, y, 3.4, 4), 'gold', { levels: [0, 0, 1, 1] }); c.flat(c.ellipse(x, y, 2, 2.8), col('gold', 2)); c.fillRect(Math.floor(x), Math.floor(y) - 1, 1, 3, INK(5)); };
    if (dir === 'side') {
      os(c, c.poly([[18, 20], [31, 22 - lift], [29, 26], [18, 25]]), 'red', { levels: [0, 1, 2, 2] });
      for (const x of [12, 16]) { c.fillRect(x, 26, 1, 4, col('gold', 0)); c.fillRect(x - 2, 30, 3, 1, col('gold', 1)); }
      os(c, c.ellipse(15, 20 + b, 6, 6.5), 'red', fire);
      os(c, c.poly([[14, 18 + b], [20, 17 + b], [30, 8 + lift], [29, 3 + lift], [22, 6 + lift]]), 'red', fire); c.line(22, 8 + lift, 28, 4 + lift, col('gold', 2)); c.line(21, 12 + lift, 29, 8 + lift, col('gold', 1));
      lamp(11, 21 + b);
      os(c, c.poly([[11, 6 + b], [18, 2 + b], [17, 8 + b]]), 'red', fire); os(c, c.ellipse(11, 11 + b, 4, 4.2), 'gold', down);
      c.fillRect(5, 11 + b, 3, 2, col('gold', 0)); c.set(5, 13 + b, col('gold', 0)); c.fillRect(9, 10 + b, 2, 2, INK(0)); c.set(9, 10 + b, INK(5));
    } else {
      for (const s of [-1, 1]) {
        const x = (d: number) => 15.5 + s * d;
        os(c, c.poly([[x(3), 19 + b], [x(14), 13 + lift], [x(15), 5 + lift], [x(9), 7 + lift], [x(4), 14 + b]]), 'red', fire);
        c.line(Math.round(x(8)), 11 + lift, Math.round(x(14)), 6 + lift, col('gold', 2)); c.line(Math.round(x(8)), 15 + lift, Math.round(x(14)), 11 + lift, col('gold', 1));
      }
      if (dir === 'up') os(c, c.poly([[12, 23], [19, 23], [21, 31], [15.5, 28], [10, 31]]), 'red', { levels: [0, 1, 2, 2] });
      else for (const x of [12, 18]) { c.fillRect(x, 26, 1, 4, col('gold', 0)); c.fillRect(x - 1, 30, 3, 1, col('gold', 1)); }
      os(c, c.ellipse(15.5, 20 + b, 5.6, 6.4), 'red', fire);
      if (dir === 'down') lamp(15.5, 21 + b);
      os(c, c.poly([[12, 7 + b], [15.5, 1 + b], [19, 7 + b]]), 'red', fire); os(c, c.ellipse(15.5, 10.5 + b, 4.2, 4), 'gold', down);
      if (dir === 'down') { c.fillRect(15, 11 + b, 2, 3, col('gold', 0)); for (const x of [12, 18]) { c.fillRect(x, 9 + b, 2, 2, INK(0)); c.set(x, 9 + b, INK(5)); } }
    }
    c.outline({ lit: false });
    return c;
  },
};

const HIDE = [col('purple', 0), col('blue', 0), col('blue', 0), col('blue', 1), col('blue', 2)];
const PALE = [...tones('slate', 1, 2), col('frost', 0), col('frost', 0), col('frost', 1)];
const MOTH = [col('purple', 0), col('purple', 1), col('purple', 1), col('purple', 2), col('purple', 3)];
const MOTH_FAR = [col('purple', 0), col('purple', 0), col('purple', 1), col('purple', 1), col('purple', 2)];
const RIM = [...tones('slate', 0, 0, 1, 2), col('frost', 0)];

/** The round mark on a moth's wing: an eye that looks like the moon in a well. */
function moon(c: Canvas, x: number, y: number, r: number): void {
  c.flat(c.circle(x, y, r), col('purple', 0));
  c.flat(c.circle(x, y, r - 1.2), col('blue', 4));
  c.flat(c.circle(x + 1, y - 0.6, r - 2.4), INK(5));
}

// ── Mournwell: a drowned whale-moth that carries the stone rim of a well round its neck ──
export const mournwell: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    const w = t ? 2 : 0;
    // the far wings, heavy and wet, with torn edges
    c.paint(blob(c, [[31, 31 + b], [22, 18 + w], [17, 6 + w], [25, 2 + w], [33, 6 + w], [38, 18 + w], [38, 30 + b]]), MOTH_FAR, { round: 4, tex: streaks(1.2, 6, 0.14, 3) });
    moon(c, 26, 11 + w, 3.6);
    // tail flukes
    c.paint(blob(c, [[50, 48 + b], [57, 45 - b], [62, 38 - b], [63, 46 - b], [62, 55], [56, 55 + b]]), HIDE, { round: 3 });
    // the great body
    const body = blob(c, [[3, 42 + b], [6, 33 + b], [16, 28 + b], [30, 28 + b], [44, 33 + b], [54, 43 + b], [57, 51 + b], [47, 58 + b], [30, 61], [13, 59], [4, 52 + b]]);
    c.paint(body, HIDE, { round: 12, bias: 0.05, tex: streaks(0.15, 8, 0.12, 5) });
    const throat = Canvas.inter(body, blob(c, [[1, 48 + b], [12, 48 + b], [26, 51 + b], [42, 54 + b], [40, 62], [14, 62], [2, 56]]));
    c.paint(throat, PALE, { round: 5, line: false });
    for (const y of [53, 56, 59]) stroke(c, [[5, y - 1], [16, y], [30, y + 1], [40, y]], col('slate', 1), throat);
    // a mouth that turns down, and an eye that is nearly closed
    stroke(c, [[3, 49 + b], [8, 46 + b], [15, 46 + b], [20, 49 + b]], INK(0));
    c.flat(c.ellipse(16, 41 + b, 3.2, 2.6), INK(0)); c.fillRect(14, 41 + b, 4, 1, col('blue', 4)); c.set(15, 41 + b, INK(5)); stroke(c, [[12, 39 + b], [16, 38 + b], [20, 40 + b]], col('blue', 2));
    c.fillRect(14, 45 + b, 1, 3, col('blue', 4)); c.set(14, 48 + b, INK(5));
    // the near wings, folded half open over its back
    c.paint(blob(c, [[35, 34 + b], [40, 18 + w], [47, 6 + w], [56, 3 + w], [62, 11 + w], [61, 24 + w], [52, 34 + b], [42, 39 + b]]), MOTH, { round: 5, tex: streaks(-1.1, 6, 0.16, 7) });
    c.paint(blob(c, [[38, 37 + b], [50, 34 + b], [59, 33 + b], [60, 41 + b], [52, 47 + b], [42, 45 + b]]), MOTH, { round: 4, tex: streaks(0.1, 5, 0.14, 9) });
    moon(c, 52, 16 + w, 5); moon(c, 52, 40 + b, 3);
    for (const [x, y] of [[61, 17], [58, 28], [47, 7]] as Pt[]) c.fillRect(x, y + w, 2, 2, col('purple', 4));
    // the rim of the well: a ring of old stones round its neck, full to the top
    c.paint(c.ellipse(29, 30 + b, 12, 6.5, 0.12), RIM, { round: 3 });
    c.flat(c.ellipse(29, 29 + b, 8.6, 3.8, 0.12), INK(0)); c.flat(c.ellipse(29, 29.6 + b, 7.4, 2.6, 0.12), col('blue', 2)); c.fillRect(25, 29 + b, 5, 1, col('blue', 5));
    for (const x of [19, 24, 30, 36, 40]) c.line(x, 32 + b, x, 36 + b, col('slate', 0));
    c.fillRect(20, 35 + b, 2, 5, col('blue', 4)); c.fillRect(37, 36 + b, 1, 4, col('blue', 3)); c.fillRect(24, 34 + b, 4, 2, col('green', 3));
    // feathered antennae
    for (const [x, y, k] of [[4, 17, 0], [13, 13, 1]] as const) {
      stroke(c, [[12 + k * 3, 31 + b], [x + 5, y + 8 + b], [x, y + w]], col('purple', 3));
      for (let i = 0; i < 4; i++) c.line(x + i, y + 2 + i * 2 + b, x + i - 3, y + 2 + i * 2 + b, col('purple', 4));
    }
    // near flipper
    c.paint(blob(c, [[23, 52 + b], [31, 51 + b], [33, 57], [28, 63], [20, 63], [21, 58]]), HIDE, { round: 3, bias: 0.12 });
    c.outline({ lit: false });
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const f = t ? 2 : 0;
    const hide = { levels: [0, 1, 2, 2], round: 4 };
    const moth = { levels: [1, 2, 2, 3] };
    const dot = (x: number, y: number) => { c.flat(c.circle(x, y, 2.2), col('blue', 4)); c.fillRect(Math.floor(x), Math.floor(y), 1, 1, INK(5)); };
    const rim = (x: number, y: number) => { os(c, c.ellipse(x, y, 7, 3.4), 'slate', { levels: [0, 1, 2, 2] }); c.flat(c.ellipse(x, y - 0.5, 4.8, 1.7), col('blue', 2)); c.fillRect(Math.floor(x) - 2, Math.floor(y) - 1, 3, 1, col('blue', 5)); };
    if (dir === 'side') {
      os(c, c.poly([[25, 23], [31, 18 - b], [31, 27], [26, 27]]), 'blue', hide);
      os(c, c.poly([[14, 16 + b], [10, 4 + f], [16, 2 + f], [20, 14 + b]]), 'purple', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(14, 22 + b, 12.5, 7), 'blue', hide); os(c, c.ellipse(11, 27, 8, 2.4), 'frost');
      os(c, c.poly([[17, 18 + b], [21, 5 + f], [29, 3 + f], [31, 11 + f], [25, 20 + b]]), 'purple', moth); dot(26, 10 + f);
      rim(15, 16 + b);
      c.fillRect(6, 21 + b, 3, 1, INK(0)); c.set(6, 22 + b, col('blue', 4)); c.line(5, 16 + b, 2, 9 + f, col('purple', 4)); c.line(8, 15 + b, 7, 8 + f, col('purple', 4));
    } else {
      for (const s of [-1, 1]) {
        const x = (d: number) => 15.5 + s * d;
        os(c, c.poly([[x(4), 18 + b], [x(15), 20 + f], [x(13), 26], [x(6), 25]]), 'purple', { levels: [0, 1, 1, 2] });
        os(c, c.poly([[x(3), 17 + b], [x(7), 4 + f], [x(14), 3 + f], [x(15.5), 12 + f], [x(9), 20 + b]]), 'purple', moth); dot(x(11), 9 + f);
      }
      os(c, c.ellipse(15.5, 22 + b, 8.5, 8), 'blue', hide);
      if (dir === 'down') {
        os(c, c.ellipse(15.5, 27, 6, 3), 'frost');
        for (const x of [9, 19]) { c.fillRect(x, 22 + b, 3, 1, INK(0)); c.fillRect(x + 1, 23 + b, 1, 2, col('blue', 4)); }
        c.line(13, 25 + b, 17, 25 + b, INK(0));
      } else os(c, c.poly([[8, 31], [15.5, 26], [23, 31], [15.5, 29]]), 'blue', hide);
      rim(15.5, 16 + b);
      for (const s of [-1, 1]) c.line(15.5 + s * 3, 13 + b, 15.5 + s * 6, 6 + f, col('purple', 4));
    }
    c.outline({ lit: false });
    return c;
  },
};
