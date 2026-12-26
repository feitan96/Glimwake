// Detailed 64x64 battle art for the last forms that arrive in Milestone 4.
import { Canvas, col, INK, type Mask, type Pt } from '../canvas';
import { blob, BRASS, flat, IRON, IRON_LIT, SNOW, stamp, streaks, stroke, tones } from '../detail';
import type { GlimArt } from './types';

/** Three layers of fire, from the outside in. `h` is the height, and `lean` moves the tip. */
function fire(c: Canvas, x: number, y: number, w: number, h: number, lean: number): void {
  for (const [k, color] of [[1, col('red', 3)], [0.7, col('red', 4)], [0.4, col('gold', 2)]] as const) {
    flat(c, [[x + lean * k, y - h * k], [x + w * 0.35 * k, y - h * 0.55 * k], [x + w * 0.5 * k, y - h * 0.2 * k], [x + w * 0.25 * k, y], [x - w * 0.25 * k, y], [x - w * 0.5 * k, y - h * 0.25 * k], [x - w * 0.3 * k, y - h * 0.6 * k]], color);
  }
}

// ── Hearthorn: solemn elk that carries a fireplace between its antlers ──
const PELT = tones('brown', 0, 1, 2, 2, 3, 4);
const PELT_FAR = tones('brown', 0, 0, 1, 1, 2);
const MANE = tones('red', 0, 1, 2, 3, 4);
const STONEWORK = [INK(0), ...tones('slate', 0, 1, 2), INK(4), INK(5)];

/** Mortar lines that turn a painted shape into laid stones. */
function courses(c: Canvas, m: Mask, gap: number): void {
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!m.d[y * m.w + x]) continue;
    const row = Math.floor(y / gap);
    if (y % gap === 0 || (x + row * 3) % 6 === 0) c.set(x, y, col('slate', 0));
  }
}

export const hearthornBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const fur = streaks(1.2, 5, 0.2, 4);
  const hoof = (x: number) => c.paint(c.poly([[x, 58], [x + 6, 58], [x + 7, 63], [x - 2, 63]]), STONEWORK, { round: 2 });
  // far legs
  c.paint(blob(c, [[31, 42], [37, 43], [36, 50], [36, 59], [31, 59], [32, 50]]), PELT_FAR, { round: 3 }); hoof(31);
  c.paint(blob(c, [[46, 42], [52, 43], [49, 50], [50, 59], [45, 59], [46, 51]]), PELT_FAR, { round: 3 }); hoof(45);
  // stub of a tail, still glowing
  c.paint(blob(c, [[57, 32 + b], [62, 30 + b], [63, 36 + b], [60, 40 + b], [57, 38 + b]]), MANE, { round: 3 });
  // heavy body with embers along the spine
  c.paint(blob(c, [[23, 31 + b], [32, 27 + b], [46, 28 + b], [57, 31 + b], [60, 39 + b], [56, 46], [44, 46 + b], [32, 48 + b], [24, 43 + b]]), PELT, { round: 10, tex: fur });
  for (const [x, y] of [[38, 28], [44, 28], [50, 29], [55, 31]] as const) { c.fillRect(x, y + b, 3, 1, col('red', 3)); c.set(x + 1, y + b, col('gold', 2)); }
  // near legs
  c.paint(blob(c, [[50, 34 + b], [58, 34 + b], [61, 41], [57, 48], [58, 59], [52, 59], [52, 49], [48, 43]]), PELT, { round: 5, tex: fur }); hoof(52);
  c.paint(blob(c, [[23, 38 + b], [31, 39 + b], [31, 47], [28, 52], [28, 59], [22, 59], [23, 50]]), PELT, { round: 4, tex: fur, bias: 0.05 }); hoof(22);
  // neck under a mane of banked coals
  c.paint(blob(c, [[17, 27 + b], [28, 23 + b], [35, 30 + b], [34, 40 + b], [27, 45 + b], [20, 40 + b]]), PELT, { round: 7, tex: fur });
  c.paint(blob(c, [[17, 34 + b], [22, 33 + b], [30, 29 + b], [36, 28 + b], [37, 36 + b], [34, 41 + b], [32, 47 + b], [29, 43 + b], [26, 51 + b], [23, 45 + b], [19, 46 + b], [19, 40 + b]]), MANE, { round: 5, tex: streaks(1.3, 4, 0.5, 8) });
  // antlers: two chimney breasts with tines, under one mantelpiece
  const tine = (x0: number, y0: number, x1: number, y1: number) => c.paint(c.capsule(x0, y0 + b, x1, y1 + b, 1.8, 0.9), STONEWORK, { round: 2 });
  tine(8, 18, 2, 13); tine(8, 13, 3, 6); tine(34, 18, 41, 14); tine(34, 13, 41, 7); tine(35, 21, 42, 21);
  c.flat(c.rect(11, 10 + b, 21, 13), INK(0));
  c.flat(c.rect(12, 18 + b, 19, 5), col('red', 0));
  fire(c, 21.5, 23 + b, 17, 12 + t, t ? 1.5 : -1.5);
  const left = c.poly([[6, 9 + b], [12, 9 + b], [13, 17 + b], [16, 25 + b], [11, 25 + b], [7, 18 + b]]);
  const right = c.poly([[31, 9 + b], [37, 9 + b], [36, 18 + b], [31, 26 + b], [26, 25 + b], [30, 17 + b]]);
  for (const m of [left, right]) { c.paint(m, STONEWORK, { round: 2 }); courses(c, m, 4); }
  c.paint(c.rect(3, 5 + b, 37, 4), PELT, { round: 1.5, bias: 0.12, tex: streaks(0, 7, 0.2, 2) });
  // on the shelf: a candle, a clock and a framed face
  c.fillRect(8, 1 + b, 2, 4, INK(5)); c.set(8, b, col('red', 4));
  c.paint(c.circle(21.5, 2.6 + b, 3), BRASS, { round: 2 }); c.fillRect(20, 1 + b, 3, 3, INK(5)); c.set(21, 2 + b, INK(0));
  c.paint(c.rect(31, 1 + b, 5, 4), BRASS, { round: 1 }); c.fillRect(32, 2 + b, 3, 2, col('blue', 3));
  // ear and long, grave head
  c.paint(blob(c, [[27, 27 + b], [33, 22 + b], [37, 24 + b], [34, 29 + b], [29, 31 + b]]), PELT, { round: 2 });
  c.paint(blob(c, [[13, 24 + b], [21, 22 + b], [29, 25 + b], [29, 32 + b], [21, 36 + b], [13, 39 + b], [6, 40 + b], [4, 36 + b], [8, 32 + b]]), PELT, { round: 6, bias: 0.05, tex: streaks(2.6, 5, 0.12, 2) });
  c.paint(blob(c, [[4, 36 + b], [9, 33 + b], [14, 36 + b], [12, 39 + b], [6, 40 + b]]), tones('brown', 2, 3, 4, 5), { round: 3, line: false });
  c.fillRect(3, 35 + b, 4, 2, INK(0)); c.set(4, 35 + b, INK(3));
  c.line(6, 39 + b, 13, 37 + b, col('brown', 0));
  stamp(c, 16, 27 + b, ['.oooo', 'owrro', 'oorgo', '.ooo.'], { o: INK(0), w: INK(5), r: col('red', 3), g: col('gold', 2) });
  c.line(15, 26 + b, 20, 25 + b, col('brown', 4));
  c.outline({ lit: false });
  for (const [x, y] of t ? [[25, 8], [17, 11]] as const : [[18, 9], [26, 12]] as const) c.set(x, y + b, col('gold', 2));
  return c;
};

