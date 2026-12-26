// Portraits for the people of Galehook who do not battle.
import { col, INK } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, goggles, portraitNose, portraitWink, TAN_SKIN } from './face';
import { apron, beanie, beard, bigNose, brows, collar, curls, eyes, face, lapels, mouth, pendant, person, scarf, sideLocks, straps, toothGap, wrinkles } from './portraitKit';

const GOLD_CLOTH = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];
const WIM_HAIR = tones('red', 0, 1, 2, 3, 3);

// Liftkeeper Wim: does not look at the bit where there is nothing.
export const wim = person((c) => {
  bust(c, tones('red', 0, 0, 1, 2)); lapels(c, tones('red', 0, 1, 2, 3)); face(c, FAIR_SKIN, 'slim');
  eyes(c, FAIR_SKIN, GREEN_EYES); brows(c, 'worried', col('red', 0)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'grin', FAIR_SKIN[2]); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
  c.paint(blob(c, [[13, 17], [19, 16], [19, 26], [16, 32], [12, 27]]), WIM_HAIR, { round: 3, tex: streaks(1.2, 4, 0.3, 3) }); c.paint(blob(c, [[46, 16], [52, 17], [53, 27], [49, 32], [46, 26]]), WIM_HAIR, { round: 3, bias: -0.1, tex: streaks(1.2, 4, 0.3, 4) });
  // round porter's cap, held on with a strap
  c.paint(blob(c, [[14, 15], [16, 3], [32, 0], [48, 3], [50, 15], [32, 13]]), tones('teal', 0, 1, 1, 2), { round: 6 });
  c.paint(blob(c, [[13, 13], [32, 10], [51, 13], [51, 19], [32, 16], [13, 19]]), BRASS, { round: 2.5 });
  stroke(c, [[15, 19], [17, 36], [25, 46], [39, 46], [47, 36], [49, 19]], col('brown', 1));
  collar(c, SNOW); for (const x of [18, 46]) c.paint(c.circle(x, 62, 2), BRASS, { round: 1.5 });
});

// Brisa: everything is nailed to something.
export const brisa = person((c) => {
  curls(c, BLACK_HAIR, [[12, 33, 5], [10, 24, 6], [14, 14, 7], [52, 33, 5], [54, 24, 6], [50, 14, 7], [23, 7, 7], [41, 7, 7], [32, 4, 7]]);
  bust(c, tones('blue', 0, 1, 2, 3)); apron(c, SNOW, col('blue', 3)); face(c, DEEP_SKIN, 'round');
  eyes(c, DEEP_SKIN, BROWN_EYES); brows(c, 'soft', INK(0), 2); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'laugh', DEEP_SKIN[2]);
  curls(c, BLACK_HAIR, [[18, 18, 4.6], [25, 13, 5], [33, 12, 5], [41, 13, 5], [47, 18, 4.6]]);
  c.paint(blob(c, [[13, 14], [32, 6], [51, 14], [52, 19], [32, 11], [12, 19]]), tones('red', 1, 2, 3, 4), { round: 2.5 });
  // a hammer in the apron, always
  c.paint(c.capsule(51, 66, 54, 50, 1.6), tones('brown', 2, 3, 4), { round: 1.5 }); c.paint(c.rect(47, 44, 14, 6), IRON_LIT, { round: 2 });
});

const FENNA_HAIR = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];

// Fenna: kites, string, more string.
export const fenna = person((c) => {
  c.paint(c.curve([46, 16], [62, 24], [56, 50], 6, 3), FENNA_HAIR, { round: 5, tex: streaks(1.3, 8, 0.34, 3) });
  bust(c, tones('green', 0, 1, 2, 3)); straps(c, tones('brown', 1, 2, 3), col('gold', 2)); face(c, TAN_SKIN, 'slim');
  eyes(c, TAN_SKIN, BLUE_EYES); c.fillRect(21, 26, 7, 6, TAN_SKIN[4]); portraitWink(c, 21, 28, TAN_SKIN); brows(c, 'raised', col('gold', 0)); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'wry', TAN_SKIN[2]); blush(c, 19, 34, 4);
  c.paint(blob(c, [[13, 28], [14, 13], [24, 5], [40, 5], [50, 13], [51, 27], [46, 21], [40, 15], [30, 17], [21, 20], [17, 27]]), FENNA_HAIR, { round: 6, tex: streaks(0.7, 8, 0.24, 5) });
  c.paint(c.circle(49, 16, 3), tones('red', 1, 2, 3), { round: 2 });
  // a small kite and its string
  stroke(c, [[10, 44], [14, 54], [7, 63]], INK(5)); c.paint(c.poly([[9, 27], [16, 36], [10, 46], [2, 36]]), tones('red', 1, 2, 3, 4), { round: 3 }); c.line(9, 28, 10, 45, col('red', 0)); c.line(3, 36, 15, 36, col('red', 0));
  scarf(c, GOLD_CLOTH);
});

