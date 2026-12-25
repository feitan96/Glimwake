// Detailed 64x64 battle art for the Glims met in Wickham and Mossback.
import { Canvas, col, INK, type Mask, type Pt } from '../canvas';
import { blob, BRASS, flat, stamp, streaks, stroke, tones } from '../detail';
import type { GlimArt } from './types';

const IRON = [INK(0), ...tones('slate', 0, 0, 1, 1, 2)];
const IRON_LIT = [INK(0), ...tones('slate', 0, 1, 2), INK(4), INK(5)];
const SNOW = [INK(2), INK(3), INK(4), INK(5), INK(5)];

/** A four-point spark. */
function spark(c: Canvas, x: number, y: number, big = false): void {
  const r = big ? 2 : 1;
  for (let i = -r; i <= r; i++) { c.set(x + i, y, col('gold', 1)); c.set(x, y + i, col('gold', 1)); }
  c.set(x, y, INK(5));
}

/** A small jagged bolt. */
const bolt = (c: Canvas, x: number, y: number): void => stamp(c, x, y, ['..gg', '.gg.', 'gwwg', '.gg.', 'gg..'], { g: col('gold', 1), w: col('gold', 2) });

// ── Filamite: caterpillar with a porch-light bulb ──
const AMBER = [col('brown', 1), ...tones('gold', 0, 1, 1, 2, 2)];
const AMBER_FAR = [col('brown', 1), ...tones('gold', 0, 0, 1, 1, 2)];

export const filamiteBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // plug at the tail end
  for (const y of [45, 49]) c.fillRect(60, y - b, 3, 1, INK(4));
  c.paint(blob(c, [[55, 43 - b], [60, 43 - b], [61, 47 - b], [60, 51 - b], [55, 51 - b]]), IRON, { round: 2 });
  // body, humped in the middle, each segment banded
  const segs: Pt[][] = [[[53, 50 - b], [7, 8]], [[45, 47 - b], [8, 10]], [[35, 49], [8.5, 10]], [[27, 52], [8, 8.5]]];
  segs.forEach(([[x, y], [rx, ry]], i) => {
    for (const dx of [-2, 3]) c.paint(c.capsule(x + dx, y + 5, x + dx - 1, 60, 1.8, 2), IRON, { round: 2 });
    const seg = c.ellipse(x, y, rx, ry);
    c.paint(seg, AMBER_FAR, { round: 6, tex: streaks(1.5, 3, 0.1, i + 2) });
    stroke(c, [[x + 1, y - ry], [x - 2.5, y], [x + 1, y + ry]], col('gold', 0), seg);
    c.flat(Canvas.inter(c.circle(x + 2, y - ry * 0.35, 1.6), seg), col('red', 3));
  });
  // round head with blushing cheeks
  c.paint(blob(c, [[6, 44 + b], [9, 35 + b], [17, 31 + b], [26, 34 + b], [30, 43 + b], [27, 53 + b], [18, 57 + b], [9, 53 + b]]), AMBER, { round: 9, bias: -0.08 });
  // screw cap, brass thread by thread
  for (const y of [32, 29, 26]) c.paint(c.ellipse(17.5, y + b, 5.6, 2.2), IRON_LIT, { round: 2 });
  // glass bulb: glow, filament, reflection
  const bulb = blob(c, [[17, 3 + b], [24, 6 + b], [27, 13 + b], [24, 20 + b], [21, 25 + b], [14, 25 + b], [11, 20 + b], [8, 13 + b], [11, 6 + b]]);
  c.flat(bulb, col('gold', t ? 2 : 1));
  const inside = (m: Mask, color: number) => c.flat(Canvas.inter(m, bulb), color);
  inside(c.ellipse(17.5, 14 + b, 8.4, 9.6), col('gold', 2));
  inside(c.ellipse(17.5, 14 + b, 5.6 + t, 6.6 + t), INK(5));
  c.line(15, 24 + b, 14, 15 + b, col('brown', 3)); c.line(20, 24 + b, 21, 15 + b, col('brown', 3));
  stroke(c, [[14, 15 + b], [15, 11 + b], [17, 15 + b], [19, 11 + b], [21, 15 + b]], col('red', t ? 3 : 2));
  stroke(c, [[11, 15 + b], [11, 10 + b], [14, 6 + b]], INK(5));
  // eyes, mouth, cheeks
  const key = { o: INK(0), w: INK(5), a: col('brown', 1), g: col('gold', 1) };
  stamp(c, 8, 39 + b, ['.oo.', 'owwo', 'owoo', 'oaao', 'oggo', '.oo.'], key);
  stamp(c, 18, 38 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooooo', 'oaago', 'oaggo', '.ooo.'], key);
  stroke(c, [[12, 49 + b], [14, 51 + b], [17, 49 + b]], col('brown', 1));
  c.fillRect(8, 47 + b, 3, 2, col('red', 3)); c.fillRect(22, 47 + b, 4, 2, col('red', 3));
  c.outline({ lit: false });
  for (const [x, y] of t ? [[4, 8], [31, 5], [33, 19]] as const : [[3, 15], [32, 10], [28, 24]] as const) spark(c, x, y, true);
  return c;
};

// ── Cocoil: stubborn cocoon of humming copper wire ──
const COPPER = [...tones('brown', 0, 1, 2), col('gold', 0), ...tones('red', 3, 4), col('gold', 2)];

