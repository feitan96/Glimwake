// Portraits for Wickham and Mossback Trail.
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tones } from '../detail';
import { blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, portraitGlasses, portraitNose, TAN_SKIN } from './face';
import { apron, beanie, beard, bigNose, brows, collar, curls, eyes, face, happyEyes, lapels, mouth, pendant, person, scarf, sideLocks, straps, toothGap, wideBrim, wrinkles } from './portraitKit';

const WHITE_HAIR = [INK(2), INK(3), INK(4), INK(4), INK(5)];
const LEATHER = tones('brown', 0, 1, 2, 3);
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];

const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];

// Keeper Orlo: kind eyes, and something behind them he does not talk about.
export const orlo = person((c) => {
  bust(c, tones('blue', 0, 0, 1, 1, 2));
  lapels(c, tones('blue', 0, 1, 2, 3));
  face(c, TAN_SKIN, 'slim');
  for (const p of [[[13, 16], [18, 15], [19, 26], [16, 34], [10, 29], [9, 21]], [[46, 15], [51, 16], [55, 21], [54, 29], [48, 34], [46, 26]]] as Pt[][]) c.paint(blob(c, p), WHITE_HAIR, { round: 3, tex: streaks(1.1, 5, 0.3, 3) });
  c.fillRect(24, 10, 6, 2, TAN_SKIN[5]);
  wrinkles(c, TAN_SKIN);
  eyes(c, TAN_SKIN, BLUE_EYES, true); bigNose(c, TAN_SKIN);
  for (const p of [[[18, 23], [24, 20], [29, 22], [28, 24], [23, 23]], [[35, 22], [40, 20], [46, 23], [41, 23], [36, 24]]] as Pt[][]) c.paint(blob(c, p), WHITE_HAIR, { round: 2, bias: 0.1, line: false });
  portraitGlasses(c, 28, col('gold', 0));
  beard(c, WHITE_HAIR, 'long', false);
  // keeper's key on the lapel
  c.paint(Canvas.sub(c.circle(48, 57, 3), c.circle(48, 57, 1.3)), BRASS, { round: 1.5 }); c.fillRect(47, 60, 2, 5, col('gold', 1)); c.fillRect(49, 63, 2, 1, col('gold', 1));
});

const BREE_HAIR = tones('brown', 1, 2, 3, 3, 4);

// Aunt Bree: fusses first and asks questions afterwards.
export const bree = person((c) => {
  c.paint(c.circle(33, 5, 8), BREE_HAIR, { round: 6, tex: streaks(0.6, 5, 0.3, 3) });
  bust(c, tones('pink', 0, 0, 1, 2));
  apron(c, SNOW, col('pink', 1));
  face(c, TAN_SKIN, 'round');
  happyEyes(c); brows(c, 'raised', col('brown', 2)); portraitNose(c, 31, 35, TAN_SKIN);
  blush(c, 17, 34, 6); blush(c, 42, 34, 6); mouth(c, 'laugh', TAN_SKIN[2]);
  c.paint(blob(c, [[13, 27], [14, 14], [24, 7], [40, 7], [50, 14], [51, 27], [47, 24], [42, 16], [32, 14], [23, 17], [18, 25]]), BREE_HAIR, { round: 6, tex: streaks(0.7, 7, 0.28, 5) });
  stroke(c, [[16, 27], [14, 32], [16, 37]], col('brown', 3)); stroke(c, [[26, 12], [33, 10], [41, 12]], col('pink', 1)); stroke(c, [[26, 13], [33, 11], [41, 13]], col('pink', 0));
  // flour on the cheek, collar
  c.fillRect(43, 37, 3, 1, INK(5)); c.fillRect(44, 36, 1, 3, INK(5)); collar(c, tones('pink', 0, 1, 2));
});

