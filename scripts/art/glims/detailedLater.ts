// Detailed 64x64 battle art for the Glims of Cindermouth and the Drowned Market, and later evolutions.
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, flat, IRON, IRON_LIT, SNOW, stamp, streaks, stroke, tones } from '../detail';
import { PLANK, PLANK_SIDE, SHELL } from './detailedWild';
import type { GlimArt } from './types';

const line2 = (c: Canvas, pts: Pt[][], color: number): void => pts.forEach((p) => stroke(c, p, color));

// ── Bellowtoad: boastful toad with a forge bellows for a throat ──
export const bellowtoadBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const puff = t ? 2 : 0;
  const rough = streaks(0.6, 3, 0.2, 5);
  // chimney vents along the spine
  for (const [x, y] of [[59, 38], [54, 27], [46, 18]] as const) {
    c.paint(c.capsule(x - 5, y + 4, x, y - 2, 4, 3), IRON_LIT, { round: 3, bias: -0.12 });
    c.flat(c.ellipse(x + 0.5, y - 3, 2.6, 1.6), col('red', 0)); c.flat(c.ellipse(x + 0.5, y - 3, 1.8, 1), col('red', t ? 4 : 3));
  }
  // broad back and haunch
  c.paint(blob(c, [[24, 20], [40, 17], [51, 25], [59, 38], [61, 52], [54, 60], [32, 60], [24, 44]]), IRON, { round: 12, bias: 0.04, tex: rough });
  c.paint(blob(c, [[41, 46], [51, 42], [61, 49], [61, 58], [52, 61], [42, 58]]), IRON, { round: 7, bias: 0.1, tex: rough });
  c.paint(blob(c, [[41, 59], [51, 57], [61, 59], [62, 62], [37, 62], [37, 60]]), IRON, { round: 2.5, bias: 0.1 });
  // bellows: glowing gaps, leather folds, wooden boards at both ends
  c.flat(blob(c, [[11, 31], [38, 31], [42 + puff, 42], [38, 54], [13, 54], [7 - puff, 42]]), col('red', 2));
  for (let i = 0; i < 4; i++) {
    const y = 35.5 + i * 5.3;
    const rx = 13 + Math.sin(((i + 0.7) / 4) * Math.PI) * (4 + puff);
    c.flat(c.ellipse(24.5, y + 3, rx - 1.5, 1.8), col('red', t ? 4 : 3));
    c.paint(c.ellipse(24.5, y, rx, 2.7), tones('brown', 0, 1, 2, 3, 4), { round: 2.6, grad: 0.4, line: false });
    for (const k of [-0.6, -0.1, 0.4]) c.line(24.5 + k * rx, y - 1.5, 24.5 + k * rx * 0.9, y + 1.5, col('brown', 1));
    for (const d of [-1, 1]) c.fillRect(24 + d * (rx - 3), y - 1, 2, 2, col('gold', 2));
  }
  c.paint(blob(c, [[9, 54], [24, 56], [40, 53], [40, 57], [25, 60], [10, 58]]), PLANK, { round: 2, tex: streaks(0, 6, 0.24, 3) });
  // wide head with a smug, glowing grin
  c.paint(blob(c, [[5, 24], [10, 16], [24, 12], [39, 14], [47, 22], [44, 30], [32, 34], [16, 34], [7, 30]]), IRON, { round: 9, bias: 0.1, tex: rough });
  const grin: Pt[] = [[8, 25], [16, 29], [27, 30], [37, 27], [43, 21]];
  for (const [d, k] of [[-1, 0], [2, 0]] as const) stroke(c, grin.map(([x, y]): Pt => [x, y + d]), INK(k));
  stroke(c, grin, col('red', 4)); stroke(c, grin.map(([x, y]): Pt => [x, y + 1]), col('red', 3));
  for (const [x, y] of [[13, 27], [18, 29], [23, 30], [28, 30], [33, 28], [38, 26]] as const) c.fillRect(x, y, 1, 3, col('red', 1));
  c.set(15, 21, INK(0)); c.set(20, 21, INK(0));
  // eye domes, brows raised in pride
  for (const [x, y] of [[34, 11], [17, 12]] as const) {
    c.paint(c.ellipse(x, y, 6.8, 6.6), IRON, { round: 5, bias: 0.12 });
    c.flat(c.ellipse(x - 0.8, y + 0.6, 4.6, 3.8), INK(0)); c.flat(c.ellipse(x - 0.8, y + 0.6, 3.7, 2.9), col('gold', 1)); c.flat(c.ellipse(x - 0.8, y + 1.4, 2.9, 1.8), col('gold', 2));
    c.fillRect(x - 4, y, 5, 2, INK(0)); c.set(x - 3, y - 2, INK(5)); c.set(x - 3, y - 1, INK(5));
    stroke(c, [[x - 6, y - 1], [x - 1, y - 4], [x + 5, y - 2]], col('slate', 0));
  }
  // brass nozzle, puffing sparks
  c.paint(c.capsule(12, 28, 4, 30, 3.4, 2.4), BRASS, { round: 3 });
  c.fillRect(1, 28, 2, 4, col('red', t ? 4 : 1));
  // rivets on the shoulder
  for (const [x, y] of [[49, 32], [54, 37], [48, 39]] as const) { c.fillRect(x, y, 3, 3, INK(3)); c.fillRect(x, y, 2, 2, INK(5)); c.line(x, y + 3, x + 3, y + 3, col('slate', 0)); }
  // near arm, fist on the ground
  c.paint(blob(c, [[37, 38], [45, 37], [46, 45], [40, 54], [31, 60], [24, 59], [27, 53], [35, 48]]), IRON, { round: 4, bias: 0.14, tex: rough });
  c.paint(blob(c, [[20, 58], [28, 56], [34, 59], [33, 62], [16, 62], [16, 60]]), IRON, { round: 2.5, bias: 0.14 });
  for (const x of [20, 25, 30, 42, 48, 54]) c.set(x, 61, INK(0));
  c.outline({ lit: false });
  if (t) for (const [x, y, k] of [[2, 25, 4], [5, 22, 3], [1, 35, 4]] as const) { c.fillRect(x, y, 2, 1, col('red', k)); c.set(x, y - 1, col('gold', 2)); }
  return c;
};

// ── Porchmoth: great dreamy moth with a lamp ──
const WOOL = [INK(3), INK(4), INK(4), INK(5), INK(5)];
const WING = tones('brown', 1, 2, 3, 4, 5);

