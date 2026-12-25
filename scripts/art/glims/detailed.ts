// Detailed 64x64 battle art. Overworld sprites stay in the older files.
import { Canvas, col, INK, type Mask, type Pt } from '../canvas';
import { blob, stamp, streaks, stroke, tint, tones } from '../detail';
import type { GlimArt } from './types';

const WAX = [...tones('brown', 1, 2, 3, 4, 5), INK(5)];
const FACE = tones('brown', 1, 2, 3, 4, 4, 5, 5);
const WAX_FAR = tones('brown', 1, 2, 3, 3, 4);
const ICING = [...tones('purple', 1), ...tones('pink', 0, 1, 1, 2), INK(5)];

/** Candle stripes that curve round the body. */
function wrapStripes(c: Canvas, m: Mask, cx: number, cy: number): void {
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!m.d[y * m.w + x]) continue;
    const bend = ((x - cx) ** 2) / 26;
    const k = (((x * 0.7 + y - cy + bend) % 9) + 9) % 9;
    if (k < 3) c.set(x, y, col('pink', (x - cx) * 0.8 + y - cy > 5 ? 0 : k < 1 && x < cx ? 2 : 1));
  }
}

// Cindle — a wax pup with a lit wick on its head (birthday candle memory).
export const cindleBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // drip tail, curling up
  c.paint(blob(c, [[42, 54], [50, 54], [56, 49], [58, 42 - b], [56, 36 - b], [59, 35 - b], [62, 41 - b], [61, 50], [55, 58], [44, 60]]), WAX, { round: 4, bias: -0.08 });
  c.paint(c.circle(57, 36 - b, 2.8), WAX, { round: 3, line: false });
  // far hind foot and far front leg
  c.paint(blob(c, [[40, 55], [49, 55], [51, 59], [48, 62], [39, 62]]), WAX_FAR, { round: 3 });
  c.paint(blob(c, [[31, 44 + b], [37, 44 + b], [37, 56], [36, 61], [29, 61], [30, 55]]), WAX_FAR, { round: 3, bias: -0.1 });
  // sitting body with candle stripes
  const body = blob(c, [[25, 39 + b], [33, 36 + b], [42, 39 + b], [48, 47 + b], [48, 56], [42, 61], [30, 60], [24, 54], [22, 46 + b]]);
  c.paint(body, FACE, { round: 10 });
  wrapStripes(c, body, 33, 46 + b);
  // haunch, then the near front leg and paws
  c.paint(blob(c, [[36, 51], [41, 46], [47, 48], [49, 54], [46, 60], [38, 61], [35, 57]]), WAX, { round: 6, bias: -0.04 });
  c.paint(blob(c, [[33, 58], [41, 57], [44, 60], [42, 62], [33, 62], [31, 60]]), WAX, { round: 3 });
  c.paint(blob(c, [[21, 42 + b], [29, 42 + b], [29, 52], [29, 58], [28, 62], [19, 62], [18, 59], [21, 55]]), WAX, { round: 4, bias: 0.02 });
  for (const x of [21, 24, 35, 38]) c.line(x, 60, x, 61, col('brown', 2));
  // far ear
  c.paint(blob(c, [[13, 17 + b], [8, 19 + b], [4, 27 + b], [4, 35 + b], [8, 38 + b], [12, 33 + b], [15, 25 + b]]), WAX_FAR, { round: 4 });
  // head with a soft muzzle
  c.paint(blob(c, [[11, 24 + b], [15, 16 + b], [24, 13 + b], [34, 16 + b], [39, 24 + b], [38, 33 + b], [32, 39 + b], [22, 41 + b], [13, 38 + b], [10, 32 + b]]), FACE, { round: 9, grad: 0.2, bias: 0.02 });
  c.paint(blob(c, [[8, 32 + b], [13, 28 + b], [20, 30 + b], [22, 35 + b], [18, 40 + b], [11, 39 + b]]), WAX, { round: 5, bias: 0.02, line: false });
  stroke(c, [[21, 32 + b], [22, 36 + b], [19, 39 + b]], col('brown', 4));
  // nose, smile and tongue
  c.paint(blob(c, [[8, 30 + b], [13, 30 + b], [13, 33 + b], [10, 35 + b], [8, 33 + b]]), [INK(0), INK(1), INK(1), INK(2)], { round: 2, line: false });
  c.set(9, 31 + b, INK(4));
  c.line(11, 35 + b, 11, 36 + b, col('brown', 1));
  stroke(c, [[11, 37 + b], [15, 38 + b], [19, 35 + b]], col('brown', 1));
  c.fillRect(12, 38 + b, 3, 2, col('pink', 1)); c.set(13, 38 + b, col('pink', 2));
  // big wet eyes that hold a reflection of the flame
  const eyeKey = { o: INK(0), b: col('brown', 1), r: col('brown', 2), g: col('gold', 1), w: INK(5), l: col('brown', 3) };
  stamp(c, 12, 22 + b, ['.oo.', 'owwo', 'owoo', 'oobo', 'orgo', '.oo.'], eyeKey);
  stamp(c, 23, 21 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooobo', 'obrgo', 'orggo', '.ooo.'], eyeKey);
  c.line(12, 19 + b, 14, 19 + b, col('brown', 3)); c.line(24, 18 + b, 27, 18 + b, col('brown', 3));
  c.fillRect(29, 31 + b, 4, 2, col('pink', 2)); c.set(30, 32 + b, col('pink', 1)); c.set(32, 32 + b, col('pink', 1));
  // near ear: a long soft fold with a wax drop at the tip
  c.paint(blob(c, [[33, 17 + b], [39, 18 + b], [45, 26 + b], [46, 36 + b], [43, 41 + b], [38, 39 + b], [36, 31 + b], [33, 24 + b]]), FACE, { round: 5, bias: -0.08 });
  stroke(c, [[37, 21 + b], [41, 28 + b], [41, 36 + b]], col('brown', 3));
  // melted icing cap: runs down in drips of different lengths
  const drips = [[14, 20, 2], [19, 24, 2], [24, 18, 1.6], [29, 22, 2.2], [34, 27, 2.2], [38, 21, 1.6]].map(([x, y, r]) => c.capsule(x, 15 + b, x, y + b, r + 0.4, r));
  c.paint(Canvas.union(blob(c, [[13, 18 + b], [15, 13 + b], [21, 10 + b], [29, 10 + b], [36, 13 + b], [39, 18 + b], [32, 19 + b], [22, 18 + b]]), ...drips), ICING, { round: 4, bias: -0.02 });
  for (const [x, y] of [[18, 13], [19, 12], [18, 21], [33, 23], [28, 19]] as const) c.set(x, y + b, INK(5));
  // wick and layered flame, leaning with the idle
  stroke(c, [[25, 13 + b], [26, 10 + b], [25, 8 + b]], INK(0));
  const k = t ? -1 : 1;
  const flame = (pts: Pt[], color: number) => c.flat(blob(c, pts), color);
  flame([[25 + k, 0], [29, 4], [30, 8], [27, 11], [23, 11], [20, 8], [22, 4]], col('red', 3));
  flame([[25 + k, 2], [28, 6], [28, 9], [25, 11], [22, 9], [23, 6]], col('red', 4));
  flame([[25, 5], [27, 8], [25, 11], [23, 8]], col('gold', 2));
  c.fillRect(25, 8, 1, 3, INK(5)); c.set(25, 11, INK(0));
  if (t) c.set(31, 3, col('red', 4)); else c.set(20, 2, col('red', 4));
  c.outline({ lit: false });
  return c;
};