// Fisher Dunn: raincoat, painted float and endless patience.
export const dunn = person((c) => {
  const oilskin = [col('brown', 1), ...tones('gold', 0, 1, 1, 2)];
  bust(c, oilskin); lapels(c, oilskin);
  face(c, BROWN_SKIN, 'broad'); eyes(c, BROWN_SKIN, BLUE_EYES, true); wrinkles(c, BROWN_SKIN); bigNose(c, BROWN_SKIN);
  brows(c, 'soft', INK(3), 2); beard(c, [INK(1), INK(2), INK(3), INK(3), INK(4)], 'full');
  beanie(c, oilskin);
  // fishing flies and a red float on the cuff
  c.paint(c.circle(20, 17, 2.8), tones('red', 0, 2, 3), { round: 2 }); c.fillRect(19, 14, 2, 2, INK(5));
  stroke(c, [[40, 16], [43, 19], [46, 17]], INK(5)); c.fillRect(39, 14, 3, 2, col('teal', 2)); c.fillRect(42, 13, 2, 2, col('red', 2));
});

const MARA_HAIR = [col('brown', 2), ...tones('gold', 0, 1, 1, 2)];

// Mara: listens to the street lamps hum.
export const mara = person((c) => {
  c.paint(blob(c, [[12, 20], [32, 6], [52, 20], [56, 40], [58, 62], [44, 60], [20, 60], [6, 62], [8, 40]]), MARA_HAIR, { round: 8, bias: -0.08, tex: streaks(1.5, 9, 0.24, 3) });
  bust(c, tones('blue', 1, 2, 3, 4)); face(c, FAIR_SKIN, 'slim');
  eyes(c, FAIR_SKIN, BLUE_EYES); brows(c, 'soft', col('gold', 0)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'smile', FAIR_SKIN[2]); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
  c.paint(blob(c, [[13, 28], [14, 13], [24, 4], [40, 4], [50, 13], [52, 28], [47, 25], [43, 17], [33, 10], [24, 17], [18, 25]]), MARA_HAIR, { round: 7, tex: streaks(1.0, 8, 0.2, 5) });
  sideLocks(c, MARA_HAIR, 58);
  // braid across the crown and a star pin
  for (let i = 0; i < 9; i++) c.paint(c.ellipse(16 + i * 4, 13 - Math.sin((i / 8) * Math.PI) * 5, 2.8, 2, 0.5), MARA_HAIR, { round: 2, bias: 0.06 });
  c.fillRect(44, 15, 5, 1, INK(5)); c.fillRect(46, 13, 1, 5, INK(5)); c.fillRect(45, 14, 3, 3, col('blue', 5));
  c.paint(c.poly([[22, 52], [32, 57], [43, 52], [43, 56], [32, 62], [22, 56]]), SNOW, { round: 2 }); pendant(c, col('blue', 4));
});

// Old Gil: reads the same page every night.
export const gil = person((c) => {
  bust(c, tones('brown', 0, 1, 2, 3)); lapels(c, tones('brown', 1, 2, 3, 4));
  face(c, DEEP_SKIN, 'broad'); wrinkles(c, DEEP_SKIN); happyEyes(c); bigNose(c, DEEP_SKIN); c.fillRect(24, 9, 6, 2, DEEP_SKIN[5]);
  for (const p of [[[17, 23], [23, 19], [29, 22], [28, 25], [22, 23]], [[36, 22], [42, 19], [48, 23], [43, 23], [37, 25]]] as Pt[][]) c.paint(blob(c, p), WHITE_HAIR, { round: 2, bias: 0.12, line: false });
  beard(c, WHITE_HAIR, 'full');
  // half-moon reading glasses, low on the nose
  for (const x of [22, 37]) { stroke(c, [[x, 33], [x + 1, 37], [x + 5, 38], [x + 7, 36], [x + 7, 33]], col('gold', 1)); c.line(x, 33, x + 7, 33, col('gold', 2)); } c.line(30, 33, 36, 33, col('gold', 1));
  c.paint(c.rect(27, 58, 11, 10), [col('brown', 1), ...tones('red', 1, 2)], { round: 2 });
});

const NELL_HAIR = tones('purple', 0, 1, 1, 2, 3);