export const porchmothBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const f = t ? 4 : 0;
  for (const s of [1, -1] as const) {
    const X = (x: number) => 32 + s * x;
    const dim = s > 0 ? -0.1 : 0.03;
    // hind wing with a tail streamer
    const hind = blob(c, [[X(3), 32], [X(16), 31 + f], [X(25), 36 + f], [X(23), 45 + f], [X(19), 49 + f], [X(19), 57 + f / 2], [X(15), 58 + f / 2], [X(12), 48 + f], [X(5), 43]]);
    c.paint(hind, [col('brown', 1), ...tones('gold', 0, 1, 1, 2)], { round: 5, bias: dim, tex: streaks(s > 0 ? 0.7 : 2.4, 5, 0.24, 3) });
    line2(c, [[[X(4), 34], [X(14), 39 + f], [X(20), 47 + f]], [[X(4), 36], [X(11), 43 + f], [X(16), 55 + f / 2]]], col('gold', 0));
    c.flat(c.circle(X(17), 40 + f, 3), col('purple', 1)); c.flat(c.circle(X(17), 40 + f, 1.8), col('purple', 3));
    // fore wing: dusty bands and a scalloped edge
    const fore = blob(c, [[X(2), 27], [X(10), 16 + f / 2], [X(22), 6 + f], [X(31), 6 + f], [X(31), 15 + f], [X(28), 23 + f], [X(26), 31 + f], [X(16), 34 + f], [X(4), 33]]);
    c.paint(fore, WING, { round: 6, bias: dim, tex: streaks(s > 0 ? -0.6 : 0.6, 6, 0.24, 5) });
    stroke(c, [[X(28), 8 + f], [X(28), 17 + f], [X(23), 29 + f]], col('brown', 1), fore); stroke(c, [[X(26), 8 + f], [X(26), 17 + f], [X(21), 30 + f]], INK(5), fore);
    line2(c, [[[X(4), 28], [X(13), 17 + f], [X(24), 8 + f]], [[X(4), 30], [X(13), 29 + f], [X(22), 29 + f]]], col('brown', 2));
    // eyespot: a lit window at night
    c.flat(c.circle(X(18), 18.5 + f, 6.6), col('brown', 0)); c.paint(c.circle(X(18), 18.5 + f, 5.8), tones('purple', 0, 1, 2, 3), { round: 4, line: false });
    const w = Math.floor(X(18)) - 3;
    c.fillRect(w, 15 + f, 7, 7, col('gold', 2)); c.fillRect(w, 15 + f, 7, 1, col('gold', 1));
    c.fillRect(w + 3, 15 + f, 1, 7, col('purple', 0)); c.fillRect(w, 18 + f, 7, 1, col('purple', 0));
  }
  // plump banded abdomen
  const body = blob(c, [[27, 30], [37, 30], [38, 40], [35, 48], [32, 50], [29, 48], [26, 40]]);
  c.paint(body, WING, { round: 5, tex: streaks(1.5, 3, 0.2, 2) });
  for (const y of [36, 40, 44]) stroke(c, [[26, y], [32, y + 2], [38, y]], col('brown', 1), body);
  // feathered antennae
  for (const s of [-1, 1]) {
    const p: Pt[] = [[32 + s * 3, 14], [32 + s * 6, 7], [32 + s * 13, 3]];
    for (const [x, y, l] of [[5, 9, 4], [7, 6, 5], [9, 5, 5], [11, 4, 4], [13, 3, 3]] as const) c.line(32 + s * x, y, 32 + s * (x + 1), y + l, col('brown', 4));
    stroke(c, p, col('brown', 2));
  }
  // wool collar and head
  c.paint(blob(c, [[20, 26], [25, 21], [32, 23], [39, 21], [44, 26], [42, 32], [37, 31], [35, 36], [32, 33], [29, 36], [27, 31], [22, 32]]), WOOL, { round: 4, tex: streaks(1.4, 3, 0.4, 7) });
  c.paint(blob(c, [[24, 17], [27, 11], [32, 9], [37, 11], [40, 17], [37, 23], [32, 25], [27, 23]]), WING, { round: 7, bias: 0.02 });
  // large sleepy eyes that mirror the lamp
  for (const x of [25, 34]) {
    c.flat(c.ellipse(x + 2.5, 17, 3, 3.8), INK(0)); c.flat(c.ellipse(x + 2.5, 18, 2, 2.4), col('purple', 1)); c.fillRect(x + 1, 19, 3, 1, col('gold', t ? 2 : 1));
    c.fillRect(x + 1, 15, 2, 2, INK(5)); c.line(x, 14, x + 5, 14, col('brown', 2));
  }
  c.set(32, 21, col('brown', 1)); c.set(31, 22, col('brown', 1)); c.set(33, 22, col('brown', 1));
  // legs holding a porch lamp
  line2(c, [[[28, 43], [25, 47], [29, 50]], [[36, 43], [39, 47], [35, 50]]], col('brown', 1));
  stroke(c, [[29, 51], [32, 48], [35, 51]], col('slate', 1));
  c.paint(c.poly([[29, 50], [36, 50], [41, 55], [24, 55]]), IRON_LIT, { round: 2 });
  c.paint(c.rect(26, 55, 13, 7), t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 2, 2), { round: 3 });
  c.fillRect(31, 56, 3, 5, INK(5)); c.fillRect(28, 55, 1, 7, col('slate', 0)); c.fillRect(36, 55, 1, 7, col('slate', 0));
  c.fillRect(25, 62, 15, 1, col('slate', 1));
  c.outline({ lit: false });
  for (const [x, y] of t ? [[20, 59], [46, 58], [43, 51]] as const : [[19, 62], [47, 61], [21, 52]] as const) c.fillRect(x, y, 2, 1, col('gold', 2));
  return c;
};

// ── Cargolem: golem of stacked cargo and nets ──
/** Crate front with planks, a frame and iron corners. */
function crateFront(c: Canvas, x: number, y: number, w: number, h: number, dark = false): void {
  const ids = dark ? PLANK_SIDE : PLANK;
  c.paint(c.rect(x, y, w, h), ids, { round: 1, bias: -0.04, grad: 0.3, tex: streaks(0, 7, 0.3, x + y, 1.8) });
  for (let yy = y + 5; yy < y + h - 2; yy += 6) { c.line(x, yy, x + w - 1, yy, col('brown', 0)); if (!dark) c.line(x, yy + 1, x + w - 1, yy + 1, col('brown', 4)); }
  for (const xx of [x, x + w - 3]) c.paint(c.rect(xx, y, 3, h), ids, { round: 1 });
  for (const [cx, cy] of [[x, y], [x + w - 4, y], [x, y + h - 3], [x + w - 4, y + h - 3]] as const) { c.paint(c.rect(cx, cy, 4, 3), IRON_LIT, { round: 1, bias: -0.15 }); }
}
const HAWSER = tones('brown', 1, 2, 3, 4, 5);

