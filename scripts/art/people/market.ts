// People of the Sunken Streets: Clem, Sedge, Odo, Perla and the Lamp Patrol, Ines and Tull.
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs, shout, smile, torso, wideHat } from './body';
import { battleEyes, blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, goggles, portraitEye, portraitGlasses, portraitHead, portraitNose, TAN_SKIN } from './face';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 3);
const WOOD = tones('brown', 1, 2, 3, 4);
const STRAW = [col('brown', 2), ...tones('gold', 0, 1, 2, 2), INK(5)];
const GREY_HAIR = [INK(2), INK(3), INK(4), INK(4), INK(5)];

const CLEM_SHIRT = [col('purple', 1), ...tones('pink', 0, 1, 2, 2)];

// Clem: tourist with a guidebook from before the flood.
export const clem: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, tones('brown', 2, 3, 4, 5), BOOTS);
    hipArm(c, CLEM_SHIRT, FAIR_SKIN, b);
    torso(c, CLEM_SHIRT, b);
    for (const [x, y] of [[24, 30], [36, 29], [30, 41], [38, 38], [23, 39]] as const) { c.fillRect(x, y + b - 1, 1, 3, INK(5)); c.fillRect(x - 1, y + b, 3, 1, INK(5)); c.set(x, y + b, col('gold', 1)); }
    // box camera on its strap
    stroke(c, [[25, 25 + b], [27, 32 + b]], col('brown', 1)); stroke(c, [[37, 25 + b], [34, 32 + b]], col('brown', 1));
    c.paint(c.rect(25, 31 + b, 11, 8), LEATHER, { round: 2, bias: 0.1 }); c.paint(c.circle(30, 35 + b, 2.8), BRASS, { round: 2 }); c.flat(c.circle(30, 35 + b, 1.5), col('blue', 1)); c.set(29, 34 + b, INK(5));
    // guidebook held up to the light
    arm(c, CLEM_SHIRT, FAIR_SKIN, [[23, 29 + b], [16, 35 + b], [11, 28 + b]], { bare: true });
    c.paint(c.poly([[1, 14 + b], [8, 17 + b], [8, 29 + b], [1, 26 + b]]), tones('teal', 0, 1, 2), { round: 2 }); c.paint(c.poly([[8, 17 + b], [15, 14 + b], [15, 26 + b], [8, 29 + b]]), tones('teal', 0, 0, 1), { round: 2 });
    c.line(1, 13 + b, 8, 16 + b, INK(5)); c.line(8, 16 + b, 15, 13 + b, INK(5)); c.fillRect(3, 19 + b, 3, 3, col('gold', 2)); c.line(3, 24 + b, 5, 25 + b, col('gold', 1));
    head(c, FAIR_SKIN, b);
    c.paint(blob(c, [[33, 9 + b], [41, 9 + b], [43, 15 + b], [40, 20 + b], [36, 16 + b]]), GREY_HAIR, { round: 3, tex: streaks(1.2, 3, 0.3, 2) });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('blue', 1));
    for (const [x, w] of [[21, 4], [28, 6]] as const) { c.line(x, 13 + b, x + w - 1, 13 + b, INK(0)); c.line(x + 1, 17 + b, x + w - 2, 17 + b, INK(0)); }
    smile(c, b, col('red', 1)); c.fillRect(24, 17 + b, 3, 2, INK(5)); c.fillRect(32, 18 + b, 3, 1, col('pink', 2));
    wideHat(c, STRAW, col('red', 2), b);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, CLEM_SHIRT);
    for (const [x, y] of [[9, 60], [18, 56], [54, 59], [47, 55], [43, 63]] as const) { c.fillRect(x, y - 1, 2, 4, INK(5)); c.fillRect(x - 1, y, 4, 2, INK(5)); c.fillRect(x, y, 2, 2, col('gold', 1)); }
    for (const [x, d] of [[14, 1], [51, -1]] as const) c.paint(blob(c, [[x + 3 * d, 25], [x - d, 25], [x, 34], [x + 3 * d, 36]]), FAIR_SKIN, { round: 3 });
    portraitHead(c, FAIR_SKIN, [[16, 25], [19, 13], [32, 7], [46, 13], [49, 25], [48, 36], [41, 44], [32, 47], [23, 44], [17, 36]], [[26, 40], [39, 40], [41, 55], [24, 55]]);
    c.paint(blob(c, [[13, 17], [19, 17], [19, 27], [15, 32], [11, 26]]), GREY_HAIR, { round: 3, tex: streaks(1.2, 4, 0.3, 3) }); c.paint(blob(c, [[46, 17], [52, 17], [54, 26], [50, 32], [46, 27]]), GREY_HAIR, { round: 3, bias: -0.1, tex: streaks(1.2, 4, 0.3, 4) });
    const look = { skin: FAIR_SKIN, iris: [col('blue', 1), col('blue', 3)] as [number, number] };
    portraitEye(c, 21, 27, look); portraitEye(c, 36, 27, look);
    portraitNose(c, 31, 36, FAIR_SKIN); portraitGlasses(c, 29, INK(0));
    stroke(c, [[20, 22], [24, 21], [28, 22]], INK(3)); stroke(c, [[36, 22], [40, 21], [44, 22]], INK(3));
    // sun cream, laugh lines and a polite, delighted smile
    c.fillRect(29, 34, 4, 3, INK(5)); c.set(32, 37, INK(4)); blush(c, 18, 36, 5); blush(c, 42, 36, 5);
    stroke(c, [[25, 37], [24, 40], [25, 42]], FAIR_SKIN[2]); stroke(c, [[40, 37], [41, 40], [40, 42]], FAIR_SKIN[2]);
    c.flat(blob(c, [[27, 40], [32, 41], [38, 40], [36, 43], [32, 44], [29, 43]]), col('red', 0)); c.fillRect(29, 41, 7, 1, INK(5));
    c.paint(c.poly([[22, 51], [32, 59], [43, 51], [48, 55], [36, 65], [29, 65], [17, 55]]), CLEM_SHIRT, { round: 3, bias: 0.12 });
    stroke(c, [[19, 54], [24, 62], [26, 68]], col('brown', 1)); stroke(c, [[46, 54], [41, 62], [39, 68]], col('brown', 1));
    c.paint(blob(c, [[17, 15], [20, 3], [32, -1], [44, 3], [48, 15]]), STRAW, { round: 7, bias: -0.06, tex: (x, y) => ((x + y) % 4 < 2 ? 0.07 : -0.07) });
    c.paint(blob(c, [[17, 11], [32, 9], [47, 11], [48, 15], [32, 14], [16, 15]]), tones('red', 0, 1, 2, 3), { round: 2 });
    c.paint(blob(c, [[1, 17], [14, 14], [32, 12], [50, 14], [63, 17], [52, 20], [32, 18], [12, 20]]), STRAW, { round: 3 });
    c.outline({ lit: false });
    return c;
  },
};