// ── Moorwhal: whale with a moored jetty on its back ──
const HIDE = tones('blue', 0, 1, 1, 2, 2, 3);
const KEEL = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];
const TIMBER = tones('brown', 1, 2, 3, 3, 4, 5);

export const moorwhalBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // flukes, lifted out of the water
  c.paint(blob(c, [[54, 38], [57, 30 - b], [53, 24 - b], [50, 19 - b], [57, 20 - b], [60, 25 - b], [63, 19 - b], [63, 29 - b], [62, 38], [58, 45]]), HIDE, { round: 4, bias: -0.04 });
  // far flipper
  c.paint(blob(c, [[30, 53], [37, 52], [41, 59], [37, 62], [31, 59]]), tones('blue', 0, 0, 1, 1, 2), { round: 3 });
  // the great body
  const body = blob(c, [[1, 40 + b], [4, 31 + b], [14, 26 + b], [30, 25 + b], [46, 28 + b], [56, 34 + b], [61, 38 + b], [59, 46 + b], [48, 54 + b], [32, 58 + b], [14, 57 + b], [4, 50 + b]]);
  c.paint(body, HIDE, { round: 14, bias: 0.02, tex: streaks(0.08, 8, 0.12, 4) });
  // pleated throat
  const throat = Canvas.inter(body, blob(c, [[0, 45 + b], [10, 45 + b], [22, 48 + b], [38, 49 + b], [46, 55 + b], [30, 60 + b], [10, 60 + b], [1, 52 + b]]));
  c.paint(throat, KEEL, { round: 6, line: false });
  for (const y of [50, 53, 56]) stroke(c, [[4, y - 1 + b], [18, y + b], [34, y + b], [44, y - 1 + b]], col('slate', 1), throat);
  // long patient smile
  stroke(c, [[1, 43 + b], [8, 45 + b], [17, 45 + b], [23, 42 + b]], INK(0));
  stroke(c, [[2, 44 + b], [9, 46 + b], [18, 46 + b]], col('blue', 3), body);
  // kind eye with a wrinkle
  stamp(c, 23, 36 + b, ['.ooo.', 'owwoo', 'owmmo', 'oomso', '.ooo.'], { o: INK(0), w: INK(5), m: col('blue', 2), s: col('blue', 4) });
  stroke(c, [[22, 34 + b], [25, 33 + b], [29, 35 + b]], col('blue', 0)); stroke(c, [[23, 43 + b], [27, 42 + b], [30, 40 + b]], col('blue', 0));
  // harbor stones and barnacles grown into the skin
  for (const [x, y, r] of [[7, 34, 3.4], [13, 31, 3], [9, 39, 2.2], [48, 43, 3.6], [42, 46, 2.6], [53, 40, 2.4]] as const) c.paint(c.ellipse(x, y + b, r, r * 0.8), STONEWORK, { round: 2.5 });
  for (const [x, y] of [[17, 36], [38, 42], [46, 48], [15, 40]] as const) { c.fillRect(x, y + b, 2, 2, INK(4)); c.set(x, y + b, INK(5)); c.set(x + 1, y + 1 + b, INK(1)); }
  // near flipper
  c.paint(blob(c, [[24, 48 + b], [33, 48 + b], [33, 55], [27, 62], [18, 63], [19, 58], [23, 54]]), HIDE, { round: 4, bias: 0.08 });
  // the jetty: posts driven into the back, planks, a rail
  for (const x of [17, 27, 37, 47]) { c.paint(c.rect(x, 19 + b, 3, 11), tones('brown', 0, 1, 2, 3), { round: 1.5 }); c.fillRect(x, 27 + b, 3, 2, col('green', 2)); }
  c.paint(c.poly([[12, 17 + b], [53, 17 + b], [55, 20 + b], [10, 20 + b]]), TIMBER, { round: 1, bias: 0.08 });
  c.paint(c.rect(10, 20 + b, 45, 3), tones('brown', 1, 1, 2, 2, 3), { round: 1 });
  for (let x = 15; x < 54; x += 5) c.line(x, 17 + b, x - 1, 22 + b, col('brown', 0));
  // a bollard with a mooring rope that hangs down the flank
  c.paint(c.rect(41, 12 + b, 5, 6), IRON_LIT, { round: 2 }); c.paint(c.ellipse(43.5, 12 + b, 3.6, 1.6), IRON_LIT, { round: 1.5 });
  const rope = c.curve([44, 15 + b], [54, 27 + b], [46, 35 + b], 1.4);
  c.paint(rope, tones('brown', 2, 3, 4, 5), { round: 1.5 });
  for (const [x, y] of [[47, 19], [49, 23], [50, 27], [48, 32]] as const) c.set(x, y + b, col('brown', 1));
  // the harbor lamp somebody left lit
  c.fillRect(20, 7 + b, 2, 11, col('brown', 1)); c.fillRect(20, 7 + b, 1, 11, col('brown', 3));
  c.paint(c.rect(17, 2 + b, 8, 7), t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 2, 2), { round: 3 });
  c.paint(c.poly([[16, 3 + b], [21, -1 + b], [26, 3 + b]]), IRON_LIT, { round: 1.5 }); c.fillRect(17, 9 + b, 8, 1, col('slate', 0));
  // crate and gull, both waiting
  c.paint(c.rect(28, 12 + b, 7, 6), TIMBER, { round: 1 }); c.line(28, 15 + b, 34, 15 + b, col('brown', 1));
  c.paint(blob(c, [[29, 9 + b], [33, 8 + b], [37, 10 + b], [34, 12 + b], [30, 12 + b]]), SNOW, { round: 2 }); c.paint(c.circle(30, 7.6 + b, 2), SNOW, { round: 1.5 }); c.fillRect(27, 8 + b, 2, 1, col('gold', 1)); c.set(30, 7 + b, INK(0));
  c.outline({ lit: false });
  // water running off the tail
  for (const [x, y] of t ? [[51, 30], [48, 25]] as const : [[50, 28], [49, 33]] as const) { c.set(x, y, col('blue', 5)); c.fillRect(x, y + 1, 1, 2, col('blue', 4)); }
  return c;
};

