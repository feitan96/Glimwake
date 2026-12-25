// People of the Cinder Depths: Dell, Vera and Torv.
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, IRON_LIT, streaks, stroke, tint, tones } from '../detail';
import { arm, head, hipArm, legs, smile, torso, wideHat } from './body';
import { battleEyes, bust, DEEP_SKIN, FAIR_SKIN, portraitEye, portraitHead, portraitNose, TAN_SKIN } from './face';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 2, 3, 4);
const HANDLE = tones('brown', 1, 2, 3, 4);

const DELL_SHIRT = [INK(0), ...tones('slate', 0, 1, 1, 2)];
const DELL_BEARD = tones('brown', 0, 1, 2, 2, 3);
const HELMET = [col('brown', 1), ...tones('gold', 0, 0, 1, 1, 2)];

// Dell: miner with a lamp on the helmet and coal in the beard.
export const dell: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, tones('brown', 0, 1, 1, 2, 3), BOOTS);
    hipArm(c, DELL_SHIRT, FAIR_SKIN, b);
    const shirt = torso(c, DELL_SHIRT, b);
    for (const x of [25, 36]) c.paint(Canvas.inter(c.rect(x, 24 + b, 3, 20), shirt), LEATHER, { round: 1.5 });
    c.paint(Canvas.inter(c.rect(20, 40, 25, 4), shirt), LEATHER, { round: 2, bias: -0.1 }); c.paint(c.rect(28, 39, 5, 5), BRASS, { round: 2 });
    // pickaxe
    c.paint(c.capsule(9, 14 + b, 13, 55 + b, 1.6), HANDLE, { round: 2 });
    c.paint(blob(c, [[0, 21 + b], [3, 14 + b], [9, 10 + b], [16, 11 + b], [22, 16 + b], [15, 15 + b], [9, 15 + b], [4, 18 + b]]), IRON_LIT, { round: 3 });
    c.paint(c.rect(7, 9 + b, 5, 7), IRON_LIT, { round: 2, bias: -0.14 });
    arm(c, DELL_SHIRT, FAIR_SKIN, [[23, 29 + b], [18, 38 + b], [12, 37 + b]], { bare: true, r: 4.4 });
    head(c, FAIR_SKIN, b);
    c.paint(blob(c, [[21, 17 + b], [25, 18 + b], [32, 18 + b], [35, 13 + b], [39, 12 + b], [39, 20 + b], [35, 28 + b], [28, 31 + b], [22, 26 + b]]), DELL_BEARD, { round: 5, tex: streaks(1.4, 5, 0.36, 5) });
    c.line(24, 21 + b, 28, 21 + b, col('red', 0));
    battleEyes(c, [22, 13 + b], [29, 13 + b], col('blue', 1)); c.line(28, 11 + b, 32, 11 + b, col('brown', 1)); c.set(25, 16 + b, FAIR_SKIN[2]); c.set(26, 16 + b, FAIR_SKIN[2]);
    // helmet and lamp
    c.paint(blob(c, [[19, 10 + b], [21, 3 + b], [30, -1 + b], [39, 3 + b], [42, 10 + b]]), HELMET, { round: 6 });
    c.paint(blob(c, [[14, 11 + b], [22, 9 + b], [40, 9 + b], [45, 11 + b], [40, 12 + b], [22, 12 + b]]), HELMET, { round: 2 }); stroke(c, [[32, 0 + b], [34, 4 + b], [34, 8 + b]], col('gold', 0));
    c.paint(c.circle(21, 6 + b, 3.6), IRON_LIT, { round: 2 }); c.flat(c.circle(20.5, 6 + b, 2.2), t ? INK(5) : col('gold', 2));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, DELL_SHIRT);
    for (const x of [12, 47]) { c.paint(c.poly([[x, 52], [x + 6, 50], [x + 6, 68], [x, 68]]), LEATHER, { round: 3 }); c.fillRect(x + 2, 59, 2, 2, col('gold', 2)); }
    for (const [x, d] of [[14, 1], [51, -1]] as const) c.paint(blob(c, [[x + 3 * d, 24], [x - d, 24], [x, 33], [x + 3 * d, 35]]), FAIR_SKIN, { round: 3 });
    portraitHead(c, FAIR_SKIN, [[16, 24], [18, 13], [32, 7], [46, 13], [49, 24], [47, 36], [41, 44], [32, 48], [23, 44], [17, 36]], [[24, 40], [41, 40], [43, 55], [22, 55]]);
    const look = { skin: FAIR_SKIN, iris: [col('blue', 1), col('blue', 3)] as [number, number], calm: true };
    portraitEye(c, 21, 25, look); portraitEye(c, 37, 25, look);
    for (const p of [[[19, 24], [24, 22], [29, 24], [28, 26], [23, 24]], [[36, 24], [41, 22], [46, 24], [42, 24], [37, 26]]] as Pt[][]) c.paint(blob(c, p), DELL_BEARD, { round: 2, bias: 0.05, line: false });
    // big round nose
    c.paint(blob(c, [[30, 28], [35, 28], [37, 33], [35, 36], [30, 36], [28, 33]]), FAIR_SKIN.slice(1), { round: 3, bias: 0.06, line: false }); stroke(c, [[29, 35], [32, 37], [36, 35]], FAIR_SKIN[1]);
    c.fillRect(27, 33, 1, 2, col('pink', 1)); c.fillRect(37, 33, 1, 2, col('pink', 1));
    // beard, moustache and a friendly gap of teeth
    const beard = blob(c, [[15, 27], [19, 32], [24, 36], [32, 38], [41, 36], [46, 32], [50, 27], [51, 42], [45, 54], [36, 60], [28, 60], [19, 54], [14, 42]]);
    c.paint(beard, DELL_BEARD, { round: 7, tex: streaks(1.5, 7, 0.34, 5) });
    for (const p of [[[21, 40], [23, 48], [28, 57]], [[32, 48], [32, 54], [32, 59]], [[44, 40], [42, 48], [37, 57]]] as Pt[][]) stroke(c, p, col('brown', 0), beard);
    c.flat(blob(c, [[26, 42], [33, 43], [40, 42], [37, 46], [29, 46]]), col('red', 0)); c.fillRect(29, 43, 8, 1, INK(5));
    c.paint(blob(c, [[33, 37], [27, 38], [21, 43], [27, 43], [33, 41], [39, 43], [46, 43], [40, 38]]), DELL_BEARD, { round: 3, bias: 0.12, tex: streaks(0.2, 5, 0.24, 2) });
    // coal smudges
    tint(c, c.ellipse(21, 33, 3, 1.4, -0.4), -2); tint(c, c.ellipse(43, 31, 2.6, 1.2, 0.4), -2);
    // dented helmet and lamp
    c.paint(blob(c, [[13, 18], [16, 6], [32, -1], [48, 6], [52, 18], [32, 17]]), HELMET, { round: 9 });
    stroke(c, [[21, 3], [18, 9], [18, 16]], col('gold', 0)); stroke(c, [[44, 3], [47, 9], [47, 16]], col('brown', 1));
    c.paint(blob(c, [[7, 19], [18, 16], [32, 15], [47, 16], [58, 19], [47, 21], [32, 20], [18, 21]]), HELMET, { round: 2.5, bias: -0.06 });
    c.paint(c.circle(32.5, 9, 6.6), IRON_LIT, { round: 3 }); c.paint(c.circle(32.5, 9, 4.6), tones('gold', 1, 2, 2), { round: 3, line: false }); c.flat(c.circle(32, 8.5, 2.6), INK(5));
    c.outline({ lit: false });
    return c;
  },
};