const SEDGE_HAIR = tones('green', 0, 0, 1, 1, 2);
const SEDGE_TOP = tones('green', 0, 1, 2, 3, 4);
const REED = tones('brown', 1, 2, 3, 4, 5);

/** Bulrush: a stem with a dark brown head. */
function bulrush(c: Canvas, x0: number, y0: number, x1: number, y1: number): void {
  stroke(c, [[x0, y0], [x1, y1]], col('green', 3));
  c.paint(c.capsule(x1, y1, x1 + (x1 - x0) * 0.12, y1 + (y1 - y0) * 0.14, 1.7), tones('brown', 0, 1, 2), { round: 2 });
}

// Sedge: reed cutter who minds the gardens and expects a bit of a fuss.
export const sedge: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // bundle of rushes on the back
    for (const [x, y] of [[48, 11], [53, 9], [58, 13], [62, 19]] as const) bulrush(c, 40, 42 + b, x, y + b);
    c.paint(blob(c, [[31, 9 + b], [41, 9 + b], [44, 19 + b], [44, 32 + b], [38, 35 + b], [33, 20 + b]]), SEDGE_HAIR, { round: 5, tex: streaks(1.4, 7, 0.36, 3) });
    legs(c, tones('brown', 0, 0, 1, 2), BOOTS);
    hipArm(c, SEDGE_TOP, BROWN_SKIN, b);
    const top = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 36 + b], [44, 49], [32, 51], [20, 49], [22, 36 + b]]);
    c.paint(top, SEDGE_TOP, { round: 7, bias: -0.06 });
    stroke(c, [[36, 25 + b], [30, 32 + b], [23, 36 + b]], col('green', 0), top); c.paint(Canvas.inter(c.rect(19, 37 + b, 26, 4), top), REED, { round: 2, tex: streaks(0.8, 2, 0.4, 3, 2) });
    // sickle, blade up
    c.paint(Canvas.sub(Canvas.sub(c.circle(9, 14 + b, 9), c.circle(11, 16 + b, 7.6)), c.rect(10, 16 + b, 12, 12)), IRON_LIT, { round: 2.5, bias: 0.1 });
    arm(c, SEDGE_TOP, BROWN_SKIN, [[23, 29 + b], [15, 35 + b], [8, 29 + b]], { bias: 0.04 });
    c.paint(c.capsule(6, 20 + b, 8, 34 + b, 1.6), WOOD, { round: 2 }); c.paint(c.circle(8, 29 + b, 3), BROWN_SKIN, { round: 3 });
    head(c, BROWN_SKIN, b);
    c.paint(blob(c, [[33, 9 + b], [41, 9 + b], [43, 18 + b], [40, 25 + b], [36, 17 + b]]), SEDGE_HAIR, { round: 3 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2)); c.line(29, 13 + b, 32, 12 + b, INK(0)); c.line(24, 20 + b, 28, 20 + b, col('red', 0)); c.set(25, 17 + b, BROWN_SKIN[1]);
    // woven hat, broad and pointed
    c.paint(c.poly([[30, -1 + b], [34, 0 + b], [51, 11 + b], [49, 13 + b], [32, 11 + b], [14, 14 + b], [12, 12 + b]]), REED, { round: 4, bias: 0.04, tex: (x, y) => ((x + y) % 4 < 2 ? 0.1 : -0.1) });
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    c.paint(blob(c, [[13, 18], [32, 12], [51, 18], [55, 34], [57, 50], [54, 62], [44, 58], [20, 58], [10, 62], [7, 50], [10, 34]]), SEDGE_HAIR, { round: 7, tex: streaks(1.5, 9, 0.36, 3) });
    bust(c, SEDGE_TOP);
    portraitHead(c, BROWN_SKIN, [[17, 24], [20, 14], [32, 8], [45, 14], [48, 24], [46, 36], [40, 43], [32, 47], [24, 43], [18, 36]], [[26, 40], [39, 40], [41, 55], [24, 55]]);
    // unimpressed, one eyebrow up
    const look = { skin: BROWN_SKIN, iris: [col('green', 2), col('green', 4)] as [number, number], calm: true };
    portraitEye(c, 21, 28, look); portraitEye(c, 36, 28, look);
    for (const o of [0, 1]) { c.line(20, 27 + o, 27, 27 + o, col('green', 0)); stroke(c, [[36, 25 + o], [40, 23 + o], [45, 25 + o]], col('green', 0)); }
    portraitNose(c, 31, 36, BROWN_SKIN);
    c.line(27, 42, 37, 41, col('red', 0)); c.line(28, 43, 35, 43, BROWN_SKIN[2]); stroke(c, [[39, 38], [41, 40], [40, 43]], BROWN_SKIN[2]);
    // side locks, tied with rush
    c.paint(blob(c, [[12, 19], [19, 19], [19, 30], [17, 43], [14, 57], [7, 52], [9, 32]]), SEDGE_HAIR, { round: 4, bias: 0.06, tex: streaks(1.5, 8, 0.36, 6) });
    c.paint(blob(c, [[46, 19], [52, 19], [56, 32], [58, 50], [50, 57], [47, 43], [47, 30]]), SEDGE_HAIR, { round: 4, tex: streaks(1.5, 8, 0.36, 7) });
    c.paint(c.rect(9, 46, 8, 3), REED, { round: 1.5 }); c.paint(c.rect(48, 46, 9, 3), REED, { round: 1.5 });
    c.paint(c.poly([[23, 51], [32, 60], [42, 51], [46, 56], [33, 67], [19, 56]]), SEDGE_TOP, { round: 3, bias: 0.12 }); stroke(c, [[23, 51], [32, 60], [42, 51]], col('green', 0));
    c.paint(c.poly([[29, -2], [37, -2], [64, 18], [63, 22], [48, 20], [32, 19], [16, 20], [1, 22], [0, 18]]), REED, { round: 6, bias: 0.04, tex: (x, y) => ((x + y) % 6 < 3 ? 0.09 : -0.09) });
    for (const p of [[[31, -1], [20, 10], [12, 20]], [[33, -1], [33, 10], [32, 18]], [[35, -1], [46, 10], [53, 20]]] as Pt[][]) stroke(c, p, col('brown', 2));
    // a stem of grass to chew
    stroke(c, [[28, 42], [20, 41], [13, 37]], col('green', 4)); c.fillRect(11, 35, 3, 2, col('green', 3));
    c.outline({ lit: false });
    return c;
  },
};

