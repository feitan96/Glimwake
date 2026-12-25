// Detailed 64x64 battle art for the starter families (Cindle is in detailed.ts).
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, stamp, streaks, stroke, tones } from '../detail';
import type { GlimArt } from './types';

const flat = (c: Canvas, pts: Pt[], color: number) => c.flat(blob(c, pts), color);

// ── Wickhound: lanky guard hound with a lantern for a ribcage ──
const COAT = tones('brown', 0, 1, 2, 2, 3, 4);
const COAT_FAR = tones('brown', 0, 0, 1, 1, 2);
const BRASS = [col('brown', 1), ...tones('gold', 0, 0, 1, 2), INK(5)];

export const wickhoundBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const fur = streaks(1.2, 5, 0.2, 4);
  // far legs
  c.paint(blob(c, [[25, 38], [31, 40], [30, 48], [29, 54], [30, 61], [23, 61], [25, 53], [25, 46]]), COAT_FAR, { round: 3 });
  c.paint(blob(c, [[38, 37], [46, 38], [42, 46], [44, 52], [43, 61], [36, 61], [39, 54], [37, 47]]), COAT_FAR, { round: 3 });
  // tail: a long wick, burning at the tip
  c.paint(c.curve([49, 33 + b], [61, 33], [58, 16], 2.6, 1.3), COAT, { round: 2 });
  const k = t ? 1 : -1;
  flat(c, [[58 + k, 1], [61, 7], [62, 12], [58, 17], [54, 13], [55, 7]], col('red', 3));
  flat(c, [[58 + k, 5], [60, 10], [60, 13], [58, 16], [56, 13], [56, 9]], col('red', 4));
  flat(c, [[58, 9], [59, 13], [58, 16], [57, 13]], col('gold', 2));
  // deep chest, narrow waist
  c.paint(blob(c, [[19, 30 + b], [25, 25 + b], [38, 27 + b], [49, 28 + b], [54, 34 + b], [51, 41], [44, 41], [37, 47 + b], [26, 48 + b], [19, 41 + b]]), COAT, { round: 8, tex: fur });
  // the lantern: warm glass behind curved ribs, held by brass bands
  const glass = blob(c, [[25, 31 + b], [32, 29 + b], [40, 31 + b], [41, 38 + b], [37, 45 + b], [28, 45 + b], [24, 39 + b]]);
  c.flat(glass, col('red', 2));
  const glow = (r: number, color: number) => c.flat(Canvas.inter(c.ellipse(32, 39 + b, r, r * 1.05), glass), color);
  glow(7.6 + t * 0.6, col('red', 3)); glow(5.6 + t * 0.4, col('red', 4)); glow(3.4, col('gold', 2));
  flat(c, [[32, 33 + b], [34, 38 + b], [33, 42 + b], [31, 42 + b], [30, 38 + b]], INK(5));
  for (const x of [26, 30, 35, 39]) {
    const bow = (x - 32.5) * 0.28;
    stroke(c, [[x, 29 + b], [x + bow, 37 + b], [x - bow, 46 + b]], col('brown', 0));
    stroke(c, [[x - 1, 30 + b], [x - 1 + bow, 37 + b], [x - 1 - bow, 45 + b]], col('brown', x < 32 ? 3 : 2), glass);
  }
  c.paint(blob(c, [[24, 28 + b], [32, 26 + b], [41, 28 + b], [41, 30 + b], [32, 29 + b], [24, 31 + b]]), BRASS, { round: 2 });
  c.paint(blob(c, [[26, 44 + b], [32, 45 + b], [38, 43 + b], [37, 47 + b], [32, 48 + b], [27, 47 + b]]), BRASS, { round: 2 });
  // near hind leg: thigh, hock, paw
  c.paint(blob(c, [[43, 31 + b], [51, 30 + b], [56, 36], [54, 43], [54, 48], [57, 53], [56, 59], [50, 59], [51, 53], [47, 47], [42, 41]]), COAT, { round: 5, tex: fur });
  c.paint(blob(c, [[48, 58], [54, 57], [57, 60], [56, 62], [46, 62], [45, 60]]), COAT, { round: 2.5 });
  // near front leg
  c.paint(blob(c, [[17, 34 + b], [24, 35 + b], [25, 43], [22, 50], [22, 59], [17, 59], [17, 50], [15, 42]]), COAT, { round: 4, tex: fur, bias: 0.05 });
  c.paint(blob(c, [[16, 57], [21, 57], [23, 60], [22, 62], [12, 62], [12, 60]]), COAT, { round: 2.5, bias: 0.06 });
  for (const x of [14, 17, 48, 51]) c.set(x, 61, col('brown', 0));
  // neck, then a brass collar with a key ring
  c.paint(blob(c, [[14, 20 + b], [24, 16 + b], [28, 24 + b], [29, 33 + b], [22, 37 + b], [17, 33 + b]]), COAT, { round: 6, tex: fur });
  c.paint(blob(c, [[16, 28 + b], [22, 28 + b], [28, 24 + b], [29, 27 + b], [23, 32 + b], [17, 32 + b]]), BRASS, { round: 2 });
  c.paint(Canvas.sub(c.circle(19, 35 + b, 3), c.circle(19, 35 + b, 1.4)), BRASS, { round: 1.5 });
  // far ear, long head, pale muzzle
  c.paint(blob(c, [[13, 9 + b], [16, 5 + b], [19, 8 + b], [17, 13 + b]]), COAT_FAR, { round: 2 });
  c.paint(blob(c, [[12, 11 + b], [18, 8 + b], [25, 11 + b], [26, 18 + b], [21, 24 + b], [14, 25 + b], [7, 26 + b], [2, 25 + b], [2, 20 + b], [7, 17 + b]]), COAT, { round: 6, bias: 0.03 });
  c.paint(blob(c, [[2, 20 + b], [8, 18 + b], [13, 21 + b], [12, 25 + b], [4, 26 + b]]), tones('brown', 2, 3, 4, 5), { round: 3, line: false });
  c.fillRect(1, 19 + b, 4, 3, INK(0)); c.set(2, 19 + b, INK(3));
  stroke(c, [[4, 24 + b], [9, 24 + b], [14, 22 + b]], col('brown', 0));
  c.set(8, 25 + b, INK(5));
  // steady ember eye under a strong brow
  stamp(c, 10, 14 + b, ['.ooo.', 'owreo', 'oreeo', '.ooo.'], { o: INK(0), w: INK(5), r: col('red', 3), e: col('red', 4) });
  c.line(10, 13 + b, 14, 12 + b, col('brown', 5));
  // near ear, hanging
  c.paint(blob(c, [[18, 9 + b], [23, 8 + b], [28, 13 + b], [30, 21 + b], [28, 27 + b], [24, 25 + b], [22, 18 + b], [18, 14 + b]]), tones('brown', 0, 0, 1, 1, 2), { round: 4 });
  stroke(c, [[17, 10 + b], [18, 14 + b], [21, 18 + b], [23, 25 + b], [26, 27 + b]], col('brown', 0));
  c.outline({ lit: false });
  return c;
};

