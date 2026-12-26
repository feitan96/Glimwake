import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tones } from '../detail';
import type { GlimArt } from './types';
import { os } from './util';

// ── Gustrel: storm kestrel with a kite for a tail ──
const STORM = [INK(0), ...tones('blue', 0, 0, 1, 2, 3)];
const STORM_FAR = [INK(0), ...tones('blue', 0, 0, 0, 1)];
const BREAST = [col('gold', 0), ...tones('gold', 1, 2, 2), INK(5)];
const BOLT = col('gold', 2);

/** Forked spark between two points. */
function bolt(c: Canvas, pts: Pt[]): void {
  for (let i = 1; i < pts.length; i++) { c.line(pts[i - 1][0], pts[i - 1][1] + 1, pts[i][0], pts[i][1] + 1, col('gold', 1)); c.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], BOLT); }
}

export const gustrel: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    const up = t ? 3 : 0;
    // far wing, raised behind the head
    c.paint(blob(c, [[30, 27 + b], [27, 14 + up], [22, 4 + up], [29, 1 + up], [36, 5 + up], [39, 14 + up], [40, 28 + b]]), STORM_FAR, { round: 5, tex: streaks(1.3, 7, 0.4, 2) });
    for (const [x, y] of [[20, 2], [25, 0], [31, 1]] as const) c.paint(blob(c, [[x + 5, 14 + up], [x, y + up], [x + 3, y + up], [x + 10, 13 + up]]), STORM_FAR, { round: 2 });
    // kite tail: a diamond on a forked fan
    const [kx, ky] = [54, 47 + b];
    c.paint(blob(c, [[40, 38 + b], [48, 40 + b], [53, 44 + b], [50, 50 + b], [41, 46 + b]]), STORM, { round: 4, tex: streaks(0.5, 6, 0.3, 4) });
    for (const [pts, ids] of [
      [[[kx, ky - 11], [kx - 7, ky], [kx, ky]], tones('red', 1, 2, 3, 4)], [[[kx, ky - 11], [kx + 8, ky], [kx, ky]], tones('gold', 0, 1, 2)],
      [[[kx - 7, ky], [kx, ky + 11], [kx, ky]], tones('gold', 0, 1, 1, 2)], [[[kx + 8, ky], [kx, ky + 11], [kx, ky]], tones('red', 0, 1, 2, 3)],
    ] as Array<[Pt[], number[]]>) c.paint(c.poly(pts), ids, { round: 2, line: false });
    c.line(kx, ky - 10, kx, ky + 10, INK(0)); c.line(kx - 6, ky, kx + 7, ky, INK(0));
    // legs thrown forward, claws open and sparking
    for (const [x, y, far] of [[27, 50, true], [21, 49, false]] as const) {
      const claw = tones('gold', 0, far ? 0 : 1, far ? 1 : 2);
      c.paint(blob(c, [[x + 1, y - 7 + b], [x + 9, y - 8 + b], [x + 8, y + b], [x + 1, y + 3 + b]]), far ? STORM_FAR : STORM, { round: 3, tex: streaks(1.4, 3, 0.4, 5) });
      c.paint(c.capsule(x + 3, y + 1 + b, x - 2, y + 7 + b, 1.8, 1.4), claw, { round: 1.5 });
      for (const [dx, dy] of [[-7, 3], [-6, 7], [-1, 9]] as const) c.paint(c.capsule(x - 2, y + 7 + b, x - 2 + dx * 0.7, y + 5 + dy * 0.8 + b, 1.3, 0.6), claw, { round: 1 });
    }
    // body leaning into the wind
    c.paint(blob(c, [[17, 30 + b], [26, 25 + b], [37, 28 + b], [45, 37 + b], [42, 45 + b], [32, 49 + b], [22, 46 + b], [16, 38 + b]]), STORM, { round: 8, tex: streaks(0.7, 4, 0.22, 4) });
    const breast = blob(c, [[15, 32 + b], [23, 30 + b], [30, 36 + b], [31, 44 + b], [26, 47 + b], [19, 43 + b], [15, 37 + b]]);
    c.paint(breast, BREAST, { round: 5, line: false, tex: streaks(1.2, 2, 0.2, 6) });
    for (const [x, y] of [[20, 35], [25, 37], [21, 40], [27, 42], [24, 44]] as const) { c.set(x, y + b, col('brown', 2)); c.set(x + 1, y + 1 + b, col('brown', 2)); }
    // near wing: long primaries tipped with lightning
    for (const [x, y] of [[62, 19], [61, 13], [58, 8], [53, 4], [47, 2]] as const) {
      const tip: Pt = [x, y + up];
      c.paint(blob(c, [[34, 31 + b], [42, 21 + up], tip, [x - 1, y + 4 + up], [44, 31 + b]]), STORM, { round: 2.5, bias: -0.02 });
      c.line(x - 3, y + 3 + up, x - 1, y + 1 + up, BOLT);
    }
    c.paint(blob(c, [[29, 30 + b], [35, 21 + up], [44, 15 + up], [49, 19 + up], [46, 28 + b], [37, 37 + b]]), STORM, { round: 5, bias: 0.1, tex: streaks(2.3, 5, 0.3, 3) });
    stroke(c, [[33, 31 + b], [40, 24 + up], [47, 19 + up]], col('blue', 3));
    // head: hooked beak, dark moustache, a crest like a torn flag
    for (const [x, y] of [[33, 8], [36, 13], [35, 19]] as const) c.paint(blob(c, [[18, 17 + b], [25, 13 + b], [x, y + b], [x - 2, y + 3 + b], [26, 22 + b]]), STORM, { round: 2, bias: 0.02 });
    c.paint(blob(c, [[8, 21 + b], [12, 14 + b], [20, 12 + b], [27, 17 + b], [28, 26 + b], [23, 32 + b], [14, 32 + b], [9, 28 + b]]), STORM, { round: 7, bias: 0.06 });
    c.paint(blob(c, [[9, 26 + b], [14, 24 + b], [20, 27 + b], [19, 32 + b], [13, 33 + b]]), BREAST, { round: 3, line: false });
    c.paint(blob(c, [[13, 22 + b], [17, 23 + b], [18, 31 + b], [15, 33 + b], [14, 28 + b]]), [INK(0), INK(0), col('blue', 0)], { round: 2, line: false });
    c.paint(blob(c, [[10, 19 + b], [5, 20 + b], [2, 24 + b], [3, 29 + b], [6, 26 + b], [11, 26 + b]]), BRASS, { round: 2.5 }); c.line(5, 25 + b, 10, 24 + b, col('brown', 0));
    c.flat(c.circle(16.5, 19.5 + b, 3), BOLT); c.fillRect(15, 18 + b, 3, 3, INK(0)); c.set(15, 18 + b, INK(5)); c.line(12, 15 + b, 20, 18 + b, INK(0)); c.line(12, 16 + b, 19, 18 + b, INK(0));
    c.outline({ lit: false });
    bolt(c, t ? [[9, 47], [5, 50], [8, 53], [3, 58]] : [[13, 57], [9, 59], [12, 61], [6, 63]]);
    bolt(c, t ? [[59, 25], [62, 29], [59, 31], [62, 36]] : [[56, 24], [59, 27], [57, 30], [61, 33]]);
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const f = t ? 4 : 0;
    const wing = (x: number, s: number) => {
      os(c, c.poly([[x, 12], [x + s * 4, 5 + f], [x + s * 10, 3 + f * 1.8], [x + s * 9, 8 + f * 1.4], [x + s * 5, 14]]), 'blue', { levels: [0, 1, 1, 2] });
      c.line(x + s * 7, 5 + f * 1.5, x + s * 9, 4 + f * 1.7, BOLT);
    };
    const kite = (x: number, y: number) => { os(c, c.poly([[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]]), 'red', { levels: [1, 2, 3, 4] }); c.line(x, y - 2, x, y + 2, BOLT); };
    if (dir === 'side') {
      kite(20, 16); os(c, c.capsule(9, 13, 16, 15, 4, 2), 'blue', { levels: [0, 1, 2, 3] }); wing(12, 1);
      c.flat(c.ellipse(8, 15, 3, 2), col('gold', 2)); os(c, c.circle(6, 9, 3.6), 'blue', { levels: [0, 1, 2, 3] });
      c.fillRect(1, 9, 2, 2, col('gold', 1)); c.set(1, 11, col('gold', 0)); c.fillRect(5, 8, 2, 2, BOLT); c.set(5, 9, INK(0));
      c.fillRect(8, 18, 1, 3, col('gold', 1)); c.fillRect(11, 18, 1, 3, col('gold', 1));
    } else {
      if (dir === 'down') kite(12, 19);
      wing(8, -1); wing(15, 1);
      os(c, c.ellipse(12, 13, 4, 5), 'blue', { levels: [0, 1, 2, 3] });
      if (dir === 'down') { c.flat(c.ellipse(12, 15, 2.6, 3), col('gold', 2)); c.set(11, 15, col('brown', 2)); c.set(13, 16, col('brown', 2)); } else kite(12, 18);
      os(c, c.circle(12, 7, 3.6), 'blue', { levels: [0, 1, 2, 3] });
      if (dir === 'down') { c.fillRect(9, 6, 2, 2, BOLT); c.fillRect(13, 6, 2, 2, BOLT); c.set(10, 7, INK(0)); c.set(13, 7, INK(0)); c.fillRect(11, 8, 2, 2, col('gold', 1)); }
    }
    c.outline();
    return c;
  },
};