const ODO_BEARD = tones('brown', 0, 0, 1, 2, 2);
const ODO_COAT = [INK(0), ...tones('slate', 0, 0, 1, 2)];

// Odo: salvager who keeps whatever the tide does not.
export const odo: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // bulging, patched sack with treasure poking out
    c.paint(c.rect(51, 13 + b, 4, 9), BRASS, { round: 2 }); c.paint(c.ellipse(53, 13 + b, 4, 2), BRASS, { round: 2 }); c.paint(c.circle(47, 18 + b, 4), IRON_LIT, { round: 2 });
    c.paint(blob(c, [[42, 21 + b], [51, 18 + b], [58, 22 + b], [62, 33 + b], [58, 44 + b], [46, 46 + b], [39, 36 + b]]), WOOD, { round: 8, tex: streaks(0.8, 4, 0.2, 3) });
    c.paint(c.poly([[51, 30 + b], [57, 29 + b], [58, 35 + b], [52, 36 + b]]), tones('red', 0, 1, 2), { round: 1.5 }); stroke(c, [[43, 22 + b], [51, 24 + b], [58, 23 + b]], col('brown', 1));
    legs(c, tones('brown', 0, 0, 1, 2), BOOTS);
    hipArm(c, ODO_COAT, TAN_SKIN, b);
    const coat = torso(c, ODO_COAT, b);
    c.paint(Canvas.inter(c.poly([[26, 23 + b], [32, 23 + b], [30, 44], [26, 44]]), coat), tones('red', 0, 0, 1), { round: 2, line: false });
    c.paint(Canvas.inter(c.rect(20, 38 + b, 25, 4), coat), BRASS, { round: 2, bias: -0.14 });
    for (const [x, tone] of [[23, 'teal'], [35, 'red'], [39, 'teal']] as const) c.paint(c.circle(x, 44 + b, 2.2), tones(tone, 0, 1, 2), { round: 2 });
    // today's find: a goblet
    arm(c, ODO_COAT, TAN_SKIN, [[23, 29 + b], [15, 35 + b], [9, 29 + b]]);
    c.paint(c.rect(7, 19 + b, 4, 9), BRASS, { round: 2 }); c.paint(blob(c, [[2, 9 + b], [15, 9 + b], [14, 16 + b], [9, 20 + b], [4, 16 + b]]), BRASS, { round: 5 });
    c.fillRect(4, 10 + b, 10, 1, col('brown', 1)); c.fillRect(8, 13 + b, 2, 2, col('red', 2)); stroke(c, [[9, 17 + b], [12, 20 + b]], col('green', 3));
    head(c, TAN_SKIN, b);
    c.paint(blob(c, [[21, 17 + b], [27, 18 + b], [33, 18 + b], [36, 12 + b], [39, 12 + b], [40, 21 + b], [35, 29 + b], [28, 33 + b], [23, 26 + b]]), ODO_BEARD, { round: 5, bias: 0.06, tex: streaks(1.4, 5, 0.36, 5) });
    c.line(24, 20 + b, 28, 21 + b, col('red', 0)); c.fillRect(25, 20 + b, 2, 1, INK(5)); c.fillRect(28, 28 + b, 3, 2, col('gold', 2));
    battleEyes(c, [22, 13 + b], [29, 13 + b], col('brown', 2)); c.line(28, 11 + b, 33, 10 + b, col('brown', 0)); c.set(25, 16 + b, TAN_SKIN[1]); c.set(37, 18 + b, col('gold', 2));
    c.outline({ lit: false });
    if (t) { c.set(1, 7, INK(5)); c.set(15, 6, INK(5)); c.set(0, 8, col('gold', 2)); }
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, ODO_COAT);
    for (const [x, d] of [[13, 1], [52, -1]] as const) c.paint(blob(c, [[x + 3 * d, 24], [x - d, 24], [x, 33], [x + 3 * d, 35]]), TAN_SKIN, { round: 3 });
    portraitHead(c, TAN_SKIN, [[16, 23], [18, 11], [32, 3], [46, 11], [49, 23], [47, 36], [41, 44], [32, 48], [23, 44], [17, 36]], [[24, 40], [41, 40], [43, 55], [22, 55]]);
    c.fillRect(23, 9, 5, 2, TAN_SKIN[5]); stroke(c, [[25, 15], [32, 14], [39, 15]], TAN_SKIN[2]);
    // one eye screwed behind a jeweller's loupe
    portraitEye(c, 21, 26, { skin: TAN_SKIN, iris: [col('brown', 1), col('brown', 3)], calm: true });
    c.paint(c.circle(40, 27, 7), BRASS, { round: 2 }); c.flat(c.circle(40, 27, 5.2), INK(0)); c.flat(c.circle(40, 27, 4.4), INK(4));
    c.flat(c.circle(40, 27.5, 3), col('brown', 3)); c.flat(c.circle(40, 27.5, 1.6), INK(0)); c.fillRect(37, 24, 2, 2, INK(5)); c.line(41, 31, 43, 29, col('blue', 5));
    c.paint(blob(c, [[19, 23], [24, 20], [29, 23], [28, 25], [23, 23]]), ODO_BEARD, { round: 2, bias: 0.1, line: false }); c.paint(blob(c, [[34, 19], [41, 16], [47, 20], [41, 19], [35, 21]]), ODO_BEARD, { round: 2, bias: 0.06, line: false });
    c.paint(blob(c, [[30, 26], [33, 26], [36, 33], [33, 36], [29, 36], [27, 33]]), TAN_SKIN.slice(1), { round: 3, bias: 0.08, line: false }); stroke(c, [[28, 35], [31, 37], [35, 35]], TAN_SKIN[1]);
    // beard split into two braids with beads
    const beard = blob(c, [[15, 28], [19, 35], [26, 38], [38, 38], [45, 35], [50, 28], [50, 43], [44, 52], [40, 62], [35, 54], [30, 54], [25, 62], [20, 52], [15, 43]]);
    c.paint(beard, ODO_BEARD, { round: 6, bias: 0.06, tex: streaks(1.5, 7, 0.34, 5) });
    c.flat(blob(c, [[25, 41], [32, 42], [40, 40], [37, 45], [29, 46]]), col('red', 0)); c.fillRect(28, 42, 9, 1, INK(5)); c.fillRect(33, 42, 2, 1, col('gold', 2));
    c.paint(blob(c, [[32, 37], [26, 37], [20, 42], [27, 42], [32, 40], [38, 41], [46, 41], [39, 36]]), ODO_BEARD, { round: 3, bias: 0.14, tex: streaks(0.2, 5, 0.24, 2) });
    c.paint(c.rect(23, 55, 5, 3), BRASS, { round: 1.5 }); c.paint(c.rect(37, 55, 5, 3), tones('teal', 0, 1, 2), { round: 1.5 }); c.paint(c.circle(12, 37, 2.2), BRASS, { round: 1.5 });
    c.outline({ lit: false });
    return c;
  },
};