// ── Corkle: round seal pup with a cork on its head ──
const SEAL = tones('blue', 1, 2, 3, 3, 4, 5);
const SEAL_FAR = tones('blue', 0, 1, 2, 2, 3);
const BELLY = [col('blue', 3), ...tones('frost', 0, 0, 1), INK(5)];
const CORK = tones('brown', 1, 2, 3, 4, 4, 5);

export const corkleBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // tail flippers, flicking up
  c.paint(blob(c, [[48, 54], [53, 47], [58, 42 - b], [62, 43 - b], [60, 50], [54, 57]]), SEAL_FAR, { round: 3 });
  c.paint(blob(c, [[46, 55], [55, 51], [62, 52 - b], [63, 56], [56, 60], [48, 61]]), SEAL, { round: 3, bias: -0.1 });
  for (const p of [[[53, 54], [60, 54]], [[53, 57], [59, 57]]] as Pt[][]) stroke(c, p, col('blue', 1));
  // far flipper and plump body
  c.paint(blob(c, [[33, 52], [40, 53], [41, 59], [36, 62], [29, 61], [29, 57]]), SEAL_FAR, { round: 3 });
  c.paint(blob(c, [[17, 40 + b], [28, 32 + b], [40, 34 + b], [49, 42 + b], [53, 51], [49, 59], [38, 61], [24, 61], [16, 56], [14, 48 + b]]), SEAL, { round: 12, bias: -0.06 });
  c.paint(blob(c, [[17, 43 + b], [26, 42 + b], [32, 48 + b], [32, 56], [27, 60], [19, 58], [15, 51 + b]]), BELLY, { round: 7, line: false });
  // darker spots across the back, a wet shine
  for (const [x, y, r] of [[41, 40, 2], [46, 46, 1.6], [39, 46, 1.3], [44, 53, 1.8], [49, 52, 1.1]] as const) c.flat(c.ellipse(x, y + (y < 50 ? b : 0), r, r * 0.8), col('blue', 2));
  // head, cheeks and snout
  c.paint(blob(c, [[8, 30 + b], [12, 20 + b], [22, 15 + b], [33, 18 + b], [39, 27 + b], [37, 37 + b], [29, 43 + b], [17, 43 + b], [9, 38 + b]]), SEAL, { round: 11, bias: -0.05 });
  c.paint(blob(c, [[8, 33 + b], [13, 30 + b], [18, 32 + b], [23, 30 + b], [28, 34 + b], [25, 40 + b], [18, 42 + b], [11, 40 + b]]), BELLY, { round: 4, line: false });
  // nose, mouth, whiskers
  stamp(c, 14, 30 + b, ['.ooo.', 'owooo', '.ooo.', '..o..'], { o: INK(0), w: INK(4) });
  stroke(c, [[12, 36 + b], [14, 37 + b], [16, 36 + b], [18, 37 + b], [21, 36 + b]], col('blue', 1));
  c.fillRect(15, 38 + b, 3, 2, col('pink', 1)); c.set(15, 38 + b, col('pink', 2));
  for (const [x, y] of [[11, 33], [23, 34]] as const) c.set(x, y + b, col('blue', 2));
  c.line(3, 33 + b, 8, 35 + b, INK(5)); c.line(4, 39 + b, 8, 38 + b, INK(5));
  c.line(29, 36 + b, 34, 35 + b, INK(5)); c.line(28, 39 + b, 33, 40 + b, INK(5));
  // big dark eyes with sea light in them
  const key = { o: INK(0), w: INK(5), n: col('blue', 0), m: col('blue', 2), s: col('blue', 4) };
  stamp(c, 8, 23 + b, ['.ooo', 'owwo', 'owoo', 'onno', 'omso', '.oo.'], key);
  stamp(c, 23, 22 + b, ['.ooo.', 'owwoo', 'owwoo', 'oonno', 'onmmo', 'ommso', '.ooo.'], key);
  c.fillRect(30, 31 + b, 4, 2, col('pink', 2)); c.set(31, 32 + b, col('pink', 1)); c.set(33, 32 + b, col('pink', 1));
  c.set(10, 20 + b, col('blue', 2)); c.line(25, 19 + b, 27, 19 + b, col('blue', 2));
  // cork, tipped back, over a ring of water
  const lean = t ? -1 : 0;
  c.paint(c.ellipse(23, 17.5 + b, 9, 2.8), SEAL, { round: 2, bias: 0.1 });
  c.paint(c.poly([[15 + lean, 4], [30 + lean, 3], [29, 17 + b], [17, 18 + b]]), CORK, { round: 5, tex: streaks(0.3, 2, 0.3, 11, 2) });
  c.paint(c.ellipse(22.5 + lean, 4, 7.6, 2.8), tones('brown', 3, 4, 5, 5), { round: 2, grad: 0.2 });
  for (const [x, y] of [[18, 9], [24, 8], [21, 13], [27, 11], [25, 15], [19, 4], [25, 4]] as const) c.line(x + lean, y, x + 1 + lean, y, col('brown', 1));
  // near flipper, planted
  c.paint(blob(c, [[20, 46 + b], [27, 47 + b], [27, 54], [22, 60], [13, 62], [8, 61], [10, 57], [16, 53]]), SEAL, { round: 4 });
  for (const p of [[[11, 60], [15, 57]], [[15, 61], [19, 57]]] as Pt[][]) stroke(c, p, col('blue', 1));
  c.outline({ lit: false });
  // splashing drops
  const drop = (x: number, y: number) => { c.set(x, y, col('blue', 5)); c.fillRect(x - 1, y + 1, 3, 2, col('blue', 4)); c.set(x, y + 3, col('blue', 3)); };
  if (t) { drop(47, 26); drop(38, 12); } else { drop(45, 29); drop(37, 9); }
  return c;
};

