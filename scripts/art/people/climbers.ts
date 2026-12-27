// People of the Galehook Cliffs: Ansel, Petra, Cosmo, Nettie, the rope team Otis and Faye, and Marshal Rudi.
import { Canvas, col, INK } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs, shout, smile, torso, wideHat } from './body';
import { battleEyes, blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, goggles, portraitGlasses, portraitNose, TAN_SKIN } from './face';
import { beanie, beard, bigNose, brows, collar, curls, eyes, face, lapels, mouth, person, scarf, sideLocks, straps, wideBrim, wrinkles } from './portraitKit';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 3);
const ROPE = [col('brown', 2), ...tones('gold', 0, 1, 2)];
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const SILVER = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1)];
const BLOND = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];

/** Battle figure on a blank canvas, outlined at the end. */
export const fighter = (draw: (c: Canvas, b: number) => void): NonNullable<PersonArt['battle']> => (t) => {
  const c = new Canvas(64, 64);
  draw(c, t);
  c.outline({ lit: false });
  return c;
};

/** Hair at the back and side of the battle head. */
export const nape = (c: Canvas, b: number, hair: number[], bottom = 20): void => { c.paint(blob(c, [[33, 8 + b], [41, 8 + b], [43, 15 + b], [41, bottom + b], [36, 17 + b]]), hair, { round: 3, tex: streaks(1.2, 4, 0.3, 2) }); };

/** Knitted cap for the battle head. */
export function cap(c: Canvas, b: number, wool: number[]): void {
  c.paint(blob(c, [[20, 10 + b], [22, 3 + b], [30, -1 + b], [38, 2 + b], [41, 10 + b], [31, 9 + b]]), wool, { round: 6, tex: streaks(1.5, 3, 0.16, 4, 2.4) });
  c.paint(blob(c, [[19, 9 + b], [30, 6 + b], [42, 9 + b], [41, 13 + b], [30, 10 + b], [20, 13 + b]]), wool, { round: 2.5, bias: 0.1 });
}

/** Climbing harness with a coil of rope across the chest. */
function harness(c: Canvas, b: number): void {
  for (const o of [0, 3, 6]) { stroke(c, [[37 + o / 2, 25 + b], [31 + o / 2, 33 + b], [22 + o / 2, 39 + b]], col('gold', 1)); stroke(c, [[37 + o / 2, 26 + b], [31 + o / 2, 34 + b], [22 + o / 2, 40 + b]], col('brown', 2)); }
  c.paint(c.rect(21, 41 + b, 22, 3), LEATHER, { round: 1.5 });
  for (const x of [25, 31, 37]) c.paint(c.circle(x, 45 + b, 1.8), IRON_LIT, { round: 1 });
}

const MOSS = tones('green', 0, 0, 1, 2, 3);

// Ansel: birdwatcher who startles easily.
export const ansel: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, tones('brown', 1, 2, 3, 4), BOOTS); hipArm(c, MOSS, BROWN_SKIN, b);
    const vest = torso(c, MOSS, b); stroke(c, [[31, 25 + b], [29, 35 + b], [30, 44]], col('green', 0), vest);
    for (const x of [23, 34]) c.paint(c.rect(x, 36 + b, 6, 6), LEATHER, { round: 1.5 });
    head(c, BROWN_SKIN, b); nape(c, b, BLACK_HAIR);
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('brown', 2)); shout(c, b, col('red', 0));
    wideHat(c, tones('brown', 1, 2, 3, 4), col('green', 2), b); c.paint(blob(c, [[36, 6 + b], [44, -1 + b], [46, 1 + b], [39, 8 + b]]), tones('blue', 1, 2, 3), { round: 1.5 });
    // binoculars, half lowered
    arm(c, MOSS, BROWN_SKIN, [[23, 29 + b], [14, 34 + b], [12, 25 + b]]);
    for (const x of [4, 11]) { c.paint(c.capsule(x + 2, 18 + b, x, 25 + b, 2.6, 3.4), [INK(0), INK(1), INK(2), INK(3)], { round: 2 }); c.fillRect(x - 1, 27 + b, 3, 1, col('blue', 4)); } c.fillRect(6, 19 + b, 5, 2, INK(1));
  }),
  portrait: person((c) => {
    bust(c, MOSS); straps(c, LEATHER, col('gold', 1)); face(c, BROWN_SKIN, 'slim');
    c.paint(blob(c, [[13, 17], [19, 16], [19, 26], [16, 31], [12, 26]]), BLACK_HAIR, { round: 3 }); c.paint(blob(c, [[46, 16], [52, 17], [53, 26], [49, 31], [46, 26]]), BLACK_HAIR, { round: 3 });
    eyes(c, BROWN_SKIN, BROWN_EYES); brows(c, 'raised', INK(0), 2); portraitNose(c, 31, 35, BROWN_SKIN); portraitGlasses(c, 28, col('gold', 1)); mouth(c, 'grin', BROWN_SKIN[2]);
    wideBrim(c, tones('brown', 1, 2, 3, 4), tones('green', 0, 1, 2)); c.paint(blob(c, [[43, 12], [52, -1], [55, 1], [48, 13]]), tones('blue', 1, 2, 3, 4), { round: 2 });
    c.paint(c.capsule(26, 60, 24, 66, 4), [INK(0), INK(1), INK(2), INK(3)], { round: 3 }); c.paint(c.capsule(37, 60, 39, 66, 4), [INK(0), INK(1), INK(2), INK(3)], { round: 3 }); c.fillRect(29, 59, 6, 3, INK(1));
  }).portrait,
};