// Nell: keeps a shop at Lamplighter hours.
export const nell = person((c) => {
  c.paint(blob(c, [[10, 43], [10, 23], [18, 8], [32, 3], [46, 8], [54, 23], [54, 43], [44, 49], [20, 49]]), NELL_HAIR, { round: 7, bias: -0.1, tex: streaks(1.5, 9, 0.2, 4) });
  bust(c, [col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)]); apron(c, tones('purple', 0, 1, 2, 3), col('gold', 2));
  face(c, TAN_SKIN, 'slim'); eyes(c, TAN_SKIN, [col('purple', 1), col('purple', 3)]); brows(c, 'soft', col('purple', 0)); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'wry', TAN_SKIN[2]);
  portraitGlasses(c, 28, col('red', 1));
  c.paint(blob(c, [[13, 29], [13, 14], [23, 5], [38, 4], [49, 12], [52, 28], [47, 25], [44, 18], [30, 19], [22, 24], [18, 30]]), NELL_HAIR, { round: 7, bias: 0.06, tex: streaks(0.4, 8, 0.2, 5) });
  sideLocks(c, NELL_HAIR, 46); stroke(c, [[20, 12], [27, 8], [35, 8]], col('purple', 4));
  // price tag as a hair clip
  c.paint(c.poly([[42, 12], [50, 14], [48, 20], [41, 18]]), tones('brown', 4, 5), { round: 1.5 }); c.set(43, 14, col('brown', 1)); c.line(44, 16, 47, 17, col('red', 1));
  collar(c, SNOW);
});

const TOBIN_HAIR = tones('brown', 0, 0, 1, 2, 2);

// Tobin: knows about the gap in the hedge.
export const tobin = person((c) => {
  curls(c, TOBIN_HAIR, [[12, 24, 5], [52, 24, 5], [16, 14, 7], [48, 14, 7], [25, 7, 7], [39, 7, 7], [32, 5, 7]]);
  bust(c, tones('red', 0, 1, 1, 2)); face(c, BROWN_SKIN, 'child');
  eyes(c, BROWN_SKIN, BROWN_EYES); brows(c, 'raised', col('brown', 0)); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'laugh', BROWN_SKIN[2]); toothGap(c); blush(c, 18, 34, 4); blush(c, 42, 34, 4);
  curls(c, TOBIN_HAIR, [[18, 19, 4.4], [46, 19, 4.4], [23, 15, 5], [41, 15, 5], [29, 13, 5], [35, 13, 5], [32, 17, 3]]);
  // leaves from the hedge and a scratch on the cheek
  for (const [x, y] of [[20, 8], [45, 10]] as const) c.paint(c.ellipse(x, y, 4, 2.2, 0.6), tones('green', 1, 2, 3, 4), { round: 2 });
  c.line(22, 36, 25, 38, col('red', 1)); collar(c, tones('red', 0, 1, 2, 3)); for (const y of [59, 63]) c.fillRect(32, y, 2, 2, col('gold', 1));
});

// Wenna: walks the harbor when she cannot sleep.
export const wenna = person((c) => {
  c.paint(c.circle(34, 5, 7), WHITE_HAIR, { round: 5, tex: streaks(0.7, 5, 0.3, 3) }); c.paint(c.capsule(24, 8, 46, 1, 1), BRASS, { round: 1.5 });
  bust(c, tones('purple', 0, 0, 1, 2)); face(c, FAIR_SKIN, 'slim'); wrinkles(c, FAIR_SKIN);
  eyes(c, FAIR_SKIN, [col('purple', 1), col('purple', 3)], true); brows(c, 'soft', INK(3)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'smile', FAIR_SKIN[2]); portraitGlasses(c, 28, INK(2));
  c.paint(blob(c, [[14, 27], [14, 13], [24, 5], [40, 5], [50, 13], [51, 27], [47, 24], [41, 14], [32, 12], [24, 14], [18, 24]]), WHITE_HAIR, { round: 6, tex: streaks(0.8, 8, 0.26, 5) });
  for (const x of [14, 50]) c.paint(c.circle(x, 37, 2), [INK(3), INK(4), INK(5)], { round: 1.5 });
  // knitted shawl with a brooch
  scarf(c, tones('purple', 0, 1, 2, 3, 4)); c.paint(c.circle(33, 57, 3.4), BRASS, { round: 2 }); c.fillRect(32, 56, 2, 2, col('blue', 4));
});