// ── Bellwether: cloud sheep with a storm bell ──
const CLOUD = [col('slate', 2), ...tones('frost', 0, 0, 1), INK(5), INK(5)];
const CLOUD_FAR = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1)];
const RAIN = [col('slate', 0), col('slate', 0), col('slate', 1), col('slate', 2), col('slate', 2)];
const FACE = [INK(0), ...tones('slate', 0, 0, 1, 2)];

export const bellwether: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    const leg = (x: number, far: boolean) => { c.paint(c.capsule(x, 48, x, 58, 2.6, 2.1), far ? FACE.slice(0, 4) : FACE, { round: 2 }); c.paint(c.poly([[x - 3, 58], [x + 3, 58], [x + 4, 63], [x - 4, 63]]), tones('gold', 0, far ? 0 : 1), { round: 1.5 }); };
    leg(32, true); leg(49, true);
    // rain cloud underneath, bright cloud on top
    const puffs = (list: Array<[number, number, number]>, ids: number[], bias = 0) => list.forEach(([x, y, r], i) => c.paint(c.circle(x, y + b, r), ids, { round: r * 0.8, bias, line: false, tex: streaks(0.8 + i, 4, 0.1, i) }));
    puffs([[27, 45, 6], [35, 47, 6], [44, 47, 6], [52, 44, 6]], RAIN);
    puffs([[58, 32, 5], [55, 40, 7], [28, 41, 7]], CLOUD_FAR);
    puffs([[50, 28, 8], [42, 24, 9], [33, 27, 8], [55, 34, 7], [47, 37, 10], [36, 37, 10], [27, 33, 7]], CLOUD);
    // curls in the fleece
    for (const [x, y] of [[43, 24], [52, 29], [48, 38], [37, 36], [33, 27]] as const) { stroke(c, [[x - 4, y + b], [x - 2, y - 3 + b], [x + 2, y - 2 + b], [x + 2, y + 1 + b], [x, y + 1 + b]], col('frost', 0)); c.set(x - 1, y + b, col('slate', 2)); }
    leg(28, false); leg(45, false);
    // ears, face and woolly forelock
    c.paint(blob(c, [[23, 20 + b], [31, 20 + b], [35, 24 + b], [31, 27 + b], [24, 25 + b]]), FACE, { round: 2.5 });
    c.paint(blob(c, [[9, 24 + b], [12, 17 + b], [19, 15 + b], [25, 19 + b], [26, 28 + b], [21, 36 + b], [13, 38 + b], [8, 33 + b]]), FACE, { round: 6, bias: 0.1 });
    c.paint(blob(c, [[8, 33 + b], [13, 30 + b], [17, 33 + b], [15, 37 + b], [10, 37 + b]]), tones('slate', 0, 1, 2), { round: 3, line: false }); c.set(9, 33 + b, INK(0)); c.line(9, 36 + b, 14, 35 + b, INK(0));
    c.paint(blob(c, [[10, 21 + b], [3, 20 + b], [1, 23 + b], [5, 26 + b], [10, 25 + b]]), FACE, { round: 2 });
    puffs([[25, 14, 5], [13, 13, 5], [19, 10, 6], [20, 15, 4]], CLOUD);
    // sleepy eyes that half open on the second frame
    for (const x of [11, 19]) { stroke(c, [[x - 1, 26 + b], [x + 1, 28 + b], [x + 4, 26 + b]], INK(5)); if (t) { c.fillRect(x, 26 + b, 3, 2, BOLT); c.set(x + 1, 27 + b, INK(0)); } }
    // storm bell on a red strap
    c.paint(blob(c, [[18, 36 + b], [24, 32 + b], [31, 32 + b], [32, 35 + b], [25, 37 + b], [20, 40 + b]]), tones('red', 0, 1, 2, 3), { round: 2 });
    const sw = t ? 2 : -1;
    c.paint(blob(c, [[19 + sw / 2, 40 + b], [23 + sw / 2, 38 + b], [27 + sw / 2, 40 + b], [28 + sw, 46 + b], [31 + sw, 51 + b], [23 + sw, 53 + b], [15 + sw, 51 + b], [18 + sw, 46 + b]]), BRASS, { round: 4, grad: 0.5 });
    c.line(17 + sw, 49 + b, 29 + sw, 49 + b, col('brown', 1)); c.paint(c.circle(23 - sw * 0.5, 54 + b, 2), BRASS, { round: 1.5 });
    c.outline({ lit: false });
    // drizzle, and a spark inside the cloud
    for (const [x, y] of [[36, 55], [41, 58], [54, 53], [57, 58]] as const) c.line(x, y + b, x - 1, y + 3 + b, col('blue', 3));
    bolt(c, [[51, 46 + b], [48, 50 + b], [52, 51 + b], [49, 56 + b]]);
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    const fluff = (list: Array<[number, number, number]>) => { for (const [x, y, r] of list) os(c, c.circle(x, y - b, r), 'frost', { levels: [0, 0, 1, 1] }); for (const [x, y, r] of list) c.flat(c.ellipse(x - 1, y - b - r * 0.3, r * 0.6, r * 0.45), INK(5)); };
    const bell = (x: number, y: number) => { os(c, c.poly([[x - 1, y], [x + 1, y], [x + 3, y + 4], [x - 3, y + 4]]), 'gold'); c.set(x, y + 5, col('gold', 0)); };
    if (dir === 'side') {
      for (const x of [9, 13, 17]) c.fillRect(x, 18, 2, 4, INK(1));
      fluff([[18, 13, 4], [9, 13, 4], [13, 10, 4.6], [14, 15, 4]]);
      os(c, c.ellipse(5, 11 - b, 3, 4), 'slate', { levels: [0, 0, 1, 1] }); fluff([[6, 6, 3]]);
      c.line(3, 11 - b, 5, 11 - b, INK(5)); bell(7, 15 - b);
    } else {
      for (const x of [7, 15]) c.fillRect(x, 18, 2, 4, INK(1));
      fluff([[7, 13, 4], [16, 13, 4], [11.5, 16, 4.4], [11.5, 11, 5]]);
      if (dir === 'down') {
        for (const x of [5, 18]) os(c, c.ellipse(x, 9 - b, 2.4, 1.6), 'slate', { levels: [0, 0, 1, 1] });
        os(c, c.ellipse(11.5, 10 - b, 3.6, 4.4), 'slate', { levels: [0, 0, 1, 1] }); fluff([[11.5, 5, 3.2]]);
        c.line(9, 10 - b, 10, 10 - b, INK(5)); c.line(13, 10 - b, 14, 10 - b, INK(5)); bell(11.5, 15 - b);
      } else fluff([[11.5, 6, 3.6]]);
    }
    c.outline();
    return c;
  },
};