export const cocoilBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  // iron foot with bolts
  c.paint(blob(c, [[13, 57], [19, 53], [45, 53], [51, 57], [51, 61], [44, 63], [20, 63], [13, 61]]), IRON, { round: 4 });
  for (const x of [18, 45]) { c.fillRect(x, 58, 2, 2, INK(4)); c.set(x + 1, 59, col('slate', 0)); }
  // hook and porcelain insulator on top
  stroke(c, [[33, 8], [35, 4], [32, 1], [29, 3]], col('slate', 2)); stroke(c, [[34, 8], [36, 4], [32, 0], [28, 3]], col('slate', 1));
  c.paint(c.ellipse(32.5, 9, 5, 3), SNOW, { round: 2 });
  // windings, widest at the middle; the coil hums sideways with the idle
  const rings = [[13, 9], [18, 12], [23, 14], [28, 15.5], [33, 16.5], [38, 17], [43, 16.5], [48, 15], [53, 12]];
  for (let i = rings.length - 1; i >= 0; i--) {
    const [y, rx] = rings[i];
    const x = 32 + (t ? (i % 2 ? 0.6 : -0.6) : 0);
    const m = c.ellipse(x, y, rx, 4.4);
    c.paint(m, COPPER, { round: 4, grad: 0.55, bias: -0.06 });
    stroke(c, [[x - rx, y], [x - rx * 0.4, y + 2.4], [x + rx * 0.5, y + 2], [x + rx, y - 0.5]], col('brown', 1), m);
    c.line(x - rx * 0.6, y - 1, x - rx * 0.2, y, col('gold', 2));
  }
  // loose end of the wire
  stroke(c, [[47, 45], [53, 46], [55, 41], [52, 38], [57, 34]], col('red', 3)); stroke(c, [[47, 46], [54, 47], [56, 41], [53, 38], [58, 34]], col('brown', 1));
  // gap where it glares out
  const gap = blob(c, [[19, 30], [25, 26], [37, 26], [44, 30], [43, 35], [36, 38], [25, 38], [19, 35]]);
  c.flat(gap, INK(0));
  stroke(c, [[20, 35], [26, 37], [36, 37], [42, 35]], col('slate', 0), gap);
  const e = { d: col('gold', 0), g: col('gold', 1), l: col('gold', 2), w: INK(5), o: INK(0) };
  stamp(c, 23, 29, t ? ['l.....', 'gll...', 'glwol.', '.gllg.', '..gg..'] : ['g.....', 'dgg...', 'dgwog.', '.dggd.', '..dd..'], e);
  stamp(c, 34, 29, t ? ['.....l', '...llg', '.lwolg', '.gllg.', '..gg..'] : ['.....g', '...ggd', '.gwogd', '.dggd.', '..dd..'], e);
  c.outline({ lit: false });
  for (const [x, y] of t ? [[8, 18], [52, 24], [6, 42]] as const : [[50, 12], [7, 28], [54, 50]] as const) bolt(c, x, y);
  return c;
};

// ── Rivetoad: forge toad armoured with rivets ──
export const rivetoadBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const rough = streaks(0.5, 3, 0.22, 7);
  // far front foot, folded hind leg
  c.paint(blob(c, [[29, 50], [36, 51], [37, 59], [36, 62], [26, 62], [26, 59]]), IRON, { round: 3, bias: -0.12 });
  // squat body
  c.paint(blob(c, [[8, 42 + b], [15, 33 + b], [28, 29 + b], [43, 30 + b], [55, 38 + b], [60, 49], [56, 58], [40, 61], [20, 60], [9, 54 + b]]), IRON, { round: 13, bias: 0.06, tex: rough });
  // armour plate over the back, rusted at the rim
  const plate = blob(c, [[31, 29 + b], [42, 26 + b], [54, 33 + b], [60, 43 + b], [55, 47 + b], [44, 43 + b], [34, 38 + b]]);
  c.paint(plate, IRON_LIT.slice(0, 5), { round: 5, tex: streaks(0.6, 6, 0.16, 3) });
  stroke(c, [[34, 38 + b], [44, 43 + b], [55, 47 + b]], col('brown', 2)); stroke(c, [[36, 38 + b], [43, 41 + b]], col('red', 2));
  for (const [x, y] of [[37, 32], [44, 30], [51, 35], [55, 41], [47, 39], [40, 37]] as const) {
    c.fillRect(x, y + b, 3, 3, INK(3)); c.fillRect(x, y + b, 2, 2, INK(4)); c.set(x, y + b, INK(5)); c.line(x, y + 3 + b, x + 3, y + 3 + b, col('slate', 0)); c.set(x + 3, y + 2 + b, col('slate', 0));
  }
  // throat and belly, warm leather
  const belly = blob(c, [[9, 47 + b], [19, 50 + b], [31, 48 + b], [35, 54], [29, 60], [18, 60], [10, 55 + b]]);
  c.paint(belly, tones('brown', 1, 2, 3, 4, 5), { round: 5 });
  for (const y of [53, 56]) stroke(c, [[12, y + b], [20, y + 2 + b], [30, y + b]], col('brown', 2), belly);
  // hind leg with a big webbed foot
  c.paint(blob(c, [[43, 47], [52, 45], [60, 51], [59, 58], [51, 61], [43, 58], [40, 53]]), IRON, { round: 6, bias: 0.08, tex: rough });
  c.paint(blob(c, [[41, 59], [50, 57], [57, 59], [59, 62], [36, 62], [37, 60]]), IRON, { round: 2.5, bias: 0.1 });
  // wide sulky mouth with one tooth
  stroke(c, [[7, 43 + b], [12, 46 + b], [21, 46 + b], [31, 44 + b], [36, 40 + b]], INK(0)); stroke(c, [[10, 47 + b], [21, 48 + b], [32, 46 + b]], col('slate', 0));
  c.fillRect(12, 44 + b, 2, 2, INK(5));
  c.set(13, 39 + b, INK(0)); c.set(17, 39 + b, INK(0));
  // eye domes with heavy lids and red-hot irises
  for (const [x, y] of [[27, 29], [13, 31]] as const) {
    c.paint(c.ellipse(x, y + b, 6.4, 6.6), IRON, { round: 5, bias: 0.1 });
    c.flat(c.ellipse(x - 0.8, y + 1 + b, 4.6, 3.8), INK(0));
    c.flat(c.ellipse(x - 0.8, y + 1 + b, 3.7, 2.9), col('red', 2));
    c.flat(c.ellipse(x - 0.8, y + 1.8 + b, 3, 1.9), col('red', 3));
    c.fillRect(x - 4, y + 1 + b, 5, 1, INK(0)); c.set(x - 3, y - 1 + b, INK(5)); c.set(x - 3, y + b, INK(5));
    stroke(c, [[x - 6, y - 2 + b], [x, y - 2 + b], [x + 5, y - 3 + b]], col('slate', 0));
  }
  // near front leg, splayed
  c.paint(blob(c, [[12, 49 + b], [19, 50 + b], [18, 56], [12, 61], [6, 60], [7, 54]]), IRON, { round: 4, bias: 0.12, tex: rough });
  c.paint(blob(c, [[4, 59], [12, 57], [17, 60], [17, 62], [1, 62], [1, 60]]), IRON, { round: 2.5, bias: 0.12 });
  for (const x of [4, 8, 12, 29, 33, 41, 46, 51]) c.set(x, 61, INK(0));
  c.outline({ lit: false });
  return c;
};

