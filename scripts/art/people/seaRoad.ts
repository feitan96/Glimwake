// People of the Sea Road: Sten, Liv, Marit and Jonas, Olaug, and Frode.
import { col, INK } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs, shout, smile, torso, wideHat } from './body';
import { cap, fighter, nape } from './climbers';
import { battleEyes, blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, goggles, portraitGlasses, portraitNose, TAN_SKIN } from './face';
import { beanie, beard, bigNose, brows, collar, curls, eyes, face, happyEyes, lapels, mouth, person, scarf, sideLocks, straps, wideBrim, wrinkles } from './portraitKit';
import type { PersonArt } from './types';

const BOOTS = tones('brown', 0, 0, 1, 2, 3);
const LEATHER = tones('brown', 0, 1, 2, 3);
const TROUSERS = tones('slate', 0, 0, 1, 2);
const POLE = tones('brown', 1, 2, 3, 4);
const LAMP_GLASS = tones('gold', 1, 2, 2);
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const WHITE_HAIR = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];
const GINGER = tones('red', 0, 1, 2, 3, 3);
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];

const STEN_COAT = tones('gold', 0, 0, 1, 1, 2);

// Sten: tests the ice by walking on it. So far it has always held.
export const sten: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, TROUSERS, BOOTS); hipArm(c, STEN_COAT, TAN_SKIN, b); const coat = torso(c, STEN_COAT, b); stroke(c, [[31, 25 + b], [30, 35 + b], [31, 45]], col('brown', 1), coat); for (const y of [30, 36, 42]) c.fillRect(27, y + b, 3, 2, col('brown', 1));
    c.paint(c.rect(21, 41 + b, 22, 3), LEATHER, { round: 1.5 });
    head(c, TAN_SKIN, b); battleEyes(c, [22, 13 + b], [29, 13 + b], col('blue', 2)); c.paint(blob(c, [[20, 18 + b], [27, 19 + b], [36, 15 + b], [40, 13 + b], [38, 21 + b], [30, 25 + b], [22, 23 + b]]), BLACK_HAIR, { round: 4, tex: streaks(1.4, 4, 0.3, 2) }); c.line(24, 20 + b, 28, 20 + b, col('red', 1)); cap(c, b, tones('blue', 0, 1, 2, 3));
    // a long pole with an iron tip, for knocking on the ice
    c.paint(c.capsule(11, 8 + b, 9, 58, 1.4), POLE, { round: 1 }); c.paint(c.poly([[7, 54], [11, 54], [9, 62]]), IRON_LIT, { round: 1 }); arm(c, STEN_COAT, TAN_SKIN, [[23, 29 + b], [15, 34 + b], [10, 28 + b]]);
  }),
  portrait: person((c) => {
    bust(c, STEN_COAT); lapels(c, tones('gold', 0, 1, 1, 2)); face(c, TAN_SKIN, 'broad'); eyes(c, TAN_SKIN, BLUE_EYES); brows(c, 'cross', INK(0), 2); bigNose(c, TAN_SKIN); beard(c, BLACK_HAIR, 'short'); beanie(c, tones('blue', 0, 1, 2, 3)); collar(c, tones('blue', 1, 2, 3));
    for (const [x, y] of [[20, 40], [27, 49], [42, 44], [36, 50]] as const) c.set(x, y, INK(5)); // frost in the beard
  }).portrait,
};

const LIV_COAT = tones('blue', 0, 0, 1, 1, 2);
const STARS = [[24, 31], [36, 29], [29, 38], [39, 36], [25, 43]] as const;