// ── Dispatter: upright otter courier ──
const OTTER = tones('brown', 0, 1, 2, 2, 3, 4);
const OTTER_FAR = tones('brown', 0, 0, 1, 2, 2);
const BIB = [...tones('brown', 3, 4, 4, 5), INK(5)];
const CAP = tones('blue', 0, 1, 1, 2, 3, 4);
const KELP = tones('green', 0, 1, 1, 2, 3, 4);

export const dispatterBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const fur = streaks(1.35, 5, 0.2, 6);
  // thick rudder tail
  c.paint(blob(c, [[36, 48], [44, 53], [51, 52], [55, 45], [56, 37 - b], [60, 34 - b], [62, 42 - b], [60, 53], [52, 61], [42, 61], [35, 56]]), OTTER, { round: 5, tex: fur, bias: -0.06 });
  // legs and webbed feet
  c.paint(blob(c, [[34, 46], [42, 47], [44, 54], [42, 60], [36, 60], [33, 53]]), OTTER_FAR, { round: 4 });
  c.paint(blob(c, [[35, 58], [42, 57], [44, 60], [43, 62], [32, 62], [31, 60]]), OTTER_FAR, { round: 2.5 });
  c.paint(blob(c, [[21, 46], [31, 46], [32, 53], [29, 60], [22, 60], [19, 53]]), OTTER, { round: 5, tex: fur });
  c.paint(blob(c, [[21, 58], [28, 57], [30, 60], [29, 62], [16, 62], [15, 60]]), OTTER, { round: 2.5, bias: 0.05 });
  for (const x of [18, 21, 34, 37]) c.set(x, 61, col('brown', 0));
  // far arm, waving
  c.paint(blob(c, [[36, 29 + b], [42, 29 + b], [48, 26 + b], [51, 20], [54, 21], [53, 28 + b], [47, 34 + b], [39, 36 + b]]), OTTER_FAR, { round: 3 });
  // long body with a pale bib
  c.paint(blob(c, [[21, 28 + b], [30, 25 + b], [39, 28 + b], [43, 37 + b], [43, 48], [37, 54], [25, 54], [18, 48], [18, 37 + b]]), OTTER, { round: 9, tex: fur });
  c.paint(blob(c, [[21, 28 + b], [28, 28 + b], [32, 36 + b], [32, 46], [28, 52], [22, 50], [19, 42], [19, 34 + b]]), BIB, { round: 5, line: false, tex: streaks(1.4, 4, 0.18, 2) });
  // kelp strap and satchel, with letters sticking out
  for (const [o, g] of [[0, 1], [1, 3], [2, 2]] as const) stroke(c, [[23 + o, 28 + b], [31 + o, 36 + b], [39 + o, 44 + b]], col('green', g));
  c.paint(c.poly([[38, 35 + b], [45, 33 + b], [47, 43 + b], [39, 44 + b]]), [INK(3), INK(4), INK(5)], { round: 2 });
  c.paint(c.poly([[44, 36 + b], [50, 37 + b], [49, 44 + b], [44, 44 + b]]), tones('frost', 0, 0, 1), { round: 2 });
  c.fillRect(42, 36 + b, 2, 2, col('red', 2));
  c.paint(blob(c, [[34, 41 + b], [43, 39 + b], [52, 41 + b], [53, 49 + b], [50, 54 + b], [37, 54 + b], [33, 49 + b]]), KELP, { round: 4 });
  c.paint(blob(c, [[33, 40 + b], [43, 38 + b], [53, 40 + b], [52, 45 + b], [47, 48 + b], [43, 49 + b], [38, 48 + b], [34, 45 + b]]), KELP, { round: 3, bias: 0.12 });
  c.paint(c.rect(41, 46 + b, 4, 5), BRASS, { round: 1.5 });
  stroke(c, [[36, 51 + b], [40, 52 + b]], col('green', 1)); stroke(c, [[46, 52 + b], [50, 51 + b]], col('green', 1));
  // near ear and head
  c.paint(blob(c, [[13, 13 + b], [20, 8 + b], [31, 8 + b], [38, 14 + b], [38, 22 + b], [33, 28 + b], [23, 30 + b], [14, 27 + b], [11, 20 + b]]), OTTER, { round: 8, bias: 0.02, tex: streaks(0.5, 4, 0.12, 3) });
  c.paint(c.ellipse(36.5, 14 + b, 3, 3.2), OTTER, { round: 2 });
  c.fillRect(36, 13 + b, 2, 2, col('brown', 1));
  // cheeks, nose, chatty open mouth
  c.paint(blob(c, [[10, 21 + b], [15, 18 + b], [20, 20 + b], [27, 21 + b], [28, 26 + b], [22, 29 + b], [14, 28 + b], [10, 25 + b]]), BIB, { round: 4, line: false });
  stamp(c, 9, 19 + b, ['.ooo.', 'owooo', '.ooo.'], { o: INK(0), w: INK(4) });
  stroke(c, [[12, 23 + b], [15, 23 + b], [20, 24 + b], [24, 22 + b]], col('brown', 1));
  flat(c, [[14, 24 + b], [20, 25 + b], [18, 28 + b], [15, 28 + b]], col('red', 0)); c.fillRect(15, 27 + b, 3, 1, col('pink', 1)); c.set(15, 24 + b, INK(5));
  for (const [x, y] of [[21, 22], [23, 24]] as const) c.set(x, y + b, col('brown', 3));
  c.line(28, 24 + b, 33, 23 + b, INK(4)); c.line(28, 26 + b, 32, 27 + b, INK(4)); c.line(5, 25 + b, 9, 24 + b, INK(4));
  const key = { o: INK(0), w: INK(5), a: col('brown', 1), g: col('brown', 3) };
  stamp(c, 14, 13 + b, ['.oo', 'owo', 'woo', 'ogo', '.o.'], key);
  stamp(c, 23, 13 + b, ['.oo.', 'owwo', 'owoo', 'oago', '.oo.'], key);
  // courier cap with a brass badge
  c.paint(blob(c, [[14, 9 + b], [16, 3 + b], [25, 1 + b], [34, 3 + b], [36, 9 + b], [30, 11 + b], [21, 11 + b]]), CAP, { round: 5 });
  c.paint(blob(c, [[7, 11 + b], [13, 8 + b], [24, 9 + b], [27, 11 + b], [20, 13 + b], [11, 13 + b]]), tones('blue', 0, 0, 1, 2), { round: 2 });
  stroke(c, [[17, 8 + b], [26, 9 + b], [35, 8 + b]], col('gold', 1));
  c.fillRect(21, 4 + b, 4, 3, col('gold', 1)); c.fillRect(21, 4 + b, 2, 1, col('gold', 2)); c.set(24, 6 + b, col('gold', 0));
  // near arm holding out a sealed letter
  c.paint(c.poly([[2, 32 + b], [15, 30 + b], [16, 39 + b], [3, 41 + b]]), [col('frost', 0), INK(4), INK(5), INK(5)], { round: 2 });
  c.line(3, 33 + b, 9, 37 + b, col('slate', 2)); c.line(9, 37 + b, 15, 31 + b, col('slate', 2));
  c.paint(c.circle(9.5, 37 + b, 2), tones('red', 0, 2, 3), { round: 1.5, line: false });
  c.paint(blob(c, [[21, 30 + b], [26, 32 + b], [26, 37 + b], [20, 40 + b], [14, 39 + b], [13, 35 + b], [17, 34 + b]]), OTTER, { round: 3, bias: 0.05 });
  c.set(14, 36 + b, col('brown', 1)); c.set(14, 38 + b, col('brown', 1));
  c.outline({ lit: false });
  return c;
};