// ── Puffkin: napping mushroom in a puffball cap ──
const PALE = [...tones('brown', 2, 3, 4, 5, 5), INK(5)];
const CAPSKIN = [col('purple', 1), ...tones('pink', 0, 0, 1, 1, 1, 2)];

export const puffkinBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // tufts of moss it sleeps on
  for (const [x, r] of [[14, 3], [51, 3.4]] as const) c.paint(c.ellipse(x, 61, r * 1.8, r), tones('green', 1, 2, 3, 4), { round: 2, tex: streaks(1.4, 2, 0.5, 3) });
  // feet and plump stem body
  c.paint(blob(c, [[20, 58], [27, 56], [31, 59], [29, 62], [18, 62], [17, 60]]), PALE, { round: 3, bias: -0.1 });
  c.paint(blob(c, [[35, 59], [40, 56], [47, 58], [49, 60], [47, 62], [36, 62]]), PALE, { round: 3, bias: -0.16 });
  c.paint(blob(c, [[21, 38], [43, 38], [47, 48], [44, 57], [33, 60], [21, 57], [18, 48]]), PALE, { round: 9, bias: -0.05 });
  // gills under the cap, in shadow
  const gills = c.ellipse(32, 39 + b, 21, 5);
  c.paint(gills, tones('brown', 1, 2, 3, 4), { round: 4, line: false });
  for (let x = 13; x <= 52; x += 3) stroke(c, [[32 + (x - 32) * 0.7, 35 + b], [x, 43 + b]], col('brown', 1), gills);
  // cap: breathes in and out, with raised spots
  const cap = blob(c, [[7, 34 + b], [10, 22 + b], [20, 12 + b * 2], [33, 9 + b * 2], [46, 13 + b * 2], [55, 23 + b], [58, 34 + b], [52, 40 + b], [32, 37 + b], [13, 40 + b]]);
  c.paint(cap, CAPSKIN, { round: 13, bias: 0.02, grad: 0.2, tex: streaks(0.2, 4, 0.1, 5) });
  for (const [x, y, rx, ry] of [[22, 21, 4.6, 3.8], [38, 17, 5.4, 3.8], [47, 28, 3.8, 3.4], [32, 29, 3.6, 2.8], [14, 32, 2.8, 2.8], [29, 13, 2, 1.4], [52, 36, 2, 1.8]] as const) {
    c.flat(Canvas.inter(c.ellipse(x + 0.6, y + 0.8 + b, rx + 0.4, ry + 0.4), cap), col('pink', 0));
    c.paint(Canvas.inter(c.ellipse(x, y + b, rx, ry), cap), [INK(3), INK(4), INK(5), INK(5)], { round: 3 });
  }
  // sprout
  stroke(c, [[32, 10 + b * 2], [33, 6 + b], [32, 4 + b]], col('green', 2));
  c.paint(blob(c, [[32, 5 + b], [36, 1 + b], [42, 1 + b], [40, 5 + b], [36, 7 + b]]), tones('green', 1, 2, 3, 4, 5), { round: 2 });
  c.paint(blob(c, [[32, 5 + b], [28, 3 + b], [24, 4 + b], [27, 7 + b]]), tones('green', 1, 2, 3, 4), { round: 2 });
  // sleeping face, hands on its belly
  stroke(c, [[22, 46], [25, 48], [28, 46]], INK(1)); stroke(c, [[34, 46], [37, 48], [40, 46]], INK(1));
  c.set(22, 48, INK(1)); c.set(40, 48, INK(1));
  c.fillRect(30, 49, 3, t ? 3 : 2, col('red', 0)); c.set(31, t ? 51 : 50, col('pink', 1));
  c.fillRect(20, 50, 4, 2, col('pink', 2)); c.fillRect(38, 50, 4, 2, col('pink', 2));
  c.paint(blob(c, [[19, 51], [23, 53], [27, 56], [25, 58], [20, 56]]), PALE, { round: 2 });
  c.paint(blob(c, [[45, 51], [41, 53], [37, 56], [39, 58], [44, 56]]), PALE, { round: 2, bias: -0.1 });
  c.outline({ lit: false });
  // drifting spores and a small Z
  for (const [x, y] of t ? [[56, 14], [60, 21], [5, 17]] as const : [[55, 17], [61, 24], [6, 21]] as const) { c.fillRect(x, y, 2, 2, col('pink', 2)); c.set(x, y, INK(5)); }
  stamp(c, t ? 55 : 54, t ? 4 : 6, ['ggggg', '...g.', '..g..', '.g...', 'ggggg'], { g: col('green', 5) });
  return c;
};

// ── Kitefinch: finch that flies its own kite ──
const PLUME = [col('green', 0), ...tones('teal', 0, 1, 1, 2), col('green', 5)];
const BUFF = [...tones('gold', 0, 1, 2, 2), INK(5)];

