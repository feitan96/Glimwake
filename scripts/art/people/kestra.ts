import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, hipArm, legs } from './body';
import { battleEyes, BROWN_SKIN, bust, goggles, portraitNose } from './face';
import { brows, eyes, face, mouth, scarf } from './portraitKit';
import type { PersonArt } from './types';

const SKIN = BROWN_SKIN;
const HAIR = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];
const JACKET = tones('brown', 0, 1, 2, 3, 4);
const FLEECE = [INK(3), INK(4), INK(4), INK(5), INK(5)];
const SCARF = tones('red', 0, 1, 2, 3, 4);
const TROUSERS = tones('slate', 0, 0, 1, 2);
const BOOTS = [INK(0), INK(0), INK(1), INK(2), INK(3)];
const KITE: Array<[number, number[]]> = [[0, tones('red', 1, 2, 3, 4)], [1, tones('gold', 0, 1, 2)], [2, tones('teal', 0, 1, 2)], [3, tones('red', 0, 1, 2, 3)]];

// Warden Kestra: flies kites as big as houses, and laughs while she falls.
export const kestra: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // the kite on her back, bigger than she is
    const mid: Pt = [40, 22 + b];
    const tips: Pt[] = [[34, -3 + b], [62, 15 + b], [48, 50 + b], [16, 27 + b]];
    for (const [i, ids] of KITE) c.paint(c.poly([mid, tips[i], tips[(i + 1) % 4]]), ids, { round: 3, tex: streaks(i + 0.6, 7, 0.12, i) });
    for (const p of tips) c.line(mid[0], mid[1], p[0], p[1], col('brown', 1));
    c.fillRect(52, 21 + b, 5, 4, col('blue', 3)); c.fillRect(53, 22 + b, 3, 2, col('blue', 4)); // a patch
    // scarf tails and hair, blown back by a wind of her own
    const lift = t ? -3 : 0;
    c.paint(blob(c, [[36, 23 + b], [46, 22 + b], [55, 25 + lift], [63, 22 + lift], [62, 28 + lift], [53, 31 + lift], [44, 28 + b]]), SCARF, { round: 3, tex: streaks(0.2, 6, 0.3, 2) });
    c.paint(c.curve([37, 7 + b], [50, 2 + b], [60, 10 + lift], 5, 1.4), HAIR, { round: 4, tex: streaks(0.3, 7, 0.36, 3) });
    legs(c, TROUSERS, BOOTS);
    hipArm(c, JACKET, BOOTS, b);
    // flying jacket with a fleece hem
    const jacket = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 35 + b], [44, 43], [34, 45], [20, 43], [22, 35 + b]]);
    c.paint(jacket, JACKET, { round: 7 });
    stroke(c, [[30, 26 + b], [28, 35 + b], [29, 43]], col('brown', 0), jacket); for (const y of [30, 34, 38]) c.set(28, y + b, col('gold', 2));
    for (const [x, y] of [[21, 44], [25, 45], [29, 45], [33, 45], [37, 45], [42, 44]] as const) c.paint(c.circle(x, y, 2.3), FLEECE, { round: 2 });
    c.paint(blob(c, [[35, 28 + b], [40, 28 + b], [40, 32 + b], [35, 32 + b]]), BRASS, { round: 1.5 }); // six small wins on one badge
    stroke(c, [[39, 25 + b], [32, 33 + b], [22, 40 + b]], col('ink', 1), jacket);
    head(c, SKIN, b);
    battleEyes(c, [22, 13 + b], [29, 13 + b], col('gold', 1));
    // a grin with every tooth in it
    c.fillRect(22, 18 + b, 8, 3, INK(0)); c.fillRect(23, 18 + b, 6, 1, INK(5)); c.fillRect(24, 20 + b, 4, 1, col('red', 1)); c.fillRect(30, 15 + b, 3, 1, col('tan', 4));
    c.paint(blob(c, [[19, 12 + b], [20, 5 + b], [27, 0 + b], [36, 1 + b], [41, 8 + b], [40, 15 + b], [37, 9 + b], [30, 7 + b], [23, 9 + b]]), HAIR, { round: 5, tex: streaks(0.5, 6, 0.32, 4) });
    for (const [x, y] of [[21, 0], [27, -3]] as const) c.paint(blob(c, [[x + 1, 6 + b], [x, y + b], [x + 6, 3 + b]]), HAIR, { round: 2 });
    for (const x of [23, 31]) { c.paint(c.circle(x, 6 + b, 3.6), BRASS, { round: 1.5 }); c.flat(c.circle(x, 6 + b, 2.2), col('blue', 4)); c.set(x - 1, 5 + b, INK(5)); }
    c.paint(blob(c, [[22, 23 + b], [31, 25 + b], [40, 22 + b], [41, 27 + b], [31, 30 + b], [22, 28 + b]]), SCARF, { round: 3 });
    // near arm flung up, the kite string in her fist
    c.line(9, 12 + b, 0, 1, INK(5)); c.line(10, 16 + b, 17, 27 + b, INK(5));
    arm(c, JACKET, BOOTS, [[23, 29 + b], [13, 27 + b], [9, 16 + b]], { r: 4.4 });
    c.paint(c.capsule(8, 19 + b, 13, 18 + b, 2.2), FLEECE, { round: 2 });
    c.paint(c.circle(9, 14 + b, 3.6), BOOTS, { round: 2 });
    c.outline({ lit: false });
    return c;
  },
  portrait() {
    const c = new Canvas(64, 64);
    // kite edge behind the shoulder
    c.paint(c.poly([[44, 64], [64, 14], [64, 64]]), tones('gold', 0, 1, 2), { round: 3 }); c.paint(c.poly([[0, 24], [16, 64], [0, 64]]), tones('red', 1, 2, 3), { round: 3 });
    c.paint(c.curve([46, 12], [62, 8], [62, 34], 7, 2.4), HAIR, { round: 5, tex: streaks(0.8, 8, 0.3, 3) });
    bust(c, JACKET);
    for (const [x, y] of [[10, 56], [15, 52], [21, 50], [43, 50], [49, 52], [54, 56]] as const) c.paint(c.circle(x, y, 4.6), FLEECE, { round: 3, tex: streaks(x, 3, 0.3, y) });
    face(c, SKIN, 'slim');
    eyes(c, SKIN, [col('gold', 0), col('gold', 2)]); brows(c, 'raised', col('slate', 1), 2); portraitNose(c, 31, 35, SKIN); mouth(c, 'smile', SKIN[2]);
    c.line(43, 31, 47, 36, col('tan', 4)); c.line(44, 31, 48, 36, col('tan', 1)); // the scar from the fall
    c.paint(blob(c, [[12, 28], [12, 13], [21, 3], [38, 1], [51, 11], [52, 28], [47, 21], [39, 17], [26, 17], [18, 21]]), HAIR, { round: 6, tex: streaks(0.6, 8, 0.28, 5) });
    for (const [x, y] of [[17, -1], [27, -4], [38, -3]] as const) c.paint(blob(c, [[x - 2, 10], [x, y], [x + 8, 7]]), HAIR, { round: 3 });
    goggles(c, [23, 41], 11, 6);
    scarf(c, SCARF);
    c.paint(blob(c, [[38, 56], [47, 55], [51, 66], [40, 66]]), SCARF, { round: 3 }); c.fillRect(41, 61, 8, 1, SNOW[SNOW.length - 1]);
    c.outline({ lit: false });
    return c;
  },
};