// ── Verdantome: owl spirit whose wings are open books ──
const PAGE = tones('brown', 3, 4, 5, 5);
const BARK = tones('brown', 0, 1, 2, 2, 3, 4);
const PLUME = tones('green', 0, 1, 2, 3, 3, 4);

export const verdantomeBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const lift = t ? -3 : 0;
  for (const s of [1, -1] as const) {
    const X = (x: number) => 32 + s * x;
    const dim = s > 0 ? -0.1 : 0.04;
    // green cover with gilt corners
    const cover: Pt[] = [[X(6), 20 + b], [X(17), 12 + lift], [X(31), 7 + lift], [X(31), 40 + lift], [X(20), 47 + lift / 2], [X(7), 50 + b]];
    c.paint(c.poly(cover), PLUME, { round: 3, bias: dim - 0.1 });
    for (const [x, y] of [[31, 7], [31, 38]] as const) c.paint(c.poly([[X(x), y + lift], [X(x - 5), y + lift + 1], [X(x), y + lift + 5]]), BRASS, { round: 1.5 });
    // three pages, each a little shorter, with leaf-shaped ends
    for (const [k, p] of [[0, 29], [1, 25], [2, 21]] as const) {
      const page = blob(c, [[X(6), 21 + k * 2 + b], [X(p * 0.6), 13 + k * 2 + lift], [X(p), 10 + k * 3 + lift], [X(p + 0.5), 24 + k + lift], [X(p - 1), 37 - k * 2 + lift], [X(p * 0.6), 43 - k * 2 + lift / 2], [X(7), 47 - k * 2 + b]]);
      c.paint(page, PAGE, { round: 3, bias: dim });
      if (k === 2) {
        for (let y = 20; y < 38; y += 3) { const w = 10 + ((y * 7) % 5); for (let q = 9; q < 9 + w; q++) if (page.d[Math.round(y + lift * (q / 24)) * 64 + X(q)] && (q + y) % 5) c.set(X(q), y + lift * (q / 24), INK(2)); }
        // one pressed flower on the left page, a drawn leaf on the right
        const [fx, fy] = [X(15), 31 + lift];
        c.fillRect(fx - 4, fy - 4, 9, 9, col('brown', 5));
        if (s < 0) { for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]] as const) c.fillRect(fx + dx, fy + dy, 2, 2, col('pink', 1)); c.fillRect(fx, fy, 2, 2, col('gold', 2)); }
        else { flat(c, [[fx - 3, fy + 3], [fx - 2, fy - 2], [fx + 3, fy - 3], [fx + 2, fy + 2]], col('green', 3)); c.line(fx - 3, fy + 3, fx + 2, fy - 2, col('green', 1)); }
      }
    }
    // living leaves for the last feathers
    for (const [x, y, a] of [[29, 41, 1.2], [23, 47, 1.35], [16, 50, 1.5]] as const) c.paint(c.ellipse(X(x), y + lift / 2, 6, 2.8, s * a), PLUME, { round: 2.5, bias: dim });
  }
  // ribbon bookmark kept from its first days
  c.paint(blob(c, [[29, 50], [35, 50], [36, 57], [34, 63], [32, 60], [29, 63], [28, 57]]), tones('red', 0, 1, 2, 2, 3), { round: 2 });
  // roots for talons
  for (const x of [26, 38]) for (const d of [-3, 0, 3]) c.paint(c.capsule(x, 52, x + d, 58, 1.8, 1), BARK, { round: 1.5 });
  // bark body with a bib of leaves
  c.paint(blob(c, [[22, 26 + b], [32, 23 + b], [42, 26 + b], [44, 38 + b], [40, 50 + b], [32, 54 + b], [24, 50 + b], [20, 38 + b]]), BARK, { round: 9, tex: streaks(1.5, 6, 0.36, 5) });
  for (const [y, xs] of [[46, [28, 32, 36]], [41, [26, 30, 34, 38]], [36, [24, 28, 32, 36, 40]]] as const) for (const x of xs) c.paint(blob(c, [[x - 3, y - 4 + b], [x + 3, y - 4 + b], [x + 2, y + 2 + b], [x, y + 5 + b], [x - 2, y + 2 + b]]), PLUME, { round: 2 });
  // broad head, tufts like quills
  for (const s of [-1, 1] as const) c.paint(blob(c, [[32 + s * 6, 13 + b], [32 + s * 11, 5 + b], [32 + s * 17, 1 + b], [32 + s * 16, 10 + b], [32 + s * 12, 18 + b]]), PLUME, { round: 2.5, tex: streaks(s > 0 ? -0.8 : 0.8, 4, 0.4, 4) });
  c.paint(blob(c, [[17, 21 + b], [20, 11 + b], [32, 7 + b], [44, 11 + b], [47, 21 + b], [42, 31 + b], [32, 34 + b], [22, 31 + b]]), PLUME, { round: 8, tex: streaks(1.4, 4, 0.2, 9) });
  // heart-shaped face
  c.paint(blob(c, [[20, 20 + b], [25, 14 + b], [32, 17 + b], [39, 14 + b], [44, 20 + b], [41, 27 + b], [32, 32 + b], [23, 27 + b]]), PAGE, { round: 4, line: false });
  for (const x of [25.5, 38.5]) {
    c.flat(c.circle(x, 21.5 + b, 5.2), col('brown', 1)); c.flat(c.circle(x, 21.5 + b, 4.3), col('gold', 1)); c.flat(c.circle(x, 22 + b, 3.4), col('gold', 2));
    c.flat(c.circle(x, 21.5 + b, 2.2), INK(0)); c.fillRect(Math.floor(x) - 2, 19 + b, 2, 2, INK(5));
  }
  stroke(c, [[19, 17 + b], [25, 15 + b], [31, 19 + b]], col('green', 0)); stroke(c, [[33, 19 + b], [39, 15 + b], [45, 17 + b]], col('green', 0));
  c.paint(c.poly([[30, 24 + b], [34, 24 + b], [32, 30 + b]]), BRASS, { round: 1.5 });
  c.outline({ lit: false });
  return c;
};