export const cargolemBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // barrel legs with iron hoops
  for (const [x, dim] of [[44, -0.14], [24, 0.02]] as const) {
    const barrel = blob(c, [[x - 6, 45], [x + 6, 45], [x + 8, 53], [x + 6, 62], [x - 6, 62], [x - 8, 53]]);
    c.paint(barrel, PLANK, { round: 6, bias: dim, tex: streaks(1.57, 9, 0.2, x) });
    for (const dx of [-4, 0, 4]) c.line(x + dx, 46, x + dx, 61, col('brown', 1));
    for (const y of [49, 57]) c.paint(Canvas.inter(c.rect(x - 9, y, 18, 2), barrel), IRON_LIT, { round: 2, bias: -0.1 });
  }
  // far arm: rope, with a crate for a fist
  c.paint(c.curve([48, 25 + b], [60, 27 + b], [57, 40 + b], 3.6, 3.2), HAWSER, { round: 3, bias: -0.16, tex: streaks(0.7, 3, 0.4, 4, 2) });
  crateFront(c, 50, 38 + b, 13, 13, true);
  // chest: a big crate with a lit side
  c.paint(c.poly([[14, 20 + b], [19, 16 + b], [54, 16 + b], [50, 20 + b]]), PLANK, { round: 1, bias: 0.12 });
  c.paint(c.poly([[50, 20 + b], [54, 16 + b], [54, 42 + b], [50, 47 + b]]), PLANK_SIDE, { round: 1 });
  crateFront(c, 14, 20 + b, 37, 28);
  stamp(c, 21, 28 + b, ['...k...', '..kkk..', '.kkkkk.', '...k...', '...k...', '...k...', '...k...', 'kkkkkkk'], { k: INK(5) });
  // net over one shoulder: knots, floats and weed
  const net = blob(c, [[32, 15 + b], [54, 15 + b], [55, 35 + b], [50, 46 + b], [44, 45 + b], [36, 30 + b]]);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    if (!net.d[y * 64 + x]) continue;
    const [u, v] = [(x + y) % 6 === 0, (x - y + 66) % 6 === 0];
    if (u || v) c.set(x, y, col('teal', u && v ? 2 : 1));
  }
  for (const [x, y] of [[53, 20], [51, 44], [36, 26]] as const) c.paint(c.ellipse(x, y + b, 3, 2.6), SHELL, { round: 2 });
  line2(c, [[[47, 43 + b], [48, 49 + b], [46, 54 + b]], [[17, 47 + b], [16, 52 + b], [18, 55 + b]]], col('green', 3));
  // head crate, lid tipped back, the crab looking out proudly
  crateFront(c, 19, 11 + b, 27, 9);
  c.flat(c.rect(20, 5 + b, 25, 7), INK(0));
  c.paint(c.poly([[17, 3], [23, 0], [48, 2], [45, 6]]), PLANK, { round: 1, bias: 0.1, tex: streaks(0.08, 8, 0.24, 2) });
  c.paint(c.poly([[17, 3], [45, 6], [45, 8], [17, 5]]), PLANK_SIDE, { round: 1 });
  c.paint(blob(c, [[21, 12 + b], [24, 8 + b], [40, 8 + b], [44, 12 + b]]), SHELL, { round: 3 });
  for (const x of [26, 37]) {
    c.paint(c.circle(x + 0.5, 9 + b, 3.7), SNOW, { round: 3 });
    c.fillRect(x - 2, 8 + b, 3, 3, INK(0)); c.set(x - 2, 8 + b, INK(5));
    c.line(x - 3, 5 + b + (x < 30 ? 0 : 1), x + 3, 6 + b - (x < 30 ? 0 : 1), col('red', 1));
  }
  // near arm: rope thick as a mast, ending in a huge claw
  c.paint(c.curve([18, 24 + b], [3, 24 + b], [9, 40 + b], 4.6, 4), HAWSER, { round: 4, bias: 0.04 });
  for (const [x, y] of [[17, 20], [12, 20], [8, 23], [5, 27], [5, 32]] as const) stroke(c, [[x, y + b], [x + 1, y + 4 + b], [x + 5, y + 7 + b]], col('brown', 1), c.curve([18, 24 + b], [3, 24 + b], [9, 40 + b], 4.6, 4));
  c.paint(blob(c, [[3, 41 + b], [10, 37 + b], [18, 41 + b], [19, 49 + b], [13, 54 + b], [4, 51 + b]]), SHELL, { round: 7 });
  c.paint(blob(c, [[12, 47 + b], [19, 46 + b], [20, 54 + b], [15, 61 + b], [12, 61 + b], [14, 54 + b]]), SHELL, { round: 3 });
  c.paint(blob(c, [[2, 45 + b], [9, 49 + b], [8, 54 + b], [9, 60 + b], [4, 59 + b], [1, 52 + b]]), SHELL, { round: 3, bias: 0.05 });
  for (const [x, y] of [[8, 42], [12, 41], [14, 45]] as const) c.fillRect(x, y + b, 2, 1, col('red', 4));
  c.outline({ lit: false });
  return c;
};

// ── Teakit: kitten shaped like a teapot ──
const CHINA = [col('slate', 1), INK(3), col('frost', 0), INK(4), INK(5), INK(5)];
const GLAZE = tones('red', 0, 1, 2, 2, 3, 4);

/** Painted five-petal flower. */
function flower(c: Canvas, x: number, y: number): void {
  for (const [dx, dy] of [[0, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]] as const) c.fillRect(x + dx, y + dy, 2, 2, col('red', 2));
  c.set(x, y - 2, col('red', 3)); c.set(x - 2, y, col('red', 3));
  c.fillRect(x, y, 2, 2, col('gold', 2));
}