const PETRA_HAIR = tones('red', 0, 1, 2, 2, 3);
const PETRA_TOP = [col('purple', 1), ...tones('pink', 0, 0, 1, 2)];

// Petra: goes up with her hands.
export const petra: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(c.curve([38, 8 + b], [54, 10 + b], [52, 30 + b], 4.4, 1.6), PETRA_HAIR, { round: 4, tex: streaks(1.3, 6, 0.34, 3) });
    legs(c, tones('slate', 0, 0, 1, 2), BOOTS); hipArm(c, DEEP_SKIN, DEEP_SKIN, b); torso(c, PETRA_TOP, b); harness(c, b);
    head(c, DEEP_SKIN, b); nape(c, b, PETRA_HAIR, 14);
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('gold', 1)); smile(c, b, col('red', 1));
    c.paint(blob(c, [[20, 12 + b], [22, 4 + b], [31, 1 + b], [40, 6 + b], [40, 11 + b], [31, 8 + b]]), PETRA_HAIR, { round: 4, tex: streaks(0.6, 5, 0.3, 5) }); c.fillRect(21, 11 + b, 18, 2, col('gold', 1));
    // fist raised, chalk dust falling from it
    arm(c, DEEP_SKIN, DEEP_SKIN, [[23, 29 + b], [13, 31 + b], [10, 19 + b]], { r: 4.6 }); c.paint(c.circle(10, 17 + b, 4), DEEP_SKIN, { round: 3 }); c.fillRect(7, 21 + b, 7, 2, INK(5));
    for (const [x, y] of [[5, 24], [14, 25], [8, 28], [4, 31]] as const) c.set(x, y + b, INK(5));
  }),
  portrait: person((c) => {
    c.paint(c.curve([46, 12], [63, 20], [56, 48], 6, 2.6), PETRA_HAIR, { round: 5, tex: streaks(1.3, 8, 0.34, 3) });
    bust(c, PETRA_TOP); face(c, DEEP_SKIN, 'slim'); eyes(c, DEEP_SKIN, [col('gold', 0), col('gold', 2)]); brows(c, 'cross', col('red', 0), 2); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'wry', DEEP_SKIN[2]);
    c.paint(blob(c, [[13, 27], [14, 12], [24, 4], [40, 4], [50, 12], [51, 26], [46, 19], [38, 14], [26, 15], [18, 20]]), PETRA_HAIR, { round: 6, tex: streaks(0.7, 8, 0.24, 5) });
    c.paint(blob(c, [[14, 19], [32, 14], [50, 19], [50, 23], [32, 18], [14, 23]]), BRASS, { round: 2 });
    c.fillRect(20, 36, 4, 2, INK(5)); c.set(24, 37, INK(4)); // chalk on one cheek
    for (const o of [0, 4, 8]) c.paint(c.capsule(12 + o, 68, 46 + o * 0.6, 50, 1.6), ROPE, { round: 1.5 });
  }).portrait,
};

const COSMO_COAT = tones('purple', 0, 0, 1, 2, 3);