// Forager Ivo: counts Puffkin for work and loses sleep over it.
export const ivo = person((c) => {
  curls(c, BLACK_HAIR, [[12, 24, 5], [52, 24, 5], [13, 32, 4], [51, 32, 4]]);
  bust(c, tones('green', 0, 1, 2, 3)); straps(c, LEATHER, col('gold', 2)); face(c, DEEP_SKIN, 'slim');
  eyes(c, DEEP_SKIN, GREEN_EYES); brows(c, 'raised', INK(0), 2); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'grin', DEEP_SKIN[2]);
  c.line(22, 33, 26, 33, DEEP_SKIN[1]); c.line(37, 33, 41, 33, DEEP_SKIN[1]);
  curls(c, BLACK_HAIR, [[18, 20, 3.6], [24, 20, 3.4], [30, 20, 3], [36, 20, 3], [42, 20, 3.4], [47, 20, 3.6]]);
  wideBrim(c, tones('brown', 1, 2, 3, 4), tones('green', 0, 1, 2, 3));
  // tally card and a tuft of Puffkin fluff in the band
  c.paint(c.poly([[36, 2], [45, 4], [43, 13], [34, 12]]), SNOW, { round: 1.5 }); for (const x of [37, 39, 41]) c.line(x + 1, 5, x, 9, INK(1)); c.line(36, 8, 43, 6, col('red', 2));
  curls(c, SNOW, [[21, 9, 3], [18, 11, 2.4], [24, 11, 2.4]]); collar(c, tones('green', 0, 1, 2, 3));
});

// Hob: the shop never closes and neither does the smile.
export const hob = person((c) => {
  curls(c, TOBIN_HAIR, [[12, 25, 5], [52, 25, 5]]);
  bust(c, tones('purple', 0, 1, 2, 3)); lapels(c, [col('brown', 1), ...tones('gold', 0, 1, 2)]); face(c, BROWN_SKIN, 'broad');
  eyes(c, BROWN_SKIN, BROWN_EYES); brows(c, 'raised', col('brown', 0), 2); bigNose(c, BROWN_SKIN); beard(c, TOBIN_HAIR, 'short');
  c.fillRect(34, 43, 2, 1, col('gold', 2));
  // waxed moustache with curled tips
  for (const p of [[[31, 40], [24, 42], [17, 41], [14, 37], [17, 35]], [[34, 40], [41, 42], [48, 41], [51, 37], [48, 35]]] as Pt[][]) { stroke(c, p, col('brown', 1)); stroke(c, p.map(([x, y]): Pt => [x, y - 1]), col('brown', 3)); }
  wideBrim(c, tones('red', 0, 1, 2, 3), [col('brown', 1), ...tones('gold', 0, 1, 2)]);
  c.paint(c.poly([[39, 3], [48, 5], [46, 13], [37, 12]]), tones('brown', 4, 5), { round: 1.5 }); c.line(40, 7, 45, 8, col('red', 1)); c.line(40, 9, 44, 10, col('red', 1));
});

const BRYN_HAIR = tones('red', 0, 1, 1, 2, 3);

// Camper Bryn: burns every marshmallow on purpose.
export const camper = person((c) => {
  bust(c, tones('teal', 0, 0, 1, 2)); straps(c, LEATHER, col('gold', 2)); face(c, FAIR_SKIN, 'round');
  c.paint(c.poly([[14, 18], [50, 18], [51, 30], [47, 28], [44, 22], [20, 22], [17, 28], [13, 30]]), BRYN_HAIR, { round: 4, tex: streaks(1.2, 5, 0.3, 4) });
  happyEyes(c); brows(c, 'raised', col('red', 1), 2); bigNose(c, FAIR_SKIN); blush(c, 18, 34, 5); blush(c, 42, 34, 5); beard(c, BRYN_HAIR, 'full');
  beanie(c, tones('green', 0, 1, 2, 3)); c.paint(c.circle(32, 2, 4), SNOW, { round: 3, tex: streaks(1, 2, 0.4, 2) });
  // the marshmallow, well done
  c.paint(c.capsule(46, 66, 57, 48, 1), tones('brown', 1, 2, 3), { round: 1.5 }); c.paint(c.rect(53, 40, 8, 9), [col('brown', 1), col('brown', 3), INK(4), INK(5)], { round: 3 }); c.fillRect(54, 40, 6, 2, col('brown', 1));
});