export const teakitBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // tail: a pot handle with a red tip that curls back
  c.paint(c.curve([42, 54], [66, 52], [56, 33 + b], 3.6, 2.9), CHINA, { round: 3 });
  c.paint(c.curve([56, 34 + b], [52, 26 + b], [46, 32 + b], 3, 2.2), GLAZE, { round: 3 });
  // round belly on a painted foot ring
  c.paint(blob(c, [[21, 57], [43, 57], [45, 62], [19, 62]]), GLAZE, { round: 2.5 });
  c.paint(blob(c, [[17, 45], [22, 37], [32, 34], [42, 37], [48, 45], [46, 54], [38, 60], [26, 60], [18, 54]]), CHINA, { round: 11, bias: -0.04 });
  stroke(c, [[19, 53], [32, 58], [46, 53]], col('red', 2)); stroke(c, [[20, 55], [32, 60], [45, 55]], col('gold', 1));
  flower(c, 39, 48); flower(c, 28, 51);
  line2(c, [[[31, 50], [34, 48], [36, 50]], [[42, 46], [44, 44]]], col('green', 3)); c.set(34, 47, col('green', 4)); c.set(44, 43, col('green', 4));
  // spout paw, raised to pour
  c.paint(c.curve([22, 48], [11, 50], [10, 36 + b], 4.2, 2.8), CHINA, { round: 3, bias: 0.03 });
  c.paint(c.ellipse(9.8, 35 + b, 4, 2.4), GLAZE, { round: 2 }); c.fillRect(8, 34 + b, 4, 1, col('brown', 0));
  // ears, then a big round head
  for (const [pts, inn] of [[[[16, 24 + b], [15, 7 + b], [28, 17 + b]], [[18, 20 + b], [17, 11 + b], [24, 17 + b]]], [[[35, 16 + b], [48, 7 + b], [47, 25 + b]], [[39, 16 + b], [46, 11 + b], [45, 20 + b]]]] as Pt[][][]) {
    c.paint(c.poly(pts), CHINA, { round: 3 }); c.paint(c.poly(inn), tones('pink', 0, 1, 2), { round: 2, line: false });
  }
  c.paint(blob(c, [[14, 28 + b], [18, 20 + b], [31, 16 + b], [44, 20 + b], [48, 28 + b], [44, 37 + b], [31, 41 + b], [18, 37 + b]]), CHINA, { round: 8, bias: 0.03, grad: 0.2 });
  // lid worn like a hat
  c.paint(blob(c, [[20, 19 + b], [25, 13 + b], [31, 11 + b], [37, 13 + b], [42, 19 + b], [31, 22 + b]]), GLAZE, { round: 5 });
  stroke(c, [[20, 19 + b], [31, 22 + b], [42, 19 + b]], col('gold', 1));
  c.paint(c.circle(31, 8.5 + b, 3.2), BRASS, { round: 3 });
  // face
  const key = { o: INK(0), w: INK(5), r: col('red', 1), g: col('red', 3) };
  stamp(c, 18, 25 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooooo', 'orrgo', 'orggo', '.ooo.'], key);
  stamp(c, 32, 25 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooooo', 'orrgo', 'orggo', '.ooo.'], key);
  c.fillRect(26, 31 + b, 3, 1, col('pink', 1)); c.set(27, 32 + b, col('pink', 1));
  for (const [x, y] of [[24, 33], [25, 34], [26, 34], [27, 33], [28, 34], [29, 34], [30, 33]] as const) c.set(x, y + b, INK(1));
  c.fillRect(15, 32 + b, 3, 2, col('pink', 2)); c.fillRect(38, 32 + b, 4, 2, col('pink', 2));
  c.line(41, 30 + b, 45, 29 + b, INK(3)); c.line(41, 36 + b, 44, 37 + b, INK(3));
  // small front paws
  c.paint(blob(c, [[24, 59], [28, 57], [32, 59], [31, 62], [24, 62]]), CHINA, { round: 2.5 });
  c.paint(blob(c, [[34, 59], [38, 57], [42, 59], [41, 62], [34, 62]]), CHINA, { round: 2.5, bias: -0.1 });
  c.outline({ lit: false });
  // steam
  const s = t ? 1 : -1;
  stroke(c, [[10, 31], [8 + s, 27], [11 - s, 23], [9 + s, 18]], INK(5)); stroke(c, [[6, 29], [4 - s, 25], [6 + s, 21]], INK(4));
  return c;
};

// ── Samovarr: grand samovar cat that hosts everyone ──
export const samovarrBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const FUR = tones('red', 0, 1, 2, 2, 3, 4);
  const fur = streaks(1.2, 4, 0.22, 3);
  // ringed plume of a tail
  const tail = blob(c, [[44, 58], [54, 56], [57, 46], [53, 34 + b], [53, 23 + b], [59, 17 + b], [63, 25 + b], [63, 43], [59, 57], [49, 62]]);
  c.paint(tail, FUR, { round: 6, tex: streaks(-1.4, 4, 0.3, 4), bias: -0.05 });
  for (const y of [32, 40, 48]) { stroke(c, [[52, y + b], [58, y + 2 + b], [63, y - 1 + b]], col('gold', 1), tail); stroke(c, [[52, y + 1 + b], [58, y + 3 + b], [63, y + b]], col('gold', 0), tail); }
  c.paint(blob(c, [[52, 27 + b], [54, 19 + b], [59, 14 + b], [63, 22 + b], [61, 27 + b], [57, 24 + b]]), SNOW, { round: 3, line: false });
  // footed base with coals behind the grate
  c.paint(blob(c, [[15, 53], [47, 53], [51, 59], [52, 62], [10, 62], [11, 59]]), BRASS, { round: 3, bias: -0.15 });
  c.flat(c.rect(20, 55, 23, 5), col('red', 0));
  for (let x = 21; x < 42; x += 4) { c.fillRect(x, 56, 3, 4, col('red', (x / 4 + t) % 2 < 1 ? 3 : 2)); c.fillRect(x, 58, 3, 2, col('red', 4)); }
  for (let x = 20; x <= 43; x += 4) c.fillRect(x, 55, 1, 5, col('brown', 1));
  // urn body with engraved bands
  const urn = blob(c, [[19, 33], [32, 31], [45, 33], [49, 41], [45, 51], [39, 55], [24, 55], [18, 51], [14, 41]]);
  c.paint(urn, BRASS, { round: 10, grad: 0.45, bias: -0.08 });
  c.paint(Canvas.inter(c.rect(12, 41, 40, 4), urn), GLAZE, { round: 2 });
  for (let x = 16; x < 48; x += 5) c.fillRect(x, 42, 2, 2, col('gold', 2));
  stroke(c, [[16, 48], [32, 51], [47, 48]], col('brown', 1), urn);
  // tap, with a drop of tea
  c.paint(c.capsule(20, 49, 11, 49, 2.4, 2), BRASS, { round: 2 }); c.paint(c.capsule(10, 49, 10, 53, 1.8), BRASS, { round: 2 });
  c.paint(c.rect(13, 43, 3, 5), GLAZE, { round: 1.5 }); c.fillRect(12, 43, 5, 1, col('gold', 1));
  // far paw on the belly, near paw offering a cup and saucer
  c.paint(blob(c, [[44, 35 + b], [50, 38 + b], [50, 45], [43, 50], [38, 49], [39, 45], [44, 43]]), FUR, { round: 4, tex: fur });
  c.paint(blob(c, [[19, 34 + b], [24, 37 + b], [23, 43 + b], [16, 45 + b], [10, 43 + b], [10, 39 + b], [15, 39 + b]]), FUR, { round: 4, tex: fur, bias: 0.06 });
  c.paint(c.ellipse(8, 39 + b, 6.6, 1.8), CHINA, { round: 1.5 });
  c.paint(blob(c, [[3, 31 + b], [13, 31 + b], [12, 36 + b], [9, 38 + b], [6, 38 + b], [4, 36 + b]]), CHINA, { round: 3 });
  c.fillRect(4, 31 + b, 9, 1, col('brown', 2)); c.fillRect(6, 34 + b, 3, 1, col('red', 2));
  // ruff like a lace collar
  c.paint(blob(c, [[14, 30 + b], [22, 27 + b], [42, 27 + b], [50, 30 + b], [48, 36 + b], [42, 35 + b], [37, 39 + b], [32, 36 + b], [27, 39 + b], [22, 35 + b], [16, 36 + b]]), SNOW, { round: 4, tex: streaks(1.5, 3, 0.4, 6) });
  // ears and broad head
  for (const [pts, inn] of [[[[15, 21 + b], [13, 3 + b], [27, 12 + b]], [[17, 17 + b], [16, 8 + b], [23, 13 + b]]], [[[37, 12 + b], [51, 3 + b], [49, 21 + b]], [[41, 13 + b], [48, 8 + b], [47, 16 + b]]]] as Pt[][][]) {
    c.paint(c.poly(pts), FUR, { round: 3 }); c.paint(c.poly(inn), tones('brown', 0, 0, 1), { round: 2, line: false });
  }
  c.paint(blob(c, [[12, 23 + b], [17, 14 + b], [32, 10 + b], [46, 14 + b], [51, 23 + b], [47, 31 + b], [32, 34 + b], [17, 31 + b]]), FUR, { round: 9, tex: streaks(0.3, 4, 0.14, 8) });
  line2(c, [[[45, 21 + b], [49, 20 + b]], [[45, 24 + b], [50, 24 + b]], [[28, 15 + b], [29, 19 + b]], [[34, 15 + b], [33, 19 + b]]], col('red', 0));
  c.paint(blob(c, [[17, 27 + b], [23, 23 + b], [28, 25 + b], [33, 23 + b], [39, 27 + b], [36, 32 + b], [28, 33 + b], [20, 32 + b]]), SNOW, { round: 4, line: false });
  // crown lid with a little teapot on top
  c.paint(blob(c, [[21, 12 + b], [26, 8 + b], [32, 7 + b], [38, 8 + b], [43, 12 + b], [32, 15 + b]]), BRASS, { round: 3 });
  c.paint(c.ellipse(32, 5 + b, 4.6, 3.4), CHINA, { round: 3 }); c.line(26, 3 + b, 28, 5 + b, INK(4)); c.fillRect(31, 1 + b, 2, 1, col('gold', 2)); c.line(29, 6 + b, 35, 6 + b, col('red', 2));
  // contented half-closed eyes
  for (const x of [18, 33]) { c.fillRect(x, 21 + b, 7, 1, INK(0)); c.fillRect(x + 1, 22 + b, 5, 2, col('gold', 1)); c.fillRect(x + 2, 22 + b, 2, 2, INK(0)); c.set(x + 1, 22 + b, INK(5)); c.fillRect(x + 1, 24 + b, 5, 1, col('red', 0)); c.line(x, 18 + b, x + 6, 18 + b, col('red', 4)); }
  c.fillRect(26, 25 + b, 4, 1, col('brown', 0)); c.fillRect(27, 26 + b, 2, 1, col('brown', 0));
  stroke(c, [[21, 28 + b], [24, 30 + b], [28, 27 + b], [32, 30 + b], [35, 28 + b]], INK(1));
  c.outline({ lit: false });
  for (const [x0, y0, x1, y1] of [[12, 26, 6, 25], [12, 29, 7, 30]] as const) c.line(x0, y0 + b, x1, y1 + b, INK(5));
  const s = t ? 1 : -1;
  stroke(c, [[7, 28], [5 + s, 24], [8 - s, 20], [6, 16]], INK(4));
  return c;
};

