// People of the snowfields: Ivar, Saga, Henrik, Astrid, and the firewood crew Nils and Maja.
import { Canvas, col, INK } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs, shout, smile, torso } from './body';
import { cap, fighter, nape } from './climbers';
import { battleEyes, blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, goggles, portraitNose, TAN_SKIN } from './face';
import { beanie, beard, bigNose, brows, collar, eyes, face, happyEyes, lapels, mouth, person, scarf, sideLocks, straps, wrinkles } from './portraitKit';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 3);
const TROUSERS = tones('slate', 0, 0, 1, 2);
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const GINGER = tones('red', 0, 1, 2, 3, 3);
const BLOND = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];

/** White fleece along a line of points. */
const fleece = (c: Canvas, at: ReadonlyArray<readonly [number, number]>, r: number): void => at.forEach(([x, y]) => { c.paint(c.circle(x, y, r), SNOW, { round: r * 0.8, tex: streaks(x, 3, 0.25, y) }); });

const IVAR_COAT = tones('teal', 0, 0, 1, 1, 2);

// Ivar: ice fisher. Has been waiting for one particular fish since autumn.
export const ivar: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, TROUSERS, BOOTS); hipArm(c, IVAR_COAT, FAIR_SKIN, b); const coat = torso(c, IVAR_COAT, b); stroke(c, [[31, 26 + b], [29, 35 + b], [30, 45]], col('teal', 0), coat);
    c.paint(c.rect(21, 41 + b, 22, 3), LEATHER, { round: 1.5 }); c.paint(blob(c, [[34, 43 + b], [42, 43 + b], [40, 53 + b], [36, 53 + b]]), tones('blue', 1, 2, 3, 4), { round: 2 });
    head(c, FAIR_SKIN, b); battleEyes(c, [22, 13 + b], [29, 13 + b], col('blue', 2));
    c.paint(blob(c, [[20, 17 + b], [26, 18 + b], [36, 15 + b], [40, 13 + b], [38, 23 + b], [29, 29 + b], [21, 24 + b]]), GREY_HAIR, { round: 4, tex: streaks(1.4, 5, 0.3, 3) }); c.line(24, 20 + b, 28, 20 + b, col('red', 0));
    cap(c, b, tones('red', 0, 1, 2, 3));
    // a short rod, with the line going nowhere yet
    c.paint(c.capsule(16, 37 + b, 3, 14 + b, 1.4, 0.7), tones('brown', 1, 2, 3, 4), { round: 1 }); c.line(3, 14 + b, 3, 44, INK(4)); c.paint(c.circle(3, 46, 2), tones('red', 1, 2, 3), { round: 1 });
    arm(c, IVAR_COAT, FAIR_SKIN, [[23, 29 + b], [18, 38 + b], [12, 32 + b]]);
  }),
  portrait: person((c) => {
    bust(c, IVAR_COAT); lapels(c, SNOW); face(c, FAIR_SKIN, 'broad'); wrinkles(c, FAIR_SKIN); eyes(c, FAIR_SKIN, BLUE_EYES, true); brows(c, 'soft', INK(4), 2); bigNose(c, FAIR_SKIN); beard(c, GREY_HAIR, 'full'); beanie(c, tones('red', 0, 1, 2, 3));
    c.paint(c.curve([47, 12], [56, 6], [57, 16], 1.2), IRON_LIT, { round: 1 }); c.paint(blob(c, [[55, 15], [61, 18], [58, 24], [54, 20]]), tones('gold', 0, 1, 2), { round: 1.5 }); // fly hook in the hat
    for (const y of [36, 39]) for (const x of [21, 43]) c.set(x, y, INK(5)); // frost in the beard
  }).portrait,
};

const SAGA_COAT = tones('red', 0, 0, 1, 2, 3);

