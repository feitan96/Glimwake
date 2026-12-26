// Portraits for Cindermouth and the mine above it.
import { col, INK, type Pt } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tint, tones } from '../detail';
import { blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, goggles, portraitGlasses, portraitNose, TAN_SKIN } from './face';
import { apron, beanie, beard, bigNose, brows, collar, curls, eyes, face, happyEyes, lapels, minerHelmet, mouth, pendant, person, scarf, sideLocks, straps, wrinkles } from './portraitKit';

const LEATHER = tones('brown', 0, 1, 2, 3);
const GOLD_CLOTH = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];
const BLACK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(3), INK(4)];
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];

// Hettie: there is always a pot on.
export const hettie = person((c) => {
  c.paint(c.circle(33, 5, 8), BLACK_HAIR, { round: 6, bias: 0.06, tex: streaks(0.6, 5, 0.3, 3) });
  bust(c, GOLD_CLOTH); apron(c, SNOW, col('red', 2)); face(c, DEEP_SKIN, 'round');
  eyes(c, DEEP_SKIN, BROWN_EYES); brows(c, 'soft', INK(0), 2); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'grin', DEEP_SKIN[2]); c.fillRect(18, 33, 5, 1, DEEP_SKIN[5]); c.fillRect(42, 33, 4, 1, DEEP_SKIN[4]);
  c.paint(blob(c, [[13, 26], [14, 13], [24, 6], [40, 6], [50, 13], [51, 26], [46, 22], [32, 17], [18, 22]]), BLACK_HAIR, { round: 6, bias: 0.06 });
  // red headscarf, knotted on top
  const cloth = blob(c, [[13, 19], [16, 10], [32, 5], [48, 10], [51, 19], [46, 17], [32, 13], [18, 17]]);
  c.paint(cloth, tones('red', 0, 1, 2, 3), { round: 4 }); for (const [x, y] of [[19, 13], [25, 10], [32, 9], [39, 10], [45, 13]] as const) c.fillRect(x, y, 2, 2, col('gold', 2));
  for (const p of [[[32, 8], [24, 3], [26, 0], [32, 4]], [[33, 8], [41, 3], [39, 0], [33, 4]]] as Pt[][]) c.paint(blob(c, p), tones('red', 0, 1, 2, 3), { round: 2 });
  for (const x of [14, 50]) c.paint(c.circle(x, 37, 2.2), BRASS, { round: 1.5 });
  collar(c, tones('red', 0, 1, 2, 3));
});

const MARL_HAIR = tones('slate', 0, 0, 1, 1, 2);

// Marl: counts the stock when sleep will not come.
export const marl = person((c) => {
  c.paint(blob(c, [[10, 43], [10, 23], [18, 8], [32, 3], [46, 8], [54, 23], [54, 43], [44, 49], [20, 49]]), MARL_HAIR, { round: 7, bias: -0.1, tex: streaks(1.5, 9, 0.2, 4) });
  bust(c, tones('brown', 0, 1, 2, 3)); face(c, FAIR_SKIN, 'slim');
  eyes(c, FAIR_SKIN, [col('slate', 0), col('slate', 2)], true); for (const x of [22, 37]) { c.line(x, 31, x + 4, 31, col('purple', 3)); c.line(x + 1, 32, x + 3, 32, FAIR_SKIN[2]); }
  brows(c, 'worried', col('slate', 0)); portraitNose(c, 31, 36, FAIR_SKIN); mouth(c, 'flat', FAIR_SKIN[2]); portraitGlasses(c, 28, INK(1));
  c.paint(blob(c, [[13, 27], [14, 13], [24, 5], [40, 5], [50, 13], [51, 27], [46, 21], [32, 20], [18, 21]]), MARL_HAIR, { round: 7, tex: streaks(1.4, 6, 0.2, 5) }); sideLocks(c, MARL_HAIR, 46);
  // clerk's green eyeshade
  c.paint(blob(c, [[12, 13], [32, 9], [52, 13], [52, 16], [32, 13], [12, 16]]), LEATHER, { round: 2 }); c.paint(blob(c, [[13, 16], [32, 13], [51, 16], [54, 21], [32, 19], [10, 21]]), tones('green', 1, 2, 3, 4), { round: 3 });
  collar(c, SNOW); c.paint(c.poly([[27, 57], [37, 57], [35, 62], [37, 67], [27, 67], [29, 62]]), tones('gold', 0, 1, 2), { round: 2 }); c.fillRect(31, 60, 3, 3, col('gold', 0));
});

const ASH_HAIR = [INK(2), INK(3), INK(4), INK(4), INK(5)];

