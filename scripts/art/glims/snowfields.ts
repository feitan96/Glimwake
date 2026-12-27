import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tones } from '../detail';
import type { GlimArt } from './types';
import { os } from './util';

const FUR = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];
const FUR_FAR = [col('slate', 1), col('slate', 2), col('slate', 2), ...tones('frost', 0, 0)];
const EAR_IN = tones('pink', 0, 1, 2);
const GLASS = [...tones('blue', 2, 3, 4, 4, 5), INK(5)];
const WOOD = tones('brown', 0, 1, 2, 3, 4);

/** A dark round eye with a glint. */
function eye(c: Canvas, x: number, y: number, r = 2.4): void {
  c.flat(c.ellipse(x, y, r * 0.85, r * 1.2), INK(0));
  c.fillRect(Math.round(x - r * 0.6), Math.round(y - r), 2, 2, INK(5));
}

/** Slate outline for small sprites: white fur has to stand out from white snow. */
function outlined(c: Canvas): Canvas {
  const inside = c.drawn();
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (!inside.d[y * c.w + x] && ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([dx, dy]) => c.inb(x + dx, y + dy) && inside.d[(y + dy) * c.w + x + dx])) c.set(x, y, col('slate', 0));
  }
  return c;
}

/** Snowflakes, two pixels wide or one. */
const flakes = (c: Canvas, at: ReadonlyArray<readonly [number, number, number]>): void => at.forEach(([x, y, s]) => c.fillRect(x, y, s, s, INK(5)));