// Cosmo: balloonist, currently without a balloon.
export const cosmo: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[36, 24 + b], [46, 22 + b], [60, 15 + b], [62, 20 + b], [50, 29 + b], [38, 30 + b]]), [col('slate', 2), ...tones('frost', 0, 1), INK(5)], { round: 3, tex: streaks(2.8, 5, 0.3, 3) });
    legs(c, [INK(0), INK(1), INK(2), INK(2)], BOOTS); hipArm(c, COSMO_COAT, FAIR_SKIN, b);
    const coat = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 36 + b], [45, 52], [32, 54], [19, 52], [22, 36 + b]]); c.paint(coat, COSMO_COAT, { round: 7 }); stroke(c, [[31, 26 + b], [29, 38 + b], [30, 53]], col('purple', 0), coat); for (const y of [32, 38, 44]) c.fillRect(27, y + b, 2, 2, col('gold', 2));
    head(c, FAIR_SKIN, b); nape(c, b, GREY_HAIR);
    battleEyes(c, [22, 13 + b], [29, 13 + b], col('blue', 2)); c.paint(blob(c, [[17, 19 + b], [24, 17 + b], [29, 18 + b], [36, 16 + b], [35, 20 + b], [28, 21 + b], [20, 22 + b]]), GREY_HAIR, { round: 2 });
    c.paint(blob(c, [[20, 10 + b], [22, 2 + b], [31, -1 + b], [39, 3 + b], [42, 12 + b], [40, 19 + b], [37, 18 + b], [37, 10 + b], [28, 9 + b]]), LEATHER, { round: 5 });
    for (const x of [23, 31]) { c.paint(c.circle(x, 6 + b, 3.4), BRASS, { round: 1.5 }); c.flat(c.circle(x, 6 + b, 2), col('blue', 4)); }
    c.paint(blob(c, [[23, 23 + b], [31, 25 + b], [40, 22 + b], [41, 27 + b], [31, 29 + b], [22, 27 + b]]), [col('slate', 2), ...tones('frost', 0, 1), INK(5)], { round: 3 });
    // a toy balloon on a string, for company
    arm(c, COSMO_COAT, FAIR_SKIN, [[23, 29 + b], [15, 34 + b], [10, 27 + b]]); c.line(10, 25 + b, 8, 14, INK(5));
    c.paint(c.ellipse(8, 7, 6, 7), tones('red', 1, 2, 3, 4), { round: 5 }); c.fillRect(5, 1, 1, 12, col('gold', 2)); c.fillRect(9, 0, 1, 14, col('gold', 2)); c.fillRect(7, 14, 3, 2, col('red', 1));
  }),
  portrait: person((c) => {
    bust(c, COSMO_COAT); lapels(c, tones('purple', 0, 1, 2, 3)); face(c, FAIR_SKIN, 'broad'); wrinkles(c, FAIR_SKIN);
    eyes(c, FAIR_SKIN, BLUE_EYES); brows(c, 'worried', INK(3), 2); bigNose(c, FAIR_SKIN);
    stroke(c, [[28, 44], [32, 45], [37, 44]], col('red', 0)); c.paint(blob(c, [[13, 35], [19, 39], [32, 36], [45, 39], [51, 35], [47, 43], [37, 42], [32, 40], [27, 42], [17, 43]]), GREY_HAIR, { round: 3, tex: streaks(0.2, 5, 0.3, 4) });
    c.paint(blob(c, [[11, 34], [12, 13], [22, 2], [42, 2], [52, 13], [53, 34], [48, 32], [47, 20], [32, 15], [17, 20], [16, 32]]), LEATHER, { round: 6 }); goggles(c, [23, 41], 11, 6);
    scarf(c, [col('slate', 2), ...tones('frost', 0, 1), INK(5)]);
  }).portrait,
};

const OTIS_TOP = tones('red', 0, 0, 1, 2, 3);