const PERLA_HAIR = tones('blue', 1, 2, 3, 3, 4);
const PERLA_SUIT = tones('blue', 0, 0, 1, 2, 3);

// Perla: wreck diver who has seen the hood walk at dusk.
export const perla: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // boat hook, taller than its owner
    c.paint(c.capsule(8, 7 + b, 12, 61, 1.4), WOOD, { round: 2 });
    c.paint(c.poly([[7, 8 + b], [6, -1 + b], [10, 7 + b]]), IRON_LIT, { round: 2 }); stroke(c, [[8, 9 + b], [3, 9 + b], [1, 5 + b], [3, 2 + b]], INK(4)); stroke(c, [[8, 10 + b], [3, 10 + b], [0, 6 + b]], col('slate', 1));
    legs(c, PERLA_SUIT, tones('slate', 0, 0, 1, 2));
    const suit = torso(c, PERLA_SUIT, b);
    stroke(c, [[25, 25 + b], [24, 34 + b], [25, 45]], col('teal', 2), suit); stroke(c, [[38, 25 + b], [38, 34 + b], [39, 45]], col('teal', 1), suit);
    c.paint(Canvas.inter(c.rect(20, 38 + b, 25, 4), suit), LEATHER, { round: 2 }); for (const x of [23, 28, 34]) c.paint(c.rect(x, 38 + b, 4, 5), IRON_LIT, { round: 2 });
    // brass diving helmet under the far arm
    c.paint(c.circle(50, 38 + b, 8.4), BRASS, { round: 6 }); c.paint(c.circle(48, 38 + b, 4.8), IRON_LIT, { round: 2 }); c.paint(c.circle(48, 38 + b, 3.4), [...tones('blue', 0, 1, 3), INK(5)], { round: 3, line: false });
    c.paint(c.rect(43, 46 + b, 14, 3), BRASS, { round: 1.5, bias: -0.1 }); for (const x of [44, 49, 54]) c.set(x, 47 + b, col('brown', 1));
    arm(c, PERLA_SUIT, DEEP_SKIN, [[41, 28 + b], [52, 28 + b], [57, 37 + b]], { bias: -0.02 });
    arm(c, PERLA_SUIT, DEEP_SKIN, [[23, 29 + b], [17, 36 + b], [10, 32 + b]]);
    c.paint(blob(c, [[32, 5 + b], [40, 7 + b], [43, 14 + b], [41, 21 + b], [36, 20 + b]]), PERLA_HAIR, { round: 4 });
    head(c, DEEP_SKIN, b);
    c.paint(blob(c, [[19, 13 + b], [20, 6 + b], [27, 1 + b], [36, 2 + b], [42, 9 + b], [42, 19 + b], [37, 21 + b], [36, 13 + b], [30, 10 + b], [24, 11 + b]]), PERLA_HAIR, { round: 5, bias: 0.02, tex: streaks(0.8, 5, 0.2, 4) });
    stroke(c, [[20, 8 + b], [30, 6 + b], [41, 8 + b]], col('brown', 1)); goggles(c, [22, 29], 6 + b, 3);
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('teal', 1)); smile(c, b, col('red', 1)); c.set(25, 17 + b, DEEP_SKIN[2]);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    c.paint(blob(c, [[11, 40], [11, 23], [18, 9], [32, 3], [46, 9], [53, 23], [53, 40], [44, 46], [20, 46]]), PERLA_HAIR, { round: 7, bias: -0.14, tex: streaks(1.5, 9, 0.24, 4) });
    bust(c, PERLA_SUIT);
    portraitHead(c, DEEP_SKIN, [[17, 24], [19, 13], [32, 7], [45, 13], [48, 24], [46, 35], [41, 43], [32, 47], [23, 43], [18, 35]], [[26, 40], [39, 40], [41, 54], [24, 54]]);
    const look = { skin: DEEP_SKIN, iris: [col('teal', 1), col('teal', 2)] as [number, number] };
    portraitEye(c, 21, 27, look); portraitEye(c, 36, 27, look);
    stroke(c, [[20, 25], [24, 23], [28, 25]], col('blue', 0)); stroke(c, [[36, 25], [40, 22], [44, 24]], col('blue', 0));
    portraitNose(c, 31, 36, DEEP_SKIN); c.fillRect(21, 33, 4, 1, DEEP_SKIN[5]); c.fillRect(39, 33, 4, 1, DEEP_SKIN[4]);
    // cocky half-smile
    stroke(c, [[27, 41], [31, 41], [35, 40], [40, 37]], col('red', 0)); c.fillRect(31, 42, 5, 1, col('red', 1)); c.line(33, 40, 37, 39, INK(5));
    // wet hair swept back, one lock down
    c.paint(blob(c, [[13, 29], [13, 14], [22, 4], [36, 2], [48, 9], [52, 24], [49, 34], [46, 24], [42, 17], [30, 17], [22, 21], [18, 30]]), PERLA_HAIR, { round: 7, bias: 0.04, tex: streaks(0.8, 8, 0.2, 5) });
    c.paint(blob(c, [[11, 25], [17, 24], [19, 34], [17, 43], [11, 42]]), PERLA_HAIR, { round: 3 }); c.paint(blob(c, [[47, 24], [53, 25], [54, 36], [49, 43], [46, 35]]), PERLA_HAIR, { round: 3, bias: -0.08 });
    c.paint(blob(c, [[13, 13], [32, 9], [51, 13], [52, 18], [32, 15], [12, 18]]), LEATHER, { round: 2 }); goggles(c, [25, 40], 13, 7); for (const x of [22, 37]) c.fillRect(x, 10, 2, 2, INK(5)); c.fillRect(31, 12, 3, 2, col('gold', 0));
    // helmet ring round the neck, and a pearl earring
    c.paint(blob(c, [[14, 53], [22, 50], [32, 55], [43, 50], [51, 53], [50, 59], [32, 65], [15, 59]]), BRASS, { round: 4, bias: -0.06 }); for (const [x, y] of [[18, 56], [25, 59], [40, 59], [47, 56]] as const) { c.fillRect(x, y, 2, 2, col('brown', 1)); }
    c.paint(c.circle(49, 41, 2.6), [INK(3), INK(4), INK(5), INK(5)], { round: 2 });
    c.outline({ lit: false });
    return c;
  },
};