// ── Globbit: a rabbit with a snow globe for a head ──
export const globbit: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // tail, far foot and ears behind the glass
    c.paint(c.circle(50, 50 + b, 5), FUR, { round: 4 });
    c.paint(blob(c, [[34, 55], [44, 54], [47, 59], [44, 63], [32, 63]]), FUR_FAR, { round: 3 });
    for (const [x, lean, ids] of [[37, 5, FUR_FAR], [24, -2, FUR]] as const) {
      c.paint(blob(c, [[x - 4, 17 + b], [x - 4 + lean, 5 + b], [x + lean, 0 + b], [x + 4 + lean, 5 + b], [x + 5, 17 + b]]), ids, { round: 4 });
      c.paint(blob(c, [[x - 1, 15 + b], [x - 1 + lean, 6 + b], [x + lean, 4 + b], [x + 2 + lean, 7 + b], [x + 2, 15 + b]]), EAR_IN, { round: 2, line: false });
    }
    // round little body and paws
    c.paint(blob(c, [[20, 46 + b], [30, 42 + b], [43, 44 + b], [49, 52 + b], [46, 60], [32, 62], [19, 60], [16, 53 + b]]), FUR, { round: 8, tex: streaks(1.3, 4, 0.12, 3) });
    c.paint(blob(c, [[14, 56], [24, 55], [27, 59], [24, 63], [12, 63], [11, 59]]), FUR, { round: 3, bias: 0.08 });
    for (const [x, y] of [[19, 49], [29, 50]] as const) c.paint(blob(c, [[x, y + b], [x + 6, y + b], [x + 6, y + 6 + b], [x + 2, y + 8 + b], [x - 2, y + 5 + b]]), FUR, { round: 3, bias: 0.06 });
    // the globe: glass, a village in the snow, and a face on top of it all
    const dome = c.circle(31, 27 + b, 17);
    c.paint(dome, GLASS, { round: 14 });
    c.flat(Canvas.inter(dome, blob(c, [[12, 39 + b], [22, 34 + b], [33, 36 + b], [44, 33 + b], [52, 40 + b], [31, 50 + b]])), INK(5));
    c.flat(Canvas.inter(dome, blob(c, [[12, 43 + b], [31, 40 + b], [52, 42 + b], [31, 50 + b]])), col('frost', 0));
    c.fillRect(37, 27 + b, 7, 7, col('brown', 3)); c.flat(c.poly([[35, 27 + b], [40.5, 21 + b], [46, 27 + b]]), col('red', 2)); c.line(38, 23 + b, 40, 21 + b, INK(5)); c.fillRect(39, 29 + b, 3, 3, col('gold', 2));
    c.flat(c.poly([[30, 35 + b], [33, 28 + b], [36, 35 + b]]), col('green', 2)); c.set(33, 28 + b, INK(5));
    flakes(c, t ? [[20, 18, 2], [28, 14, 1], [35, 18, 2], [43, 17, 1], [24, 24, 1], [31, 24, 2], [18, 32, 1], [39, 13, 1]] : [[22, 15, 2], [30, 18, 1], [37, 15, 2], [42, 20, 1], [26, 21, 1], [33, 26, 1], [19, 29, 1], [34, 12, 1]]);
    eye(c, 20, 28 + b); eye(c, 29, 28 + b);
    c.flat(c.ellipse(24, 32 + b, 1.6, 1.1), col('pink', 1)); c.line(21, 34 + b, 24, 35 + b, INK(0)); c.line(24, 35 + b, 27, 34 + b, INK(0));
    c.fillRect(15, 32 + b, 3, 1, col('pink', 2));
    // light sliding over the glass
    stroke(c, [[17, 23 + b], [20, 17 + b], [26, 13 + b]], INK(5)); stroke(c, [[18, 23 + b], [21, 18 + b], [26, 14 + b]], INK(5)); c.set(16, 26 + b, INK(5));
    // turned wooden stand, worn like a collar
    c.paint(blob(c, [[17, 41 + b], [31, 43 + b], [45, 41 + b], [47, 46 + b], [31, 49 + b], [15, 46 + b]]), WOOD, { round: 3 });
    c.paint(c.rect(27, 43 + b, 8, 4), BRASS, { round: 1.5 });
    c.outline({ lit: false });
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    const ears = (xs: number[]) => xs.forEach((x) => { os(c, c.capsule(x, 5, x, 1 + b, 1.2), 'frost'); c.set(x, 3, col('pink', 1)); });
    if (dir === 'side') {
      ears([7, 10]); os(c, c.circle(12.5, 12, 1.6), 'frost'); os(c, c.ellipse(8, 12.5, 4, 2.8), 'frost');
      os(c, c.circle(7.5, 7 + b * 0.5, 4), 'blue', { levels: [3, 4, 4, 5] }); c.fillRect(5, 9, 6, 1, INK(5)); c.fillRect(4, 11, 8, 1, col('brown', 2));
      c.fillRect(5, 6, 1, 2, INK(0)); c.set(8, 5, INK(5)); c.set(9, 7, col('red', 2)); c.set(9, 8, col('brown', 3));
    } else {
      ears([5, 10]); os(c, c.ellipse(7.5, 12.5, 4, 2.8), 'frost');
      os(c, c.circle(7.5, 7 + b * 0.5, 4.2), 'blue', { levels: [3, 4, 4, 5] }); c.fillRect(5, 10, 6, 1, INK(5)); c.fillRect(4, 11, 8, 1, col('brown', 2));
      if (dir === 'down') { c.fillRect(5, 7, 1, 2, INK(0)); c.fillRect(9, 7, 1, 2, INK(0)); c.set(7, 9, col('pink', 1)); c.set(6, 5, INK(5)); }
      else { c.fillRect(7, 7, 2, 2, col('brown', 3)); c.fillRect(6, 6, 4, 1, col('red', 2)); os(c, c.circle(7.5, 13, 1.6), 'frost'); }
    }
    return outlined(c);
  },
};

// ── Driftlop: a lop-eared hare that rides its own snowdrift ──
const DRIFT = [...tones('blue', 3, 4, 5), ...tones('frost', 1), INK(5), INK(5)];