// ── Pressprig: hedgehog with pressed-leaf quills ──
const HOG = tones('brown', 1, 2, 3, 4, 4, 5);
const LEAVES = [tones('green', 0, 1, 2, 3, 4), tones('green', 1, 2, 3, 4, 5), tones('green', 0, 1, 1, 2, 3), [col('brown', 1), ...tones('gold', 0, 0, 1, 2)], [col('red', 0), ...tones('red', 1, 2, 3, 4)]];

/** One pressed leaf from its stem (x, y), pointing along an angle, with a centre vein. */
function leaf(c: Canvas, x: number, y: number, angle: number, len: number, kind: number): void {
  const [ca, sa] = [Math.cos(angle), Math.sin(angle)];
  const at = (u: number, v: number): Pt => [x + ca * u - sa * v, y + sa * u + ca * v];
  const w = len * 0.27;
  const m = c.poly([at(0, 0), ...smoothLeaf(len, w).map(([u, v]) => at(u, v))]);
  const ids = LEAVES[kind];
  c.paint(m, ids, { round: 3 });
  const tip = at(len * 0.75, 0);
  c.line(x, y, tip[0], tip[1], ids[1]);
}
const smoothLeaf = (len: number, w: number): Pt[] => [[len * 0.2, -w * 0.75], [len * 0.5, -w], [len * 0.8, -w * 0.6], [len, 0], [len * 0.8, w * 0.6], [len * 0.5, w], [len * 0.2, w * 0.75]];