export const kitefinchBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const [kx, ky] = t ? [51, 15] : [50, 17];
  // kite: four panels on a cross frame
  const panels: Array<[Pt[], number[]]> = [
    [[[kx, ky - 15], [kx - 9, ky - 3], [kx, ky - 3]], tones('red', 1, 2, 3, 4)],
    [[[kx, ky - 15], [kx + 10, ky - 3], [kx, ky - 3]], tones('gold', 0, 1, 2)],
    [[[kx - 9, ky - 3], [kx, ky + 12], [kx, ky - 3]], tones('gold', 0, 1, 1, 2)],
    [[[kx + 10, ky - 3], [kx, ky + 12], [kx, ky - 3]], tones('red', 0, 1, 2, 3)],
  ];
  for (const [pts, ids] of panels) c.paint(c.poly(pts), ids, { round: 3, line: false });
  c.line(kx, ky - 14, kx, ky + 11, col('brown', 0)); c.line(kx - 8, ky - 3, kx + 9, ky - 3, col('brown', 0));
  // ribbon with bows
  const tail: Pt[] = [[kx, ky + 12], [kx + 5, ky + 18], [kx + 1 - t, ky + 24], [kx + 6, ky + 30], [kx + 2 + t, ky + 36]];
  stroke(c, tail, col('pink', 1));
  for (const [x, y] of [tail[1], tail[3]]) {
    c.paint(c.poly([[x, y], [x - 5, y - 3], [x - 5, y + 3]]), tones('pink', 0, 1, 2), { round: 1.5 });
    c.paint(c.poly([[x, y], [x + 5, y - 3], [x + 5, y + 3]]), tones('pink', 0, 1, 2), { round: 1.5 });
    c.set(x, y, col('pink', 0));
  }
  // tail feathers, holding the string
  for (const [x, y] of [[48, 52], [50, 48], [48, 44]] as const) c.paint(blob(c, [[33, 45 + b], [40, 42 + b], [x, y - 2], [x, y + 1], [38, 50 + b]]), PLUME, { round: 2, bias: -0.1 });
  stroke(c, [[45, 44], [46, 36], [kx, ky + 10]], INK(4));
  // legs with long toes
  for (const [x, far] of [[33, true], [25, false]] as const) {
    c.paint(c.capsule(x, 53, x - 1, 60, 1.4, 1), tones('gold', 0, far ? 0 : 1), { round: 1 });
    for (const dx of [-5, -2, 3]) c.line(x - 1, 60, x - 1 + dx, 62, col('gold', far ? 0 : 1));
  }
  // round body with a buff breast
  const body = blob(c, [[17, 38 + b], [26, 33 + b], [36, 37 + b], [42, 45 + b], [37, 53 + b], [27, 56 + b], [18, 53 + b], [14, 46 + b]]);
  c.paint(body, PLUME, { round: 9, tex: streaks(0.7, 3, 0.2, 4) });
  c.paint(blob(c, [[14, 43 + b], [21, 41 + b], [27, 46 + b], [27, 52 + b], [22, 55 + b], [16, 51 + b]]), BUFF, { round: 5, line: false, tex: streaks(1.2, 2, 0.24, 6) });
  // folded wing, feather by feather
  for (const [x, y] of [[45, 50], [42, 53], [37, 54]] as const) c.paint(blob(c, [[25, 41 + b], [34, 40 + b], [x, y - 3 + b], [x, y + b], [31, 50 + b]]), PLUME, { round: 3, bias: -0.06 });
  c.paint(blob(c, [[23, 41 + b], [31, 38 + b], [37, 43 + b], [35, 48 + b], [28, 49 + b]]), PLUME, { round: 4, bias: 0.08, tex: streaks(0.6, 3, 0.2, 2) });
  c.line(30, 48 + b, 38, 48 + b, col('gold', 1));
  // swept crest, then the head
  for (const [x, y] of [[36, 13], [34, 18], [31, 9]] as const) c.paint(blob(c, [[18, 22 + b], [25, 17 + b], [x, y + b], [x - 1, y + 3 + b], [27, 25 + b]]), PLUME, { round: 2.5, bias: -0.05 });
  c.paint(blob(c, [[8, 30 + b], [12, 22 + b], [20, 19 + b], [28, 23 + b], [30, 32 + b], [26, 39 + b], [17, 41 + b], [10, 37 + b]]), PLUME, { round: 9, bias: 0.02 });
  c.paint(blob(c, [[10, 34 + b], [15, 32 + b], [21, 35 + b], [20, 40 + b], [14, 40 + b]]), BUFF, { round: 3, line: false });
  // beak, singing
  c.paint(c.poly([[11, 27 + b], [1, 30 + b], [11, 33 + b]]), [col('brown', 2), ...tones('gold', 0, 1, 2)], { round: 2 });
  c.paint(c.poly([[11, 33 + b], [4, 34 + b], [11, 36 + b]]), tones('gold', 0, 0, 1), { round: 1.5 });
  c.line(5, 32 + b, 11, 33 + b, col('red', 0));
  stamp(c, 15, 25 + b, ['.ooo.', 'owwoo', 'owwoo', 'ooooo', 'oottl', '.ooo.'], { o: INK(0), w: INK(5), t: col('teal', 1), l: col('teal', 2) });
  c.fillRect(20, 33 + b, 4, 2, col('pink', 1));
  c.outline({ lit: false });
  return c;
};

// ── Snailor: snail in a shell of knotted rope ──
const SLUG = tones('blue', 1, 2, 3, 3, 4, 5);
const ROPE = tones('brown', 1, 2, 3, 4, 5);

/** One rope turn round (cx, cy) between two radii, drawn strand by strand. */
function ropeTurn(c: Canvas, cx: number, cy: number, r: number, w: number): void {
  const mid = r - w / 2;
  const n = Math.max(5, Math.round((mid * 6.28) / 4.6));
  const ring = Canvas.sub(c.circle(cx, cy, r), c.circle(cx, cy, r - w));
  c.paint(ring, ROPE, { round: 3.2, grad: 0.45 });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28;
    const at = (rad: number, da: number): Pt => [cx + Math.cos(a + da) * rad, cy + Math.sin(a + da) * rad];
    stroke(c, [at(r, 0), at(mid, 1.6 / mid), at(r - w, 4 / mid)], col('brown', Math.cos(a - 0.8) > 0.2 ? 0 : 2), ring);
  }
  const edge = Canvas.sub(c.circle(cx, cy, r), c.circle(cx, cy, r - 0.9));
  c.flat(edge, col('brown', 0));
}