// ── Riggle: ghost jellyfish tangled in ship rope ──
const GHOST = tones('purple', 1, 2, 3, 3, 4);

/** Rope along a curve, with slanted strands. */
function rope(c: Canvas, p0: Pt, p1: Pt, p2: Pt, r: number): void {
  const m = c.curve(p0, p1, p2, r);
  c.paint(m, HAWSER, { round: 3 });
  for (let i = 1; i < 14; i++) {
    const k = i / 14;
    const at = (j: 0 | 1) => (1 - k) ** 2 * p0[j] + 2 * (1 - k) * k * p1[j] + k * k * p2[j];
    stroke(c, [[at(0) - r * 0.6, at(1) - r], [at(0) + r * 0.6, at(1) + r]], col('brown', 1), m);
  }
}

export const riggleBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t * 2;
  const s = t ? -1 : 1;
  // trailing tentacles, thin ones behind
  for (const [x, sway, end] of [[23, 6, 57], [36, -6, 58], [47, 5, 53]] as const) c.paint(c.curve([x, 34 + b], [x + sway * s, 45], [x - sway * s * 0.6, end], 1.8, 0.8), tones('purple', 0, 1, 2), { round: 2 });
  for (const [x, sway, end] of [[17, -6, 55], [27, 5, 62], [40, -5, 62]] as const) c.paint(c.curve([x, 33 + b], [x + sway * s, 45], [x - sway * s * 0.4, end], 2.8, 1), GHOST, { round: 2 });
  // pale oral arms, glowing
  for (const [x, w, end] of [[36, -4, 52], [30, 4, 56]] as const) {
    c.paint(c.curve([x, 35 + b], [x + w * s, 44], [x - w * s * 0.5, end], 3, 1.2), [col('purple', 3), ...tones('frost', 0, 1), INK(5)], { round: 3 });
  }
  // bell: clear rim, darker heart inside
  const bell = blob(c, [[9, 32 + b], [11, 18 + b], [20, 7 + b], [32, 3 + b], [44, 7 + b], [53, 18 + b], [55, 32 + b], [48, 37 + b], [32, 34 + b], [16, 37 + b]]);
  c.paint(bell, GHOST, { round: 13, bias: -0.06 });
  c.paint(Canvas.inter(c.ellipse(33, 19 + b, 12, 9), bell), tones('purple', 1, 2, 2, 3), { round: 7, line: false });
  for (const [x, y] of [[29, 15], [37, 17], [31, 22]] as const) { c.fillRect(x, y + b, 3, 2, col('pink', 2)); c.set(x + 1, y - 1 + b, col('pink', 2)); }
  // wet shine
  stroke(c, [[14, 22 + b], [18, 13 + b], [26, 8 + b]], INK(5)); stroke(c, [[15, 24 + b], [19, 15 + b], [26, 10 + b]], col('frost', 1)); c.fillRect(30, 6 + b, 3, 1, INK(5));
  // scalloped skirt
  for (const x of [13, 21, 30, 39, 48]) { c.paint(c.ellipse(x + 2, 36.5 + b, 5.2, 2.8), GHOST, { round: 3, bias: 0.08 }); }
  // rope round the bell, knotted at the side, end hanging loose
  rope(c, [8, 19 + b], [32, 34 + b], [55, 18 + b], 2.6);
  rope(c, [54, 21 + b], [63, 30 + b], [57, 45 + b], 2.2);
  c.paint(c.circle(53, 20 + b, 4), HAWSER, { round: 3 }); c.line(50, 18 + b, 55, 23 + b, col('brown', 1)); c.line(50, 22 + b, 54, 17 + b, col('brown', 1));
  for (const x of [55, 57, 59]) c.line(x, 46 + b, x - 1, 49 + b, col('brown', 4));
  // worried eyes under the rope
  const key = { o: INK(0), w: INK(5), p: col('purple', 2), f: col('frost', 0) };
  stamp(c, 18, 28 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooppo', 'oppfo', '.ooo.'], key);
  stamp(c, 32, 28 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooppo', 'oppfo', '.ooo.'], key);
  c.fillRect(26, 32 + b, 3, 1, col('purple', 4)); c.set(25, 33 + b, col('purple', 4)); c.set(29, 33 + b, col('purple', 4));
  c.fillRect(14, 33 + b, 3, 2, col('pink', 1)); c.fillRect(38, 33 + b, 3, 2, col('pink', 1));
  c.outline({ lit: false });
  for (const [x, y] of t ? [[5, 48], [60, 9], [10, 7]] as const : [[4, 52], [61, 13], [8, 10]] as const) { c.set(x, y, INK(5)); c.set(x + 1, y + 1, col('blue', 4)); c.set(x, y + 1, col('blue', 5)); }
  return c;
};

// ── Shroudsail: hooded ghost of barnacled sailcloth ──
const CLOTH = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const CLOTH_FAR = [INK(0), INK(1), INK(2), INK(3)];

function barnacle(c: Canvas, x: number, y: number, r: number): void {
  c.paint(c.circle(x, y, r), [col('slate', 1), ...tones('frost', 0, 1), INK(5)], { round: 2 });
  c.flat(c.circle(x, y, r * 0.42), col('slate', 0));
}

export const shroudsailBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // torn sail streaming behind, stitched seams, hanging from a broken spar
  const sail = c.poly([[30, 9 + b], [45, 9], [62, 14 - b], [59, 23], [63, 31 - b], [58, 36], [62, 46 - b], [54, 44], [55, 55], [47, 49], [43, 59], [36, 48]]);
  c.paint(sail, CLOTH_FAR, { round: 6, bias: 0.12, tex: streaks(1.2, 7, 0.24, 4) });
  line2(c, [[[45, 11], [48, 30], [46, 48]], [[54, 13], [56, 28], [54, 43]]], INK(1));
  for (const y of [16, 22, 28, 34, 40]) { c.line(46, y, 49, y, INK(4)); }
  c.paint(c.poly([[50, 28], [55, 27], [56, 33], [51, 34]]), tones('blue', 0, 1, 2), { round: 1.5 });
  c.paint(c.capsule(40, 7, 62, 11 - b, 1.8, 1.4), tones('brown', 0, 1, 2, 3), { round: 2, tex: streaks(0.2, 5, 0.3, 2) });
  // robe falling in folds to a ragged hem
  const robe = c.poly([[17, 28], [39, 27], [45, 40], [49, 53], [44, 51], [42, 60], [37, 54], [32, 62], [27, 55], [21, 62], [18, 54], [11, 58], [13, 44]]);
  c.paint(robe, CLOTH, { round: 8, tex: streaks(1.45, 9, 0.22, 3) });
  line2(c, [[[22, 36], [20, 46], [22, 56]], [[29, 40], [28, 48], [30, 56]], [[37, 38], [39, 47], [42, 53]]], INK(2));
  line2(c, [[[23, 38], [21, 46]], [[31, 42], [30, 49]]], INK(5));
  // deep hood with two drowned lights inside
  c.paint(blob(c, [[9, 27 + b], [11, 14 + b], [21, 4 + b], [33, 3 + b], [42, 12 + b], [45, 25 + b], [39, 33 + b], [26, 36 + b], [14, 34 + b]]), CLOTH, { round: 9, bias: 0.02, tex: streaks(0.9, 6, 0.14, 7) });
  const hollow = blob(c, [[13, 24 + b], [16, 14 + b], [24, 11 + b], [32, 15 + b], [34, 24 + b], [29, 31 + b], [19, 31 + b]]);
  c.flat(hollow, INK(0));
  c.flat(Canvas.inter(c.ellipse(23, 27 + b, 9, 7), hollow), col('purple', 0));
  for (const x of [16, 25]) {
    c.flat(c.circle(x + 2.5, 21.5 + b, 3.4), col('teal', 0)); c.flat(c.circle(x + 2.5, 21.5 + b, 2.6), col('teal', t ? 2 : 1));
    c.fillRect(x + 1, 20 + b, 2, 3, INK(5));
  }
  stroke(c, [[12, 28 + b], [13, 16 + b], [22, 8 + b], [32, 10 + b], [37, 20 + b]], INK(2));
  // rope belt with a rusted ring
  rope(c, [15, 41], [28, 47], [43, 39], 2);
  c.paint(Canvas.sub(c.circle(26, 45, 3.6), c.circle(26, 45, 1.7)), tones('red', 0, 1, 2), { round: 2 });
  // sleeve reaching out, patched; thin pale fingers
  c.paint(blob(c, [[17, 32], [23, 36], [18, 43], [9, 45 + b], [2, 40 + b * 2], [4, 33 + b * 2], [10, 34 + b]]), CLOTH, { round: 5, tex: streaks(0.3, 5, 0.2, 5) });
  c.flat(blob(c, [[2, 34 + b * 2], [5, 33 + b * 2], [6, 38 + b * 2], [4, 41 + b * 2], [1, 39 + b * 2]]), INK(0));
  line2(c, [[[4, 35 + b * 2], [2, 31 + b * 2], [2, 28 + b * 2]], [[5, 36 + b * 2], [5, 31 + b * 2], [6, 28 + b * 2]], [[3, 38 + b * 2], [0, 34 + b * 2]]], col('teal', 2));
  c.paint(c.poly([[11, 37], [16, 36], [17, 41], [12, 42]]), tones('red', 0, 1, 2), { round: 1.5 });
  for (const [x, y] of [[10, 37], [14, 35], [18, 38], [12, 43]] as const) c.set(x, y, col('gold', 2));
  // barnacles and weed
  for (const [x, y, r] of [[37, 9, 3.4], [42, 15, 2.6], [36, 15, 2]] as const) barnacle(c, x, y + b, r);
  for (const [x, y, r] of [[40, 48, 3], [36, 52, 2.2], [17, 51, 2.8]] as const) barnacle(c, x, y, r);
  line2(c, [[[33, 45], [34, 50], [32, 55]], [[44, 20 + b], [46, 26 + b], [44, 31 + b]]], col('green', 3));
  c.outline({ lit: false });
  for (const [x, y] of t ? [[12, 60], [33, 63], [45, 58]] as const : [[11, 61], [22, 63], [43, 62]] as const) c.fillRect(x, y - 1, 1, 2, col('blue', 4));
  return c;
};

