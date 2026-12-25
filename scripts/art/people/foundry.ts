// People at the old foundry: Isolde and the Haul Crew, Bo and Tansy.
import { Canvas, col, INK, type Mask } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs, shout, smile, torso } from './body';
import { battleEyes, blush, BROWN_SKIN, bust, FAIR_SKIN, portraitEye, portraitGlasses, portraitHead, portraitNose, TAN_SKIN } from './face';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 3);
const WOOD = tones('brown', 1, 2, 3, 4, 5);
const DENIM = tones('slate', 0, 0, 1, 1, 2);

const ISOLDE_HAIR = [col('brown', 1), ...tones('gold', 0, 1, 1, 2)];
const ISOLDE_COAT = tones('purple', 0, 0, 1, 2, 3);

// Isolde: scholar of steam vents, always one short of a full count.
export const isolde: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    c.paint(blob(c, [[31, 4 + b], [40, 7 + b], [44, 15 + b], [42, 23 + b], [36, 23 + b], [33, 14 + b]]), ISOLDE_HAIR, { round: 5, tex: streaks(1.4, 6, 0.24, 3) });
    legs(c, [INK(0), INK(0), INK(1), INK(2)], BOOTS);
    hipArm(c, ISOLDE_COAT, FAIR_SKIN, b);
    // long coat with a pale collar and a satchel of samples
    const coat = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 36 + b], [46, 52], [38, 54], [32, 50], [25, 54], [18, 52], [22, 36 + b]]);
    c.paint(coat, ISOLDE_COAT, { round: 7 });
    stroke(c, [[29, 27 + b], [29, 38 + b], [31, 51]], col('purple', 0), coat); for (const y of [32, 37, 42]) c.fillRect(27, y, 1, 2, col('gold', 2));
    c.paint(c.poly([[24, 24 + b], [36, 24 + b], [30, 31 + b]]), SNOW, { round: 2 });
    c.paint(c.poly([[35, 25 + b], [38, 25 + b], [24, 43 + b], [21, 42 + b]]), LEATHER, { round: 2 });
    c.paint(c.rect(16, 41 + b, 9, 8), LEATHER, { round: 2.5, bias: 0.06 }); c.line(16, 44 + b, 24, 44 + b, col('brown', 0)); c.fillRect(20, 43 + b, 2, 3, col('gold', 2));
    for (const x of [36, 40]) { c.paint(c.rect(x, 40 + b, 3, 7), [...tones('teal', 0, 1, 2), INK(5)], { round: 1.5 }); c.fillRect(x, 39 + b, 3, 1, col('gold', 1)); }
    // open notebook and a pencil
    arm(c, ISOLDE_COAT, FAIR_SKIN, [[23, 29 + b], [18, 36 + b], [12, 36 + b]]);
    c.paint(c.poly([[1, 27 + b], [8, 30 + b], [8, 40 + b], [1, 37 + b]]), SNOW, { round: 2 }); c.paint(c.poly([[8, 30 + b], [15, 27 + b], [15, 37 + b], [8, 40 + b]]), SNOW, { round: 2, bias: -0.14 });
    for (const y of [31, 33, 35]) { c.line(2, y + b, 6, y + 2 + b, col('blue', 2)); c.line(10, y + 1 + b, 13, y + b, col('blue', 2)); }
    c.line(1, 38 + b, 8, 41 + b, col('red', 1)); c.line(8, 41 + b, 15, 38 + b, col('red', 1)); c.paint(c.circle(14, 38 + b, 2.4), FAIR_SKIN, { round: 2 });
    head(c, FAIR_SKIN, b);
    c.paint(blob(c, [[18, 17 + b], [18, 8 + b], [24, 2 + b], [34, 1 + b], [41, 6 + b], [43, 16 + b], [40, 22 + b], [36, 20 + b], [35, 11 + b], [28, 9 + b], [23, 12 + b], [20, 17 + b]]), ISOLDE_HAIR, { round: 6, tex: streaks(1.1, 5, 0.2, 3) });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('purple', 2));
    // round spectacles
    for (const [x, w] of [[21, 4], [28, 6]] as const) { c.line(x + 1, 12 + b, x + w - 2, 12 + b, col('gold', 1)); c.line(x + 1, 18 + b, x + w - 2, 18 + b, col('gold', 1)); c.line(x, 13 + b, x, 17 + b, col('gold', 1)); c.line(x + w - 1, 13 + b, x + w - 1, 17 + b, col('gold', 1)); }
    c.line(34, 14 + b, 36, 13 + b, col('gold', 0)); c.line(25, 21 + b, 28, 21 + b, col('red', 1));
    c.paint(c.capsule(33, 9 + b, 42, 4 + b, 1), tones('gold', 0, 1, 2), { round: 1.5 }); c.set(43, 4 + b, col('pink', 1));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    c.paint(blob(c, [[10, 43], [10, 24], [18, 9], [32, 4], [46, 9], [54, 24], [54, 43], [44, 48], [20, 48]]), ISOLDE_HAIR, { round: 7, bias: -0.1, tex: streaks(1.5, 9, 0.2, 4) });
    bust(c, ISOLDE_COAT);
    portraitHead(c, FAIR_SKIN, [[17, 24], [19, 13], [32, 7], [45, 13], [48, 24], [46, 35], [40, 43], [32, 47], [24, 43], [18, 35]], [[27, 40], [38, 40], [40, 55], [25, 55]]);
    const look = { skin: FAIR_SKIN, iris: [col('purple', 1), col('purple', 3)] as [number, number] };
    portraitEye(c, 21, 26, look); portraitEye(c, 36, 26, look);
    portraitNose(c, 31, 35, FAIR_SKIN); portraitGlasses(c, 28, col('gold', 0));
    // brows drawn together: lost count again
    c.line(20, 20, 26, 22, col('brown', 2)); c.line(37, 22, 43, 20, col('brown', 2));
    stroke(c, [[28, 41], [31, 40], [35, 40], [37, 42]], col('red', 0)); c.fillRect(30, 43, 4, 1, FAIR_SKIN[2]);
    // parted hair
    c.paint(blob(c, [[13, 30], [13, 15], [22, 5], [36, 4], [48, 11], [52, 28], [48, 30], [46, 20], [37, 14], [30, 11], [25, 17], [18, 22], [17, 31]]), ISOLDE_HAIR, { round: 7, bias: 0.04, tex: streaks(0.9, 8, 0.2, 5) });
    c.paint(blob(c, [[11, 24], [17, 23], [19, 35], [19, 45], [12, 46], [9, 35]]), ISOLDE_HAIR, { round: 4, tex: streaks(1.5, 8, 0.2, 6) });
    c.paint(blob(c, [[47, 23], [53, 24], [55, 35], [52, 46], [46, 45], [46, 35]]), ISOLDE_HAIR, { round: 4, tex: streaks(1.5, 8, 0.2, 7) });
    // pencil behind the ear
    c.paint(c.capsule(49, 20, 60, 13, 1.5), tones('red', 0, 1, 2, 3), { round: 2 }); c.fillRect(59, 12, 3, 3, col('pink', 1));
    c.paint(c.poly([[22, 50], [32, 58], [42, 50], [48, 55], [35, 66], [30, 66], [16, 55]]), SNOW, { round: 4 }); c.paint(c.poly([[29, 57], [35, 57], [37, 68], [27, 68]]), tones('teal', 0, 1, 2), { round: 2 });
    c.outline({ lit: false });
    return c;
  },
};