// Otis: checks every knot twice.
export const otis: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, tones('slate', 0, 0, 1, 2), BOOTS); hipArm(c, OTIS_TOP, DEEP_SKIN, b); torso(c, OTIS_TOP, b); harness(c, b);
    head(c, DEEP_SKIN, b); battleEyes(c, [22, 13 + b], [29, 13 + b], col('brown', 2));
    c.paint(blob(c, [[20, 17 + b], [26, 18 + b], [36, 15 + b], [40, 13 + b], [38, 22 + b], [30, 27 + b], [22, 23 + b]]), BLACK_HAIR, { round: 4 }); c.line(24, 20 + b, 29, 20 + b, INK(5));
    cap(c, b, tones('blue', 0, 1, 2, 3));
    // palm out: safety first
    arm(c, OTIS_TOP, DEEP_SKIN, [[23, 29 + b], [14, 32 + b], [9, 23 + b]]); c.paint(c.circle(9, 21 + b, 3.6), DEEP_SKIN, { round: 3 }); for (const [dx, dy] of [[-3, -6], [-1, -7], [2, -7], [4, -5]] as const) c.paint(c.capsule(9 + dx / 2, 20 + b, 9 + dx, 21 + dy + b, 1.3), DEEP_SKIN, { round: 1 });
  }),
  portrait: person((c) => {
    bust(c, OTIS_TOP); straps(c, LEATHER, INK(4)); face(c, DEEP_SKIN, 'broad'); eyes(c, DEEP_SKIN, BROWN_EYES); brows(c, 'worried', INK(0), 2); bigNose(c, DEEP_SKIN); beard(c, BLACK_HAIR, 'short');
    beanie(c, tones('blue', 0, 1, 2, 3)); collar(c, tones('red', 0, 1, 2)); c.paint(c.circle(32, 63, 3), IRON_LIT, { round: 1.5 });
  }).portrait,
};

const FAYE_TOP = tones('blue', 0, 1, 2, 3, 4);

// Faye: the one holding the rope.
export const faye: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[31, 9 + b], [41, 9 + b], [44, 18 + b], [43, 26 + b], [36, 25 + b]]), BLOND, { round: 4, tex: streaks(1.4, 6, 0.3, 3) });
    legs(c, tones('slate', 0, 0, 1, 2), BOOTS); hipArm(c, FAYE_TOP, FAIR_SKIN, b); torso(c, FAYE_TOP, b); harness(c, b);
    head(c, FAIR_SKIN, b); nape(c, b, BLOND, 23); battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2)); smile(c, b, col('red', 1)); c.fillRect(32, 18 + b, 3, 1, col('pink', 2));
    cap(c, b, tones('red', 1, 2, 3, 4)); c.paint(c.circle(31, -1 + b, 3), SNOW, { round: 2 });
    // coil of rope in hand
    arm(c, FAYE_TOP, FAIR_SKIN, [[23, 29 + b], [15, 35 + b], [10, 31 + b]]); for (const r of [8, 6]) c.paint(Canvas.sub(c.ellipse(8, 38 + b, r * 0.8, r), c.ellipse(8, 38 + b, r * 0.8 - 1.6, r - 1.6)), ROPE, { round: 1 }); c.paint(c.circle(10, 31 + b, 3), FAIR_SKIN, { round: 2 });
  }),
  portrait: person((c) => {
    c.paint(blob(c, [[12, 18], [52, 18], [55, 34], [52, 46], [42, 48], [22, 48], [12, 46], [9, 34]]), BLOND, { round: 7, tex: streaks(1.5, 8, 0.24, 3) });
    bust(c, FAYE_TOP); straps(c, LEATHER, INK(4)); face(c, FAIR_SKIN, 'round'); eyes(c, FAIR_SKIN, GREEN_EYES, true); brows(c, 'raised', col('gold', 0)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'wry', FAIR_SKIN[2]); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
    sideLocks(c, BLOND, 44); beanie(c, tones('red', 1, 2, 3, 4)); c.paint(c.circle(32, 1, 5), SNOW, { round: 3, tex: streaks(1.2, 2, 0.4, 3) });
    for (const o of [0, 4]) c.paint(c.capsule(18 + o, 50, 48 + o, 68, 1.6), ROPE, { round: 1.5 });
  }).portrait,
};

const NETTIE_COAT = tones('teal', 0, 0, 1, 2, 2);

