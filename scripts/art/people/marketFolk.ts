// Portraits for the people of the Drowned Market who do not battle.
import { col, INK } from '../canvas';
import { blob, BRASS, IRON_LIT, SNOW, streaks, stroke, tones } from '../detail';
import { blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, portraitGlasses, portraitNose, portraitWink, TAN_SKIN } from './face';
import { apron, beanie, beard, bigNose, brows, collar, curls, eyes, face, happyEyes, lapels, mouth, pendant, person, scarf, sideLocks, straps, wrinkles } from './portraitKit';

const LEATHER = tones('brown', 0, 1, 2, 3);
const GOLD_CLOTH = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];

// Net-mender Ama: knows which holes to keep.
export const ama = person((c) => {
  c.paint(c.circle(33, 5, 8), GREY_HAIR, { round: 6, tex: streaks(0.6, 5, 0.3, 3) });
  // netting needle through the bun
  c.paint(c.capsule(21, 9, 46, 1, 1.2), tones('brown', 2, 3, 4), { round: 1.5 });
  bust(c, tones('blue', 0, 1, 2, 3)); face(c, BROWN_SKIN, 'round'); wrinkles(c, BROWN_SKIN);
  eyes(c, BROWN_SKIN, BROWN_EYES, true); brows(c, 'soft', INK(3), 2); bigNose(c, BROWN_SKIN); mouth(c, 'smile', BROWN_SKIN[2]);
  c.paint(blob(c, [[13, 27], [14, 13], [24, 6], [40, 6], [50, 13], [51, 27], [47, 23], [41, 14], [32, 11], [24, 14], [18, 23]]), GREY_HAIR, { round: 6, tex: streaks(0.8, 8, 0.26, 5) });
  for (const x of [14, 50]) c.paint(c.circle(x, 37, 2), tones('teal', 0, 1, 2), { round: 1.5 });
  scarf(c, GOLD_CLOTH);
  // net over one shoulder
  const net = blob(c, [[41, 53], [55, 50], [66, 58], [66, 70], [43, 70]]);
  for (let y = 48; y < 64; y++) for (let x = 40; x < 64; x++) if (net.d[y * 64 + x] && ((x + y) % 6 === 0 || (x - y + 66) % 6 === 0)) c.set(x, y, col('brown', 5));
  c.paint(c.circle(55, 55, 2.8), tones('red', 0, 1, 2, 3), { round: 2 });
});

// Bibi: eyebrow first, mouth second.
export const bibi = person((c) => {
  curls(c, BLACK_HAIR, [[11, 34, 5.4], [9, 25, 6], [13, 15, 7], [53, 34, 5.4], [55, 25, 6], [51, 15, 7], [23, 7, 7], [41, 7, 7], [32, 5, 7]]);
  bust(c, tones('red', 0, 1, 2, 3)); apron(c, GOLD_CLOTH, col('red', 2)); face(c, BROWN_SKIN, 'slim');
  eyes(c, BROWN_SKIN, BROWN_EYES, true); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'wry', BROWN_SKIN[2]); blush(c, 19, 34, 4);
  // the eyebrow
  for (const o of [0, 1]) { c.line(20, 24 + o, 27, 25 + o, INK(0)); stroke(c, [[35, 21 + o], [40, 17 + o], [45, 20 + o]], INK(0)); }
  curls(c, BLACK_HAIR, [[17, 20, 4.4], [21, 14, 5], [28, 11, 5], [36, 10, 5], [43, 12, 5], [48, 18, 4]]);
  for (const x of [15, 49]) { c.paint(c.circle(x, 38, 2.6), BRASS, { round: 1.5 }); c.paint(c.circle(x, 43, 1.8), tones('red', 1, 2, 3), { round: 1.5 }); }
  // coin tucked in the hair, and a string of beads
  c.paint(c.circle(20, 9, 3.6), BRASS, { round: 2 }); c.fillRect(19, 7, 2, 4, col('gold', 0));
  for (const [x, y, k] of [[23, 52, 'teal'], [26, 55, 'red'], [30, 57, 'teal'], [34, 57, 'red'], [38, 55, 'teal'], [41, 52, 'red']] as const) c.paint(c.circle(x + 0.5, y, 2), k === 'red' ? tones('red', 1, 2, 3) : tones('teal', 0, 1, 2), { round: 1.5 });
});