const PATROL = tones('blue', 0, 0, 1, 1, 2);
const PATROL_CAP = tones('blue', 0, 1, 2, 2, 3);
const PEAK = [INK(0), INK(1), INK(2), INK(3)];

/** Patrol greatcoat with two rows of brass buttons. */
function greatcoat(c: Canvas, b: number, wide: number): void {
  const m = blob(c, [[21 - wide, 26 + b], [27, 23 + b], [37, 23 + b], [42 + wide, 27 + b], [41 + wide, 36 + b], [45 + wide, 51], [32, 53], [19 - wide, 51], [22 - wide, 36 + b]]);
  c.paint(m, PATROL, { round: 8, bias: 0.06 });
  stroke(c, [[29, 27 + b], [28, 38 + b], [30, 52]], col('blue', 0), m);
  for (const y of [29, 33, 45, 49]) for (const x of [25, 32]) { c.fillRect(x, y + b, 2, 2, col('gold', 2)); c.set(x + 1, y + 1 + b, col('gold', 0)); }
  c.paint(Canvas.inter(c.rect(15, 38 + b, 34, 4), m), LEATHER, { round: 2 }); c.paint(c.rect(26, 37 + b, 6, 6), BRASS, { round: 2 });
}

function patrolCap(c: Canvas, b: number): void {
  c.paint(blob(c, [[18, 8 + b], [19, 2 + b], [30, 0 + b], [42, 2 + b], [43, 8 + b], [31, 10 + b]]), PATROL_CAP, { round: 5, bias: 0.04 });
  c.paint(blob(c, [[20, 8 + b], [31, 7 + b], [41, 8 + b], [41, 12 + b], [31, 11 + b], [20, 12 + b]]), tones('gold', 0, 0, 1, 2), { round: 2 });
  c.paint(blob(c, [[13, 14 + b], [20, 11 + b], [31, 11 + b], [30, 13 + b], [20, 14 + b]]), PEAK, { round: 2 });
  c.paint(c.circle(25, 6 + b, 2.4), BRASS, { round: 2 });
}