// Saga: sled racer. Slowing down is for summer.
export const saga: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(c.curve([38, 14 + b], [50, 20 + b], [47, 38 + b], 3.4, 1.8), BLACK_HAIR, { round: 3, tex: streaks(1.2, 4, 0.3, 3) }); c.fillRect(45, 33 + b, 5, 2, col('gold', 1));
    legs(c, TROUSERS, BOOTS); hipArm(c, SAGA_COAT, DEEP_SKIN, b); torso(c, SAGA_COAT, b); fleece(c, [[23, 45 + b], [28, 46 + b], [33, 46 + b], [38, 45 + b], [42, 44 + b]], 2.8);
    c.paint(c.poly([[23, 27 + b], [38, 27 + b], [37, 37 + b], [24, 37 + b]]), SNOW, { round: 2 }); c.fillRect(29, 29 + b, 2, 6, INK(0)); c.fillRect(27, 30 + b, 2, 1, INK(0)); c.fillRect(28, 35 + b, 4, 1, INK(0)); // race number one
    head(c, DEEP_SKIN, b); nape(c, b, BLACK_HAIR); battleEyes(c, [22, 14 + b], [29, 14 + b], col('brown', 2)); shout(c, b, col('red', 0));
    c.paint(blob(c, [[20, 11 + b], [22, 3 + b], [31, 0 + b], [40, 5 + b], [40, 12 + b], [30, 9 + b]]), LEATHER, { round: 5 });
    for (const x of [23, 31]) { c.paint(c.circle(x, 7 + b, 3.4), BRASS, { round: 1.5 }); c.flat(c.circle(x, 7 + b, 2), col('blue', 4)); }
    fleece(c, [[22, 25 + b], [27, 27 + b], [33, 27 + b], [39, 25 + b]], 3);
    arm(c, SAGA_COAT, DEEP_SKIN, [[23, 29 + b], [13, 29 + b], [6, 21 + b]]); c.fillRect(4, 17 + b, 2, 4, DEEP_SKIN[4]); stroke(c, [[6, 22 + b], [2, 34 + b], [8, 44 + b], [3, 54]], col('brown', 3)); // sled line
  }),
  portrait: person((c) => {
    c.paint(c.curve([48, 34], [58, 44], [52, 66], 5, 3.4), BLACK_HAIR, { round: 4, tex: streaks(1.3, 5, 0.3, 4) });
    bust(c, SAGA_COAT); face(c, DEEP_SKIN, 'slim'); eyes(c, DEEP_SKIN, BROWN_EYES); brows(c, 'cross', INK(0), 2); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'grin', DEEP_SKIN[2]);
    c.paint(blob(c, [[12, 30], [13, 12], [23, 2], [41, 2], [51, 12], [52, 30], [48, 28], [46, 19], [32, 15], [18, 19], [16, 28]]), LEATHER, { round: 6 }); goggles(c, [23, 41], 11, 6);
    fleece(c, [[12, 52], [20, 55], [28, 58], [36, 58], [44, 55], [52, 52]], 5);
  }).portrait,
};

const BUSH = tones('green', 0, 1, 1, 2, 3);
/** Leafy cape with twigs and a little snow. */
function foliage(c: Canvas, at: ReadonlyArray<readonly [number, number, number]>): void {
  at.forEach(([x, y, r], i) => { c.paint(c.circle(x, y, r), BUSH, { round: r * 0.7, tex: streaks(0.7 + i, 2, 0.4, i, 2) }); if (i % 2) c.fillRect(x - 2, Math.round(y - r + 1), 4, 1, INK(5)); });
}

// Henrik: dressed as a bush, for the birds. It works on people too.
export const henrik: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, tones('brown', 0, 1, 2, 3), BOOTS); hipArm(c, BUSH, FAIR_SKIN, b);
    foliage(c, [[24, 30 + b, 6], [38, 30 + b, 6], [31, 32 + b, 7], [23, 39 + b, 6], [40, 40 + b, 6], [31, 42 + b, 7], [24, 47 + b, 5], [38, 48 + b, 5]]);
    foliage(c, [[21, 7 + b, 5], [40, 8 + b, 5], [42, 16 + b, 4]]); head(c, FAIR_SKIN, b); battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2)); c.line(25, 20 + b, 28, 20 + b, col('red', 0)); c.fillRect(32, 18 + b, 3, 1, col('pink', 2));
    foliage(c, [[24, 6 + b, 5], [31, 3 + b, 6], [38, 6 + b, 5]]); c.line(30, -1 + b, 27, -5 + b, col('brown', 2)); c.paint(c.circle(35, 0 + b, 2.4), tones('red', 1, 2, 3), { round: 2 }); // a robin that stopped by
    arm(c, BUSH, FAIR_SKIN, [[23, 31 + b], [14, 33 + b], [8, 25 + b]]); c.paint(c.capsule(9, 27 + b, 4, 13 + b, 1.4), tones('brown', 1, 2, 3), { round: 1 }); foliage(c, [[3, 12 + b, 4], [8, 15 + b, 3]]);
  }),
  portrait: person((c) => {
    foliage(c, [[10, 22, 8], [54, 22, 8], [8, 36, 7], [56, 36, 7]]); bust(c, BUSH); face(c, FAIR_SKIN, 'slim'); eyes(c, FAIR_SKIN, GREEN_EYES); brows(c, 'worried', col('brown', 2)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'flat', FAIR_SKIN[2]); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
    foliage(c, [[14, 14, 8], [50, 14, 8], [22, 7, 8], [42, 7, 8], [32, 4, 9]]); foliage(c, [[8, 57, 8], [21, 60, 8], [34, 61, 8], [47, 60, 8], [57, 57, 8]]);
    c.line(45, 2, 51, -1, col('brown', 2)); c.paint(c.circle(38, 2, 3.4), tones('brown', 1, 2, 3), { round: 2 }); c.fillRect(35, 2, 3, 3, col('red', 2)); c.set(36, 0, INK(0)); c.set(34, 1, col('gold', 1));
  }).portrait,
};