const DARK_BEARD = [INK(0), INK(1), INK(2), INK(3), INK(3)];

// Diver Corvin: brings up kettles, mostly.
export const corvin = person((c) => {
  bust(c, [col('brown', 1), ...tones('gold', 0, 0, 1, 1)]); face(c, TAN_SKIN, 'broad'); wrinkles(c, TAN_SKIN); c.fillRect(24, 9, 6, 2, TAN_SKIN[5]);
  eyes(c, TAN_SKIN, BLUE_EYES); brows(c, 'raised', INK(1), 2); bigNose(c, TAN_SKIN); beard(c, DARK_BEARD, 'short');
  // mark the helmet leaves, and the brass collar it screws on to
  stroke(c, [[18, 14], [32, 11], [46, 14]], TAN_SKIN[2]);
  c.paint(blob(c, [[9, 55], [20, 50], [32, 54], [45, 50], [56, 55], [53, 63], [32, 68], [12, 63]]), BRASS, { round: 5, bias: -0.08 });
  stroke(c, [[12, 57], [22, 55], [32, 58], [43, 55], [53, 57]], col('brown', 1));
  for (const [x, y] of [[15, 60], [24, 61], [39, 61], [48, 60]] as const) { c.paint(c.circle(x, y, 2), IRON_LIT, { round: 1.5 }); }
});

// Skipper Juno: every seat is the dry one.
export const juno = person((c) => {
  bust(c, tones('blue', 0, 0, 1, 2)); lapels(c, tones('blue', 0, 1, 2, 3)); face(c, BROWN_SKIN, 'broad'); wrinkles(c, BROWN_SKIN);
  c.paint(blob(c, [[13, 17], [19, 17], [19, 27], [15, 31], [12, 26]]), GREY_HAIR, { round: 3, tex: streaks(1.2, 4, 0.3, 3) }); c.paint(blob(c, [[46, 17], [52, 17], [53, 26], [50, 31], [46, 27]]), GREY_HAIR, { round: 3, bias: -0.1, tex: streaks(1.2, 4, 0.3, 4) });
  eyes(c, BROWN_SKIN, [col('teal', 0), col('teal', 2)], true); brows(c, 'soft', INK(3), 2); bigNose(c, BROWN_SKIN); mouth(c, 'grin', BROWN_SKIN[2]);
  // white skipper's cap with an anchor
  c.paint(blob(c, [[10, 12], [15, 3], [32, -1], [49, 3], [54, 12], [46, 17], [18, 17]]), [INK(2), INK(3), INK(4), INK(5)], { round: 8 });
  c.paint(blob(c, [[16, 13], [32, 11], [48, 13], [49, 19], [32, 17], [15, 19]]), tones('blue', 0, 0, 1, 2), { round: 3 }); c.paint(blob(c, [[12, 20], [22, 17], [32, 16], [42, 17], [52, 20], [44, 23], [32, 21], [20, 23]]), [INK(0), INK(1), INK(2), INK(3)], { round: 3 });
  c.fillRect(32, 5, 2, 9, col('gold', 2)); c.fillRect(30, 7, 6, 1, col('gold', 1)); stroke(c, [[28, 10], [30, 13], [33, 14], [36, 13], [38, 10]], col('gold', 1)); c.set(32, 4, col('gold', 1)); c.set(33, 4, col('gold', 1));
  scarf(c, tones('red', 0, 1, 2, 3)); for (const x of [18, 46]) c.paint(c.circle(x, 63, 2), BRASS, { round: 1.5 });
});

const LARK_HAIR = tones('purple', 0, 1, 2, 2, 3);

