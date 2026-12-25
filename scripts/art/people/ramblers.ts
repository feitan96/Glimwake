// People of Mossback Trail: Lyle, the Pell twins, Jory and Sel.
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs, shout, smile, torso, wideHat } from './body';
import { battleEyes, blush, BROWN_SKIN, bust, FAIR_SKIN, portraitEye, portraitHead, portraitNose, portraitWink, TAN_SKIN } from './face';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 3);
const WICKER = tones('brown', 1, 2, 3, 4, 5);

function mushroom(c: Canvas, x: number, y: number, r: number): void {
  c.paint(c.rect(x - r * 0.4, y, r * 0.8 + 1, r + 1), tones('brown', 4, 5), { round: 2 });
  c.paint(blob(c, [[x - r, y + 1], [x - r * 0.6, y - r * 0.8], [x + r * 0.6, y - r * 0.8], [x + r, y + 1]]), tones('red', 0, 1, 2, 3), { round: 3 });
  c.set(x - 1, y - 1, INK(5)); c.set(x + 1, y, INK(5));
}

const LYLE_HAIR = [col('brown', 1), ...tones('gold', 0, 0, 1, 1, 2)];
const LYLE_TOP = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];
const LYLE_LEGS = tones('green', 0, 1, 1, 2);

// Lyle: forager in training, leaves in the hair and dirt on the nose.
export const lyle: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, LYLE_LEGS, BOOTS);
    c.paint(c.rect(21, 48, 6, 5), tones('brown', 2, 3, 4), { round: 2 });
    // far arm carrying a basket of mushrooms
    stroke(c, [[43, 46 + b], [50, 37 + b], [58, 46 + b]], col('brown', 3));
    for (const [x, y, r] of [[47, 45, 3.4], [54, 45, 3.4], [50, 43, 3.8]] as const) mushroom(c, x, y + b, r);
    c.paint(blob(c, [[42, 47 + b], [59, 47 + b], [57, 55 + b], [45, 55 + b]]), WICKER, { round: 3, tex: (x, y) => ((x + Math.floor(y / 2) * 2) % 4 < 2 ? 0.12 : -0.12) });
    arm(c, LYLE_TOP, TAN_SKIN, [[40, 29 + b], [47, 33 + b], [50, 38 + b]], { bias: -0.12 });
    const top = torso(c, LYLE_TOP, b);
    stroke(c, [[29, 26 + b], [28, 34 + b], [29, 45]], col('brown', 2), top);
    c.paint(c.poly([[34, 24 + b], [38, 24 + b], [26, 44], [22, 43]]), LEATHER, { round: 2 });
    c.paint(c.rect(22, 41, 21, 3), LEATHER, { round: 1.5 });
    // near arm showing off the best find
    arm(c, LYLE_TOP, TAN_SKIN, [[23, 29 + b], [15, 34 + b], [9, 28 + b]]);
    mushroom(c, 8, 21 + b, 5);
    head(c, TAN_SKIN, b);
    c.paint(c.poly([[18, 15 + b], [15, 10 + b], [19, 9 + b], [17, 3 + b], [23, 4 + b], [25, -1 + b], [30, 3 + b], [35, -1 + b], [37, 3 + b], [43, 2 + b], [41, 8 + b], [46, 11 + b], [42, 14 + b], [44, 19 + b], [39, 19 + b], [38, 12 + b], [35, 14 + b], [33, 9 + b], [30, 12 + b], [28, 8 + b], [24, 12 + b], [22, 9 + b], [20, 14 + b]]), LYLE_HAIR, { round: 5, bias: 0.06, tex: streaks(1.3, 5, 0.24, 3) });
    c.paint(blob(c, [[36, 1 + b], [41, -1 + b], [42, 4 + b], [38, 5 + b]]), tones('green', 1, 2, 3, 4), { round: 2 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('brown', 2));
    shout(c, b, col('red', 0)); c.set(26, 17 + b, TAN_SKIN[1]); c.fillRect(32, 18 + b, 3, 1, col('brown', 2));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, LYLE_TOP);
    for (const x of [13, 48]) c.paint(c.poly([[x, 52], [x + 5, 50], [x + 5, 68], [x, 68]]), LEATHER, { round: 2 });
    portraitHead(c, TAN_SKIN, [[17, 24], [19, 13], [31, 6], [44, 12], [48, 24], [46, 35], [41, 43], [32, 47], [24, 43], [18, 35]], [[26, 40], [39, 40], [41, 55], [24, 55]]);
    c.paint(blob(c, [[47, 25], [51, 24], [51, 31], [46, 34]]), TAN_SKIN, { round: 3, bias: -0.06 }); stroke(c, [[49, 26], [48, 30]], TAN_SKIN[1]);
    const look = { skin: TAN_SKIN, iris: [col('brown', 1), col('gold', 0)] as [number, number] };
    portraitEye(c, 21, 26, look); portraitEye(c, 36, 26, look);
    // brows raised in apology
    stroke(c, [[20, 24], [24, 21], [27, 21]], col('gold', 0)); stroke(c, [[36, 21], [40, 21], [44, 24]], col('gold', 0));
    portraitNose(c, 31, 35, TAN_SKIN); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
    // smudge and a nervous grin
    c.line(27, 34, 30, 33, col('brown', 2)); c.line(28, 35, 30, 35, col('brown', 2));
    c.flat(c.poly([[26, 39], [39, 39], [38, 43], [27, 43]]), INK(5)); stroke(c, [[25, 38], [32, 39], [40, 38]], col('red', 0)); stroke(c, [[26, 43], [32, 44], [39, 42]], col('red', 0));
    for (const x of [29, 32, 35]) c.fillRect(x, 40, 1, 3, INK(3));
    c.paint(c.poly([[14, 33], [12, 24], [6, 20], [12, 15], [9, 7], [18, 9], [21, 0], [28, 6], [35, -1], [38, 6], [47, 2], [47, 10], [55, 10], [51, 17], [57, 23], [51, 25], [50, 31], [47, 27], [45, 18], [41, 23], [38, 15], [33, 21], [29, 14], [25, 22], [22, 16], [19, 24], [17, 34]]), LYLE_HAIR, { round: 7, bias: 0.06, tex: streaks(1.2, 8, 0.26, 5) });
    for (const p of [[[33, 4], [35, 10], [34, 18]], [[24, 5], [25, 12], [24, 19]], [[43, 8], [44, 14], [43, 20]]] as Pt[][]) stroke(c, p, col('brown', 2));
    // leaves caught in it
    for (const p of [[[43, 4], [51, 1], [53, 7], [46, 10]], [[12, 12], [14, 5], [20, 9], [17, 14]]] as Pt[][]) { c.paint(blob(c, p), tones('green', 1, 2, 3, 4), { round: 3 }); stroke(c, [p[0], p[2]], col('green', 1)); }
    c.outline({ lit: false });
    return c;
  },
};