export const snailorBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // far eye stalk
  c.paint(c.curve([19, 38 + b], [22, 30 + b], [22, 23 + b], 2.2, 1.5), SLUG, { round: 2, bias: -0.15 });
  // muscular foot with a frilled hem
  c.paint(blob(c, [[6, 55], [16, 50], [40, 52], [55, 54], [63, 60], [58, 62], [10, 62], [4, 60]]), SLUG, { round: 5, bias: -0.04 });
  for (let x = 9; x < 60; x += 5) stroke(c, [[x, 60], [x + 2, 58], [x + 4, 60]], col('blue', 1));
  // rope shell: outer coil, inner coils, knot in the middle
  const [sx, sy] = [39, 36];
  ropeTurn(c, sx, sy, 20, 7.5);
  ropeTurn(c, sx - 0.5, sy + 0.5, 12.6, 6.6);
  c.paint(c.circle(sx - 0.5, sy + 0.5, 6), ROPE, { round: 5 });
  // loose end, pulled out of the coil and whipped with red thread
  const end = c.curve([49, 52], [62, 52], [59, 37 - b], 3.2, 2.8);
  c.paint(end, ROPE, { round: 3 });
  for (const [x, y] of [[52, 54], [57, 52], [60, 48], [61, 43]] as const) c.line(x - 1, y - 4, x + 2, y + 1, col('brown', 1));
  c.paint(c.capsule(59, 38 - b, 58.5, 35 - b, 2.8, 2.6), tones('red', 0, 1, 2, 3), { round: 2 });
  for (const x of [57, 59, 61]) c.line(x, 33 - b, x, 31 - b, col('brown', 4));
  // brass anchor charm
  stamp(c, 36, 32, ['..gg..', '..gg..', 'gwwwgd', '..wd..', 'g.wd.d', 'gwwddd', '.gddd.'], { g: col('gold', 1), w: col('gold', 2), d: col('gold', 0) });
  // neck and gentle face
  c.paint(blob(c, [[6, 40 + b], [12, 35 + b], [20, 37 + b], [24, 45 + b], [26, 56], [16, 60], [6, 57], [4, 48 + b]]), SLUG, { round: 8 });
  c.paint(blob(c, [[5, 50 + b], [12, 49 + b], [16, 54], [14, 60], [7, 59]]), tones('frost', 0, 0, 1), { round: 4, line: false });
  // neckerchief
  c.paint(blob(c, [[5, 49 + b], [14, 51 + b], [25, 47 + b], [26, 51 + b], [16, 55 + b], [6, 53 + b]]), tones('red', 0, 1, 2, 3), { round: 2 });
  c.paint(c.poly([[11, 53 + b], [17, 53 + b], [18, 60 + b], [13, 58 + b], [9, 60 + b]]), tones('red', 0, 1, 2, 3), { round: 2 });
  // near stalk and both eyes
  c.paint(c.curve([10, 39 + b], [8, 31 + b], [9, 24 + b], 2.4, 1.6), SLUG, { round: 2 });
  for (const [x, y] of [[22, 20], [9, 20]] as const) {
    c.paint(c.circle(x, y + b, 4.8), [...tones('frost', 0, 1), INK(5), INK(5)], { round: 4 });
    stamp(c, x - 4, y - 2 + b, ['.oo.', 'owoo', 'oono', 'onmo', '.oo.'], { o: INK(0), w: INK(5), n: col('blue', 1), m: col('blue', 3) });
    c.line(x - 3, y - 4 + b, x + 2, y - 5 + b, col('blue', 2));
  }
  stroke(c, [[6, 45 + b], [9, 47 + b], [13, 45 + b]], col('blue', 0));
  c.fillRect(15, 43 + b, 4, 2, col('pink', 1)); c.fillRect(5, 43 + b, 2, 2, col('pink', 1));
  c.outline({ lit: false });
  return c;
};

// ── Scarfox: fox in a grandmother's scarf ──
const RUSSET = tones('red', 0, 1, 2, 3, 3, 4);
const RUSSET_FAR = tones('red', 0, 0, 1, 2, 2);
const WOOL = [col('brown', 1), ...tones('gold', 0, 1, 1, 2), INK(5)];

/** Knitted stitches: small V shapes in rows, with a red stripe every few rows. */
function knit(c: Canvas, m: Mask, along: 'x' | 'y'): void {
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    if (!m.d[y * 64 + x]) continue;
    const [u, v] = along === 'x' ? [x, y] : [y, x];
    const stitch = u + Math.abs((v % 4) - 2);
    if (stitch % 10 < 3) c.set(x, y, col('red', stitch % 10 === 2 ? 1 : 2));
    else if (stitch % 5 === 0) c.set(x, y, col('gold', 0));
  }
}