// ── Foundrake: squat dragon of cooling slag ──
const SLAG = [INK(0), INK(0), INK(1), col('slate', 0), col('slate', 1), col('slate', 2)];
const SLAG_FAR = [INK(0), INK(0), INK(1), INK(1), col('slate', 0)];

/** A glowing crack: a dark lip, then heat, brightest in the middle. */
function crack(c: Canvas, pts: Pt[], hot: boolean): void {
  stroke(c, pts.map(([x, y]): Pt => [x, y + 1]), col('red', 1));
  stroke(c, pts, col('red', hot ? 4 : 3));
  const [x, y] = pts[Math.floor(pts.length / 2)];
  c.fillRect(Math.round(x), Math.round(y), 2, 1, col('gold', 2));
}

export const foundrakeBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const rough = streaks(0.7, 4, 0.34, 6, 2);
  // tail that ends in a casting ladle, still full
  c.paint(c.curve([47, 50], [66, 54], [58, 31 + b], 5.4, 2.6), SLAG, { round: 4, tex: rough });
  c.paint(blob(c, [[50, 20 + b], [63, 20 + b], [62, 28 + b], [57, 32 + b], [52, 28 + b]]), IRON_LIT, { round: 3 });
  c.flat(c.ellipse(56.5, 20.5 + b, 6, 2), col('red', 1)); c.flat(c.ellipse(56.5, 20.5 + b, 4.8, 1.3), col('red', t ? 4 : 3)); c.fillRect(54, 20 + b, 3, 1, col('gold', 2));
  // far legs
  c.paint(blob(c, [[28, 48], [36, 48], [37, 58], [36, 62], [26, 62], [27, 56]]), SLAG_FAR, { round: 3 });
  // plates of crust standing up along the back
  for (const [x, y, h] of [[31, 22, 10], [39, 25, 11], [46, 31, 10], [51, 38, 8]] as const) {
    c.paint(c.poly([[x - 5, y + 6 + b], [x + 1, y - h + 5 + b], [x + 6, y + 7 + b]]), SLAG, { round: 2.5, bias: 0.06 });
    c.line(x - 3, y + 5 + b, x + 4, y + 6 + b, col('red', 3));
  }
  // broad low body
  c.paint(blob(c, [[17, 30 + b], [30, 25 + b], [43, 29 + b], [53, 39 + b], [55, 50], [48, 58], [30, 59], [18, 54], [14, 42 + b]]), SLAG, { round: 11, tex: rough });
  // molten belly behind iron furnace bars
  const belly = blob(c, [[15, 41 + b], [24, 39 + b], [33, 44 + b], [34, 52], [28, 58], [19, 57], [14, 50]]);
  c.paint(belly, tones('red', 1, 2, 3, 3, 4), { round: 5, line: false, bias: t ? 0.12 : 0 });
  c.flat(Canvas.inter(belly, c.ellipse(23, 50, 5.4, 5)), col('gold', 2)); c.flat(Canvas.inter(belly, c.ellipse(22.5, 50, 2.6, 2.8)), INK(5));
  for (const y of [44, 49, 54]) { stroke(c, [[13, y + b / 2], [23, y + 2 + b / 2], [34, y + b / 2]], INK(0), belly); stroke(c, [[13, y - 1 + b / 2], [23, y + 1 + b / 2], [34, y - 1 + b / 2]], col('slate', 1), belly); }
  crack(c, [[36, 34 + b], [40, 38 + b], [38, 42 + b], [43, 46 + b]], !!t); crack(c, [[45, 36 + b], [48, 41 + b], [47, 45 + b]], !t); crack(c, [[30, 31 + b], [34, 33 + b], [33, 37 + b]], !!t);
  // near legs, fists like anvils
  c.paint(blob(c, [[39, 45], [49, 43], [55, 50], [54, 58], [47, 61], [39, 57]]), SLAG, { round: 5, tex: rough, bias: 0.1 });
  c.paint(blob(c, [[38, 58], [48, 56], [57, 59], [57, 63], [35, 63], [35, 60]]), IRON, { round: 2.5, bias: 0.08 });
  c.paint(blob(c, [[13, 39 + b], [20, 40 + b], [20, 50], [17, 57], [9, 57], [9, 48]]), SLAG, { round: 4, tex: rough, bias: 0.12 });
  c.paint(blob(c, [[7, 57], [17, 55], [21, 59], [20, 63], [3, 63], [4, 59]]), IRON, { round: 2.5, bias: 0.14 });
  for (const x of [8, 13, 41, 47, 52]) c.line(x, 60, x, 62, INK(0));
  crack(c, [[12, 44], [15, 48], [13, 52]], !t); crack(c, [[45, 48], [49, 51], [47, 55]], !!t);
  // chimney horns
  for (const [x, dx] of [[31, 5], [22, 3]] as const) {
    c.paint(c.poly([[x - 3, 15 + b], [x + dx - 3, 3 + b], [x + dx + 4, 3 + b], [x + 5, 17 + b]]), IRON_LIT, { round: 2.5, bias: -0.1 });
    c.paint(c.rect(x + dx - 4, 2 + b, 9, 3), IRON_LIT, { round: 1 });
    c.fillRect(x + dx - 2, 1 + b, 5, 1, col('red', t ? 4 : 3));
  }
  // blunt head, heavy jaw full of heat
  c.paint(blob(c, [[6, 35 + b], [16, 33 + b], [30, 32 + b], [32, 39 + b], [24, 44 + b], [11, 44 + b], [5, 40 + b]]), SLAG, { round: 4, bias: 0.06, tex: rough });
  c.flat(blob(c, [[4, 31 + b], [16, 30 + b], [30, 29 + b], [31, 34 + b], [16, 37 + b], [5, 36 + b]]), col('red', 2)); c.flat(blob(c, [[7, 32 + b], [17, 32 + b], [28, 31 + b], [17, 35 + b], [8, 35 + b]]), col('red', 4));
  c.paint(blob(c, [[3, 27 + b], [7, 20 + b], [16, 14 + b], [28, 12 + b], [36, 19 + b], [36, 28 + b], [29, 32 + b], [16, 31 + b], [6, 33 + b]]), SLAG, { round: 8, bias: 0.08, tex: rough });
  for (const [x, y] of [[7, 32], [12, 31], [18, 31], [24, 31]] as const) c.paint(c.poly([[x, y + b], [x + 4, y + b], [x + 2, y + 4 + b]]), [INK(3), INK(4), INK(5)], { round: 1 });
  for (const [x, y] of [[10, 40], [16, 40], [22, 39]] as const) c.paint(c.poly([[x, y - 1 + b], [x + 3, y - 1 + b], [x + 1.5, y - 5 + b]]), [INK(3), INK(4), INK(5)], { round: 1 });
  c.fillRect(5, 24 + b, 2, 2, col('red', 3)); c.fillRect(9, 23 + b, 2, 2, col('red', 3));
  // proud eye under a ledge of crust
  stamp(c, 17, 20 + b, ['oooooo', 'oggwgo', '.oghgo', '..ooo.'], { o: INK(0), g: col('gold', 1), w: INK(5), h: INK(0) });
  stroke(c, [[14, 18 + b], [20, 17 + b], [26, 20 + b]], col('slate', 2));
  crack(c, [[28, 17 + b], [31, 21 + b], [29, 25 + b]], !!t);
  c.outline({ lit: false });
  // smoke
  for (const [x, y, r] of t ? [[41, 1, 1.6], [28, 0, 1.4]] as const : [[39, 1, 1.4], [30, 1, 1.6]] as const) c.flat(c.circle(x, y, r), INK(3));
  return c;
};