// Grandma Ash: remembers when the mountain snored louder.
export const ash = person((c) => {
  c.paint(blob(c, [[13, 20], [32, 7], [51, 20], [55, 40], [56, 62], [44, 60], [20, 60], [8, 62], [9, 40]]), ASH_HAIR, { round: 8, bias: -0.1, tex: streaks(1.5, 9, 0.24, 3) });
  bust(c, tones('red', 0, 0, 1, 2)); face(c, TAN_SKIN, 'round'); wrinkles(c, TAN_SKIN);
  happyEyes(c); brows(c, 'soft', INK(3), 2); bigNose(c, TAN_SKIN); blush(c, 18, 35, 4); blush(c, 43, 35, 4); mouth(c, 'smile', TAN_SKIN[2]);
  c.paint(blob(c, [[13, 28], [14, 13], [24, 5], [40, 5], [50, 13], [52, 28], [47, 24], [42, 14], [33, 9], [24, 14], [18, 24]]), ASH_HAIR, { round: 7, tex: streaks(1.0, 8, 0.24, 5) }); stroke(c, [[33, 5], [33, 8]], INK(2));
  sideLocks(c, ASH_HAIR, 56); for (const x of [10, 47]) c.paint(c.rect(x, 48, 8, 3), tones('red', 0, 1, 2), { round: 1.5 });
  scarf(c, GOLD_CLOTH); for (const x of [21, 28, 36, 43]) c.fillRect(x, 54, 2, 2, col('red', 1));
});

const FLINT_HAIR = tones('red', 0, 0, 1, 2, 3);

// Flint: apprentice who finally gets to SWING it.
export const flint = person((c) => {
  bust(c, [INK(0), INK(1), INK(2), INK(3)]); apron(c, tones('brown', 0, 1, 2, 3, 4), col('gold', 2)); face(c, BROWN_SKIN, 'child');
  eyes(c, BROWN_SKIN, [col('gold', 0), col('gold', 1)]); brows(c, 'raised', col('red', 0), 2); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'laugh', BROWN_SKIN[2]); blush(c, 18, 34, 4); blush(c, 42, 34, 4);
  // soot
  tint(c, c.ellipse(22, 37, 3, 1.4, -0.4), -2); tint(c, c.ellipse(43, 38, 2.4, 1.2, 0.5), -2); c.fillRect(29, 35, 2, 1, INK(1));
  c.paint(c.poly([[13, 30], [9, 21], [4, 15], [11, 13], [10, 4], [19, 7], [23, -1], [30, 5], [37, -1], [41, 6], [51, 2], [50, 11], [58, 13], [54, 20], [52, 30], [47, 24], [18, 24]]), FLINT_HAIR, { round: 7, bias: 0.04, tex: streaks(1.3, 8, 0.24, 5) });
  c.paint(blob(c, [[13, 17], [32, 14], [51, 17], [52, 22], [32, 19], [12, 22]]), LEATHER, { round: 2 }); goggles(c, [25, 40], 16, 6.6); for (const x of [22, 37]) c.fillRect(x, 13, 2, 2, INK(5));
});

// Guildhand Rusk: nothing leaves the yard without a stamp.
export const guildhand = person((c) => {
  bust(c, GOLD_CLOTH); lapels(c, [col('brown', 1), ...tones('gold', 0, 1, 2)]); face(c, DEEP_SKIN, 'broad');
  c.paint(c.poly([[15, 18], [49, 18], [49, 29], [47, 28], [46, 22], [18, 22], [17, 28], [15, 29]]), BLACK_HAIR, { round: 2 });
  eyes(c, DEEP_SKIN, BROWN_EYES, true); brows(c, 'cross', INK(0), 2); bigNose(c, DEEP_SKIN); mouth(c, 'flat', DEEP_SKIN[2]);
  c.paint(blob(c, [[32, 37], [25, 38], [23, 41], [32, 40], [41, 41], [40, 38]]), BLACK_HAIR, { round: 2, bias: 0.1 });
  // guild cap with a hammer badge
  c.paint(blob(c, [[12, 15], [16, 5], [32, 0], [48, 5], [52, 15], [32, 17]]), GOLD_CLOTH, { round: 8, bias: 0.06 }); c.paint(blob(c, [[14, 14], [32, 12], [50, 14], [50, 19], [32, 17], [14, 19]]), LEATHER, { round: 2 });
  c.paint(blob(c, [[13, 20], [32, 16], [51, 20], [44, 23], [32, 21], [20, 23]]), LEATHER, { round: 2, bias: 0.08 });
  c.paint(c.circle(32.5, 8, 4.6), LEATHER, { round: 2 }); c.fillRect(30, 6, 6, 2, INK(5)); c.fillRect(32, 8, 2, 4, col('gold', 2));
  collar(c, SNOW); c.paint(c.capsule(48, 24, 57, 19, 1.3), tones('red', 0, 1, 2), { round: 1.5 });
});