export const pressprigBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // bookmark ribbon tail
  c.paint(blob(c, [[49, 44 + b], [56, 42 + b], [61, 47], [60, 55], [62, 62], [58, 60], [55, 62], [55, 54], [54, 49], [50, 49 + b]]), tones('red', 0, 1, 2, 2, 3), { round: 3 });
  stroke(c, [[57, 46], [58, 53], [58, 59]], col('red', 3));
  // hind foot
  c.paint(blob(c, [[40, 56], [48, 56], [50, 60], [48, 62], [38, 62], [37, 59]]), tones('brown', 0, 1, 2, 3), { round: 3 });
  c.paint(blob(c, [[20, 40 + b], [32, 34 + b], [45, 37 + b], [53, 46 + b], [52, 56], [44, 60], [26, 60], [19, 52]]), LEAVES[2], { round: 9 });
  // three rows of leaves, back to front; they rustle with the idle
  const sway = t ? 0.05 : -0.03;
  const row = (cx: number, cy: number, from: number, to: number, n: number, len: number, kinds: number[]) => {
    for (let i = 0; i < n; i++) leaf(c, cx + (i - n / 2) * 1.6, cy + b, from + ((to - from) * i) / (n - 1) + sway * (i % 2 ? 1 : -1), len + (i % 2) * 2, kinds[i % kinds.length]);
  };
  row(37, 41, -2.5, -0.1, 7, 22, [0, 2, 3, 0, 2, 4, 0]);
  row(37, 47, -2.35, 0.1, 6, 18, [1, 0, 2, 3, 1, 0]);
  row(37, 53, -2.2, 0.12, 5, 14, [0, 1, 4, 0, 1]);
  // one pressed flower among them
  for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]] as const) c.fillRect(33 + dx, 33 + dy + b, 2, 2, col('pink', dy > 0 ? 1 : 2));
  c.fillRect(33, 33 + b, 2, 2, col('gold', 2));
  // face: round cheeks, long soft snout, little ear
  c.paint(blob(c, [[13, 38 + b], [21, 35 + b], [29, 39 + b], [32, 47 + b], [30, 55], [22, 59], [13, 57 + b], [6, 53 + b], [4, 49 + b], [9, 45 + b]]), HOG, { round: 8, bias: -0.02, tex: streaks(0.4, 4, 0.12, 5) });
  c.paint(blob(c, [[4, 48 + b], [9, 46 + b], [15, 49 + b], [16, 54 + b], [11, 56 + b], [5, 53 + b]]), tones('brown', 3, 4, 5, 5), { round: 3, line: false });
  c.paint(blob(c, [[24, 38 + b], [28, 35 + b], [32, 39 + b], [30, 44 + b], [26, 43 + b]]), HOG, { round: 2.5 });
  c.fillRect(28, 39 + b, 2, 3, col('pink', 1));
  stamp(c, 2, 46 + b, ['.oo.', 'owoo', 'oooo', '.oo.'], { o: INK(0), w: INK(4) });
  stroke(c, [[6, 53 + b], [10, 54 + b], [14, 51 + b]], col('brown', 1));
  const key = { o: INK(0), w: INK(5), g: col('green', 2), l: col('green', 4) };
  stamp(c, 10, 41 + b, ['.oo', 'owo', 'woo', 'ogo', '.o.'], key);
  stamp(c, 18, 40 + b, ['.ooo.', 'owwoo', 'owooo', 'ooggo', 'ogglo', '.ooo.'], key);
  c.fillRect(23, 48 + b, 4, 2, col('pink', 2)); c.set(24, 49 + b, col('pink', 1)); c.set(26, 49 + b, col('pink', 1));
  // fringe of small leaves over the brow
  leaf(c, 27, 38 + b, -2.75, 9, 1); leaf(c, 25, 37 + b, -2.1, 10, 0); leaf(c, 28, 37 + b, -1.5, 9, 3);
  // front feet
  c.paint(blob(c, [[13, 57], [20, 56], [23, 60], [21, 62], [11, 62], [10, 60]]), HOG, { round: 2.5, bias: -0.04 });
  c.paint(blob(c, [[26, 57], [32, 56], [35, 60], [33, 62], [24, 62], [23, 60]]), HOG, { round: 2.5, bias: -0.12 });
  for (const x of [13, 16, 26, 29]) c.set(x, 61, col('brown', 1));
  c.outline({ lit: false });
  return c;
};