// ── Figurehaunt: ship's figurehead come to mournful life ──
const OAK = tones('brown', 1, 2, 3, 4, 4, 5);
const GOWN = [col('green', 0), ...tones('teal', 0, 0, 1, 1, 2)];

export const figurehauntBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // broken prow: strakes, nails and a snapped bowsprit
  c.paint(c.poly([[49, 34], [55, 14], [58, 18], [60, 12], [62, 34]]), tones('brown', 0, 1, 2, 3), { round: 3, tex: streaks(1.4, 7, 0.3, 4) });
  const prow = blob(c, [[23, 48], [40, 40], [62, 29], [66, 45], [62, 59], [44, 63], [27, 62]]);
  c.paint(prow, tones('brown', 0, 1, 1, 2, 3), { round: 8, bias: 0.04, tex: streaks(-0.35, 9, 0.26, 6) });
  line2(c, [[[25, 53], [44, 47], [63, 37]], [[27, 58], [46, 54], [63, 46]], [[33, 62], [48, 60], [62, 54]]], col('brown', 0));
  for (const [x, y] of [[42, 50], [53, 45], [45, 57], [57, 51], [59, 37]] as const) { c.set(x, y, INK(4)); c.set(x, y + 1, col('brown', 0)); }
  barnacle(c, 56, 57, 2.8); barnacle(c, 51, 59, 2); barnacle(c, 60, 42, 2.2);
  // hair carved in waves, sweeping back
  for (const [p0, p1, p2, r] of [[[34, 8 + b], [54, 8 + b], [52, 27 + b], 6], [[34, 14 + b], [47, 17 + b], [47, 35 + b], 5.4], [[32, 18 + b], [40, 24 + b], [40, 38 + b], 4.4]] as Array<[Pt, Pt, Pt, number]>) {
    const lock = c.curve(p0, p1, p2, r, r * 0.45);
    c.paint(lock, tones('brown', 0, 0, 1, 1, 2), { round: 4, bias: 0.05, tex: streaks(1.1, 7, 0.4, r) });
  }
  // gown with a gilded hem, flowing into the hull
  const gown = blob(c, [[19, 27 + b], [27, 25 + b], [37, 28 + b], [40, 39], [52, 48], [46, 56], [33, 60], [18, 60], [16, 48], [19, 38 + b]]);
  c.paint(gown, GOWN, { round: 9, tex: streaks(1.2, 9, 0.24, 2) });
  line2(c, [[[25, 42], [23, 50], [24, 58]], [[31, 42], [33, 50], [37, 57]], [[36, 41], [42, 47], [47, 53]]], col('green', 0));
  for (const o of [0, 1]) stroke(c, [[16, 57 + o], [26, 59 + o], [38, 57 + o], [51, 48 + o]], col('gold', o ? 0 : 1), gown);
  stroke(c, [[19, 40 + b], [27, 42 + b], [38, 39 + b]], col('gold', 1)); stroke(c, [[19, 41 + b], [27, 43 + b], [38, 40 + b]], col('gold', 0));
  // neck, shawl collar
  c.paint(blob(c, [[23, 21 + b], [31, 21 + b], [32, 28 + b], [22, 28 + b]]), OAK, { round: 4, bias: -0.15 });
  c.paint(blob(c, [[17, 28 + b], [24, 25 + b], [28, 29 + b], [33, 25 + b], [39, 29 + b], [33, 33 + b], [28, 35 + b], [21, 33 + b]]), [col('brown', 1), ...tones('gold', 0, 0, 1, 2)], { round: 3 });
  // near arm cupping a sea-green flame
  c.paint(blob(c, [[33, 30 + b], [39, 32 + b], [38, 40 + b], [30, 43 + b], [22, 42 + b], [22, 38 + b], [30, 38 + b]]), GOWN, { round: 4, bias: 0.1 });
  c.paint(blob(c, [[13, 38 + b], [23, 37 + b], [24, 41 + b], [16, 43 + b], [9, 41 + b], [8, 38 + b]]), OAK, { round: 2.5, bias: 0.05 });
  flat(c, [[12 - t, 21 + b], [17, 29 + b], [18, 34 + b], [13, 39 + b], [8, 35 + b], [8, 29 + b]], col('teal', 1));
  flat(c, [[12 - t, 25 + b], [15, 31 + b], [16, 35 + b], [13, 38 + b], [10, 35 + b], [10, 31 + b]], col('teal', 2));
  flat(c, [[13, 30 + b], [15, 35 + b], [13, 38 + b], [11, 35 + b]], INK(5));
  // carved face, grain showing through
  c.paint(blob(c, [[15, 12 + b], [18, 5 + b], [27, 2 + b], [35, 7 + b], [36, 15 + b], [31, 23 + b], [24, 26 + b], [18, 22 + b], [15, 17 + b]]), OAK, { round: 8, tex: streaks(1.5, 8, 0.12, 9) });
  c.paint(blob(c, [[14, 12 + b], [17, 4 + b], [28, 1 + b], [37, 7 + b], [37, 19 + b], [33, 13 + b], [26, 7 + b], [19, 8 + b]]), tones('brown', 0, 0, 1, 1, 2), { round: 3, tex: streaks(0.4, 6, 0.4, 5) });
  // crown of gilded waves
  c.paint(c.poly([[16, 8 + b], [15, 1 + b], [20, 4 + b], [23, 0], [27, 3 + b], [31, 0], [33, 5 + b], [38, 3 + b], [36, 10 + b], [27, 6 + b]]), BRASS, { round: 2 });
  c.fillRect(25, 4 + b, 2, 2, col('teal', 2));
  // mournful eyes, tears of seawater, a crack in the varnish
  for (const x of [17, 25]) { stroke(c, [[x, 14 + b], [x + 2, 13 + b], [x + 5, 14 + b]], INK(0)); c.fillRect(x + 1, 15 + b, 3, 2, col('teal', 2)); c.set(x + 1, 15 + b, INK(5)); c.fillRect(x + 1, 17 + b, 3, 1, col('brown', 1)); }
  c.line(17, 11 + b, 20, 10 + b, col('red', 0)); c.line(26, 10 + b, 29, 11 + b, col('red', 0));
  c.line(22, 16 + b, 21, 19 + b, col('brown', 2)); c.set(22, 19 + b, col('brown', 2));
  c.fillRect(21, 22 + b, 4, 1, col('red', 1)); c.set(20, 23 + b, col('red', 1)); c.set(25, 23 + b, col('red', 1));
  c.fillRect(18, 18 + b, 1, 4 + t, col('blue', 4)); c.fillRect(27, 18 + b, 1, 5 - t, col('blue', 4)); c.set(18, 22 + b, col('blue', 5)); c.set(27, 22 + b, col('blue', 5));
  stroke(c, [[33, 13 + b], [31, 16 + b], [33, 18 + b], [31, 21 + b]], col('brown', 0));
  c.outline({ lit: false });
  return c;
};