// Nettie: shepherd of clouds. Speaks softly, on principle.
export const nettie: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[31, 8 + b], [41, 8 + b], [46, 20 + b], [48, 36 + b], [40, 38 + b], [35, 22 + b]]), SILVER, { round: 5, tex: streaks(1.4, 8, 0.3, 3) });
    legs(c, tones('slate', 0, 0, 1, 2), BOOTS); hipArm(c, NETTIE_COAT, TAN_SKIN, b);
    c.paint(blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 36 + b], [46, 54], [32, 56], [18, 54], [22, 36 + b]]), NETTIE_COAT, { round: 7 }); for (const [x, y] of [[21, 53], [27, 55], [33, 55], [39, 54], [44, 53]] as const) c.paint(c.circle(x, y, 2.6), SNOW, { round: 2 });
    head(c, TAN_SKIN, b); nape(c, b, SILVER, 24); c.line(22, 15 + b, 24, 15 + b, INK(0)); c.line(29, 15 + b, 32, 15 + b, INK(0)); smile(c, b, col('red', 1));
    c.paint(blob(c, [[20, 13 + b], [22, 4 + b], [31, 1 + b], [40, 6 + b], [41, 13 + b], [34, 8 + b], [27, 9 + b]]), SILVER, { round: 4, tex: streaks(0.7, 6, 0.3, 5) });
    for (const [x, y, r] of [[25, 25, 4], [31, 27, 4.4], [38, 25, 4]] as const) c.paint(c.circle(x, y + b, r), SNOW, { round: 3 });
    // crook with a little bell
    c.paint(c.capsule(9, 13 + b, 10, 62, 1.5), tones('brown', 1, 2, 3, 4), { round: 1.5 }); c.paint(Canvas.sub(Canvas.sub(c.circle(5, 10 + b, 6), c.circle(5, 10 + b, 3.4)), c.rect(-2, 11 + b, 6, 8)), tones('brown', 1, 2, 3, 4), { round: 1.5 });
    arm(c, NETTIE_COAT, TAN_SKIN, [[23, 29 + b], [16, 36 + b], [10, 33 + b]]); c.paint(c.poly([[13, 16 + b], [16, 16 + b], [18, 21 + b], [11, 21 + b]]), BRASS, { round: 1.5 });
  }),
  portrait: person((c) => {
    c.paint(blob(c, [[13, 18], [32, 6], [51, 18], [56, 38], [58, 62], [44, 60], [20, 60], [6, 62], [8, 38]]), SILVER, { round: 8, tex: streaks(1.5, 9, 0.24, 3) });
    bust(c, NETTIE_COAT); face(c, TAN_SKIN, 'round'); wrinkles(c, TAN_SKIN); eyes(c, TAN_SKIN, [col('teal', 0), col('teal', 2)], true); brows(c, 'soft', col('slate', 1)); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'smile', TAN_SKIN[2]); blush(c, 18, 34, 5); blush(c, 41, 34, 5);
    c.paint(blob(c, [[13, 29], [14, 13], [24, 5], [40, 5], [50, 13], [51, 29], [46, 23], [40, 14], [32, 11], [24, 14], [18, 23]]), SILVER, { round: 6, tex: streaks(0.9, 8, 0.24, 5) }); sideLocks(c, SILVER, 56);
    curls(c, SNOW, [[15, 53, 5], [49, 53, 5], [22, 56, 5], [42, 56, 5], [32, 58, 6]]);
  }).portrait,
};

// Marshal Rudi: this year's field is nobody.
export const rudi = person((c) => {
  curls(c, BLOND, [[13, 30, 5], [12, 22, 5.4], [51, 30, 5], [52, 22, 5.4]]);
  bust(c, BLOND); face(c, TAN_SKIN, 'broad'); eyes(c, TAN_SKIN, BLUE_EYES); brows(c, 'raised', col('gold', 0), 2); bigNose(c, TAN_SKIN); mouth(c, 'laugh', TAN_SKIN[2]); blush(c, 18, 35, 4); blush(c, 42, 35, 4);
  c.paint(blob(c, [[14, 15], [17, 4], [32, 0], [47, 4], [50, 15], [32, 13]]), tones('red', 1, 2, 3, 4), { round: 6 }); c.paint(blob(c, [[9, 19], [20, 14], [34, 13], [51, 15], [50, 18], [32, 18], [18, 21]]), tones('red', 0, 1, 2), { round: 2.5 });
  c.paint(c.poly([[32, 3], [36, 8], [32, 13], [28, 8]]), SNOW, { round: 2 });
  // sash, stopwatch and whistle
  c.paint(c.poly([[12, 50], [20, 49], [50, 68], [36, 68]]), tones('red', 1, 2, 3, 4), { round: 2 });
  stroke(c, [[40, 50], [45, 56], [47, 59]], INK(1)); c.paint(c.circle(48, 61, 4.4), IRON_LIT, { round: 2 }); c.flat(c.circle(48, 61, 2.6), INK(5)); c.line(48, 61, 48, 59, INK(0)); c.set(49, 61, col('red', 2));
});