function patrolCapPortrait(c: Canvas): void {
  c.paint(blob(c, [[9, 11], [14, 2], [32, -2], [50, 2], [55, 11], [47, 17], [17, 17]]), PATROL_CAP, { round: 8, bias: 0.02 });
  c.paint(blob(c, [[16, 12], [32, 10], [48, 12], [49, 19], [32, 17], [15, 19]]), tones('gold', 0, 0, 1, 2), { round: 3 });
  c.paint(blob(c, [[12, 20], [22, 17], [32, 16], [42, 17], [52, 20], [44, 23], [32, 21], [20, 23]]), PEAK, { round: 3 }); stroke(c, [[17, 20], [32, 18], [46, 20]], INK(4));
  // badge: a lamp with rays
  c.paint(c.circle(32.5, 10, 5), BRASS, { round: 3 }); c.fillRect(31, 7, 3, 5, col('red', 3)); c.fillRect(32, 8, 1, 3, INK(5));
}

/** Patrol collar, lapels and buttons. */
function patrolCollar(c: Canvas): void {
  c.paint(c.poly([[25, 52], [40, 52], [38, 68], [27, 68]]), SNOW, { round: 3 }); c.paint(c.poly([[30, 55], [35, 55], [36, 68], [29, 68]]), PEAK, { round: 2 });
  for (const p of [[[17, 51], [24, 48], [31, 60], [29, 68], [20, 68]], [[48, 51], [41, 48], [34, 60], [36, 68], [45, 68]]] as Pt[][]) c.paint(c.poly(p), PATROL_CAP, { round: 4 });
  for (const x of [18, 45]) c.paint(c.circle(x, 63, 2), BRASS, { round: 1.5 });
  for (const x of [5, 50]) { c.paint(c.rect(x, 54, 9, 3), BRASS, { round: 1.5 }); }
}