const VERA_HAIR = tones('red', 0, 0, 1, 1, 2);
const VERA_HAT = tones('brown', 0, 1, 2, 2, 3);
const VERA_SHIRT = [col('green', 0), ...tones('teal', 0, 0, 1, 2)];
const VERA_SCARF = [col('brown', 1), ...tones('gold', 0, 1, 2)];

// Vera: prospector who bites every coin.
export const vera: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // shovel slung on the back, hair over it
    c.paint(c.capsule(54, 10 + b, 40, 48 + b, 1.5), HANDLE, { round: 2 });
    c.paint(blob(c, [[50, 9 + b], [53, 1 + b], [60, 2 + b], [61, 10 + b], [55, 14 + b]]), IRON_LIT, { round: 3 });
    c.paint(blob(c, [[31, 8 + b], [41, 8 + b], [45, 18 + b], [46, 32 + b], [42, 37 + b], [35, 32 + b], [33, 18 + b]]), VERA_HAIR, { round: 5, tex: streaks(1.4, 7, 0.36, 3) });
    legs(c, tones('brown', 0, 1, 2, 3), BOOTS);
    hipArm(c, VERA_SHIRT, TAN_SKIN, b);
    const shirt = torso(c, VERA_SHIRT, b);
    c.paint(Canvas.union(Canvas.inter(c.poly([[20, 25 + b], [26, 24 + b], [24, 45], [20, 45]]), shirt), Canvas.inter(c.poly([[34, 24 + b], [43, 25 + b], [44, 45], [36, 45]]), shirt)), LEATHER, { round: 4 });
    c.paint(Canvas.inter(c.rect(20, 40, 25, 3), shirt), LEATHER, { round: 1.5, bias: -0.14 }); c.fillRect(28, 40, 4, 3, col('gold', 2));
    // near arm tilting a gold pan
    arm(c, VERA_SHIRT, TAN_SKIN, [[23, 29 + b], [18, 38 + b], [14, 39 + b]], { bare: true });
    c.paint(c.ellipse(9, 37 + b, 9, 4.4, -0.18), IRON_LIT, { round: 3 }); c.paint(c.ellipse(9, 36.4 + b, 7, 2.8, -0.18), tones('slate', 0, 0, 1), { round: 2, line: false });
    for (const [x, y] of [[5, 37], [9, 36], [12, 35], [8, 38]] as const) c.fillRect(x, y + b, 2, 1, col('gold', 2));
    c.set(t ? 9 : 5, 36 + b, INK(5));
    c.paint(c.circle(15, 39 + b, 2.6), TAN_SKIN, { round: 3 });
    head(c, TAN_SKIN, b);
    c.paint(blob(c, [[34, 9 + b], [41, 9 + b], [43, 18 + b], [40, 26 + b], [36, 18 + b]]), VERA_HAIR, { round: 3 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2)); c.line(29, 14 + b, 31, 14 + b, TAN_SKIN[2]); c.line(29, 15 + b, 31, 15 + b, INK(0));
    smile(c, b, col('red', 0)); c.set(27, 20 + b, col('gold', 2)); c.set(25, 17 + b, TAN_SKIN[1]);
    c.paint(blob(c, [[22, 23 + b], [30, 24 + b], [38, 22 + b], [38, 26 + b], [30, 31 + b], [23, 27 + b]]), VERA_SCARF, { round: 3 });
    wideHat(c, VERA_HAT, col('gold', 0), b);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    c.paint(blob(c, [[13, 18], [32, 12], [51, 18], [55, 34], [58, 50], [55, 62], [44, 58], [20, 58], [9, 62], [6, 50], [10, 34]]), VERA_HAIR, { round: 7, tex: streaks(1.5, 9, 0.36, 3) });
    bust(c, LEATHER);
    portraitHead(c, TAN_SKIN, [[17, 24], [20, 14], [32, 8], [44, 14], [47, 24], [45, 35], [40, 42], [32, 47], [25, 43], [19, 35]], [[26, 40], [39, 40], [41, 55], [24, 55]]);
    // one eye narrowed, one brow up
    portraitEye(c, 21, 27, { skin: TAN_SKIN, iris: [col('green', 2), col('green', 4)], calm: true });
    portraitEye(c, 36, 26, { skin: TAN_SKIN, iris: [col('green', 2), col('green', 4)] });
    for (const o of [0, 1]) { c.line(21, 25 + o, 28, 26 + o, col('red', 0)); stroke(c, [[35, 23 + o], [39, 21 + o], [44, 23 + o]], col('red', 0)); }
    portraitNose(c, 31, 35, TAN_SKIN); for (const [x, y] of [[22, 34], [25, 35], [38, 35], [41, 34]] as const) c.set(x, y, TAN_SKIN[2]);
    // crooked grin, a gold tooth and a straw
    c.flat(blob(c, [[26, 40], [32, 40], [40, 37], [37, 42], [30, 43]]), col('red', 0)); c.line(28, 40, 37, 39, INK(5)); c.line(29, 41, 35, 41, INK(5)); c.fillRect(34, 40, 2, 2, col('gold', 2));
    stroke(c, [[27, 41], [20, 43], [14, 42]], col('gold', 2)); stroke(c, [[27, 42], [20, 44], [14, 43]], col('gold', 0));
    // hair at the sides
    c.paint(blob(c, [[12, 18], [20, 18], [19, 28], [18, 38], [14, 52], [8, 46], [9, 30]]), VERA_HAIR, { round: 4, tex: streaks(1.5, 8, 0.36, 6) });
    c.paint(blob(c, [[45, 18], [52, 18], [55, 32], [57, 46], [50, 53], [46, 40], [46, 28]]), VERA_HAIR, { round: 4, tex: streaks(1.5, 8, 0.36, 7) });
    // neckerchief
    const scarf = blob(c, [[18, 50], [32, 54], [47, 50], [48, 56], [38, 63], [32, 69], [26, 63], [17, 56]]);
    c.paint(scarf, VERA_SCARF, { round: 5 }); for (const [x, y] of [[22, 55], [28, 58], [35, 58], [42, 55], [32, 63]] as const) c.fillRect(x, y, 2, 1, col('red', 1));
    c.paint(blob(c, [[17, 15], [19, 4], [27, 0], [32, 3], [37, 0], [45, 4], [48, 15]]), VERA_HAT, { round: 7, bias: 0.06, tex: streaks(0.3, 6, 0.1, 3) });
    stroke(c, [[32, 3], [31, 7], [32, 10]], col('brown', 0));
    c.paint(blob(c, [[17, 11], [32, 10], [47, 11], [48, 15], [32, 14], [16, 15]]), VERA_SCARF, { round: 2, bias: -0.1 });
    c.paint(blob(c, [[1, 13], [14, 14], [32, 13], [50, 14], [63, 13], [54, 20], [32, 19], [10, 20]]), VERA_HAT, { round: 3, bias: 0.16 });
    c.outline({ lit: false });
    return c;
  },
};