const BOB = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const TWIN_SCARF = [col('brown', 1), ...tones('gold', 0, 1, 2, 2)];
const TWIN_LEGS = [INK(0), INK(1), INK(2), INK(2)];

/** The Pell twins differ in colour, pose and which side the hair clip is on. */
function twin(top: number[], clip: number, kit: boolean): PersonArt {
  return {
    battle(t) {
      const c = new Canvas(64, 64);
      const b = kit ? t : 1 - t; // they bounce in turn
      c.paint(blob(c, [[31, 3 + b], [40, 6 + b], [45, 14 + b], [44, 25 + b], [36, 26 + b], [33, 14 + b]]), BOB, { round: 5, tex: streaks(1.4, 6, 0.3, 3) });
      legs(c, TWIN_LEGS, BOOTS);
      c.paint(blob(c, [[40, 25 + b], [48, 28 + b], [52, 35 - b], [47, 37 - b], [42, 32 + b]]), TWIN_SCARF, { round: 3, bias: -0.08 });
      hipArm(c, top, BROWN_SKIN, b);
      const shirt = torso(c, top, b);
      stroke(c, [[21, 40], [30, 42], [42, 40]], col('gold', 2), shirt); stroke(c, [[21, 41], [30, 43], [42, 41]], col('gold', 0), shirt);
      // each wears half of the Surge: a wave or a bolt
      if (kit) stroke(c, [[24, 36 + b], [27, 33 + b], [30, 36 + b], [33, 33 + b], [36, 36 + b]], INK(5), shirt);
      else for (const [x0, y0, x1, y1] of [[32, 31, 28, 35], [28, 35, 32, 35], [32, 35, 28, 39]] as const) c.line(x0, y0 + b, x1, y1 + b, INK(5));
      if (kit) {
        arm(c, top, BROWN_SKIN, [[23, 29 + b], [15, 32 + b], [8, 30 + b]]);
        c.paint(c.capsule(6, 30 + b, 2, 29 + b, 1.2), BROWN_SKIN, { round: 2, bias: 0.1 });
      } else {
        arm(c, top, BROWN_SKIN, [[23, 29 + b], [15, 28 + b], [12, 19 + b]]);
        for (const x of [10, 14]) c.paint(c.capsule(x < 12 ? 11 : 13, 17 + b, x, 12 + b, 1.1), BROWN_SKIN, { round: 2, bias: 0.1 });
      }
      head(c, BROWN_SKIN, b);
      c.paint(blob(c, [[18, 17 + b], [18, 8 + b], [24, 2 + b], [34, 1 + b], [41, 6 + b], [43, 16 + b], [40, 22 + b], [36, 20 + b], [36, 13 + b], [30, 11 + b], [22, 12 + b], [20, 17 + b]]), BOB, { round: 6, bias: 0.08 });
      stroke(c, [[23, 6 + b], [28, 4 + b], [34, 5 + b]], INK(3));
      c.fillRect(kit ? 22 : 35, 9 + b, 4, 2, clip);
      battleEyes(c, [22, 14 + b], [29, 14 + b], col('gold', 0));
      if (kit) shout(c, b, col('red', 0)); else smile(c, b, col('red', 1));
      c.fillRect(32, 18 + b, 3, 1, col('pink', 1)); c.set(25, 17 + b, BROWN_SKIN[1]);
      c.paint(blob(c, [[21, 23 + b], [29, 25 + b], [38, 22 + b], [41, 26 + b], [31, 30 + b], [21, 28 + b]]), TWIN_SCARF, { round: 3 });
      stroke(c, [[22, 26 + b], [30, 28 + b], [39, 25 + b]], col('gold', 0));
      c.outline({ lit: false });
      return c;
    },

    portrait() {
      const c = new Canvas(64, 64);
      c.paint(blob(c, [[9, 45], [9, 24], [17, 9], [32, 4], [47, 9], [55, 24], [55, 45], [44, 50], [20, 50]]), BOB, { round: 7, tex: streaks(1.5, 9, 0.24, 4) });
      bust(c, top);
      portraitHead(c, BROWN_SKIN, [[17, 24], [19, 14], [32, 9], [45, 14], [47, 24], [46, 35], [41, 43], [32, 47], [23, 43], [18, 35]], [[26, 40], [38, 40], [40, 55], [24, 55]]);
      const look = { skin: BROWN_SKIN, iris: [col('gold', 0), col('gold', 1)] as [number, number] };
      if (kit) portraitEye(c, 21, 27, look); else portraitWink(c, 21, 29, BROWN_SKIN);
      portraitEye(c, 36, 27, look);
      portraitNose(c, 31, 35, BROWN_SKIN); blush(c, 19, 35, 4); blush(c, 41, 35, 4);
      if (kit) {
        c.flat(blob(c, [[26, 39], [32, 40], [39, 38], [37, 43], [31, 44]]), col('red', 0)); c.fillRect(28, 40, 9, 1, INK(5)); c.fillRect(30, 43, 4, 1, col('pink', 1));
      } else { stroke(c, [[26, 39], [29, 41], [34, 41], [39, 38]], col('red', 0)); c.fillRect(30, 42, 4, 1, BROWN_SKIN[2]); }
      // blunt fringe and side panels
      c.paint(blob(c, [[13, 26], [15, 13], [24, 5], [40, 5], [49, 13], [51, 26], [46, 25], [32, 24], [18, 25]]), BOB, { round: 8, bias: 0.06 });
      c.paint(blob(c, [[10, 22], [17, 21], [19, 33], [18, 46], [11, 47], [8, 34]]), BOB, { round: 4, bias: 0.06, tex: streaks(1.5, 8, 0.24, 6) });
      c.paint(blob(c, [[47, 21], [54, 22], [56, 34], [53, 47], [46, 46], [45, 33]]), BOB, { round: 4, tex: streaks(1.5, 8, 0.24, 7) });
      for (const x of [22, 27, 33, 38, 43]) c.line(x, 21, x, 24, INK(0));
      stroke(c, [[18, 14], [25, 10], [33, 9]], INK(3)); stroke(c, [[19, 15], [26, 11], [31, 11]], INK(4));
      // clip, on opposite sides
      const x = kit ? 14 : 43;
      c.fillRect(x, 19, 8, 3, clip); c.fillRect(x, 19, 8, 1, INK(5)); c.fillRect(x + 3, 18, 2, 5, col('gold', 2));
      const scarf = blob(c, [[14, 49], [24, 47], [32, 50], [41, 47], [51, 49], [51, 56], [42, 60], [32, 62], [22, 60], [13, 56]]);
      c.paint(scarf, TWIN_SCARF, { round: 5 });
      stroke(c, [[15, 53], [25, 55], [35, 56], [49, 51]], col('gold', 0), scarf); stroke(c, [[20, 58], [31, 59], [43, 56]], col('gold', 0), scarf);
      c.outline({ lit: false });
      return c;
    },
  };
}