// Osric: forty-one weathervanes, one squeak.
export const osric = person((c) => {
  bust(c, tones('brown', 0, 1, 2, 3)); lapels(c, tones('brown', 1, 2, 3, 4)); face(c, FAIR_SKIN, 'broad'); wrinkles(c, FAIR_SKIN);
  eyes(c, FAIR_SKIN, BLUE_EYES, true); brows(c, 'soft', INK(3), 2); bigNose(c, FAIR_SKIN); beard(c, GREY_HAIR, 'long');
  // hair the wind combed once, long ago, to one side
  c.paint(c.poly([[14, 28], [13, 16], [19, 7], [30, 3], [43, 3], [55, -1], [52, 6], [62, 6], [54, 12], [61, 17], [51, 18], [50, 27], [46, 17], [34, 13], [22, 16], [18, 24]]), GREY_HAIR, { round: 6, tex: streaks(0.2, 8, 0.3, 5) });
  // brass rooster on the lapel
  c.paint(blob(c, [[9, 58], [13, 54], [17, 57], [21, 53], [21, 59], [16, 63], [11, 62]]), BRASS, { round: 2 }); c.fillRect(12, 53, 2, 2, col('red', 2)); c.line(15, 63, 15, 66, col('gold', 1));
});

const TUCK_HAIR = tones('brown', 1, 2, 3, 3, 4);

// Tuck: has already told everybody.
export const tuck = person((c) => {
  bust(c, tones('blue', 1, 2, 3, 4)); face(c, FAIR_SKIN, 'child');
  eyes(c, FAIR_SKIN, BROWN_EYES); brows(c, 'raised', col('brown', 1), 2); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'laugh', FAIR_SKIN[2]); toothGap(c); blush(c, 18, 35, 5); blush(c, 42, 35, 5);
  for (const [x, y] of [[21, 34], [24, 35], [41, 35], [44, 34]] as const) c.set(x, y, FAIR_SKIN[2]);
  c.paint(c.poly([[13, 30], [10, 20], [15, 10], [24, 6], [32, 7], [44, 0], [42, 7], [55, 5], [49, 12], [60, 15], [52, 19], [51, 29], [46, 20], [38, 23], [34, 17], [26, 23], [22, 18], [17, 26]]), TUCK_HAIR, { round: 6, tex: streaks(0.5, 6, 0.26, 5) });
  goggles(c, [23, 41], 13, 6);
  scarf(c, tones('red', 1, 2, 3, 4));
});

// Gatekeeper Hale: counted every gap.
export const hale = person((c) => {
  c.paint(blob(c, [[8, 44], [9, 20], [18, 5], [32, 0], [46, 5], [55, 20], [56, 44], [46, 54], [18, 54]]), tones('blue', 0, 1, 1, 2), { round: 7, bias: -0.1 });
  bust(c, tones('blue', 0, 1, 2, 3)); face(c, BROWN_SKIN, 'broad');
  eyes(c, BROWN_SKIN, BROWN_EYES, true); brows(c, 'cross', INK(0), 2); bigNose(c, BROWN_SKIN); mouth(c, 'flat', BROWN_SKIN[2]);
  // storm hood, laced tight, with a fur edge
  c.paint(blob(c, [[11, 32], [12, 16], [21, 6], [32, 3], [43, 6], [52, 16], [53, 32], [48, 24], [43, 15], [32, 12], [21, 15], [16, 24]]), SNOW, { round: 4, tex: streaks(1.2, 4, 0.5, 4) });
  c.paint(blob(c, [[11, 30], [16, 28], [19, 40], [28, 49], [24, 55], [14, 48]]), SNOW, { round: 4, tex: streaks(1.2, 4, 0.5, 5) }); c.paint(blob(c, [[53, 30], [48, 28], [45, 40], [36, 49], [40, 55], [50, 48]]), SNOW, { round: 4, bias: -0.08, tex: streaks(1.2, 4, 0.5, 6) });
  // ring of keys
  stroke(c, [[26, 55], [23, 60], [27, 64], [32, 60], [29, 55]], col('gold', 2)); c.paint(c.rect(30, 60, 3, 8), BRASS, { round: 1 });
});

const LINNET_HAIR = tones('purple', 0, 0, 1, 2, 3);

// Linnet: waiting for a sound to go to sleep.
export const linnet = person((c) => {
  c.paint(blob(c, [[13, 20], [32, 7], [51, 20], [55, 38], [53, 50], [44, 54], [20, 54], [11, 50], [9, 38]]), LINNET_HAIR, { round: 8, tex: streaks(1.5, 9, 0.24, 3) });
  bust(c, tones('teal', 0, 1, 1, 2)); face(c, TAN_SKIN, 'slim');
  eyes(c, TAN_SKIN, GREEN_EYES, true); brows(c, 'worried', col('purple', 0)); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'smile', TAN_SKIN[2]); blush(c, 19, 34, 4);
  for (const x of [22, 37]) c.line(x, 32, x + 4, 32, col('purple', 3)); // not sleeping well
  c.paint(blob(c, [[13, 28], [15, 14], [32, 8], [49, 14], [51, 28], [46, 23], [32, 19], [18, 23]]), LINNET_HAIR, { round: 6, tex: streaks(1.5, 7, 0.24, 5) }); sideLocks(c, LINNET_HAIR, 50);
  beanie(c, tones('gold', 0, 0, 1, 2)); collar(c, SNOW); pendant(c, col('gold', 2));
});