// ── Belfright: belfry ghoul-bat that rings at midnight ──
const SLATE_ROOF = [INK(0), ...tones('purple', 0, 1, 1, 2, 3)];
const SHROUD = [INK(0), ...tones('purple', 0, 0, 1, 1, 2)];

export const belfrightBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const lift = t ? -3 : 0;
  // wings like torn curtains on copper rails
  for (const s of [1, -1] as const) {
    const X = (x: number) => 32 + s * x;
    const wing = c.poly([[X(8), 25 + b], [X(18), 13 + lift], [X(27), 9 + lift], [X(31), 16 + lift], [X(31), 38 + lift], [X(29), 53 + lift], [X(26), 43 + lift], [X(23), 58 + lift], [X(19), 46 + lift], [X(15), 57 + lift / 2], [X(11), 46]]);
    c.paint(wing, SHROUD, { round: 6, bias: s < 0 ? 0.1 : -0.04, tex: streaks(1.5, 9, 0.4, s + 4, 2.4) });
    for (const [x0, y0, x1, y1] of [[27, 10, 29, 50], [24, 11, 23, 54], [19, 13, 15, 52]] as const) stroke(c, [[X(x0), y0 + lift], [X((x0 + x1) / 2 + 1), (y0 + y1) / 2 + lift], [X(x1), y1 + lift]], col('purple', s < 0 ? 2 : 1), wing);
    const rail: Pt[] = [[X(8), 25 + b], [X(18), 12 + lift], [X(28), 9 + lift]];
    stroke(c, rail.map(([x, y]): Pt => [x, y + 1]), col('brown', 1)); stroke(c, rail, s < 0 ? col('gold', 1) : col('gold', 0));
    c.paint(c.poly([[X(26), 10 + lift], [X(30), 1 + lift], [X(31), 11 + lift]]), IRON_LIT, { round: 1.5 });
  }
  // the ghoul thins into mist below the tower
  c.paint(blob(c, [[22, 48], [42, 48], [44, 55], [39, 57 + b], [38, 63], [33, 58 + b], [29, 63], [26, 57 + b], [20, 57]]), SHROUD, { round: 5, bias: 0.06, tex: streaks(1.5, 7, 0.3, 2) });
  // tower body: old stones around an open arch
  const tower = c.poly([[21, 28 + b], [43, 28 + b], [45, 52 + b], [19, 52 + b]]);
  c.paint(tower, IRON_LIT, { round: 4, bias: 0.02, grad: 0.15 });
  for (let y = 31; y < 53; y += 5) { c.line(19, y + b, 45, y + b, col('slate', 0)); for (let x = 20 + ((y / 5) % 2 < 1 ? 0 : 3); x < 45; x += 7) c.line(x, y + b, x, y + 4 + b, col('slate', 0)); }
  const arch = Canvas.union(c.circle(32, 37 + b, 8), c.rect(24, 37 + b, 16, 13));
  c.paint(Canvas.union(c.circle(32, 37 + b, 9.4), c.rect(22, 37 + b, 19, 13)), IRON_LIT, { round: 2 });
  c.flat(arch, INK(0)); c.flat(Canvas.inter(arch, c.ellipse(32, 46 + b, 8, 6)), col('purple', 0));
  // the bell that swings inside it
  const sw = t ? 2 : -2;
  c.line(32, 30 + b, 32 + sw / 2, 34 + b, col('gold', 0));
  c.paint(blob(c, [[29 + sw / 2, 35 + b], [32 + sw / 2, 33 + b], [35 + sw / 2, 35 + b], [36 + sw, 41 + b], [38.5 + sw, 45 + b], [32 + sw, 47 + b], [25.5 + sw, 45 + b], [28 + sw, 41 + b]]), BRASS, { round: 4, grad: 0.5 });
  c.paint(c.circle(32 - sw * 0.6, 48 + b, 1.8), BRASS, { round: 1.5 });
  c.fillRect(18, 51 + b, 28, 2, col('slate', 2)); c.fillRect(18, 53 + b, 28, 1, col('slate', 0));
  // furry shoulders, then the head under a crooked spire
  c.paint(blob(c, [[19, 30 + b], [24, 26 + b], [40, 26 + b], [45, 30 + b], [41, 34 + b], [37, 31 + b], [32, 35 + b], [27, 31 + b], [23, 34 + b]]), IRON, { round: 3, bias: 0.06, tex: streaks(1.5, 3, 0.4, 5) });
  c.paint(blob(c, [[20, 21 + b], [25, 15 + b], [39, 15 + b], [44, 21 + b], [41, 28 + b], [32, 31 + b], [23, 28 + b]]), IRON, { round: 6, bias: 0.12, tex: streaks(1.3, 3, 0.16, 8) });
  for (const s of [-1, 1] as const) c.paint(blob(c, [[32 + s * 9, 20 + b], [32 + s * 15, 11 + b], [32 + s * 20, 10 + b], [32 + s * 17, 18 + b], [32 + s * 12, 25 + b]]), IRON, { round: 2.5, bias: s < 0 ? 0.12 : -0.04 });
  c.paint(c.poly([[17, 18 + b], [27, 8 + b], [34, 0], [36, 8 + b], [47, 18 + b], [32, 21 + b]]), SLATE_ROOF, { round: 5, bias: 0.06 });
  for (const [y, w] of [[8, 4], [12, 8], [16, 12]] as const) for (let x = 32 - w; x <= 32 + w; x += 4) c.line(x, y + b, x + 2, y + 1 + b, col('purple', 0));
  stroke(c, [[17, 18 + b], [32, 21 + b], [47, 18 + b]], col('gold', 1));
  c.fillRect(33, 0, 2, 2, col('gold', 2));
  // midnight eyes and a grin with two fangs
  const key = { o: INK(0), g: col('gold', t ? 2 : 1), w: INK(5) };
  stamp(c, 23, 21 + b, ['ooo...', 'oggoo.', 'ogwggo', '.oggo.'], key); stamp(c, 35, 21 + b, ['...ooo', '.ooggo', 'oggwgo', '.oggo.'], key);
  stroke(c, [[27, 27 + b], [32, 29 + b], [37, 27 + b]], INK(0)); c.line(29, 28 + b, 29, 30 + b, INK(5)); c.line(35, 28 + b, 35, 30 + b, INK(5));
  c.outline({ lit: false });
  // the sound itself
  for (const s of t ? [1] : [-1]) { stroke(c, [[32 + s * 12, 40], [32 + s * 14, 44], [32 + s * 12, 48]], col('gold', 2)); stroke(c, [[32 + s * 15, 38], [32 + s * 18, 44], [32 + s * 15, 50]], col('gold', 1)); }
  return c;
};