export const scarfoxBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const fur = streaks(1.2, 4, 0.24, 5);
  // great brush of a tail, white at the tip
  c.paint(blob(c, [[36, 52], [46, 52], [50, 43], [47, 33 - b], [51, 22 - b], [58, 17 - b], [62, 27 - b], [63, 41], [58, 54], [47, 61], [37, 60]]), RUSSET, { round: 8, tex: streaks(-1.2, 5, 0.25, 3) });
  c.paint(blob(c, [[48, 27 - b], [51, 21 - b], [58, 15 - b], [61, 23 - b], [62, 30 - b], [58, 27 - b], [55, 31 - b], [52, 27 - b]]), SNOW, { round: 5, line: false });
  // sitting body, chest, legs
  c.paint(blob(c, [[21, 36 + b], [34, 34 + b], [43, 44], [46, 55], [41, 61], [24, 61], [19, 50]]), RUSSET, { round: 9, tex: fur, bias: -0.04 });
  c.paint(blob(c, [[33, 48], [42, 47], [46, 54], [43, 61], [34, 61], [31, 55]]), RUSSET, { round: 6, tex: fur });
  c.paint(blob(c, [[29, 45], [34, 46], [33, 54], [33, 61], [27, 61], [28, 54]]), RUSSET_FAR, { round: 3 });
  c.paint(blob(c, [[18, 40 + b], [27, 41 + b], [28, 49], [26, 55], [26, 61], [20, 61], [20, 53], [17, 47]]), RUSSET, { round: 4, tex: fur, bias: 0.05 });
  c.paint(blob(c, [[17, 41 + b], [23, 42 + b], [25, 48], [21, 54], [17, 48]]), SNOW, { round: 3, tex: streaks(1.4, 3, 0.4, 2), line: false });
  const SOCK = tones('brown', 0, 0, 1, 1, 2);
  for (const [x, w] of [[29, 6], [19, 8], [35, 10]] as const) c.paint(blob(c, [[x + 1, 57], [x + w - 1, 57], [x + w, 60], [x + w - 1, 62], [x - 2, 62], [x - 2, 60]]), SOCK, { round: 2.5, line: false });
  // far ear, head, cheeks
  c.paint(c.poly([[15, 18 + b], [16, 3 + b], [23, 13 + b]]), RUSSET_FAR, { round: 3 });
  c.paint(blob(c, [[12, 20 + b], [18, 13 + b], [28, 12 + b], [36, 18 + b], [38, 27 + b], [32, 34 + b], [20, 35 + b], [12, 33 + b], [3, 32 + b], [2, 28 + b], [8, 25 + b]]), RUSSET, { round: 8, bias: 0.02, tex: streaks(0.4, 4, 0.12, 6) });
  c.paint(blob(c, [[2, 29 + b], [10, 26 + b], [16, 28 + b], [24, 27 + b], [34, 28 + b], [32, 33 + b], [21, 35 + b], [11, 33 + b], [4, 32 + b]]), SNOW, { round: 3, line: false });
  c.paint(c.poly([[26, 15 + b], [32, 0 + b], [37, 21 + b]]), RUSSET, { round: 4 });
  c.paint(c.poly([[29, 15 + b], [32, 6 + b], [34, 18 + b]]), tones('brown', 0, 0, 1), { round: 2, line: false });
  c.fillRect(31, 1 + b, 2, 3, col('brown', 0)); c.fillRect(16, 4 + b, 1, 3, col('brown', 0));
  // nose, shy mouth, eyes
  stamp(c, 0, 26 + b, ['.oo.', 'owoo', '.oo.'], { o: INK(0), w: INK(4) });
  stroke(c, [[4, 31 + b], [9, 32 + b], [13, 30 + b]], col('brown', 1));
  const key = { o: INK(0), w: INK(5), a: col('gold', 0), g: col('gold', 1) };
  stamp(c, 11, 20 + b, ['.oo', 'owo', 'woo', 'ago', '.o.'], key);
  stamp(c, 20, 19 + b, ['.ooo.', 'owwoo', 'owooo', 'oaago', 'oaggo', '.ooo.'], key);
  c.line(11, 17 + b, 13, 16 + b, col('red', 1)); c.line(21, 16 + b, 24, 15 + b, col('red', 1));
  c.fillRect(27, 26 + b, 4, 2, col('pink', 1));
  // scarf: two wraps, then a long end with stitched initials and a fringe
  const end = c.poly([[31, 38 + b], [39, 37 + b], [44, 47], [43, 57], [34, 57], [35, 48]]);
  c.paint(end, WOOL, { round: 3 }); knit(c, end, 'y');
  for (const x of [34, 36, 38, 40, 42]) c.line(x, 57, x, 60, col('gold', x % 4 ? 1 : 2));
  for (const [y, w] of [[39, 0], [34, 1]] as const) {
    const wrap = blob(c, [[13 + w, y - 1 + b], [22, y + 1 + b], [33, y - 1 + b], [39 - w, y - 4 + b], [41 - w, y + 1 + b], [33, y + 6 + b], [21, y + 7 + b], [13 + w, y + 4 + b]]);
    c.paint(wrap, WOOL, { round: 3 }); knit(c, wrap, 'x');
  }
  c.outline({ lit: false });
  return c;
};

// ── Buzzbat: bat of telegraph wire with a bell for a body ──
export const buzzbatBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const lift = t ? -4 : 0;
  // wings: dark membrane between copper wire fingers
  const wing = (s: 1 | -1) => {
    const X = (x: number) => 32 + s * x;
    const tips: Pt[] = [[X(29), 9 + lift], [X(31), 27 + lift], [X(27), 41 + lift / 2], [X(16), 47]];
    const web: Pt[] = [[X(4), 28 + b], [X(13), 18 + lift / 2], [X(20), 7 + lift], tips[0], [X(26), 18 + lift], tips[1], [X(24), 30 + lift], tips[2], [X(18), 37 + lift / 2], tips[3], [X(9), 40], [X(5), 44 + b]];
    c.paint(c.poly(web), s < 0 ? [INK(0), INK(1), ...tones('purple', 1, 1, 2)] : [INK(0), INK(0), INK(1), ...tones('purple', 1)], { round: 6, tex: streaks(s < 0 ? 0.6 : 2.5, 6, 0.3, 4) });
    const elbow: Pt = [X(20), 7 + lift];
    const wires: Pt[][] = [[[X(5), 29 + b], [X(13), 18 + lift / 2], elbow], [elbow, [X(25), 6 + lift], tips[0]], [elbow, [X(27), 16 + lift], tips[1]], [elbow, [X(22), 24 + lift], tips[2]], [elbow, [X(16), 26 + lift / 2], tips[3]]];
    for (const w of wires) { stroke(c, w.map(([x, y]): Pt => [x, y + 1]), col('brown', 1)); stroke(c, w, s < 0 ? col('red', 4) : col('gold', 0)); }
    c.paint(c.circle(elbow[0], elbow[1], 2.4), SNOW, { round: 2 });
    for (const [x, y] of tips) c.fillRect(x - 1, y - 1, 2, 2, col('gold', 1));
  };
  wing(1); wing(-1);
  // feet gripping a scrap of wire, clapper below
  c.line(32, 46 + b, 32 + (t ? 1 : -1), 54, col('gold', 0));
  c.paint(c.circle(32.5 + (t ? 1.5 : -1.5), 56, 4), BRASS, { round: 4 });
  // bell body with engraved bands
  const bell = blob(c, [[25, 27 + b], [32, 23 + b], [39, 27 + b], [41, 38 + b], [45, 47 + b], [40, 50 + b], [24, 50 + b], [19, 47 + b], [23, 38 + b]]);
  c.paint(bell, BRASS, { round: 8, grad: 0.5 });
  stroke(c, [[23, 40 + b], [32, 43 + b], [41, 40 + b]], col('brown', 1), bell); stroke(c, [[21, 45 + b], [32, 48 + b], [43, 45 + b]], col('brown', 1), bell);
  // furry collar and head
  c.paint(blob(c, [[21, 31 + b], [26, 28 + b], [38, 28 + b], [43, 31 + b], [39, 36 + b], [35, 35 + b], [32, 39 + b], [29, 35 + b], [25, 36 + b]]), IRON, { round: 3, bias: 0.1, tex: streaks(1.5, 3, 0.4, 5) });
  for (const s of [-1, 1] as const) {
    const X = (x: number) => 32 + s * x;
    c.paint(blob(c, [[X(3), 17 + b], [X(9), 5 + b], [X(13), 3 + b], [X(13), 12 + b], [X(9), 21 + b]]), IRON, { round: 3, bias: s < 0 ? 0.12 : -0.04 });
    c.paint(blob(c, [[X(6), 16 + b], [X(10), 8 + b], [X(11), 13 + b], [X(8), 19 + b]]), tones('purple', 1, 1, 2), { round: 2, line: false });
    c.paint(c.ellipse(X(12), 4 + b, 2.6, 2.2), SNOW, { round: 2 });
  }
  c.paint(blob(c, [[22, 21 + b], [26, 14 + b], [32, 13 + b], [38, 14 + b], [42, 21 + b], [40, 29 + b], [32, 32 + b], [24, 29 + b]]), IRON, { round: 7, bias: 0.14, tex: streaks(1.3, 3, 0.16, 8) });
  // glowing eyes, snout, fangs
  const key = { o: INK(0), g: col('gold', t ? 2 : 1), w: INK(5) };
  stamp(c, 24, 19 + b, ['oo....', 'oggo..', 'ogwgo.', '.oggo.', '..oo..'], key);
  stamp(c, 34, 19 + b, ['....oo', '..oggo', '.owggo', '.oggo.', '..oo..'], key);
  c.fillRect(31, 23 + b, 3, 2, col('pink', 0)); c.set(31, 23 + b, col('pink', 1));
  flat(c, [[27, 27 + b], [32, 26 + b], [37, 27 + b], [35, 30 + b], [29, 30 + b]], INK(0));
  for (const x of [28, 35]) { c.line(x, 27 + b, x, 29 + b, INK(5)); }
  c.outline({ lit: false });
  for (const [x, y] of t ? [[8, 48], [53, 50]] as const : [[4, 51], [57, 47]] as const) bolt(c, x, y);
  return c;
};