// ── Thornquill: wiry porcupine-fox with quill pens on its back ──
const FOX = tones('green', 0, 1, 2, 2, 3, 4);
const FOX_FAR = tones('green', 0, 0, 1, 1, 2);
const CREAM = [...tones('brown', 3, 4, 5, 5), INK(5)];

/** A feather pen from its ink-dipped tip outward: dark shaft, notched vane. */
function pen(c: Canvas, x0: number, y0: number, x1: number, y1: number, ids: number[]): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const [ux, uy] = [(x1 - x0) / len, (y1 - y0) / len];
  const at = (u: number, v: number): Pt => [x0 + ux * u - uy * v, y0 + uy * u + ux * v];
  c.paint(c.poly([at(len * 0.2, -1.6), at(len * 0.6, -2.8), at(len * 0.9, -1.8), at(len, 0), at(len * 0.85, 2), at(len * 0.6, 2.4), at(len * 0.55, 1.2), at(len * 0.45, 2.2), at(len * 0.2, 1.6)]), ids, { round: 2, grad: 0.15 });
  c.line(x0, y0, at(len * 0.9, 0)[0], at(len * 0.9, 0)[1], col('brown', 2));
  // ink on the sharp end
  const [a, z] = [at(len - 2, 0), at(len + 2, 0)];
  c.line(a[0], a[1], z[0], z[1], INK(1));
}