// ── Yarnulf: great wolf whose fur unravels into yarn ──
const FLEECE = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];
const FLEECE_FAR = [col('slate', 0), col('slate', 1), col('slate', 2), col('slate', 2), col('frost', 0)];
const WOOL = tones('red', 0, 1, 2, 2, 3);

/** Rows of little knitted loops that follow the shape. */
function loops(c: Canvas, m: Mask, color: number): void {
  for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
    if (!m.d[y * m.w + x] || !m.d[(y + 2) * m.w + x] || !m.d[y * m.w + x + 2]) continue;
    const [u, v] = [((x + (Math.floor(y / 4) % 2) * 3) % 6 + 6) % 6, y % 4];
    if ((v === 0 && (u === 1 || u === 5)) || (v === 1 && (u === 2 || u === 4)) || (v === 2 && u === 3)) c.set(x, y, color);
  }
}

export const yarnulfBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const wool = streaks(1, 4, 0.26, 7);
  // tail: a loose hank, its strand running down to the ball
  c.paint(blob(c, [[49, 33 + b], [54, 24 - b], [60, 17 - b], [63, 24 - b], [62, 36], [57, 43], [51, 41]]), FLEECE, { round: 5, tex: streaks(-1.1, 6, 0.5, 3) });
  for (const o of [0, 3, 6]) stroke(c, [[52 + o * 0.6, 37 - o * 0.3], [56 + o * 0.6, 28 - b], [60 + o * 0.3, 20 - b + o]], col('slate', 2));
  // far legs
  c.paint(blob(c, [[25, 42], [31, 43], [30, 51], [31, 60], [25, 60], [25, 51]]), FLEECE_FAR, { round: 3 });
  c.paint(blob(c, [[40, 41], [47, 42], [43, 50], [45, 60], [39, 60], [40, 52]]), FLEECE_FAR, { round: 3 });
  // body, knitted across the flank
  c.paint(blob(c, [[20, 32 + b], [28, 27 + b], [42, 28 + b], [52, 32 + b], [55, 39 + b], [50, 46], [38, 47 + b], [26, 49 + b], [19, 43 + b]]), FLEECE, { round: 9, tex: wool });
  const flank = blob(c, [[32, 30 + b], [43, 29 + b], [51, 34 + b], [50, 41 + b], [40, 44 + b], [32, 42 + b]]);
  loops(c, flank, col('slate', 2));
  // fringe where the belly comes undone
  for (const [x, l] of [[28, 6], [32, 9], [36, 5], [40, 8], [44, 5]] as const) stroke(c, [[x, 45 + b], [x - 1, 45 + l / 2 + b], [x + 1, 45 + l + b]], col('frost', x % 8 ? 0 : 1));
  // near legs, paws in odd socks
  c.paint(blob(c, [[46, 34 + b], [54, 34 + b], [57, 41], [53, 47], [55, 53], [55, 60], [49, 60], [49, 52], [45, 45]]), FLEECE, { round: 5, tex: wool });
  c.paint(blob(c, [[18, 38 + b], [26, 39 + b], [26, 48], [23, 54], [23, 60], [17, 60], [18, 51]]), FLEECE, { round: 4, tex: wool, bias: 0.05 });
  for (const [x, ramp] of [[25, 'slate'], [39, 'slate'], [49, 'red'], [16, 'teal']] as const) {
    c.paint(blob(c, [[x + 1, 54], [x + 7, 54], [x + 8, 59], [x + 7, 62], [x - 2, 62], [x - 2, 59]]), ramp === 'red' ? WOOL : tones(ramp, 0, 0, 1, 2), { round: 2.5 });
    if (ramp !== 'slate') { c.line(x + 1, 55, x + 6, 55, INK(5)); c.line(x, 58, x + 6, 58, INK(5)); }
  }
  // deep ruff in thick strands
  c.paint(blob(c, [[13, 28 + b], [22, 22 + b], [33, 22 + b], [39, 29 + b], [37, 38 + b], [33, 42 + b], [30, 48 + b], [26, 44 + b], [21, 49 + b], [18, 42 + b], [13, 42 + b], [12, 35 + b]]), FLEECE, { round: 7, tex: streaks(1.3, 5, 0.6, 4) });
  // grandmother's scarf, now a collar with one end flying
  c.paint(blob(c, [[33, 27 + b], [43, 24 - b], [52, 27 - b], [53, 32 - b], [44, 30 - b], [35, 33 + b]]), [col('red', 0), ...tones('gold', 0, 1, 1, 2)], { round: 2.5 });
  for (const x of [39, 44, 49]) c.line(x, 25, x + 1, 30, col('red', 2));
  for (const y of [27, 29, 31]) c.line(52, y - b, 55, y + 1 - b, col('gold', 1));
  const wrap = blob(c, [[12, 31 + b], [20, 34 + b], [31, 31 + b], [38, 26 + b], [39, 31 + b], [31, 37 + b], [20, 39 + b], [12, 36 + b]]);
  c.paint(wrap, [col('red', 0), ...tones('gold', 0, 1, 1, 2)], { round: 2.5 });
  for (const x of [15, 21, 27, 33]) stroke(c, [[x, 30 + b], [x + 1, 35 + b], [x, 40 + b]], col('red', 2), wrap);
  // far ear, broad wise head, muzzle
  c.paint(c.poly([[13, 14 + b], [14, 2 + b], [21, 10 + b]]), FLEECE_FAR, { round: 3 });
  c.paint(blob(c, [[10, 17 + b], [17, 10 + b], [27, 10 + b], [34, 16 + b], [36, 25 + b], [30, 31 + b], [18, 32 + b], [10, 31 + b], [2, 30 + b], [1, 26 + b], [6, 23 + b]]), FLEECE, { round: 8, bias: 0.03, tex: streaks(0.5, 4, 0.14, 6) });
  c.paint(blob(c, [[31, 17 + b], [35, 18 + b], [40, 23 + b], [37, 26 + b], [38, 30 + b], [32, 30 + b], [28, 25 + b]]), FLEECE, { round: 3, tex: streaks(0.6, 4, 0.5, 2) });
  c.paint(blob(c, [[1, 26 + b], [9, 23 + b], [16, 26 + b], [22, 26 + b], [20, 31 + b], [10, 32 + b], [3, 30 + b]]), SNOW, { round: 3, line: false });
  c.paint(c.poly([[23, 13 + b], [29, 0 + b], [35, 18 + b]]), FLEECE, { round: 3.5 }); c.paint(c.poly([[26, 13 + b], [29, 5 + b], [32, 16 + b]]), tones('pink', 0, 0, 1), { round: 2, line: false });
  stamp(c, 0, 24 + b, ['.ooo', 'owoo', '.oo.'], { o: INK(0), w: INK(4) });
  stroke(c, [[4, 30 + b], [9, 30 + b], [15, 28 + b]], INK(1));
  // calm gold eyes, button-bright, and a russet mark left from its first coat
  stamp(c, 9, 19 + b, ['.oo', 'owg', 'ogg', '.oo'], { o: INK(0), w: INK(5), g: col('gold', 1) });
  stamp(c, 18, 18 + b, ['.ooo.', 'owggo', 'oggho', '.ooo.'], { o: INK(0), w: INK(5), g: col('gold', 1), h: INK(0) });
  stroke(c, [[17, 16 + b], [20, 15 + b], [24, 17 + b]], col('slate', 1));
  for (const [x, y] of [[14, 12], [16, 11], [15, 14], [17, 13]] as const) c.fillRect(x, y + b, 2, 1, col('red', 3));
  c.outline({ lit: false });
  // the ball it is slowly becoming, or slowly rolling up
  stroke(c, [[61, 34], [63, 42], [59, 48], [61, 53]], col('frost', 0));
  const ball = new Canvas(64, 64);
  ball.paint(ball.circle(59, 58, 4.6), FLEECE, { round: 4 });
  for (const o of [-2, 0, 2]) stroke(ball, [[55 + o, 61], [59 + o, 57], [62 + o, 54]], col('slate', 2), ball.circle(59, 58, 4.4));
  ball.outline({ lit: false });
  c.blit(ball, 0, 0);
  return c;
};