// Liv: counts the stars. Has never reached the end.
export const liv: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[31, 8 + b], [41, 8 + b], [46, 20 + b], [44, 33 + b], [37, 30 + b]]), BLACK_HAIR, { round: 4, tex: streaks(1.4, 6, 0.3, 3) });
    legs(c, TROUSERS, BOOTS); hipArm(c, LIV_COAT, DEEP_SKIN, b); c.paint(blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 36 + b], [45, 53], [32, 55], [19, 53], [22, 36 + b]]), LIV_COAT, { round: 7 }); for (const [x, y] of STARS) { c.set(x, y + b, col('gold', 2)); c.set(x + 1, y + b, col('gold', 1)); }
    head(c, DEEP_SKIN, b); nape(c, b, BLACK_HAIR, 23); battleEyes(c, [22, 14 + b], [29, 14 + b], col('gold', 0)); smile(c, b, col('red', 0)); cap(c, b, tones('purple', 1, 2, 3)); c.paint(c.circle(31, -1 + b, 3), tones('gold', 0, 1, 2), { round: 2 });
    // a spyglass, pointed well over everybody's head
    arm(c, LIV_COAT, DEEP_SKIN, [[23, 29 + b], [15, 29 + b], [13, 20 + b]]); c.paint(c.capsule(16, 19 + b, 9, 12 + b, 2.2), BRASS, { round: 2 }); c.paint(c.capsule(9, 12 + b, 3, 6 + b, 3), BRASS, { round: 2 }); c.fillRect(1, 3 + b, 3, 2, col('blue', 4));
  }),
  portrait: person((c) => {
    c.paint(blob(c, [[12, 18], [52, 18], [57, 38], [55, 56], [44, 54], [20, 54], [9, 56], [7, 38]]), BLACK_HAIR, { round: 7, tex: streaks(1.5, 8, 0.26, 3) }); bust(c, LIV_COAT); face(c, DEEP_SKIN, 'round'); eyes(c, DEEP_SKIN, BROWN_EYES); brows(c, 'raised', INK(0)); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'smile', DEEP_SKIN[2]);
    sideLocks(c, BLACK_HAIR, 50); beanie(c, tones('purple', 1, 2, 3)); c.paint(c.circle(32, -1, 5), tones('gold', 0, 1, 2), { round: 3 }); scarf(c, tones('gold', 0, 1, 1, 2)); for (const [x, y] of [[8, 60], [55, 61], [50, 56], [13, 57]] as const) { c.fillRect(x, y, 2, 2, col('gold', 2)); }
  }).portrait,
};

const MARIT_COAT = tones('red', 0, 0, 1, 2, 3);
const JONAS_COAT = tones('green', 0, 0, 1, 2, 3);

// Marit: goes first. Has gone first for sixty-one winters.
export const marit: PersonArt = {
  battle: fighter((c, b) => {
    legs(c, TROUSERS, BOOTS); hipArm(c, MARIT_COAT, FAIR_SKIN, b); c.paint(blob(c, [[21, 27 + b], [27, 24 + b], [37, 24 + b], [43, 28 + b], [43, 38 + b], [46, 53], [32, 55], [18, 53], [20, 37 + b]]), MARIT_COAT, { round: 8 }); c.paint(blob(c, [[20, 26 + b], [30, 29 + b], [43, 26 + b], [42, 34 + b], [31, 38 + b], [21, 34 + b]]), tones('frost', 0, 0, 1, 1), { round: 4, tex: streaks(1.5, 3, 0.2, 4) });
    c.paint(c.circle(38, 5 + b, 5), WHITE_HAIR, { round: 4 }); head(c, FAIR_SKIN, b); c.paint(blob(c, [[20, 11 + b], [23, 4 + b], [31, 1 + b], [39, 5 + b], [41, 14 + b], [36, 11 + b], [28, 8 + b]]), WHITE_HAIR, { round: 4, tex: streaks(0.4, 5, 0.26, 3) }); battleEyes(c, [22, 14 + b], [29, 14 + b], col('blue', 2)); smile(c, b, col('red', 1)); c.fillRect(32, 18 + b, 3, 1, col('pink', 2));
    // her own lamp, on a stick
    c.paint(c.capsule(12, 36 + b, 9, 9 + b, 1.3), POLE, { round: 1 }); c.line(9, 9 + b, 4, 11 + b, col('brown', 1)); c.paint(c.rect(1, 13 + b, 7, 9), LAMP_GLASS, { round: 2 }); c.fillRect(1, 12 + b, 7, 1, col('gold', 0)); c.fillRect(1, 22 + b, 7, 1, col('gold', 0)); c.fillRect(3, 15 + b, 3, 4, INK(5));
    arm(c, MARIT_COAT, FAIR_SKIN, [[23, 30 + b], [16, 37 + b], [11, 31 + b]]);
  }),
  portrait: person((c) => {
    c.paint(c.circle(32, 2, 9), WHITE_HAIR, { round: 6, tex: streaks(0.6, 5, 0.3, 2) }); bust(c, MARIT_COAT); face(c, FAIR_SKIN, 'round'); wrinkles(c, FAIR_SKIN); eyes(c, FAIR_SKIN, BLUE_EYES); brows(c, 'raised', INK(4)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'wry', FAIR_SKIN[2]); blush(c, 17, 34, 5); blush(c, 43, 34, 5);
    c.paint(blob(c, [[13, 28], [14, 14], [24, 7], [40, 7], [50, 14], [51, 28], [47, 20], [38, 13], [32, 15], [26, 13], [17, 20]]), WHITE_HAIR, { round: 6, tex: streaks(0.9, 7, 0.26, 4) }); scarf(c, tones('frost', 0, 0, 1, 1));
  }).portrait,
};