const ASTRID_COAT = tones('purple', 0, 1, 2, 3, 4);
const PAINT = [col('green', 4), col('teal', 2), col('pink', 1), col('gold', 2)];

// Astrid: paints the northern lights, and has to be quick about it.
export const astrid: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[31, 8 + b], [41, 8 + b], [45, 18 + b], [44, 30 + b], [37, 29 + b]]), GINGER, { round: 4, tex: streaks(1.4, 6, 0.3, 3) });
    legs(c, TROUSERS, BOOTS); c.paint(c.ellipse(49, 37 + b, 7, 5.4), tones('brown', 2, 3, 4, 5), { round: 2 }); PAINT.forEach((p, i) => c.fillRect(45 + i * 3, 34 + b + (i % 2) * 3, 2, 2, p)); // palette
    hipArm(c, ASTRID_COAT, BROWN_SKIN, b); c.paint(blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 36 + b], [45, 52], [32, 54], [19, 52], [22, 36 + b]]), ASTRID_COAT, { round: 7 });
    PAINT.forEach((p, i) => c.fillRect(24 + i * 4, 40 + (i % 2) * 5 + b, 2, 1, p));
    head(c, BROWN_SKIN, b); nape(c, b, GINGER, 23); battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 3)); smile(c, b, col('red', 1)); cap(c, b, tones('teal', 0, 1, 2)); c.paint(c.circle(31, -1 + b, 3), SNOW, { round: 2 });
    arm(c, ASTRID_COAT, BROWN_SKIN, [[23, 29 + b], [14, 30 + b], [9, 20 + b]]); c.paint(c.capsule(10, 23 + b, 6, 8 + b, 1.2), tones('brown', 1, 2, 3, 4), { round: 1 });
    PAINT.slice(0, 3).forEach((p, i) => { stroke(c, [[6, 6 + b + i], [12, 2 + b + i], [18, 5 + b + i]], p); });
  }),
  portrait: person((c) => {
    c.paint(blob(c, [[12, 18], [52, 18], [56, 38], [54, 54], [44, 54], [20, 54], [10, 54], [8, 38]]), GINGER, { round: 7, tex: streaks(1.5, 8, 0.26, 3) }); bust(c, ASTRID_COAT); face(c, BROWN_SKIN, 'round'); eyes(c, BROWN_SKIN, GREEN_EYES); brows(c, 'raised', col('red', 0)); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'smile', BROWN_SKIN[2]);
    sideLocks(c, GINGER, 50); beanie(c, tones('teal', 0, 1, 2)); fleece(c, [[32, -1]], 5); scarf(c, tones('gold', 0, 1, 1, 2)); c.fillRect(19, 36, 5, 2, PAINT[0]); c.fillRect(21, 38, 3, 1, PAINT[1]); // paint on her cheek
    c.paint(c.capsule(50, 34, 60, 22, 1.4), tones('brown', 1, 2, 3, 4), { round: 1 }); c.paint(blob(c, [[59, 24], [57, 20], [62, 14], [63, 21]]), tones('green', 3, 4, 5), { round: 1.5 });
  }).portrait,
};

const NILS_TOP = tones('gold', 0, 0, 1, 1, 2);
const MAJA_TOP = tones('blue', 0, 1, 2, 3, 4);
/** A bundle of firewood under one arm. */
function logs(c: Canvas, x: number, y: number): void {
  for (const [dx, dy] of [[0, 0], [5, 1], [2, -4], [7, -3]] as const) { c.paint(c.capsule(x + dx, y + dy, x + dx + 9, y + dy - 2, 2.6), tones('brown', 1, 2, 3, 4), { round: 2 }); c.paint(c.circle(x + dx, y + dy, 2.2), tones('brown', 3, 4, 5), { round: 1.5 }); }
}