// ── Lampret: lamprey of drowned lamplight ──
const EEL = tones('blue', 0, 1, 2, 2, 3, 4);

export const lampretBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // tail rising to a street lamp
  c.paint(c.curve([38, 55], [66, 58], [54, 28 + b], 5.6, 1.8), EEL, { round: 4 });
  c.paint(c.poly([[45, 9 + b], [54, 3 + b], [63, 9 + b], [61, 11 + b], [47, 11 + b]]), IRON_LIT, { round: 2 });
  c.fillRect(53, 1 + b, 2, 2, col('slate', 2));
  c.paint(c.poly([[47, 11 + b], [61, 11 + b], [59, 23 + b], [49, 23 + b]]), t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 2, 2), { round: 4 });
  flat(c, [[54, 12 + b], [57, 17 + b], [54, 22 + b], [51, 17 + b]], INK(5));
  c.line(50, 11 + b, 51, 23 + b, col('slate', 0)); c.line(58, 11 + b, 57, 23 + b, col('slate', 0));
  c.paint(c.rect(48, 23 + b, 13, 3), IRON_LIT, { round: 1.5 });
  // tall ribbon fin with rays
  const fin = blob(c, [[17, 9 + b], [27, 2 + b], [37, 5 + b], [41, 16 + b], [38, 24 + b], [39, 33], [33, 43], [25, 42], [26, 28]]);
  c.paint(fin, [col('green', 0), ...tones('teal', 0, 1, 1, 2)], { round: 5, bias: 0.04 });
  line2(c, [[[24, 18 + b], [31, 10 + b], [36, 6 + b]], [[26, 24 + b], [33, 18 + b], [40, 15 + b]], [[27, 31], [33, 27], [38, 25]], [[28, 37], [33, 36], [37, 34]]], col('green', 0));
  // body in one heavy coil
  c.paint(c.curve([17, 44], [22, 66], [44, 55], 8, 6), EEL, { round: 7 });
  c.paint(c.curve([18, 47], [13, 30 + b], [24, 22 + b], 8, 9), EEL, { round: 8, bias: 0.02 });
  // pale belly with rings
  const belly = Canvas.union(c.curve([13, 38 + b], [12, 50], [22, 59], 3.6, 3), c.curve([22, 59], [30, 63], [42, 58], 3, 2));
  c.paint(belly, [col('blue', 2), ...tones('teal', 1, 2), col('blue', 5)], { round: 3, line: false });
  for (const [x, y] of [[13, 38], [12, 43], [13, 48], [16, 53], [21, 57], [27, 59], [34, 58]] as const) c.line(x - 3, y + 1, x + 2, y - 1, col('teal', 0));
  // gill slits
  for (const [x, y] of [[26, 27], [26, 31], [25, 35]] as const) { stroke(c, [[x, y + b], [x + 3, y - 1 + b]], col('blue', 0)); c.set(x + 1, y + 1 + b, col('blue', 4)); }
  // head and the round mouth: rings of teeth around a light
  c.paint(blob(c, [[4, 21 + b], [7, 12 + b], [16, 8 + b], [26, 11 + b], [30, 20 + b], [26, 30 + b], [15, 33 + b], [7, 30 + b]]), EEL, { round: 9, bias: 0.05 });
  c.paint(c.ellipse(12, 22 + b, 10, 10), tones('pink', 0, 0, 1, 2), { round: 3 });
  c.flat(c.ellipse(12, 22 + b, 7.8, 7.8), col('red', 0));
  c.flat(c.ellipse(12, 22 + b, 4.4, 4.4), INK(0));
  const ring = (n: number, r: number, w: number, color: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; c.fillRect(Math.round(12 + Math.cos(a) * r - w / 2), Math.round(22 + b + Math.sin(a) * r - w / 2), w, w, color); } };
  ring(11, 6.6, 2, INK(5)); ring(8, 4, 1, col('gold', 2));
  c.flat(c.circle(12, 22 + b, 2.6), col('gold', t ? 2 : 1)); c.fillRect(11, 21 + b, 2, 2, INK(5));
  // small, mild eye
  stamp(c, 21, 12 + b, ['.ooo.', 'owgoo', 'oggoo', 'ogggo', '.ooo.'], { o: INK(0), w: INK(5), g: col('gold', 1) });
  c.outline({ lit: false });
  // lights along the flank, blinking in turn
  [[21, 41], [21, 48], [26, 53], [33, 54], [41, 52], [50, 50], [56, 42], [57, 34]].forEach(([x, y], i) => {
    const on = (i + t) % 2 === 0;
    c.fillRect(x, y, 2, 2, col('gold', on ? 2 : 0));
    if (on) { c.set(x, y, INK(5)); c.set(x - 1, y, col('gold', 0)); c.set(x + 2, y + 1, col('gold', 0)); }
  });
  return c;
};