// Lark: humming the gap where the words used to be.
export const lark = person((c) => {
  c.paint(c.curve([47, 24], [61, 30], [54, 58], 6.4, 2.4), LARK_HAIR, { round: 6, tex: streaks(1.3, 9, 0.34, 3) });
  bust(c, [col('purple', 0), ...tones('pink', 0, 1, 1, 2)]); face(c, TAN_SKIN, 'slim');
  happyEyes(c); brows(c, 'raised', col('purple', 0)); portraitNose(c, 31, 35, TAN_SKIN); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
  // lips closed on a hum
  c.fillRect(30, 40, 5, 1, col('red', 0)); c.fillRect(31, 41, 3, 1, col('red', 1)); c.fillRect(31, 43, 3, 1, TAN_SKIN[2]);
  c.paint(c.poly([[14, 18], [50, 18], [51, 28], [47, 27], [45, 22], [38, 25], [39, 21], [28, 24], [19, 23], [18, 33], [15, 39], [13, 30]]), LARK_HAIR, { round: 4, tex: streaks(1, 6, 0.3, 4) });
  beanie(c, tones('purple', 0, 0, 1, 2)); c.paint(c.poly([[40, 15], [48, -1], [52, 1], [46, 16]]), [col('slate', 2), ...tones('frost', 0, 1)], { round: 2 });
  // fiddle at the shoulder
  c.paint(blob(c, [[3, 52], [10, 49], [15, 54], [21, 55], [24, 61], [19, 68], [2, 68]]), tones('brown', 1, 2, 3, 4), { round: 5, bias: 0.04 }); stroke(c, [[12, 57], [11, 60], [13, 63]], col('brown', 0)); c.line(15, 51, 6, 64, INK(5)); c.line(17, 52, 8, 65, INK(5));
  collar(c, SNOW);
  for (const [x, y] of [[5, 9], [3, 26]] as const) { c.fillRect(x - 1, y + 4, 2, 2, col('gold', 2)); c.line(x + 1, y, x + 1, y + 5, col('gold', 2)); c.set(x + 2, y, col('gold', 1)); c.set(x + 3, y + 1, col('gold', 1)); }
});

const LENNA_HAIR = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1)];

// Lenna: makes Silver Lanterns by night.
export const lenna = person((c) => {
  c.paint(blob(c, [[10, 42], [10, 23], [18, 8], [32, 3], [46, 8], [54, 23], [54, 42], [44, 48], [20, 48]]), LENNA_HAIR, { round: 7, bias: -0.14, tex: streaks(1.5, 9, 0.2, 4) });
  bust(c, tones('slate', 0, 0, 1, 2)); apron(c, tones('brown', 0, 1, 2, 3), INK(5)); face(c, TAN_SKIN, 'slim');
  eyes(c, TAN_SKIN, BLUE_EYES, true); brows(c, 'soft', col('slate', 0)); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'smile', TAN_SKIN[2]); portraitGlasses(c, 28, col('slate', 1));
  c.paint(blob(c, [[13, 29], [13, 14], [23, 5], [38, 4], [49, 12], [52, 28], [47, 25], [43, 17], [34, 12], [26, 18], [19, 23], [17, 30]]), LENNA_HAIR, { round: 7, tex: streaks(0.8, 8, 0.2, 5) }); sideLocks(c, LENNA_HAIR, 45);
  collar(c, tones('slate', 0, 1, 2));
  // tiny silver lantern held close
  stroke(c, [[49, 48], [53, 44], [57, 48]], col('slate', 1)); c.paint(c.poly([[50, 47], [56, 47], [60, 51], [46, 51]]), IRON_LIT, { round: 2, bias: 0.06 }); c.paint(c.rect(47, 51, 12, 10), [...tones('frost', 0, 1), INK(5)], { round: 3 }); c.fillRect(52, 53, 3, 6, col('gold', 2)); c.fillRect(53, 54, 1, 4, INK(5));
  for (const x of [48, 57]) c.fillRect(x, 51, 1, 10, col('slate', 1)); c.paint(c.rect(46, 61, 14, 3), IRON_LIT, { round: 1.5 });
});

const MAREN_HAIR = tones('brown', 0, 0, 1, 2, 2);