export const thornquillBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const fur = streaks(1.1, 4, 0.24, 8);
  // far legs
  c.paint(blob(c, [[25, 42], [31, 43], [29, 50], [29, 60], [24, 60], [25, 51]]), FOX_FAR, { round: 2.5 });
  c.paint(blob(c, [[37, 41], [44, 42], [41, 48], [43, 53], [42, 60], [37, 60], [38, 54], [36, 48]]), FOX_FAR, { round: 2.5 });
  // brush tail made of leaves
  c.paint(blob(c, [[45, 38 + b], [51, 42], [55, 39], [55, 32 - b], [60, 26 - b], [63, 33 - b], [62, 42], [57, 49], [50, 49], [45, 45]]), FOX, { round: 5, bias: 0.04, tex: streaks(-1, 4, 0.5, 4) });
  c.paint(blob(c, [[55, 32 - b], [60, 25 - b], [63, 33 - b], [61, 37 - b], [58, 35 - b]]), CREAM, { round: 3, line: false });
  // two fans of quill pens
  const far: number[][] = [[26, 34, 27, 5], [31, 34, 38, 3], [36, 34, 47, 7], [41, 35, 55, 14], [44, 36, 60, 21]];
  far.forEach(([x0, y0, x1, y1], i) => pen(c, x0, y0 + b, x1, y1 + (i % 2 ? t : 0), tones('brown', 1, 2, 3, 4)));
  // body and pale belly
  c.paint(blob(c, [[21, 33 + b], [30, 31 + b], [42, 32 + b], [50, 37 + b], [49, 44], [41, 45], [31, 47 + b], [23, 46 + b], [19, 40 + b]]), FOX, { round: 7, tex: fur });
  const near: number[][] = [[28, 38, 32, 12], [33, 38, 43, 14], [38, 38, 51, 21], [42, 39, 56, 28]];
  near.forEach(([x0, y0, x1, y1], i) => pen(c, x0, y0 + b, x1, y1 + (i % 2 ? 0 : t), CREAM));
  c.paint(blob(c, [[24, 36 + b], [34, 35 + b], [46, 38 + b], [49, 42], [41, 45], [31, 46 + b], [24, 44 + b]]), FOX, { round: 5, tex: fur, line: false });
  c.paint(blob(c, [[25, 44 + b], [34, 43 + b], [42, 43], [36, 47 + b], [28, 48 + b]]), CREAM, { round: 2, line: false });
  // near legs with ink-black socks
  c.paint(blob(c, [[43, 37 + b], [49, 36 + b], [53, 41], [50, 47], [49, 50], [52, 55], [51, 61], [46, 61], [47, 55], [43, 50], [41, 44]]), FOX, { round: 4, tex: fur });
  c.paint(blob(c, [[17, 39 + b], [24, 40 + b], [24, 47], [21, 53], [21, 61], [16, 61], [17, 52], [16, 46]]), FOX, { round: 3.5, tex: fur });
  const SOCK = [INK(0), INK(1), INK(1), INK(2), INK(3)];
  c.paint(blob(c, [[17, 53], [21, 53], [22, 60], [21, 62], [13, 62], [13, 60], [16, 58]]), SOCK, { round: 2.5, line: false });
  c.paint(blob(c, [[48, 54], [52, 55], [52, 62], [43, 62], [43, 60], [47, 58]]), SOCK, { round: 2.5, line: false });
  // chest ruff of leaves, then the neck
  c.paint(blob(c, [[14, 25 + b], [24, 22 + b], [29, 30 + b], [28, 38 + b], [21, 41 + b], [16, 36 + b]]), FOX, { round: 6, tex: fur });
  c.paint(blob(c, [[13, 31 + b], [19, 32 + b], [23, 36 + b], [22, 41 + b], [19, 46 + b], [17, 42 + b], [13, 41 + b], [13, 36 + b]]), CREAM, { round: 4, tex: streaks(1.3, 4, 0.4, 3) });
  // far ear, sharp head, near ear
  c.paint(c.poly([[11, 17 + b], [11, 5 + b], [17, 14 + b]]), FOX_FAR, { round: 2 });
  c.paint(blob(c, [[9, 18 + b], [15, 13 + b], [23, 15 + b], [28, 21 + b], [28, 28 + b], [21, 31 + b], [13, 32 + b], [7, 31 + b], [1, 29 + b], [1, 26 + b], [6, 23 + b]]), FOX, { round: 6, bias: 0.05, tex: streaks(0.3, 4, 0.14, 2) });
  c.paint(blob(c, [[1, 27 + b], [8, 25 + b], [14, 27 + b], [21, 26 + b], [27, 28 + b], [21, 32 + b], [12, 32 + b], [4, 30 + b]]), CREAM, { round: 3, line: false });
  c.paint(c.poly([[17, 16 + b], [21, 2 + b], [27, 19 + b]]), FOX, { round: 3 });
  c.paint(c.poly([[20, 15 + b], [21, 7 + b], [24, 17 + b]]), tones('pink', 0, 0, 1), { round: 2, line: false });
  c.line(21, 3 + b, 21, 5 + b, INK(1));
  c.fillRect(0, 25 + b, 3, 3, INK(0)); c.set(1, 25 + b, INK(3));
  stroke(c, [[3, 30 + b], [9, 30 + b], [13, 28 + b]], col('brown', 1));
  // stern eye behind round brass spectacles
  c.fillRect(11, 20 + b, 6, 5, col('frost', 1));
  stamp(c, 12, 21 + b, ['oooo', 'wgoo', '.oo.'], { o: INK(0), w: INK(5), g: col('green', 4) });
  const rim = Canvas.sub(c.circle(14, 22.5 + b, 4.4), c.circle(14, 22.5 + b, 3.3));
  c.flat(rim, col('gold', 1)); c.set(11, 20 + b, col('gold', 2)); c.set(12, 19 + b, col('gold', 2));
  c.line(18, 22 + b, 23, 20 + b, col('gold', 0));
  c.line(7, 21 + b, 9, 22 + b, col('gold', 1));
  stroke(c, [[11, 17 + b], [16, 16 + b]], col('green', 0));
  c.outline({ lit: false });
  return c;
};
