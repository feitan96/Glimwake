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