// ── Conchord: snail whose conch plays sea shanties ──
const PEARL = [col('brown', 2), ...tones('brown', 3, 4, 5, 5), INK(5)];

export const conchordBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // foot, frilled like a wave
  c.paint(blob(c, [[4, 58], [14, 52], [40, 54], [56, 55], [63, 60], [58, 62], [8, 62]]), tones('blue', 1, 2, 3, 3, 4, 5), { round: 5 });
  for (let x = 10; x < 60; x += 5) stroke(c, [[x, 60], [x + 2, 58], [x + 4, 60]], col('blue', 1));
  // spire: whorls shrinking up to the tip
  c.paint(c.poly([[54, 14], [63, 2], [62, 17]]), PEARL, { round: 3 });
  const whorls: Array<[number, number, number, number]> = [[55, 15, 6, 6], [49, 22, 9.5, 9], [41, 32, 14, 13.5]];
  for (const [x, y, rx, ry] of whorls) {
    const w = c.ellipse(x, y, rx, ry, -0.7);
    c.paint(w, PEARL, { round: 6, bias: -0.08 });
    stroke(c, [[x - rx * 0.8, y - ry * 0.3], [x, y + ry * 0.1], [x + rx * 0.8, y + ry * 0.7]], col('red', 3), w);
    stroke(c, [[x - rx * 0.6, y - ry * 0.65], [x + rx * 0.2, y - ry * 0.25], [x + rx * 0.95, y + ry * 0.35]], col('gold', 0), w);
  }
  c.paint(blob(c, [[20, 27], [31, 21], [43, 27], [50, 38], [48, 50], [38, 56], [22, 56], [15, 46]]), PEARL, { round: 11, bias: -0.06, tex: streaks(0.8, 6, 0.14, 4) });
  stroke(c, [[32, 24], [42, 33], [47, 47]], col('red', 3)); stroke(c, [[28, 26], [38, 36], [42, 52]], col('gold', 0));
  // horns along the shoulder, brass-tipped like organ pipes
  for (const [x, y] of [[56, 8], [47, 11], [37, 15], [27, 19]] as const) {
    c.paint(c.poly([[x - 4, y + 8], [x - 2, y - 3], [x, y - 4], [x + 5, y + 8]]), PEARL, { round: 2.5 });
    c.paint(c.poly([[x - 3, y], [x - 2, y - 5], [x, y - 5], [x + 2, y]]), BRASS, { round: 2 });
  }
  // finger holes ringed in brass
  for (const [x, y] of [[36, 33], [40, 39], [42, 46]] as const) { c.paint(c.circle(x, y, 2.8), BRASS, { round: 2 }); c.flat(c.circle(x, y, 1.5), INK(0)); }
  // flared lip, trumpeting
  c.paint(blob(c, [[29, 24], [20, 15 + b], [9, 10 + b], [1, 14 + b], [2, 26 + b], [8, 38], [18, 49], [29, 53], [33, 40]]), tones('pink', 0, 1, 1, 2, 2), { round: 6, bias: 0.04 });
  const throat = blob(c, [[25, 27], [17, 20 + b], [9, 15 + b], [5, 18 + b], [7, 27 + b], [13, 37], [21, 45], [27, 46], [28, 36]]);
  c.paint(throat, [col('purple', 0), col('purple', 1), ...tones('pink', 0, 0, 1)], { round: 8, bias: -0.2, grad: -0.5 });
  line2(c, [[[8, 19 + b], [16, 28], [23, 40]], [[12, 18 + b], [20, 27], [26, 37]]], col('pink', 0));
  stroke(c, [[2, 17 + b], [4, 12 + b], [10, 11 + b], [19, 16 + b]], INK(5));
  // singer tucked under the lip
  c.paint(blob(c, [[4, 48], [9, 41], [18, 40], [26, 45], [27, 54], [20, 60], [10, 60], [4, 56]]), tones('blue', 1, 2, 3, 3, 4, 5), { round: 8, bias: -0.02 });
  for (const [x, dx] of [[9, -2], [20, 1]] as const) c.paint(c.capsule(x, 43, x + dx, 37, 1.6, 1.8), tones('blue', 1, 2, 3, 4), { round: 2 });
  const key = { o: INK(0), w: INK(5), n: col('blue', 1), m: col('blue', 3) };
  stamp(c, 6, 45, ['.ooo.', 'owwoo', 'owoon', 'oonmo', '.ooo.'], key); stamp(c, 17, 45, ['.ooo.', 'owwoo', 'owoon', 'oonmo', '.ooo.'], key);
  c.flat(c.ellipse(13.5, 54, 3.4, t ? 3 : 2), col('red', 0)); c.fillRect(12, t ? 55 : 54, 3, 1, col('pink', 1));
  c.fillRect(4, 51, 3, 2, col('pink', 1)); c.fillRect(21, 51, 3, 2, col('pink', 1));
  c.outline({ lit: false });
  // the tune
  const note = (x: number, y: number) => { c.fillRect(x, y, 2, 2, col('gold', 2)); c.fillRect(x + 2, y - 4, 1, 6, col('gold', 2)); c.set(x + 3, y - 4, col('gold', 1)); c.set(x + 4, y - 3, col('gold', 1)); };
  if (t) { note(2, 6); note(13, 5); note(21, 9); } else { note(4, 8); note(14, 6); }
  return c;
};