// Nils: went out for firewood. Found the firewood.
export const nils: PersonArt = {
  battle: fighter((c, b) => {
    logs(c, 45, 35 + b); legs(c, TROUSERS, BOOTS); hipArm(c, NILS_TOP, TAN_SKIN, b); const top = torso(c, NILS_TOP, b); for (const y of [30, 36, 42]) stroke(c, [[21, y + b], [32, y + 1 + b], [43, y + b]], col('brown', 2), top); for (const x of [26, 36]) stroke(c, [[x, 24 + b], [x, 46 + b]], col('brown', 2), top);
    head(c, TAN_SKIN, b); battleEyes(c, [22, 13 + b], [29, 13 + b], col('brown', 2)); c.paint(blob(c, [[20, 17 + b], [27, 18 + b], [36, 15 + b], [40, 13 + b], [38, 22 + b], [30, 26 + b], [22, 23 + b]]), BLOND, { round: 4, tex: streaks(1.4, 4, 0.3, 2) }); c.line(24, 20 + b, 29, 20 + b, INK(5)); cap(c, b, tones('green', 0, 1, 2, 3));
    arm(c, NILS_TOP, TAN_SKIN, [[23, 29 + b], [13, 33 + b], [9, 25 + b]]); c.paint(c.capsule(9, 40 + b, 9, 12 + b, 1.4), tones('brown', 1, 2, 3, 4), { round: 1 }); c.paint(c.poly([[10, 11 + b], [2, 9 + b], [1, 19 + b], [10, 17 + b]]), IRON_LIT, { round: 2 });
  }),
  portrait: person((c) => {
    bust(c, NILS_TOP); straps(c, LEATHER, col('gold', 2)); face(c, TAN_SKIN, 'broad'); eyes(c, TAN_SKIN, BROWN_EYES); brows(c, 'worried', col('gold', 0), 2); bigNose(c, TAN_SKIN); beard(c, BLOND, 'short'); beanie(c, tones('green', 0, 1, 2, 3)); collar(c, tones('red', 1, 2, 3));
    c.paint(c.poly([[42, 14], [54, 9], [58, 17], [46, 22]]), tones('brown', 3, 4, 5, 5), { round: 1 }); c.line(46, 16, 53, 13, INK(1)); c.line(47, 19, 53, 16, INK(1)); // a tag on his own hat
  }).portrait,
};

// Maja: has the map. It is a map of somewhere else.
export const maja: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, tones('brown', 1, 2, 3, 4), BOOTS); hipArm(c, MAJA_TOP, BROWN_SKIN, b); torso(c, MAJA_TOP, b); c.paint(c.rect(21, 41 + b, 22, 3), LEATHER, { round: 1.5 });
    head(c, BROWN_SKIN, b); nape(c, b, BLACK_HAIR, 23); battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2)); smile(c, b, col('red', 1)); cap(c, b, tones('pink', 0, 1, 2)); fleece(c, [[31, -1 + b]], 3);
    arm(c, MAJA_TOP, BROWN_SKIN, [[23, 29 + b], [16, 37 + b], [11, 33 + b]]); c.paint(c.poly([[1, 25 + b], [8, 22 + b], [15, 25 + b], [15, 37 + b], [8, 34 + b], [1, 37 + b]]), tones('brown', 3, 4, 5, 5), { round: 2 }); c.line(8, 23 + b, 8, 34 + b, col('brown', 3)); stroke(c, [[3, 33 + b], [7, 28 + b], [13, 30 + b]], col('red', 2)); c.paint(c.circle(12, 36 + b, 2.6), BROWN_SKIN, { round: 2 });
  }),
  portrait: person((c) => {
    c.paint(blob(c, [[12, 20], [52, 20], [54, 40], [48, 48], [16, 48], [10, 40]]), BLACK_HAIR, { round: 6, tex: streaks(1.5, 7, 0.26, 3) }); bust(c, MAJA_TOP); straps(c, LEATHER, INK(4)); face(c, BROWN_SKIN, 'round'); happyEyes(c); brows(c, 'raised', INK(0)); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'laugh', BROWN_SKIN[2]); blush(c, 18, 34, 4); blush(c, 42, 34, 4);
    sideLocks(c, BLACK_HAIR, 46); beanie(c, tones('pink', 0, 1, 2)); fleece(c, [[32, -1]], 5); scarf(c, tones('frost', 0, 0, 1, 1));
  }).portrait,
};