export const driftlop: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // the drift, curling up behind like a wave
    c.paint(blob(c, [[2, 58], [12, 52], [28, 53], [44, 50], [54, 40], [55, 30 + b], [49, 27 + b], [51, 20 + b], [60, 23 + b], [63, 35], [62, 52], [54, 62], [30, 63], [8, 63]]), DRIFT, { round: 6, tex: streaks(0.2, 9, 0.16, 4) });
    for (const p of [[[8, 59], [26, 57], [44, 56], [57, 44]], [[20, 61], [40, 60], [56, 52]]] as Pt[][]) stroke(c, p, col('blue', 4));
    // far ear blown back
    c.paint(blob(c, [[30, 13 + b], [40, 9 + b], [51, 11 + b], [58, 6 + b], [57, 14 + b], [48, 19 + b], [36, 20 + b]]), FUR_FAR, { round: 4 });
    // long body crouched low, haunch and feet set like a surfer's
    c.paint(blob(c, [[20, 32 + b], [32, 28 + b], [44, 33 + b], [50, 43 + b], [45, 52], [32, 52], [21, 48 + b], [17, 39 + b]]), FUR, { round: 8, tex: streaks(0.5, 5, 0.14, 3) });
    c.paint(c.circle(50, 38 + b, 4.4), FUR, { round: 3 });
    c.paint(blob(c, [[36, 37 + b], [46, 39 + b], [48, 48], [40, 53], [33, 48]]), FUR, { round: 6, bias: 0.05 });
    c.paint(blob(c, [[29, 50], [42, 50], [45, 54], [40, 56], [27, 55]]), FUR, { round: 3 });
    c.paint(blob(c, [[20, 42 + b], [26, 42 + b], [24, 50], [22, 55], [12, 55], [12, 51], [18, 49]]), FUR, { round: 3, bias: 0.06 });
    // ruff of cold air
    for (const [x, y, r] of [[19, 34, 5], [26, 36, 5], [33, 33, 5]] as const) c.paint(c.circle(x, y + b, r), DRIFT, { round: 4 });
    // head turned into the wind
    c.paint(blob(c, [[6, 24 + b], [10, 15 + b], [19, 10 + b], [29, 13 + b], [33, 22 + b], [28, 31 + b], [17, 33 + b], [8, 30 + b]]), FUR, { round: 7, bias: 0.05 });
    c.paint(blob(c, [[5, 26 + b], [10, 24 + b], [15, 27 + b], [12, 32 + b], [7, 31 + b]]), SNOW, { round: 3, line: false }); c.fillRect(4, 25 + b, 3, 2, col('pink', 1)); c.line(7, 30 + b, 11, 30 + b, INK(1));
    c.flat(c.ellipse(16.5, 21 + b, 2.4, 3), INK(0)); c.fillRect(15, 19 + b, 2, 2, INK(5)); c.fillRect(17, 23 + b, 1, 1, col('blue', 3)); stroke(c, [[12, 17 + b], [16, 15 + b], [20, 17 + b]], INK(0));
    c.fillRect(18, 27 + b, 4, 2, col('pink', 2));
    // near ear: a long soft banner with a pink lining
    const ear = blob(c, [[21, 13 + b], [29, 9 + b], [38, 14 + b], [47, 22 + b], [55, 21 + b], [52, 30 + b], [42, 32 + b], [32, 25 + b], [24, 20 + b]]);
    c.paint(ear, FUR, { round: 5, bias: 0.06 });
    c.paint(blob(c, [[30, 17 + b], [38, 20 + b], [46, 26 + b], [48, 28 + b], [41, 28 + b], [33, 23 + b]]), EAR_IN, { round: 2, line: false });
    c.outline({ lit: false });
    flakes(c, t ? [[5, 41, 2], [1, 47, 1], [9, 46, 1], [44, 4, 1], [61, 17, 1], [36, 3, 2]] : [[3, 44, 2], [7, 38, 1], [12, 47, 1], [47, 3, 2], [60, 15, 1], [38, 5, 1]]);
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    const drift = () => { os(c, c.ellipse(12, 20.5, 10, 3), 'blue', { levels: [3, 4, 5, 5] }); c.flat(c.ellipse(11, 19.6, 8, 1.6), INK(5)); };
    if (dir === 'side') {
      drift(); os(c, c.curve([17, 20], [24, 18], [21, 11 + b], 2, 1.2), 'blue', { levels: [4, 5, 5, 5] });
      os(c, c.ellipse(13, 15 + b, 6, 4), 'frost'); os(c, c.circle(19, 13 + b, 1.8), 'frost');
      os(c, c.circle(6.5, 10 + b, 4.2), 'frost'); os(c, c.curve([8, 7 + b], [13, 6 + b], [18, 9 - b], 2, 1.6), 'frost'); c.line(12, 8 + b, 16, 9, col('pink', 1));
      c.fillRect(5, 9 + b, 1, 2, INK(0)); c.set(2, 11 + b, col('pink', 1));
    } else {
      drift(); os(c, c.ellipse(11.5, 16 + b, 5.4, 4.4), 'frost');
      os(c, c.circle(11.5, 9 + b, 4.8), 'frost');
      for (const s of [-1, 1]) { os(c, c.curve([11.5 + s * 3, 5 + b], [11.5 + s * 8, 6 + b], [11.5 + s * 8.6, 14 - b], 1.9, 1.7), 'frost'); if (dir === 'down') c.line(11.5 + s * 8, 9, 11.5 + s * 8, 12, col('pink', 1)); }
      if (dir === 'down') { c.fillRect(9, 9 + b, 1, 2, INK(0)); c.fillRect(13, 9 + b, 1, 2, INK(0)); c.set(11, 12 + b, col('pink', 1)); } else os(c, c.circle(11.5, 17 + b, 2.2), 'frost');
    }
    return outlined(c);
  },
};