// Maren: tells the sea the news, and keeps a lamp in the window.
export const maren = person((c) => {
  c.paint(blob(c, [[13, 20], [32, 7], [51, 20], [55, 40], [57, 62], [44, 60], [20, 60], [7, 62], [9, 40]]), MAREN_HAIR, { round: 8, tex: streaks(1.5, 9, 0.24, 3) });
  bust(c, tones('purple', 0, 0, 1, 2)); face(c, FAIR_SKIN, 'slim');
  eyes(c, FAIR_SKIN, BLUE_EYES, true); brows(c, 'worried', col('brown', 0)); portraitNose(c, 31, 35, FAIR_SKIN);
  // small, tired smile; eyes a little red
  stroke(c, [[28, 41], [31, 42], [35, 42], [37, 41]], col('red', 0)); c.fillRect(31, 44, 4, 1, FAIR_SKIN[2]); for (const x of [22, 37]) c.line(x, 31, x + 4, 31, col('pink', 1));
  c.paint(blob(c, [[13, 29], [14, 13], [24, 5], [40, 5], [50, 13], [52, 29], [47, 25], [42, 16], [36, 10], [28, 18], [19, 23], [17, 30]]), MAREN_HAIR, { round: 7, bias: 0.04, tex: streaks(1.0, 8, 0.24, 5) }); sideLocks(c, MAREN_HAIR, 56);
  stroke(c, [[21, 12], [27, 8], [33, 7]], col('brown', 3));
  scarf(c, tones('blue', 0, 1, 2, 3)); pendant(c, col('gold', 2));
});

// Nim: already has six shiny things.
export const nim = person((c) => {
  bust(c, GOLD_CLOTH); face(c, DEEP_SKIN, 'child');
  eyes(c, DEEP_SKIN, [col('gold', 0), col('gold', 2)]); brows(c, 'raised', INK(0), 2); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'grin', DEEP_SKIN[2]); c.fillRect(19, 34, 4, 1, DEEP_SKIN[5]); c.fillRect(42, 34, 3, 1, DEEP_SKIN[4]);
  c.paint(c.poly([[13, 30], [9, 23], [3, 19], [10, 15], [8, 6], [18, 8], [21, -1], [29, 5], [36, -1], [41, 6], [51, 1], [51, 11], [60, 13], [55, 21], [52, 30], [48, 23], [43, 25], [40, 19], [34, 24], [30, 18], [24, 24], [21, 20], [17, 25]]), BLACK_HAIR, { round: 7, bias: 0.12, tex: streaks(1.3, 8, 0.24, 5) });
  // necklace of finds: shell, coin, key, button
  stroke(c, [[21, 52], [32, 62], [44, 52]], col('brown', 4));
  c.paint(c.circle(24, 57, 2.6), BRASS, { round: 1.5 }); c.paint(blob(c, [[29, 60], [33, 58], [36, 61], [33, 65], [30, 64]]), tones('pink', 0, 1, 2), { round: 2 }); c.paint(c.circle(41, 57, 2.6), tones('teal', 0, 1, 2), { round: 1.5 }); c.set(41, 57, INK(0));
  // number six, held up to show off
  c.paint(c.circle(56, 45, 4.4), BRASS, { round: 2.5 }); c.paint(c.capsule(56, 51, 57, 66, 3.4, 4), DEEP_SKIN, { round: 3, bias: 0.06 }); c.paint(c.capsule(53, 48, 54, 53, 1.6), DEEP_SKIN, { round: 2, bias: 0.1 }); c.paint(c.capsule(59, 48, 58, 53, 1.6), DEEP_SKIN, { round: 2 });
  c.fillRect(60, 37, 1, 5, INK(5)); c.fillRect(58, 39, 5, 1, INK(5));
});

const POSY_HAIR = tones('red', 0, 1, 1, 2, 3);

// Posy: soup, bed, dry blanket, in that order.
export const posy = person((c) => {
  c.paint(c.circle(20, 7, 7), POSY_HAIR, { round: 5, tex: streaks(0.6, 4, 0.3, 3) }); c.paint(c.circle(45, 7, 7), POSY_HAIR, { round: 5, tex: streaks(2.2, 4, 0.3, 4) });
  bust(c, tones('green', 0, 1, 2, 3)); apron(c, SNOW, col('green', 3)); face(c, FAIR_SKIN, 'round');
  eyes(c, FAIR_SKIN, GREEN_EYES); brows(c, 'cross', col('red', 0)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'grin', FAIR_SKIN[2]); blush(c, 17, 34, 6); blush(c, 42, 34, 6);
  for (const [x, y] of [[20, 32], [23, 33], [28, 33], [37, 33], [41, 33], [44, 32]] as const) c.set(x, y, FAIR_SKIN[2]);
  c.paint(blob(c, [[13, 29], [14, 13], [24, 6], [40, 6], [50, 13], [51, 29], [47, 23], [42, 18], [32, 19], [22, 17], [18, 24]]), POSY_HAIR, { round: 6, tex: streaks(1.2, 7, 0.24, 5) });
  c.paint(blob(c, [[13, 15], [32, 8], [51, 15], [51, 19], [32, 12], [13, 19]]), SNOW, { round: 2 });
  collar(c, tones('green', 0, 1, 2, 3, 4));
  // a wooden spoon as a badge of office
  c.paint(c.capsule(52, 66, 56, 50, 1.3), tones('brown', 2, 3, 4), { round: 1.5 }); c.paint(c.ellipse(57, 45, 3.6, 5, 0.2), tones('brown', 1, 2, 3, 4), { round: 3 });
});