const TORV_SHIRT = [INK(0), INK(1), INK(2), INK(3), INK(3)];
const TORV_BEARD = [INK(0), INK(0), INK(1), INK(2)];
const HOT = [...tones('red', 2, 3, 4), col('gold', 2), INK(5)];

/** Smith's goggles pushed up on the brow. */
function goggles(c: Canvas, xs: number[], y: number, r: number): void {
  for (const x of xs) { c.paint(c.circle(x, y, r), BRASS, { round: 2 }); c.paint(c.circle(x, y, r * 0.6), tones('green', 0, 1, 3), { round: 2, line: false }); c.set(x - 1, y - 1, INK(5)); }
}

// Torv: patient smith who tests everything twice.
export const torv: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, tones('slate', 0, 0, 1, 1), BOOTS);
    arm(c, TORV_SHIRT, DEEP_SKIN, [[45, 28 + b], [54, 36 + b], [47, 42 + b]], { bare: true, r: 5.4, bias: -0.06 });
    c.paint(blob(c, [[17, 27 + b], [25, 22 + b], [40, 22 + b], [49, 27 + b], [46, 37 + b], [45, 46], [20, 46], [18, 37 + b]]), TORV_SHIRT, { round: 9 });
    const apron = blob(c, [[23, 29 + b], [40, 29 + b], [43, 38 + b], [44, 51], [33, 53], [21, 51], [20, 39 + b]]);
    c.paint(apron, LEATHER, { round: 6, tex: streaks(1.5, 6, 0.16, 4) });
    for (const p of [[[24, 30 + b], [22, 24 + b]], [[39, 30 + b], [41, 24 + b]]] as Pt[][]) c.paint(c.capsule(p[0][0], p[0][1], p[1][0], p[1][1], 1.5), LEATHER, { round: 2 });
    c.paint(c.rect(20, 41 + b, 25, 3), tones('brown', 0, 0, 1), { round: 2 }); c.paint(c.rect(29, 40 + b, 6, 5), IRON_LIT, { round: 2 });
    // tongs with a glowing bar
    c.paint(c.capsule(6, 7 + b, 11, 23 + b, 2.6), t ? HOT.slice(1) : HOT.slice(0, 4), { round: 3 });
    for (const [x0, x1] of [[6, 17], [12, 13]] as const) c.paint(c.capsule(x0, 22 + b, x1, 46 + b, 1.1), IRON_LIT, { round: 1.5 });
    arm(c, TORV_SHIRT, DEEP_SKIN, [[21, 29 + b], [20, 39 + b], [13, 39 + b]], { bare: true, r: 5.4 });
    head(c, DEEP_SKIN, b);
    c.paint(blob(c, [[21, 17 + b], [27, 18 + b], [33, 18 + b], [36, 12 + b], [39, 12 + b], [39, 20 + b], [34, 26 + b], [27, 27 + b], [22, 23 + b]]), TORV_BEARD, { round: 4, bias: 0.06, tex: streaks(1.4, 4, 0.3, 5) });
    c.line(24, 21 + b, 28, 21 + b, col('tan', 3));
    battleEyes(c, [22, 13 + b], [29, 13 + b], col('brown', 2)); c.line(28, 11 + b, 33, 11 + b, INK(0)); c.line(21, 11 + b, 23, 11 + b, INK(0)); c.set(25, 16 + b, DEEP_SKIN[2]); c.set(26, 16 + b, DEEP_SKIN[2]);
    stroke(c, [[21, 8 + b], [30, 7 + b], [39, 8 + b]], col('brown', 1)); goggles(c, [23, 30], 7 + b, 3);
    c.outline({ lit: false });
    if (t) for (const [x, y] of [[2, 6], [11, 4]] as const) c.set(x, y, col('gold', 2));
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, TORV_SHIRT);
    for (const p of [[[11, 53], [18, 50], [23, 58], [23, 68], [14, 68]], [[53, 53], [46, 50], [41, 58], [41, 68], [50, 68]]] as Pt[][]) c.paint(c.poly(p), LEATHER, { round: 3 });
    c.paint(c.poly([[18, 61], [47, 61], [47, 68], [18, 68]]), LEATHER, { round: 3 }); for (const x of [20, 44]) c.paint(c.circle(x, 63, 2), BRASS, { round: 2 });
    for (const [x, d] of [[13, 1], [52, -1]] as const) c.paint(blob(c, [[x + 3 * d, 24], [x - d, 24], [x, 33], [x + 3 * d, 35]]), DEEP_SKIN, { round: 3 });
    portraitHead(c, DEEP_SKIN, [[15, 24], [17, 11], [32, 3], [47, 11], [50, 24], [48, 36], [42, 45], [32, 49], [22, 45], [16, 36]], [[22, 40], [43, 40], [46, 56], [19, 56]]);
    const look = { skin: DEEP_SKIN, iris: [col('brown', 1), col('brown', 3)] as [number, number], calm: true };
    portraitEye(c, 21, 26, look); portraitEye(c, 37, 26, look);
    // heavy brows, one with a burn scar
    for (const o of [0, 1]) { c.line(20, 24 + o, 28, 25 + o, INK(0)); c.line(37, 25 + o, 45, 24 + o, INK(0)); }
    c.line(41, 22, 43, 27, DEEP_SKIN[4]);
    c.paint(blob(c, [[31, 27], [34, 27], [37, 34], [34, 36], [30, 36], [28, 34]]), DEEP_SKIN.slice(1), { round: 3, bias: 0.1, line: false }); stroke(c, [[29, 35], [32, 37], [36, 35]], DEEP_SKIN[1]);
    stroke(c, [[21, 34], [24, 36], [26, 39]], DEEP_SKIN[2]); stroke(c, [[44, 34], [41, 36], [39, 39]], DEEP_SKIN[1]);
    // close beard around a small, sure smile
    const beard = Canvas.sub(blob(c, [[15, 28], [19, 36], [26, 39], [39, 39], [46, 36], [50, 28], [50, 41], [44, 50], [32, 55], [21, 50], [15, 41]]), blob(c, [[25, 41], [32, 40], [40, 41], [37, 45], [28, 45]]));
    c.paint(beard, TORV_BEARD, { round: 5, bias: 0.1, tex: streaks(1.5, 5, 0.3, 5) });
    stroke(c, [[27, 42], [31, 43], [35, 43], [39, 41]], col('tan', 0)); c.fillRect(30, 44, 6, 1, DEEP_SKIN[3]);
    // goggles on the brow
    c.paint(blob(c, [[15, 14], [32, 12], [49, 14], [50, 19], [32, 18], [14, 19]]), LEATHER, { round: 2 });
    goggles(c, [25, 39], 15, 6.4); c.fillRect(30, 14, 5, 2, col('gold', 0));
    c.fillRect(22, 12, 2, 2, INK(5)); c.fillRect(36, 12, 2, 2, INK(5));
    c.outline({ lit: false });
    return c;
  },
};