// ── Aurorabbit: a tall hare whose ears are northern lights ──
const NIGHT = [INK(0), ...tones('blue', 0, 1, 1, 2)];
const NIGHT_FAR = [INK(0), ...tones('blue', 0, 0, 1)];
const RIBBONS: number[][] = [tones('green', 2, 3, 4, 5), tones('teal', 0, 1, 2, 2), tones('purple', 1, 2, 3, 4)];

/** A ribbon of light: bands of colour side by side along a curve. */
function ribbon(c: Canvas, pts: Pt[], width: number, order: number[]): void {
  order.forEach((k, i) => {
    const o = (i - (order.length - 1) / 2) * width;
    const side: Pt[] = pts.map(([x, y], n) => [x + o * 0.35, y + o * (0.5 + n * 0.16)]);
    const back: Pt[] = [...pts].reverse().map(([x, y], n) => [x + (o + width) * 0.35, y + (o + width) * (0.5 + (pts.length - 1 - n) * 0.16)]);
    c.paint(blob(c, [...side, ...back]), RIBBONS[k], { round: 2, line: false });
  });
}

export const aurorabbit: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    const w = t ? 2 : 0;
    ribbon(c, [[27, 14 + b], [36, 4 + w], [46, 9 - w], [55, 3 + w]], 5, [2, 1, 0]);
    ribbon(c, [[25, 17 + b], [36, 15 - w], [45, 22 + w], [55, 17 - w]], 5, [0, 1, 2]);
    // tail like a small moon
    c.paint(c.circle(47, 47 + b, 4.6), FUR, { round: 4 });
    // far legs, then the long upright body
    c.paint(blob(c, [[34, 46], [42, 46], [45, 56], [46, 63], [34, 63], [36, 56]]), NIGHT_FAR, { round: 3 });
    c.paint(blob(c, [[17, 36 + b], [22, 37 + b], [20, 45 + b], [14, 49 + b], [12, 47 + b], [16, 43 + b]]), NIGHT_FAR, { round: 2.5 });
    c.paint(blob(c, [[20, 28 + b], [28, 26 + b], [35, 31 + b], [42, 40 + b], [45, 49], [39, 56], [28, 56], [23, 48], [19, 38 + b]]), NIGHT, { round: 8, tex: streaks(1.2, 6, 0.14, 3) });
    c.paint(blob(c, [[33, 43], [42, 43], [46, 50], [42, 57], [32, 57], [29, 50]]), NIGHT, { round: 6, bias: 0.06 });
    c.paint(blob(c, [[30, 55], [38, 55], [38, 60], [36, 63], [21, 63], [21, 60], [29, 59]]), FUR, { round: 3 });
    // pale chest with a star at the throat
    c.paint(blob(c, [[19, 29 + b], [26, 29 + b], [29, 38 + b], [26, 47 + b], [21, 43 + b], [18, 36 + b]]), FUR, { round: 4, line: false, tex: streaks(1.4, 4, 0.16, 5) });
    c.paint(blob(c, [[23, 36 + b], [28, 36 + b], [26, 44 + b], [18, 50 + b], [15, 48 + b], [20, 43 + b]]), NIGHT, { round: 3, bias: 0.12 }); c.paint(c.circle(16, 49 + b, 2.4), FUR, { round: 2 });
    // slim head, pale muzzle and calm eye
    c.paint(blob(c, [[7, 21 + b], [12, 14 + b], [20, 10 + b], [28, 13 + b], [31, 20 + b], [27, 28 + b], [18, 30 + b], [10, 27 + b]]), NIGHT, { round: 6, bias: 0.08 });
    c.paint(blob(c, [[5, 23 + b], [11, 20 + b], [16, 24 + b], [15, 29 + b], [9, 28 + b]]), FUR, { round: 3, line: false }); c.fillRect(5, 22 + b, 3, 2, col('pink', 1)); c.line(8, 27 + b, 12, 27 + b, INK(1));
    c.flat(c.ellipse(18.5, 19 + b, 3, 2.6), col('teal', 2)); c.fillRect(17, 18 + b, 3, 3, INK(0)); c.set(17, 18 + b, INK(5)); stroke(c, [[14, 18 + b], [18, 16 + b], [23, 18 + b]], INK(0));
    // stars in the coat
    for (const [x, y] of [[36, 38], [40, 45], [33, 47], [38, 51], [26, 14], [24, 25], [31, 34]] as const) c.set(x, y + b, INK(5));
    for (const [x, y] of [[37, 47], [34, 40]] as const) { c.set(x, y + b, col('gold', 2)); c.set(x + 1, y + b, col('gold', 2)); }
    c.paint(c.poly([[23, 29 + b], [24.5, 32 + b], [28, 33 + b], [24.5, 34.5 + b], [23, 38 + b], [21.5, 34.5 + b], [18, 33 + b], [21.5, 32 + b]]), BRASS, { round: 1.5 });
    c.outline({ lit: false });
    flakes(c, t ? [[8, 8, 1], [53, 34, 1], [57, 41, 2]] : [[6, 10, 2], [52, 32, 2], [58, 43, 1]]);
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const w = t ? 2 : 0;
    const band = (x0: number, y0: number, s: number) => (['purple', 'teal', 'green'] as const).forEach((r, i) => {
      os(c, c.curve([x0 + s * i * 0.6, y0 + i * 1.8], [x0 + s * 7, y0 - 7 + w + i * 2], [x0 + s * 13, y0 - 1 - w + i * 2], 1.3, 1), r, { levels: r === 'green' ? [3, 4, 4, 5] : r === 'teal' ? [1, 2, 2, 2] : [2, 3, 3, 4] });
    });
    const coat = { levels: [0, 1, 1, 2] };
    if (dir === 'side') {
      band(13, 9 + b, 1);
      os(c, c.circle(22, 23, 2.4), 'frost'); os(c, c.capsule(19, 24, 19, 29, 2), 'blue', { levels: [0, 0, 1, 1] });
      os(c, c.poly([[9, 14 + b], [14, 14 + b], [21, 21], [21, 27], [12, 27], [9, 20]]), 'blue', coat); c.flat(c.ellipse(10.5, 19 + b, 2, 4), col('frost', 1));
      os(c, c.capsule(13, 26, 12, 29, 2), 'blue', coat); c.fillRect(9, 29, 5, 2, col('frost', 1)); c.fillRect(17, 29, 4, 2, col('frost', 0));
      os(c, c.ellipse(10, 11 + b, 5, 3.8), 'blue', coat); c.flat(c.ellipse(6, 12 + b, 1.8, 1.6), col('frost', 1)); c.set(4, 11 + b, col('pink', 1));
      c.fillRect(8, 10 + b, 2, 2, col('teal', 2)); c.set(8, 10 + b, INK(0)); c.set(17, 20, INK(5)); c.set(15, 24, col('gold', 2)); c.fillRect(10, 15 + b, 2, 2, col('gold', 1));
    } else {
      band(18, 8 + b, 1); band(13, 8 + b, -1);
      for (const x of [11, 18]) { os(c, c.capsule(x + 1, 25, x + 1, 29, 2), 'blue', coat); c.fillRect(x - 1, 29, 4, 2, col('frost', 1)); }
      os(c, c.ellipse(15.5, 21 + b * 0.5, 5.6, 7), 'blue', coat);
      if (dir === 'down') { c.flat(c.ellipse(15.5, 20 + b, 3, 4.6), col('frost', 1)); c.fillRect(15, 17 + b, 2, 2, col('gold', 1)); } else { os(c, c.circle(15.5, 25, 2.6), 'frost'); c.set(13, 18, INK(5)); c.set(18, 21, col('gold', 2)); }
      os(c, c.ellipse(15.5, 11 + b, 5, 4.4), 'blue', coat);
      if (dir === 'down') { c.flat(c.ellipse(15.5, 13 + b, 2.2, 1.6), col('frost', 1)); c.set(15, 12 + b, col('pink', 1)); for (const x of [12, 18]) { c.fillRect(x, 10 + b, 2, 2, col('teal', 2)); c.set(x, 10 + b, INK(0)); } }
    }
    return outlined(c);
  },
};