// Jonas: goes second, and carries the sandwiches.
export const jonas: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[40, 24 + b], [52, 26 + b], [54, 42 + b], [42, 45 + b]]), LEATHER, { round: 4 }); legs(c, tones('brown', 1, 2, 3, 4), BOOTS); hipArm(c, JONAS_COAT, FAIR_SKIN, b); const coat = torso(c, JONAS_COAT, b); stroke(c, [[37, 25 + b], [31, 34 + b], [24, 40 + b]], col('brown', 1), coat);
    head(c, FAIR_SKIN, b); battleEyes(c, [22, 13 + b], [29, 13 + b], col('brown', 2)); c.paint(blob(c, [[20, 17 + b], [27, 18 + b], [36, 15 + b], [40, 13 + b], [38, 23 + b], [30, 28 + b], [21, 24 + b]]), WHITE_HAIR, { round: 4, tex: streaks(1.4, 5, 0.3, 3) }); c.line(24, 20 + b, 28, 20 + b, col('red', 1)); cap(c, b, MARIT_COAT); c.paint(c.circle(31, -1 + b, 3), SNOW, { round: 2 });
    arm(c, JONAS_COAT, FAIR_SKIN, [[23, 29 + b], [14, 34 + b], [9, 27 + b]]); c.paint(c.poly([[2, 21 + b], [12, 21 + b], [12, 27 + b], [2, 27 + b]]), tones('brown', 3, 4, 5, 5), { round: 1 }); c.fillRect(3, 24 + b, 9, 1, col('green', 4)); // cheese and lettuce
  }),
  portrait: person((c) => {
    bust(c, JONAS_COAT); straps(c, LEATHER, col('gold', 1)); face(c, FAIR_SKIN, 'broad'); wrinkles(c, FAIR_SKIN); happyEyes(c); brows(c, 'soft', INK(4), 2); bigNose(c, FAIR_SKIN); beard(c, WHITE_HAIR, 'long'); beanie(c, MARIT_COAT); c.paint(c.circle(32, -1, 5), SNOW, { round: 3 });
  }).portrait,
};

const OLAUG_COAT = tones('purple', 0, 1, 2, 3, 4);

// Olaug: an expert on every lighthouse there is.
export const olaug: PersonArt = {
  battle: fighter((c, b) => {
    c.paint(blob(c, [[33, 9 + b], [42, 9 + b], [46, 18 + b], [43, 27 + b], [36, 24 + b]]), GINGER, { round: 4, tex: streaks(1.2, 5, 0.3, 3) }); legs(c, TROUSERS, BOOTS); hipArm(c, OLAUG_COAT, BROWN_SKIN, b); torso(c, OLAUG_COAT, b);
    // badges: one lighthouse, forty times
    for (const [x, y] of [[25, 30], [30, 32], [36, 30], [27, 37], [34, 37]] as const) { c.paint(c.circle(x, y + b, 1.8), BRASS, { round: 1 }); c.set(x, y + b, col('blue', 1)); } c.paint(c.rect(21, 41 + b, 22, 3), LEATHER, { round: 1.5 });
    head(c, BROWN_SKIN, b); battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2)); shout(c, b, col('red', 0)); c.fillRect(20, 13 + b, 1, 5, col('gold', 1)); c.fillRect(26, 14 + b, 3, 1, col('gold', 1)); c.fillRect(33, 14 + b, 4, 1, col('gold', 1)); wideHat(c, tones('slate', 0, 0, 1, 2), col('gold', 1), b);
    arm(c, OLAUG_COAT, BROWN_SKIN, [[23, 29 + b], [15, 35 + b], [10, 28 + b]]); c.paint(c.poly([[1, 20 + b], [7, 22 + b], [14, 19 + b], [14, 30 + b], [7, 33 + b], [1, 31 + b]]), SNOW, { round: 2 }); c.line(7, 22 + b, 7, 32 + b, INK(3)); for (const y of [24, 27]) { c.line(2, y + b, 5, y + 1 + b, INK(2)); c.line(9, y + 1 + b, 12, y + b, INK(2)); }
  }),
  portrait: person((c) => {
    c.paint(blob(c, [[12, 20], [52, 20], [55, 38], [50, 50], [14, 50], [9, 38]]), GINGER, { round: 6, tex: streaks(1.5, 7, 0.26, 3) }); bust(c, OLAUG_COAT); lapels(c, OLAUG_COAT); face(c, BROWN_SKIN, 'slim'); eyes(c, BROWN_SKIN, GREEN_EYES); brows(c, 'raised', col('red', 0)); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'grin', BROWN_SKIN[2]); portraitGlasses(c, 29, col('gold', 1));
    curls(c, GINGER, [[13, 26, 4.6], [12, 34, 4.6], [51, 26, 4.6], [52, 34, 4.6]]); wideBrim(c, tones('slate', 0, 0, 1, 2), tones('gold', 0, 1, 2));
    for (const [x, y] of [[11, 59], [18, 63], [47, 62], [54, 58]] as const) { c.paint(c.circle(x, y, 2.8), BRASS, { round: 2 }); c.fillRect(x, y - 1, 1, 3, col('blue', 1)); }
  }).portrait,
};