export const kit = twin([col('green', 0), ...tones('teal', 0, 1, 1, 2)], col('teal', 1), true);
export const kay = twin([col('purple', 0), ...tones('pink', 0, 0, 1, 2)], col('pink', 1), false);

const JORY_HAT = [col('brown', 1), ...tones('gold', 0, 0, 1, 1)];
const JORY_HAIR = tones('brown', 0, 1, 1, 2);
const JORY_SHIRT = tones('brown', 1, 2, 3, 4, 5);

// Jory: rambler, never quite brave enough to say hello to Sel.
export const jory: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, LYLE_LEGS, BOOTS);
    hipArm(c, JORY_SHIRT, TAN_SKIN, b);
    const shirt = torso(c, JORY_SHIRT, b);
    stroke(c, [[28, 27 + b], [27, 35 + b], [28, 45]], col('brown', 2), shirt); for (const y of [30, 35, 40]) c.set(29, y + b, INK(5));
    // red satchel
    c.paint(c.poly([[24, 25 + b], [28, 24 + b], [43, 41 + b], [40, 43 + b]]), tones('red', 0, 1, 2), { round: 2 });
    c.paint(c.rect(37, 40 + b, 12, 9), tones('red', 0, 1, 2, 3), { round: 3 }); c.line(37, 44 + b, 48, 44 + b, col('red', 0)); c.fillRect(42, 43 + b, 2, 3, col('gold', 2));
    // walking stick with a carved knob
    c.paint(c.capsule(9, 18 + b, 11, 61, 1.5), WICKER, { round: 2 }); c.paint(c.circle(9, 17 + b, 3), WICKER, { round: 2, bias: 0.06 });
    arm(c, JORY_SHIRT, TAN_SKIN, [[23, 29 + b], [17, 37 + b], [11, 35 + b]], { bare: true });
    head(c, TAN_SKIN, b);
    c.paint(blob(c, [[34, 9 + b], [40, 9 + b], [42, 17 + b], [39, 21 + b], [36, 16 + b]]), JORY_HAIR, { round: 3 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 1));
    smile(c, b, col('red', 1)); c.fillRect(32, 18 + b, 3, 1, col('pink', 1)); c.set(25, 17 + b, TAN_SKIN[1]);
    // neckerchief, hat with a sprig
    c.paint(c.poly([[23, 23 + b], [37, 23 + b], [30, 30 + b]]), tones('green', 1, 2, 3), { round: 2 });
    wideHat(c, JORY_HAT, col('red', 2), b);
    stroke(c, [[38, 7 + b], [42, 3 + b], [44, 0 + b]], col('green', 3)); c.fillRect(43, 0 + b, 3, 2, col('green', 4)); c.fillRect(40, 1 + b, 2, 2, col('green', 4));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    bust(c, JORY_SHIRT);
    c.paint(c.poly([[11, 53], [17, 51], [33, 68], [24, 68]]), tones('red', 0, 1, 2, 3), { round: 3 });
    for (const [x, d] of [[15, 1], [50, -1]] as const) c.paint(blob(c, [[x + 3 * d, 25], [x - d, 25], [x, 33], [x + 3 * d, 35]]), TAN_SKIN, { round: 3 });
    portraitHead(c, TAN_SKIN, [[17, 24], [19, 13], [32, 7], [45, 13], [48, 24], [46, 35], [41, 43], [33, 48], [25, 44], [18, 35]], [[25, 40], [40, 40], [42, 55], [23, 55]]);
    c.paint(c.poly([[15, 16], [49, 16], [49, 29], [46, 27], [45, 21], [36, 23], [31, 20], [24, 23], [19, 22], [18, 28], [15, 29]]), JORY_HAIR, { round: 4, tex: streaks(0.4, 6, 0.3, 4) });
    // looking away, dreamy
    const look = { skin: TAN_SKIN, iris: [col('green', 1), col('green', 3)] as [number, number], calm: true };
    portraitEye(c, 21, 27, look); portraitEye(c, 36, 27, look);
    stroke(c, [[20, 26], [24, 24], [28, 25]], col('brown', 1)); stroke(c, [[36, 25], [40, 24], [44, 26]], col('brown', 1));
    portraitNose(c, 31, 36, TAN_SKIN); blush(c, 19, 34, 5); blush(c, 40, 34, 5);
    stroke(c, [[27, 41], [31, 42], [35, 42], [39, 40]], col('red', 0)); c.fillRect(30, 43, 5, 1, TAN_SKIN[2]); c.set(40, 39, TAN_SKIN[2]);
    c.paint(c.poly([[21, 51], [32, 56], [44, 51], [46, 56], [34, 66], [20, 57]]), tones('green', 0, 1, 2, 3), { round: 4 });
    c.paint(blob(c, [[17, 15], [20, 3], [32, -1], [44, 3], [48, 15]]), JORY_HAT, { round: 7, bias: 0.04 });
    c.paint(blob(c, [[17, 11], [32, 9], [47, 11], [48, 15], [32, 14], [16, 15]]), tones('red', 0, 1, 2, 3), { round: 2 });
    c.paint(blob(c, [[1, 17], [14, 14], [32, 12], [50, 14], [63, 17], [52, 20], [32, 18], [12, 20]]), JORY_HAT, { round: 3, bias: 0.12 });
    stroke(c, [[45, 13], [50, 7], [53, 1]], col('green', 2)); for (const [x, y] of [[50, 3], [54, 6], [47, 7], [55, 1]] as const) c.paint(c.ellipse(x, y, 2.6, 1.6, 0.6), tones('green', 2, 3, 4), { round: 1.5 });
    c.outline({ lit: false });
    return c;
  },
};