const COLE_HAIR = tones('brown', 0, 1, 2, 2, 3);

// Courier Cole: will deliver anything, after one bowl of stew.
export const cole = person((c) => {
  curls(c, COLE_HAIR, [[12, 24, 5], [52, 24, 5], [15, 15, 7], [49, 15, 7], [24, 7, 7], [40, 7, 7], [32, 5, 7]]);
  bust(c, tones('slate', 0, 0, 1, 2)); face(c, FAIR_SKIN, 'slim');
  eyes(c, FAIR_SKIN, [col('green', 1), col('green', 3)]); brows(c, 'worried', col('brown', 1), 2); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'wry', FAIR_SKIN[2]); blush(c, 19, 34, 4); blush(c, 41, 34, 4);
  curls(c, COLE_HAIR, [[32, 9, 6], [24, 10, 5], [40, 10, 5], [18, 18, 4.6], [46, 18, 4.6], [24, 15, 5], [40, 15, 5], [30, 13, 5], [36, 14, 5], [27, 19, 3]]);
  scarf(c, tones('red', 0, 1, 2, 3));
  // satchel strap and a letter that must not be late
  c.paint(c.poly([[46, 50], [53, 53], [38, 68], [28, 68]]), [col('brown', 1), ...tones('gold', 0, 1, 2)], { round: 2 });
  c.paint(c.poly([[5, 52], [22, 55], [20, 67], [3, 64]]), SNOW, { round: 1.5 }); c.line(6, 54, 13, 60, INK(2)); c.line(13, 60, 21, 57, INK(2)); c.paint(c.circle(13, 60, 2.2), tones('red', 0, 1, 2), { round: 1.5 });
});

// Old Bram: fishes in lava, needs spare rods.
export const bram = person((c) => {
  bust(c, tones('teal', 0, 0, 1, 2)); lapels(c, [col('green', 0), ...tones('teal', 0, 1, 2)]); face(c, BROWN_SKIN, 'broad'); wrinkles(c, BROWN_SKIN);
  eyes(c, BROWN_SKIN, [col('teal', 0), col('teal', 2)], true);
  // one eye always squinting at the float
  c.fillRect(36, 26, 8, 6, BROWN_SKIN[3]); happyEyes(c, [36]); c.line(37, 33, 41, 33, BROWN_SKIN[1]);
  bigNose(c, BROWN_SKIN); brows(c, 'soft', INK(4), 2); beard(c, [INK(2), INK(3), INK(4), INK(4), INK(5)], 'full');
  // singed end of the beard
  tint(c, c.ellipse(32, 57, 8, 3.4), -2);
  beanie(c, [INK(0), INK(1), INK(2), INK(2), INK(3)]); c.paint(c.poly([[39, 5], [45, 6], [44, 11], [38, 10]]), tones('red', 0, 1, 2), { round: 1.5 }); for (const [x, y] of [[38, 5], [45, 7], [43, 11]] as const) c.set(x, y, col('gold', 2));
  c.paint(c.capsule(38, 45, 50, 49, 1.3), LEATHER, { round: 1.5 }); c.paint(blob(c, [[48, 43], [56, 43], [55, 51], [49, 51]]), LEATHER, { round: 2.5, bias: 0.06 }); c.fillRect(49, 43, 6, 1, col('red', 3));
  stroke(c, [[52, 40], [50, 36], [54, 32], [52, 27]], INK(4));
});

// Foreman Odda: camp rule one is sit down. There is no rule two.
export const odda = person((c) => {
  c.paint(c.curve([47, 24], [59, 32], [54, 58], 5.6, 2.4), GREY_HAIR, { round: 5, tex: streaks(1.3, 8, 0.36, 3) });
  bust(c, tones('brown', 0, 1, 2, 3)); straps(c, LEATHER, col('gold', 2)); face(c, BROWN_SKIN, 'round');
  c.paint(c.poly([[14, 17], [50, 17], [50, 30], [47, 27], [45, 22], [19, 22], [18, 28], [15, 32]]), GREY_HAIR, { round: 3, tex: streaks(0.6, 6, 0.24, 4) });
  eyes(c, BROWN_SKIN, BROWN_EYES, true); brows(c, 'cross', INK(1), 2); portraitNose(c, 31, 35, BROWN_SKIN); mouth(c, 'wry', BROWN_SKIN[2]);
  c.line(41, 33, 44, 37, BROWN_SKIN[5]); c.line(19, 32, 18, 34, BROWN_SKIN[2]); c.line(24, 36, 23, 40, BROWN_SKIN[2]);
  minerHelmet(c, GOLD_CLOTH); c.paint(c.rect(17, 17, 8, 2), SNOW, { round: 1 });
  scarf(c, tones('red', 0, 1, 2, 3)); pendant(c, col('red', 3));
});