const BO_HAIR = tones('brown', 0, 0, 1, 2, 2);
const BO_SHIRT = tones('red', 0, 0, 1, 2, 3);

// Bo: does the hauling and all of the talking.
export const bo: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, DENIM, BOOTS);
    hipArm(c, BO_SHIRT, TAN_SKIN, b);
    const shirt = torso(c, BO_SHIRT, b);
    c.paint(Canvas.inter(c.poly([[25, 23 + b], [34, 23 + b], [30, 33 + b]]), shirt), SNOW, { round: 2 });
    c.paint(Canvas.inter(c.rect(20, 38, 25, 6), shirt), LEATHER, { round: 3, bias: -0.04 }); c.paint(c.rect(27, 38, 6, 6), BRASS, { round: 2 });
    // crate on the shoulder, one hand under it
    c.paint(c.rect(1, 7 + b, 17, 16), WOOD, { round: 2, grad: 0.3, tex: streaks(0, 7, 0.3, 5) });
    for (const y of [12, 17]) c.line(1, y + b, 17, y + b, col('brown', 1));
    c.paint(c.poly([[2, 20 + b], [14, 8 + b], [17, 10 + b], [5, 22 + b]]), WOOD, { round: 1.5, bias: 0.06 });
    for (const x of [1, 15]) c.paint(c.rect(x, 7 + b, 3, 16), IRON_LIT, { round: 1.5, bias: -0.14 });
    arm(c, BO_SHIRT, TAN_SKIN, [[23, 30 + b], [15, 35 + b], [10, 25 + b]], { bare: true, r: 4.6 });
    head(c, TAN_SKIN, b);
    c.paint(c.poly([[20, 11 + b], [19, 4 + b], [23, 5 + b], [25, 0 + b], [29, 3 + b], [33, -1 + b], [35, 3 + b], [41, 2 + b], [40, 7 + b], [44, 10 + b], [41, 13 + b], [42, 18 + b], [38, 18 + b], [37, 10 + b]]), BO_HAIR, { round: 5, bias: 0.08, tex: streaks(1.3, 5, 0.24, 3) });
    c.paint(blob(c, [[19, 10 + b], [29, 8 + b], [40, 9 + b], [40, 12 + b], [29, 11 + b], [20, 13 + b]]), tones('gold', 0, 1, 2), { round: 2 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 1)); shout(c, b, col('red', 0)); c.set(25, 17 + b, TAN_SKIN[1]);
    c.line(32, 21 + b, 35, 19 + b, TAN_SKIN[2]);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, BO_SHIRT);
    c.paint(c.poly([[22, 51], [43, 51], [33, 65]]), SNOW, { round: 3 });
    for (const [x, d] of [[14, 1], [51, -1]] as const) c.paint(blob(c, [[x + 3 * d, 24], [x - d, 24], [x, 33], [x + 3 * d, 35]]), TAN_SKIN, { round: 3 });
    portraitHead(c, TAN_SKIN, [[16, 24], [18, 12], [32, 6], [46, 12], [49, 24], [48, 35], [42, 44], [32, 48], [22, 44], [17, 35]], [[23, 40], [42, 40], [44, 56], [21, 56]]);
    const look = { skin: TAN_SKIN, iris: [col('green', 1), col('green', 3)] as [number, number] };
    portraitEye(c, 21, 27, look); portraitEye(c, 37, 27, look);
    for (const o of [0, 1]) { c.line(20, 24 + o, 27, 24 + o, col('brown', 0)); stroke(c, [[37, 23 + o], [41, 21 + o], [45, 23 + o]], col('brown', 0)); }
    portraitNose(c, 32, 36, TAN_SKIN);
    // mid-sentence, as always
    c.flat(blob(c, [[25, 39], [33, 40], [41, 39], [39, 44], [33, 46], [27, 44]]), col('red', 0)); c.fillRect(27, 40, 13, 2, INK(5)); c.fillRect(30, 44, 6, 1, col('pink', 1));
    c.line(22, 41, 23, 44, TAN_SKIN[2]); c.line(44, 40, 43, 43, TAN_SKIN[2]);
    for (const [x, y] of [[26, 46], [30, 47], [35, 47], [39, 46]] as const) c.set(x, y, TAN_SKIN[1]);
    c.paint(c.poly([[14, 19], [11, 12], [16, 11], [14, 3], [21, 6], [24, -1], [29, 4], [34, -1], [38, 4], [45, 0], [46, 6], [53, 6], [50, 12], [54, 17], [50, 19], [50, 28], [46, 22], [19, 22], [16, 29]]), BO_HAIR, { round: 7, bias: 0.08, tex: streaks(1.3, 8, 0.24, 5) });
    // headband, knotted
    c.paint(blob(c, [[14, 18], [32, 15], [50, 18], [50, 23], [32, 20], [15, 23]]), tones('gold', 0, 0, 1, 2), { round: 3 }); c.paint(blob(c, [[48, 19], [56, 17], [58, 22], [53, 23], [56, 29], [51, 28]]), tones('gold', 0, 1, 2), { round: 2 });
    for (const x of [11, 48]) c.paint(c.poly([[x, 53], [x + 6, 51], [x + 6, 68], [x, 68]]), LEATHER, { round: 3 });
    c.outline({ lit: false });
    return c;
  },
};