const SEL_HAIR = [col('purple', 0), ...tones('pink', 0, 0, 0, 1, 1)];
const SEL_HAT = [col('slate', 2), INK(4), ...tones('frost', 0, 0, 1), INK(5)];
const SEL_TOP = [col('green', 0), ...tones('teal', 0, 1, 2, 2)];

function daisy(c: Canvas, x: number, y: number, petal: number): void {
  for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]] as const) c.fillRect(x + dx, y + dy, 2, 2, petal);
  c.fillRect(x, y, 2, 2, col('gold', 2));
}

// Sel: rambler who stops for every flower and has not noticed Jory.
export const sel: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    c.paint(c.curve([38, 13 + b], [54, 14 + b], [49, 38 + b], 4.4, 1.4), SEL_HAIR, { round: 4, tex: streaks(1.3, 6, 0.36, 3) });
    legs(c, tones('brown', 0, 1, 2, 3), BOOTS);
    hipArm(c, SEL_TOP, FAIR_SKIN, b);
    // long tunic with an embroidered hem
    const top = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 35 + b], [45, 48], [32, 50], [19, 48], [22, 35 + b]]);
    c.paint(top, SEL_TOP, { round: 7 });
    stroke(c, [[19, 46], [32, 48], [45, 46]], INK(5), top); for (const x of [24, 30, 36, 41]) c.set(x, 45, col('pink', 2));
    c.paint(Canvas.inter(c.rect(20, 37 + b, 24, 3), top), LEATHER, { round: 1.5 }); c.fillRect(27, 37 + b, 3, 3, col('gold', 2));
    // binoculars on a strap
    stroke(c, [[25, 25 + b], [27, 31 + b]], col('brown', 1)); stroke(c, [[36, 25 + b], [32, 31 + b]], col('brown', 1));
    for (const x of [26, 31]) { c.paint(c.rect(x, 30 + b, 4, 6), tones('slate', 0, 1, 2), { round: 2 }); c.fillRect(x + 1, 35 + b, 2, 1, col('blue', 4)); }
    // near arm with a bunch of meadow flowers
    arm(c, SEL_TOP, FAIR_SKIN, [[23, 29 + b], [15, 34 + b], [10, 28 + b]]);
    for (const [x, y] of [[4, 17], [9, 13], [14, 17]] as const) stroke(c, [[10, 28 + b], [x + 1, y + 2 + b]], col('green', 3));
    stroke(c, [[9, 31 + b], [8, 34 + b]], col('green', 2));
    daisy(c, 4, 17 + b, INK(5)); daisy(c, 9, 12 + b, col('pink', 2)); daisy(c, 14, 17 + b, col('blue', 4)); daisy(c, 9, 19 + b, INK(5));
    head(c, FAIR_SKIN, b);
    c.paint(blob(c, [[33, 9 + b], [41, 8 + b], [42, 18 + b], [38, 22 + b], [36, 15 + b]]), SEL_HAIR, { round: 3 });
    c.paint(c.poly([[19, 12 + b], [28, 11 + b], [25, 14 + b], [21, 15 + b], [20, 18 + b]]), SEL_HAIR, { round: 2 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('blue', 2));
    shout(c, b, col('red', 1)); c.fillRect(32, 18 + b, 3, 1, col('pink', 2)); c.set(25, 17 + b, FAIR_SKIN[2]);
    wideHat(c, SEL_HAT, col('teal', 1), b);
    daisy(c, 36, 6 + b, col('pink', 2));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    c.paint(c.curve([46, 24], [64, 28], [54, 58], 8, 3), SEL_HAIR, { round: 6, tex: streaks(1.3, 9, 0.36, 3) });
    bust(c, SEL_TOP);
    portraitHead(c, FAIR_SKIN, [[17, 25], [19, 14], [32, 8], [45, 14], [48, 25], [46, 36], [41, 43], [32, 47], [23, 43], [18, 36]], [[27, 40], [38, 40], [40, 55], [25, 55]]);
    c.paint(blob(c, [[47, 27], [50, 26], [50, 32], [46, 35]]), FAIR_SKIN, { round: 3 }); daisy(c, 48, 35, INK(5));
    const look = { skin: FAIR_SKIN, iris: [col('blue', 2), col('blue', 4)] as [number, number] };
    portraitEye(c, 21, 27, look); portraitEye(c, 36, 27, look);
    stroke(c, [[21, 25], [24, 23], [28, 24]], col('pink', 0)); stroke(c, [[36, 24], [40, 23], [43, 25]], col('pink', 0));
    portraitNose(c, 31, 36, FAIR_SKIN); blush(c, 19, 35, 5); blush(c, 41, 35, 5);
    c.flat(blob(c, [[27, 39], [32, 40], [38, 39], [36, 43], [32, 45], [29, 43]]), col('red', 0)); c.fillRect(29, 40, 7, 1, INK(5)); c.fillRect(31, 43, 3, 1, col('pink', 1));
    // side-swept fringe and a loose lock
    c.paint(c.poly([[14, 17], [49, 16], [50, 30], [47, 27], [45, 21], [38, 24], [40, 19], [31, 23], [23, 23], [19, 27], [18, 38], [15, 44], [13, 36]]), SEL_HAIR, { round: 5, tex: streaks(0.9, 7, 0.32, 4) });
    // cord of the binoculars
    stroke(c, [[21, 53], [25, 60], [28, 67]], col('brown', 1)); stroke(c, [[44, 53], [40, 60], [37, 67]], col('brown', 1));
    c.paint(c.poly([[25, 50], [32, 57], [40, 50], [44, 54], [33, 62], [21, 54]]), SNOW, { round: 3 });
    c.paint(blob(c, [[17, 15], [20, 4], [32, 0], [44, 4], [48, 15]]), SEL_HAT, { round: 7, bias: 0.02 });
    c.paint(blob(c, [[17, 11], [32, 9], [47, 11], [48, 15], [32, 14], [16, 15]]), [col('green', 0), ...tones('teal', 0, 1, 2)], { round: 2 });
    c.paint(blob(c, [[1, 17], [14, 14], [32, 12], [50, 14], [63, 17], [52, 21], [32, 18], [12, 21]]), SEL_HAT, { round: 3, bias: 0.06 });
    daisy(c, 40, 10, col('pink', 2)); daisy(c, 45, 8, INK(5)); daisy(c, 35, 9, col('gold', 1));
    c.outline({ lit: false });
    return c;
  },
};