// ── Mimicrate: shy crab in a cargo crate ──
const PLANK = tones('brown', 1, 2, 3, 3, 4, 5);
const PLANK_SIDE = tones('brown', 0, 0, 1, 1, 2);
const SHELL = tones('red', 0, 1, 2, 2, 3, 4);

export const mimicrateBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  const lid = t ? 2 : 0;
  // jointed legs
  const leg = (p: Pt[], far: boolean) => {
    c.paint(c.capsule(p[0][0], p[0][1], p[1][0], p[1][1], 2.4, 2), far ? tones('red', 0, 0, 1, 1) : SHELL, { round: 2 });
    c.paint(c.capsule(p[1][0], p[1][1], p[2][0], p[2][1], 2, 0.8), far ? tones('red', 0, 0, 1, 1) : SHELL, { round: 2 });
  };
  leg([[47, 49], [55, 49], [57, 61]], true); leg([[50, 46], [59, 45], [62, 58]], true); leg([[42, 51], [48, 54], [47, 61]], true);
  // dark inside, then the peeking crab
  c.flat(c.poly([[11, 27], [22, 18 - lid], [56, 18 - lid], [47, 28]]), col('brown', 0));
  c.flat(c.rect(11, 22 - lid, 37, 9), INK(0));
  for (const x of [20, 31]) {
    const y = 25 - lid / 2;
    c.paint(c.circle(x + 0.5, y, 3.6), SNOW, { round: 3 });
    c.fillRect(x - 2 + t * 2, y - 1, 2, 3, INK(0));
  }
  // lid, propped up by its head
  c.paint(c.poly([[8, 21 - lid], [21, 11 - lid], [59, 11 - lid], [49, 21 - lid]]), PLANK, { round: 1, bias: 0.12, tex: streaks(0, 9, 0.2, 3, 2.4) });
  for (const k of [0.33, 0.66]) c.line(8 + 13 * k, 21 - 10 * k - lid, 49 + 10 * k, 21 - 10 * k - lid, col('brown', 1));
  c.paint(c.poly([[8, 21 - lid], [49, 21 - lid], [49, 24 - lid], [8, 24 - lid]]), PLANK, { round: 1 });
  c.paint(c.poly([[49, 21 - lid], [59, 11 - lid], [59, 14 - lid], [49, 24 - lid]]), PLANK_SIDE, { round: 1 });
  // side and front: planks with grain, nails and a diagonal brace
  c.paint(c.poly([[47, 28], [57, 19], [57, 44], [47, 54]]), PLANK_SIDE, { round: 1, bias: 0.1, tex: streaks(-0.75, 7, 0.3, 5, 2) });
  for (const y of [36, 44]) c.line(48, y + 1, 56, y - 7, col('brown', 0));
  const front = c.rect(10, 28, 38, 26);
  c.paint(front, PLANK, { round: 1, bias: -0.06, grad: 0.2, tex: streaks(0, 8, 0.3, 9, 1.8) });
  for (const y of [34, 41, 48]) { c.line(10, y, 47, y, col('brown', 0)); c.line(10, y + 1, 47, y + 1, col('brown', 4)); }
  c.paint(c.poly([[14, 28], [20, 28], [44, 54], [38, 54]]), PLANK, { round: 1.5, bias: 0.04, tex: streaks(0.82, 6, 0.24, 4) });
  c.line(20, 28, 44, 54, col('brown', 0)); c.line(14, 28, 38, 54, col('brown', 0));
  for (const x of [10, 43]) c.paint(c.rect(x, 28, 5, 26), PLANK, { round: 1.5, tex: streaks(1.57, 7, 0.24, 6) });
  // iron corners and stencilled "this way up"
  for (const [x, y] of [[10, 28], [42, 28], [10, 49], [42, 49]] as const) { c.paint(c.rect(x, y, 6, 5), IRON_LIT, { round: 1.5, bias: -0.15 }); c.set(x + 2, y + 2, INK(0)); }
  stamp(c, 32, 35, ['..k..', '.kkk.', 'k.k.k', '..k..', '..k..', '..k..', 'kkkkk'], { k: INK(1) });
  // seaweed left over from the harbour
  stroke(c, [[52, 24], [53, 30], [51, 35], [53, 40]], col('green', 3)); stroke(c, [[54, 22], [55, 27], [54, 32]], col('green', 2));
  // near legs and claws
  leg([[18, 53], [13, 54], [11, 62]], false); leg([[27, 54], [23, 56], [22, 62]], false); leg([[36, 54], [37, 57], [35, 62]], false);
  c.paint(c.capsule(14, 45, 7, 50 + b, 2.6, 2.4), SHELL, { round: 2 });
  c.paint(blob(c, [[5, 40 + b], [11, 38 + b], [15, 43 + b], [13, 49 + b], [7, 50 + b], [4, 46 + b]]), SHELL, { round: 5 });
  // pincers, opening a little with the idle
  c.paint(blob(c, [[9, 40 + b], [12, 34 + b], [7, 29 - t], [2, 31 - t], [5, 33 - t], [6, 36 + b], [5, 41 + b]]), SHELL, { round: 3 });
  c.paint(blob(c, [[7, 42 + b], [3, 40 + b], [2, 35 + b], [0, 38 + b], [0, 43 + b], [4, 47 + b], [8, 47 + b]]), SHELL, { round: 2.5, bias: -0.1 });
  for (const [x, y] of [[10, 43], [12, 46], [9, 47]] as const) c.set(x, y + b, col('red', 4));
  c.outline({ lit: false });
  return c;
};