const BARK = tones('brown', 0, 1, 2, 2, 3, 4);
const BARK_FAR = tones('brown', 0, 1, 1, 2, 2);
const MOSS = tones('green', 0, 1, 2, 3, 3, 4);
const ANTLER = tones('brown', 1, 2, 3, 4, 5);
const FLIES: Pt[][] = [[[34, 37], [40, 34], [46, 38], [41, 40]], [[36, 35], [42, 39], [47, 36], [37, 40]]];

// Hollowstag — a deer whose body is a hollow log full of fireflies.
export const hollowstagBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const leg = (pts: Pt[], far: boolean) => {
    c.paint(blob(c, pts), far ? BARK_FAR : BARK, { round: 2.5, tex: streaks(1.5, 5, 0.2, 3), bias: far ? -0.1 : 0 });
    const [x, y] = pts[Math.floor(pts.length / 2)];
    c.paint(c.poly([[x - 4, y - 2], [x + 1, y - 2], [x + 1, y + 2], [x - 5, y + 2]]), [INK(0), INK(1), INK(2)], { round: 2 });
  };
  // far legs: one front leg lifted
  leg([[22, 38], [28, 42], [24, 47], [18, 49], [19, 55], [15, 56], [13, 48], [18, 44]], true);
  leg([[46, 41], [52, 42], [52, 49], [51, 54], [51, 61], [48, 61], [47, 54], [48, 49]], true);
  // leafy stub of a tail
  c.paint(blob(c, [[55, 32], [59, 27 + b], [63, 26 + b], [62, 33 + b], [58, 38]]), MOSS, { round: 3 });
  // the log: bark outside, rings on the rim of the opening
  const log = blob(c, [[24, 32], [32, 29], [48, 28], [57, 31], [60, 38], [57, 45], [48, 47], [32, 47], [24, 43]]);
  c.paint(log, BARK, { round: 9, tex: streaks(0.04, 9, 0.45, 9) });
  c.paint(c.ellipse(41, 37.5, 12, 6.8), tones('brown', 2, 3, 4, 5), { round: 2, line: false });
  c.flat(c.ellipse(41, 37.5, 10.4, 5.4), col('brown', 1));
  c.flat(c.ellipse(41.5, 38, 9.4, 4.4), col('purple', 0));
  // firefly light spilling along the floor of the hollow
  c.flat(Canvas.inter(c.ellipse(41.5, 38, 9.4, 4.4), c.ellipse(41, 43, 8, 3)), col('brown', 2));
  c.flat(Canvas.inter(c.ellipse(41.5, 38, 9.4, 4.4), c.ellipse(41, 43.4, 6, 2)), col('gold', 0));
  // near legs with knees and split hooves
  leg([[24, 40], [32, 41], [31, 48], [28, 52], [27, 61], [23, 61], [24, 52], [23, 46]], false);
  leg([[51, 38], [59, 38], [60, 45], [56, 50], [58, 54], [57, 61], [53, 61], [54, 54], [52, 50], [50, 45]], false);
  // neck and mossy ruff
  c.paint(blob(c, [[18, 22 + b], [27, 18 + b], [32, 25 + b], [36, 32], [33, 41], [25, 43], [21, 36], [20, 29 + b]]), BARK, { round: 7, tex: streaks(1.1, 7, 0.28, 5) });
  c.paint(blob(c, [[19, 30 + b], [24, 33], [33, 30], [37, 33], [34, 38], [31, 43], [27, 47], [24, 43], [20, 38]]), MOSS, { round: 5, tex: streaks(1.3, 3, 0.5, 8) });
  // moss saddle hanging over the back
  const hang = [[35, 33], [40, 31], [45, 32], [50, 34], [55, 33]].map(([x, y]) => c.capsule(x, 29, x, y, 1.8, 1));
  c.paint(Canvas.union(blob(c, [[31, 29], [36, 26], [44, 25], [53, 27], [58, 31], [48, 31], [38, 31]]), ...hang), MOSS, { round: 3, tex: streaks(0.6, 3, 0.45, 6) });
  for (const [x, y] of [[43, 24], [51, 26]] as const) { c.set(x, y, INK(5)); c.set(x - 1, y + 1, INK(5)); c.set(x + 1, y + 1, INK(5)); c.set(x, y + 1, col('gold', 1)); }
  // far antler, ear, head
  const branch = (parts: number[][], ids: number[]) => c.paint(Canvas.union(...parts.map(([x0, y0, x1, y1, r]) => c.capsule(x0, y0 + b, x1, y1 + b, r, r * 0.6))), ids, { round: 2, grad: 0.2 });
  branch([[24, 14, 31, 9, 1.5], [31, 9, 38, 5, 1.3], [38, 5, 41, 0, 1], [31, 9, 31, 2, 1], [36, 7, 43, 8, 1]], tones('brown', 1, 1, 2, 3));
  c.paint(blob(c, [[23, 17 + b], [28, 13 + b], [34, 13 + b], [31, 18 + b], [26, 20 + b]]), BARK, { round: 2 });
  c.line(27, 17 + b, 31, 15 + b, col('pink', 0));
  c.paint(blob(c, [[17, 13 + b], [23, 13 + b], [27, 18 + b], [25, 25 + b], [18, 27 + b], [11, 28 + b], [5, 28 + b], [4, 24 + b], [9, 21 + b], [13, 16 + b]]), tones('brown', 1, 2, 3, 3, 4, 5), { round: 6, bias: -0.04, tex: streaks(2.6, 5, 0.14, 2) });
  // pale muzzle, nose, mouth, cheek
  c.paint(blob(c, [[4, 24 + b], [9, 23 + b], [12, 26 + b], [10, 28 + b], [5, 28 + b]]), tones('brown', 3, 4, 5, 5), { round: 2, line: false });
  c.fillRect(4, 23 + b, 3, 2, INK(0)); c.set(4, 23 + b, INK(3));
  c.line(6, 27 + b, 11, 26 + b, col('brown', 1));
  stroke(c, [[21, 19 + b], [23, 22 + b], [20, 25 + b]], col('brown', 2));
  // calm eye with a gold iris
  stamp(c, 13, 18 + b, ['.ooo', 'owgo', 'oggo', '.oo.'], { o: INK(0), w: INK(5), g: col('gold', 1) });
  c.line(13, 16 + b, 17, 16 + b, col('brown', 2));
  // near antler: living wood that still grows leaves
  branch([[20, 13, 16, 8, 1.7], [16, 8, 17, 3, 1.4], [17, 3, 21, 0, 1], [16, 8, 9, 6, 1.3], [9, 6, 6, 1, 1], [12, 7, 6, 10, 0.9]], ANTLER);
  const leaves: Pt[] = [[41, 2], [44, 9], [31, 2], [22, 2], [6, 2], [5, 11], [13, 4]];
  for (const [x, y] of leaves) {
    c.paint(c.ellipse(x, y + b, 2.7, 1.7, -0.5), tones('green', 2, 3, 4, 5), { round: 1.5, line: false });
    c.set(x, y + b, col('green', 2));
  }
  tint(c, Canvas.inter(c.rect(24, 45, 10, 3), log), -1);
  c.outline({ lit: false });
  // fireflies go over everything, each with a warm halo
  const fly = (x: number, y: number) => {
    for (const [dx, dy] of [[-1, 0], [2, 0], [0, -1], [1, 2]] as const) c.set(x + dx, y + dy, col('gold', 0));
    c.fillRect(x, y, 2, 2, col('gold', 2)); c.set(x, y, INK(5));
  };
  for (const [x, y] of FLIES[t]) fly(x, y);
  for (const [x, y] of t ? [[52, 18], [34, 21]] as const : [[54, 15], [35, 19]] as const) fly(x, y);
  return c;
};