const INES_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];

// Ines: shouts "Halt!" first and asks questions in the same breath.
export const ines: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    c.paint(c.curve([39, 13 + b], [52, 16 + b], [48, 36 + b], 3.8, 1.2), INES_HAIR, { round: 4, tex: streaks(1.3, 6, 0.36, 3) });
    legs(c, [INK(0), INK(0), INK(1), INK(1)], [INK(0), INK(0), INK(1), INK(2)]);
    hipArm(c, PATROL, TAN_SKIN, b);
    greatcoat(c, b, 0);
    // palm out: halt!
    arm(c, PATROL, TAN_SKIN, [[23, 29 + b], [15, 30 + b], [8, 26 + b]], { bias: 0.18 });
    c.paint(c.poly([[9, 23 + b], [13, 25 + b], [10, 31 + b], [6, 29 + b]]), tones('gold', 0, 1, 2), { round: 1.5 });
    c.paint(blob(c, [[3, 21 + b], [8, 20 + b], [10, 25 + b], [6, 28 + b], [2, 26 + b]]), TAN_SKIN, { round: 3, bias: 0.06 }); for (const x of [2, 4.5, 7]) c.paint(c.capsule(x + 0.6, 21 + b, x, 16 + b, 1), TAN_SKIN, { round: 2, bias: 0.06 });
    head(c, TAN_SKIN, b);
    c.paint(blob(c, [[34, 9 + b], [41, 9 + b], [42, 17 + b], [38, 20 + b], [36, 15 + b]]), INES_HAIR, { round: 3, bias: 0.06 });
    battleEyes(c, [22, 15 + b], [29, 15 + b], col('blue', 2)); shout(c, b + 1, col('red', 0)); c.line(28, 14 + b, 32, 13 + b, INK(0)); c.set(25, 18 + b, TAN_SKIN[1]);
    patrolCap(c, b);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    c.paint(c.curve([47, 24], [60, 30], [56, 58], 6, 2.4), INES_HAIR, { round: 6, bias: 0.06, tex: streaks(1.3, 9, 0.36, 3) });
    bust(c, PATROL);
    portraitHead(c, TAN_SKIN, [[17, 25], [19, 14], [32, 8], [45, 14], [48, 25], [46, 36], [40, 44], [32, 48], [24, 44], [18, 36]], [[26, 41], [39, 41], [41, 56], [24, 56]]);
    c.paint(blob(c, [[47, 27], [50, 26], [50, 33], [46, 36]]), TAN_SKIN, { round: 3 }); c.fillRect(48, 36, 2, 2, col('gold', 2));
    c.paint(c.poly([[15, 18], [49, 18], [50, 30], [47, 30], [45, 24], [19, 24], [18, 31], [15, 34]]), INES_HAIR, { round: 3, bias: 0.06 });
    const look = { skin: TAN_SKIN, iris: [col('blue', 2), col('blue', 4)] as [number, number] };
    portraitEye(c, 21, 28, look); portraitEye(c, 36, 28, look);
    for (const o of [0, 1]) { c.line(20, 24 + o, 28, 26 + o, INK(0)); c.line(36, 26 + o, 44, 24 + o, INK(0)); }
    portraitNose(c, 31, 37, TAN_SKIN); blush(c, 19, 36, 4); blush(c, 41, 36, 4);
    // mid "Halt!"
    c.flat(blob(c, [[27, 40], [32, 39], [38, 40], [38, 44], [32, 47], [27, 44]]), col('red', 0)); c.fillRect(29, 40, 8, 2, INK(5)); c.fillRect(30, 45, 5, 1, col('pink', 1));
    patrolCollar(c); patrolCapPortrait(c);
    // whistle on a cord
    stroke(c, [[27, 53], [28, 56], [27, 59]], col('red', 2)); c.paint(c.capsule(25, 61, 30, 61, 2), BRASS, { round: 2 });
    c.outline({ lit: false });
    return c;
  },
};