// ── Toadstoic: hermit under a lantern-gilled hat ──
const HAT = tones('purple', 0, 0, 1, 2, 3);
const ROBE = tones('brown', 1, 2, 3, 4, 4, 5);

export const toadstoicBattle: GlimArt['battle'] = (t) => {
  const c = new Canvas(64, 64);
  const b = t;
  // root staff with a curled head
  c.paint(c.curve([9, 62], [13, 46], [9, 33], 2, 1.7), tones('brown', 0, 1, 2, 3), { round: 2, tex: streaks(1.5, 5, 0.3, 2) });
  c.paint(c.curve([9, 34], [5, 27], [2, 34], 1.8, 1), tones('brown', 0, 1, 2, 3), { round: 2 });
  // robe of pale stem fibre, spreading into roots
  c.paint(blob(c, [[25, 32 + b], [41, 32 + b], [46, 44], [50, 56], [55, 62], [44, 61], [38, 63], [31, 61], [24, 63], [15, 62], [19, 54], [22, 43]]), ROBE, { round: 9, bias: -0.04, tex: streaks(1.5, 9, 0.26, 4) });
  for (const p of [[[27, 48], [25, 55], [21, 61]], [[34, 50], [35, 56], [33, 60]], [[40, 48], [43, 55], [47, 60]]] as Pt[][]) stroke(c, p, col('brown', 2));
  // rope belt with a tiny jar of light
  stroke(c, [[21, 51], [32, 54], [47, 51]], col('brown', 1)); stroke(c, [[21, 50], [32, 53], [47, 50]], col('brown', 5));
  c.paint(c.rect(40, 53, 5, 6), t ? [...tones('gold', 1, 2), INK(5)] : tones('gold', 0, 1, 2), { round: 2 });
  c.fillRect(40, 52, 5, 1, col('brown', 0));
  // moss shawl
  c.paint(blob(c, [[21, 38 + b], [32, 35 + b], [44, 38 + b], [49, 46 + b], [43, 47 + b], [40, 51 + b], [35, 47 + b], [30, 51 + b], [26, 47 + b], [18, 48 + b]]), tones('green', 0, 1, 2, 3, 4), { round: 4, tex: streaks(1.3, 3, 0.45, 6) });
  // arm in a wide sleeve, hand on the staff
  c.paint(blob(c, [[20, 41 + b], [26, 43 + b], [24, 50 + b], [16, 52 + b], [13, 48 + b], [15, 44 + b]]), ROBE, { round: 4, tex: streaks(0.4, 4, 0.2, 7) });
  c.paint(blob(c, [[9, 44 + b], [14, 44 + b], [15, 48 + b], [12, 50 + b], [8, 48 + b]]), ROBE, { round: 2 });
  // face in the shade of the hat, moss beard
  c.paint(blob(c, [[21, 30 + b], [32, 27 + b], [43, 30 + b], [42, 39 + b], [32, 43 + b], [22, 39 + b]]), tones('brown', 1, 2, 3, 4), { round: 6, bias: -0.1 });
  c.paint(blob(c, [[23, 38 + b], [28, 39 + b], [36, 39 + b], [41, 38 + b], [39, 44 + b], [34, 50 + b], [30, 51 + b], [25, 45 + b]]), [INK(2), INK(3), INK(4), INK(4), INK(5)], { round: 4, tex: streaks(1.4, 4, 0.4, 9) });
  c.paint(blob(c, [[29, 34 + b], [32, 33 + b], [33, 37 + b], [31, 39 + b], [28, 38 + b]]), tones('brown', 2, 3, 4, 5), { round: 2 });
  for (const x of [23, 34]) { c.fillRect(x, 34 + b, 5, 1, INK(0)); c.fillRect(x + 1, 35 + b, 3, 1, col('gold', 2)); c.line(x, 32 + b, x + 4, 32 + b, INK(4)); }
  // glowing gills
  const gills = blob(c, [[5, 29 + b], [18, 24 + b], [32, 23 + b], [47, 24 + b], [60, 29 + b], [48, 32 + b], [32, 32 + b], [16, 32 + b]]);
  c.paint(gills, t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 1, 2), { round: 4, line: false });
  for (let x = 8; x <= 57; x += 4) stroke(c, [[32.5 + (x - 32.5) * 0.5, 23 + b], [x, 32 + b]], col('gold', 0), gills);
  // great drooping hat
  const hat = blob(c, [[1, 32 + b], [5, 21 + b], [15, 10 + b], [28, 2 + b], [38, 3 + b], [50, 11 + b], [59, 21 + b], [63, 32 + b], [55, 28 + b], [44, 26 + b], [32, 25 + b], [19, 26 + b], [9, 28 + b]]);
  c.paint(hat, HAT, { round: 11, grad: 0.35, bias: 0.06, tex: streaks(0.3, 5, 0.12, 8) });
  for (const [x, y, rx, ry] of [[21, 13, 4.6, 3.2], [37, 9, 5, 3], [48, 19, 3.8, 2.8], [11, 23, 2.8, 2.2], [31, 20, 3.4, 2.2], [56, 26, 2, 1.6], [29, 5, 1.8, 1.2]] as const) c.paint(Canvas.inter(c.ellipse(x, y + b, rx, ry), hat), [...tones('purple', 2, 3, 4), INK(5)], { round: 3 });
  c.outline({ lit: false });
  // spores drifting out of the light
  for (const [x, y] of t ? [[13, 38], [52, 40], [57, 47]] as const : [[15, 36], [54, 37], [56, 50]] as const) { c.fillRect(x, y, 2, 2, col('gold', 1)); c.set(x, y, col('gold', 2)); }
  return c;
};