const STIG_HAIR = [col('brown', 1), ...tones('gold', 0, 0, 1, 1)];

// Porter Stig: four thousand and twelve planks, all accounted for.
export const stig = person((c) => {
  bust(c, [col('green', 0), ...tones('teal', 0, 1, 2)]); straps(c, LEATHER, col('gold', 2)); face(c, FAIR_SKIN, 'broad');
  eyes(c, FAIR_SKIN, BLUE_EYES); bigNose(c, FAIR_SKIN); brows(c, 'soft', col('gold', 0), 2); blush(c, 18, 34, 4); blush(c, 43, 34, 4); beard(c, STIG_HAIR, 'full');
  c.paint(c.poly([[13, 29], [13, 15], [18, 6], [28, 1], [40, 2], [49, 8], [52, 17], [51, 29], [48, 21], [42, 15], [36, 17], [28, 14], [20, 17], [17, 23]]), STIG_HAIR, { round: 7, bias: 0.06, tex: streaks(0.6, 7, 0.24, 5) });
  // carpenter's pencil behind the ear, nails in the pocket of the strap
  c.paint(c.capsule(48, 23, 60, 16, 1.5), tones('red', 0, 1, 2, 3), { round: 2 }); c.fillRect(60, 14, 2, 2, col('brown', 5));
  c.paint(c.poly([[2, 57], [25, 63], [24, 68], [0, 68]]), tones('brown', 1, 2, 3, 4), { round: 2, tex: streaks(0.24, 8, 0.3, 4) }); for (const [x, y] of [[5, 61], [20, 65]] as const) c.fillRect(x, y, 2, 1, INK(4));
});

const TOVE_HAIR = tones('brown', 1, 2, 3, 3, 4);

// Tove: keeps the fire for anybody with wet boots.
export const tove = person((c) => {
  curls(c, TOVE_HAIR, [[11, 34, 5], [10, 25, 6], [14, 15, 7], [53, 34, 5], [54, 25, 6], [50, 15, 7], [23, 7, 7], [41, 7, 7], [32, 6, 7]]);
  bust(c, tones('green', 0, 0, 1, 2)); lapels(c, tones('green', 0, 1, 2, 3)); face(c, FAIR_SKIN, 'round');
  eyes(c, FAIR_SKIN, GREEN_EYES); c.fillRect(21, 26, 7, 6, FAIR_SKIN[4]); portraitWink(c, 21, 28, FAIR_SKIN); brows(c, 'soft', col('brown', 1), 2); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'smile', FAIR_SKIN[2]); blush(c, 18, 34, 5); blush(c, 42, 34, 5);
  curls(c, TOVE_HAIR, [[32, 10, 6], [18, 19, 4.6], [46, 19, 4.6], [23, 14, 5.4], [41, 14, 5.4], [29, 13, 4.6], [36, 14, 4.6]]);
  scarf(c, tones('red', 0, 1, 2, 3)); for (const x of [20, 28, 37, 45]) c.fillRect(x, 53, 2, 4, INK(5));
  // tin mug of something hot
  c.paint(c.rect(45, 54, 13, 12), IRON_LIT, { round: 4 }); c.fillRect(46, 54, 11, 2, col('brown', 2)); stroke(c, [[58, 57], [62, 59], [58, 63]], col('slate', 2));
  stroke(c, [[49, 51], [47, 47], [50, 43]], INK(5)); stroke(c, [[54, 51], [56, 47], [53, 44]], INK(4));
});