const TANSY_HAIR = tones('brown', 0, 0, 1, 1, 2);
const TANSY_TOP = tones('blue', 0, 0, 1, 2, 3);
const ROPE_TONES = tones('brown', 2, 3, 4, 5);

/** Tight curls: every circle is shaded on its own. */
const curls = (c: Canvas, at: Array<[number, number, number]>): void => at.forEach(([x, y, r]) => { c.paint(c.circle(x, y, r), TANSY_HAIR, { round: r * 0.8, bias: 0.06 }); });

/** Coil of rope worn across the body. */
function coil(c: Canvas, turns: Mask[]): void {
  for (const m of turns) c.paint(m, ROPE_TONES, { round: 2, tex: streaks(0.8, 2, 0.4, 3, 2) });
}

// Tansy: lifts twice what Bo does and says half as much.
export const tansy: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = 1 - t; // out of step with Bo
    legs(c, DENIM, BOOTS);
    arm(c, TANSY_TOP, BROWN_SKIN, [[43, 29 + b], [51, 35 + b], [43, 40 + b]], { bare: true, r: 5, bias: -0.08 });
    const top = blob(c, [[19, 26 + b], [26, 22 + b], [38, 22 + b], [45, 27 + b], [42, 36 + b], [43, 45], [21, 45], [21, 36 + b]]);
    c.paint(top, TANSY_TOP, { round: 8 });
    c.paint(Canvas.inter(c.rect(20, 39, 25, 5), top), LEATHER, { round: 2 }); c.paint(c.rect(27, 38, 6, 6), IRON_LIT, { round: 2 });
    coil(c, [c.curve([38, 23 + b], [36, 33 + b], [23, 38 + b], 1.6), c.curve([41, 24 + b], [40, 36 + b], [25, 41 + b], 1.6)]);
    // cargo hook on a chain
    arm(c, TANSY_TOP, BROWN_SKIN, [[23, 29 + b], [15, 36 + b], [10, 30 + b]], { bare: true, r: 5 });
    c.paint(c.rect(5, 28 + b, 9, 3), WOOD, { round: 1.5 }); c.paint(c.capsule(9, 27 + b, 9, 20 + b, 1.3), IRON_LIT, { round: 2 });
    c.paint(Canvas.sub(Canvas.sub(c.circle(6, 16 + b, 5.4), c.circle(6, 16 + b, 2.8)), c.rect(0, 16 + b, 4, 8)), IRON_LIT, { round: 2 });
    curls(c, [[40, 18, 4.4], [43, 12, 4.6], [38, 5, 5]].map(([x, y, r]) => [x, y + b, r]));
    head(c, BROWN_SKIN, b);
    curls(c, [[36, 10, 4], [33, 4, 4.6], [27, 3, 4.6], [22, 6, 4], [20, 10, 2.8], [29, 8, 3.4], [39, 13, 3]].map(([x, y, r]) => [x, y + b, r]));
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('brown', 1)); smile(c, b, col('red', 1)); c.set(25, 17 + b, BROWN_SKIN[1]); c.line(29, 12 + b, 32, 12 + b, INK(0));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    curls(c, [[13, 34, 6], [10, 25, 7], [13, 15, 8], [52, 34, 6], [55, 25, 7], [52, 15, 8], [22, 7, 8], [43, 7, 8], [32, 5, 8]]);
    bust(c, TANSY_TOP);
    portraitHead(c, BROWN_SKIN, [[16, 24], [19, 13], [32, 8], [46, 13], [49, 24], [47, 35], [41, 44], [32, 48], [23, 44], [17, 35]], [[23, 40], [42, 40], [44, 56], [21, 56]]);
    const look = { skin: BROWN_SKIN, iris: [col('brown', 1), col('brown', 3)] as [number, number], calm: true };
    portraitEye(c, 21, 26, look); portraitEye(c, 37, 26, look);
    for (const o of [0, 1]) { c.line(20, 24 + o, 28, 25 + o, INK(0)); c.line(37, 25 + o, 45, 24 + o, INK(0)); }
    portraitNose(c, 32, 35, BROWN_SKIN); c.fillRect(28, 33, 1, 2, BROWN_SKIN[2]);
    // small, amused smile; plaster on the chin
    stroke(c, [[27, 40], [32, 41], [37, 40], [40, 38]], col('red', 0)); c.fillRect(30, 42, 6, 1, col('red', 1));
    c.paint(c.poly([[36, 44], [42, 41], [43, 43], [37, 46]]), tones('brown', 4, 5), { round: 1.5, line: false });
    blush(c, 19, 34, 3); blush(c, 43, 34, 3);
    curls(c, [[17, 21, 4.6], [47, 21, 4.6], [21, 15, 5.4], [43, 15, 5.4], [28, 12, 5.4], [36, 12, 5.4], [32, 17, 3.6], [25, 19, 3.2], [40, 19, 3.2]]);
    for (const x of [14, 50]) c.paint(c.circle(x, 38, 2), BRASS, { round: 1.5 });
    coil(c, [c.curve([49, 51], [42, 62], [20, 68], 2.4), c.curve([54, 53], [49, 66], [30, 72], 2.4)]);
    c.outline({ lit: false });
    return c;
  },
};