const TULL_HAIR = tones('brown', 0, 0, 1, 1, 2);

// Tull: has heard Ines say it a thousand times.
export const tull: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = 1 - t; // out of step with Ines
    legs(c, [INK(0), INK(0), INK(1), INK(1)], [INK(0), INK(0), INK(1), INK(2)]);
    arm(c, PATROL, BROWN_SKIN, [[44, 29 + b], [51, 36 + b], [44, 41 + b]], { r: 4.6, bias: -0.06 });
    greatcoat(c, b, 2);
    // patrol lamp on a tall pole, leaned on
    c.paint(c.capsule(9, 18 + b, 11, 61, 1.4), IRON_LIT, { round: 2, bias: -0.1 });
    c.paint(c.poly([[8, 0 + b], [10, 0 + b], [16, 5 + b], [2, 5 + b]]), BRASS, { round: 2 }); c.paint(c.rect(3, 5 + b, 12, 11), t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 2, 2), { round: 3 });
    c.fillRect(8, 7 + b, 3, 7, INK(5)); for (const x of [4, 13]) c.fillRect(x, 5 + b, 1, 11, col('brown', 1)); c.paint(c.rect(2, 16 + b, 14, 3), BRASS, { round: 1.5 });
    arm(c, PATROL, BROWN_SKIN, [[21, 29 + b], [17, 38 + b], [10, 35 + b]], { r: 4.6, bias: 0.18 });
    head(c, BROWN_SKIN, b);
    c.paint(blob(c, [[21, 18 + b], [27, 19 + b], [33, 19 + b], [36, 12 + b], [40, 11 + b], [40, 20 + b], [35, 27 + b], [28, 28 + b], [22, 24 + b]]), TULL_HAIR, { round: 4, bias: 0.06, tex: streaks(1.4, 4, 0.3, 5) });
    c.line(24, 22 + b, 28, 22 + b, col('red', 1));
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('brown', 1)); c.line(22, 14 + b, 23, 14 + b, BROWN_SKIN[2]); c.line(29, 14 + b, 31, 14 + b, BROWN_SKIN[2]); c.line(22, 15 + b, 23, 15 + b, INK(0)); c.line(29, 15 + b, 31, 15 + b, INK(0)); c.set(25, 17 + b, BROWN_SKIN[1]);
    patrolCap(c, b);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, PATROL);
    for (const [x, d] of [[13, 1], [52, -1]] as const) c.paint(blob(c, [[x + 3 * d, 25], [x - d, 25], [x, 34], [x + 3 * d, 36]]), BROWN_SKIN, { round: 3 });
    portraitHead(c, BROWN_SKIN, [[15, 25], [18, 13], [32, 7], [47, 13], [50, 25], [48, 37], [42, 45], [32, 49], [22, 45], [16, 37]], [[23, 41], [42, 41], [44, 56], [21, 56]]);
    // patient, slightly tired eyes, looking sideways at Ines
    const look = { skin: BROWN_SKIN, iris: [col('brown', 1), col('brown', 3)] as [number, number], calm: true };
    portraitEye(c, 21, 28, look); portraitEye(c, 37, 28, look);
    c.line(22, 33, 26, 33, BROWN_SKIN[1]); c.line(38, 33, 42, 33, BROWN_SKIN[1]);
    for (const o of [0, 1]) { stroke(c, [[20, 27 + o], [24, 25 + o], [29, 26 + o]], col('brown', 0)); stroke(c, [[36, 26 + o], [41, 25 + o], [45, 27 + o]], col('brown', 0)); }
    c.paint(blob(c, [[31, 29], [34, 29], [36, 35], [34, 37], [30, 37], [28, 35]]), BROWN_SKIN.slice(1), { round: 3, bias: 0.08, line: false }); stroke(c, [[29, 36], [32, 38], [36, 36]], BROWN_SKIN[1]);
    const beard = blob(c, [[15, 24], [18, 35], [25, 39], [40, 39], [47, 35], [50, 24], [50, 42], [43, 51], [32, 55], [22, 51], [15, 42]]);
    c.paint(beard, TULL_HAIR, { round: 6, bias: 0.08, tex: streaks(1.5, 6, 0.3, 5) });
    c.line(27, 44, 38, 44, col('red', 0)); c.fillRect(29, 45, 7, 1, BROWN_SKIN[3]);
    c.paint(blob(c, [[33, 38], [27, 39], [22, 43], [28, 43], [33, 41], [38, 43], [44, 43], [39, 39]]), TULL_HAIR, { round: 3, bias: 0.16 });
    patrolCollar(c); c.paint(Canvas.inter(beard, c.rect(0, 46, 64, 12)), TULL_HAIR, { round: 6, bias: 0.04, tex: streaks(1.5, 6, 0.3, 5) });
    patrolCapPortrait(c);
    c.outline({ lit: false });
    return c;
  },
};