const FRODE_SUIT = tones('teal', 0, 0, 1, 1, 2);

// Frode: goes down for wrecks. Comes up with other people's teapots.
export const frode: PersonArt = {
  battle: fighter((c, b) => {
    for (const o of [0, 3]) stroke(c, [[42, 28 + b], [53 - o, 34 + b], [52 - o, 48 + b], [43, 52 + b]], col('gold', o ? 0 : 1)); legs(c, FRODE_SUIT, BOOTS); hipArm(c, FRODE_SUIT, BROWN_SKIN, b); torso(c, FRODE_SUIT, b); c.paint(c.rect(21, 41 + b, 22, 4), LEATHER, { round: 1.5 }); for (const x of [23, 29, 35]) c.paint(c.rect(x, 40 + b, 4, 6), IRON_LIT, { round: 1 });
    c.paint(blob(c, [[20, 25 + b], [31, 22 + b], [43, 25 + b], [42, 31 + b], [31, 33 + b], [21, 31 + b]]), BRASS, { round: 3 }); for (const x of [24, 31, 38]) c.set(x, 29 + b, col('brown', 0)); // helmet ring
    head(c, BROWN_SKIN, b); battleEyes(c, [22, 14 + b], [29, 14 + b], col('brown', 2)); smile(c, b, col('red', 0)); c.fillRect(24, 22 + b, 7, 1, BLACK_HAIR[1]); cap(c, b, tones('red', 0, 1, 2, 3));
    // the rest of the helmet, under one arm
    arm(c, FRODE_SUIT, BROWN_SKIN, [[23, 30 + b], [16, 38 + b], [11, 41 + b]]); c.paint(c.circle(9, 34 + b, 8), BRASS, { round: 5 }); c.paint(c.circle(7, 34 + b, 4.4), tones('blue', 0, 1, 2), { round: 3 }); c.line(4, 33 + b, 6, 31 + b, INK(5)); c.paint(c.circle(12, 40 + b, 2.6), BROWN_SKIN, { round: 2 });
  }),
  portrait: person((c) => {
    bust(c, FRODE_SUIT); face(c, BROWN_SKIN, 'broad'); eyes(c, BROWN_SKIN, BROWN_EYES, true); brows(c, 'soft', INK(0), 2); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'wry', BROWN_SKIN[2]); for (let x = 24; x < 42; x += 2) c.set(x, 45 + (x % 4 ? 1 : 0), INK(1)); // stubble
    beanie(c, tones('red', 0, 1, 2, 3)); goggles(c, [23, 41], 13, 6);
    c.paint(blob(c, [[8, 54], [20, 50], [32, 53], [44, 50], [56, 54], [55, 62], [32, 66], [9, 62]]), BRASS, { round: 5 }); for (const x of [14, 23, 32, 41, 50]) { c.fillRect(x, 57 + (Math.abs(x - 32) < 10 ? 2 : 0), 2, 2, col('brown', 0)); }
  }).portrait,
};
