import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, streaks, stroke, tones } from '../detail';
import { battleEyes, blush, FAIR_SKIN, portraitEye, portraitHead, portraitNose } from './face';
import type { PersonArt } from './types';

const SKIN = FAIR_SKIN;
const HAIR = tones('red', 0, 1, 1, 2, 2, 3);
const JACKET = tones('red', 0, 1, 2, 3, 3, 4);
const SCARF = tones('green', 0, 1, 2, 3, 4);
const TROUSERS = tones('brown', 0, 1, 2, 2, 3);
const BOOTS = tones('brown', 0, 0, 1, 2, 3);

// Tamsin: loud, competitive rival with a home-knitted scarf.
export const tamsin: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // ponytail and scarf end flying behind
    c.paint(c.curve([38, 7 + b], [57, 3 + b], [55, 25 + b * 2], 5, 1.5), HAIR, { round: 4, tex: streaks(1.1, 6, 0.36, 3) });
    const tail = blob(c, [[39, 23 + b], [48, 26 + b], [57, 24 - b], [61, 28 - b], [56, 32 - b], [47, 32 + b], [39, 29 + b]]);
    c.paint(tail, SCARF, { round: 4 });
    for (const x of [45, 50, 55]) stroke(c, [[x, 23], [x - 1, 34]], col('gold', 1), tail);
    // legs, one foot forward
    c.paint(blob(c, [[32, 41], [42, 41], [44, 49], [43, 57], [36, 57], [34, 49]]), TROUSERS, { round: 5, bias: -0.14 });
    c.paint(blob(c, [[22, 41], [34, 41], [31, 50], [27, 57], [20, 57], [21, 49]]), TROUSERS, { round: 5, bias: 0.08 });
    c.paint(blob(c, [[35, 53], [44, 53], [45, 59], [44, 62], [32, 62], [32, 59]]), BOOTS, { round: 3 });
    c.paint(blob(c, [[19, 53], [28, 53], [29, 59], [28, 62], [14, 62], [14, 59]]), BOOTS, { round: 3, bias: 0.08 });
    for (const x of [19, 35]) { stroke(c, [[x, 54], [x + 9, 54]], col('brown', 4)); c.line(x + 1, 57, x + 4, 57, col('gold', 1)); }
    // far arm, fist on the hip
    c.paint(blob(c, [[39, 26 + b], [44, 27 + b], [51, 34 + b], [50, 38 + b], [43, 41 + b], [41, 38 + b], [44, 35 + b], [39, 32 + b]]), JACKET, { round: 4, bias: -0.14 });
    c.paint(c.circle(41.5, 40 + b, 2.8), SKIN, { round: 3, bias: -0.1 });
    // jacket, open over a pale shirt
    const coat = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 35 + b], [43, 44], [34, 46], [21, 44], [22, 35 + b]]);
    c.paint(coat, JACKET, { round: 7 });
    c.paint(Canvas.inter(c.poly([[25, 26 + b], [31, 26 + b], [30, 43], [25, 43]]), coat), tones('brown', 3, 4, 5, 5), { round: 3, line: false });
    stroke(c, [[25, 28 + b], [24, 36 + b], [24, 44]], col('red', 0), coat); stroke(c, [[32, 28 + b], [31, 36 + b], [31, 45]], col('red', 0), coat);
    c.paint(c.rect(34, 35 + b, 6, 5), JACKET, { round: 2, bias: -0.1 });
    c.paint(c.rect(22, 41, 21, 3), tones('brown', 0, 1, 1), { round: 2 }); c.paint(c.rect(26, 40, 4, 5), BRASS, { round: 2 });
    // near arm lifting a lantern
    c.paint(blob(c, [[20, 26 + b], [25, 26 + b], [26, 31 + b], [20, 38 + b], [14, 37 + b], [10, 30 + b], [14, 28 + b], [17, 31 + b]]), JACKET, { round: 4, bias: 0.12 });
    c.paint(blob(c, [[9, 28 + b], [15, 27 + b], [16, 30 + b], [10, 32 + b]]), tones('red', 0, 1, 2), { round: 2 });
    c.paint(c.circle(11, 25 + b, 3.2), SKIN, { round: 3, bias: 0.05 });
    stroke(c, [[5, 32 + b], [7, 27 + b], [10, 25 + b], [12, 29 + b], [12, 32 + b]], col('slate', 1));
    c.paint(c.poly([[5, 31 + b], [12, 31 + b], [15, 35 + b], [2, 35 + b]]), BRASS, { round: 2 });
    c.paint(c.rect(3, 35 + b, 11, 9), t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 2, 2), { round: 3 });
    c.fillRect(7, 37 + b, 3, 5, INK(5)); c.fillRect(4, 35 + b, 1, 9, col('brown', 1)); c.fillRect(12, 35 + b, 1, 9, col('brown', 1));
    c.paint(c.rect(2, 44 + b, 13, 2), BRASS, { round: 1 });
    // head, tipped up in a challenge
    c.paint(blob(c, [[20, 13 + b], [22, 6 + b], [30, 3 + b], [38, 6 + b], [40, 13 + b], [37, 20 + b], [30, 24 + b], [23, 21 + b], [20, 17 + b]]), SKIN.slice(1), { round: 5, grad: 0.16, bias: 0.12 });
    c.paint(blob(c, [[36, 13 + b], [39, 12 + b], [39, 17 + b], [36, 18 + b]]), SKIN, { round: 2, bias: -0.06 });
    // hair: swept crown, jagged fringe, lock by the ear
    c.paint(c.poly([[18, 13 + b], [19, 5 + b], [25, 0 + b], [34, 0 + b], [41, 4 + b], [42, 12 + b], [39, 18 + b], [38, 12 + b], [35, 14 + b], [34, 9 + b], [30, 12 + b], [28, 8 + b], [24, 12 + b], [23, 8 + b], [20, 12 + b]]), HAIR, { round: 6, bias: 0.06, tex: streaks(0.7, 5, 0.3, 4) });
    c.paint(c.circle(40, 7 + b, 2.6), SCARF, { round: 2 });
    battleEyes(c, [22, 14 + b], [29, 14 + b], col('green', 2));
    c.line(21, 12 + b, 23, 13 + b, col('red', 0)); c.line(29, 13 + b, 32, 11 + b, col('red', 0));
    c.set(25, 17 + b, SKIN[2]); c.set(24, 18 + b, SKIN[2]);
    c.line(23, 19 + b, 28, 19 + b, INK(5)); c.set(29, 18 + b, col('red', 0)); c.line(24, 20 + b, 28, 20 + b, col('red', 1));
    c.fillRect(32, 18 + b, 3, 1, col('pink', 2));
    // scarf wound twice
    c.paint(blob(c, [[20, 23 + b], [29, 25 + b], [39, 21 + b], [41, 26 + b], [31, 31 + b], [21, 28 + b]]), SCARF, { round: 3 });
    stroke(c, [[21, 26 + b], [30, 28 + b], [40, 24 + b]], col('green', 1)); for (const x of [24, 30, 36]) c.line(x, 24 + b, x + 1, 27 + b, col('gold', 1));
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    // ponytail behind the shoulder
    c.paint(c.curve([46, 13], [66, 14], [55, 50], 9, 3), HAIR, { round: 7, tex: streaks(1.3, 9, 0.36, 3) });
    // jacket
    const body = blob(c, [[0, 68], [3, 57], [13, 51], [24, 48], [42, 48], [53, 51], [61, 57], [64, 68]]);
    c.paint(body, JACKET, { round: 8, grad: 0.3 });
    stroke(c, [[12, 57], [14, 61], [13, 66]], col('red', 1), body); stroke(c, [[51, 57], [50, 61], [52, 66]], col('red', 1), body);
    portraitHead(c, SKIN, [[17, 24], [19, 13], [31, 6], [44, 12], [48, 24], [46, 35], [40, 43], [32, 48], [25, 44], [18, 35]], [[26, 40], [40, 40], [42, 54], [24, 54]]);
    // ear with a brass stud
    c.paint(blob(c, [[46, 25], [50, 24], [50, 31], [46, 34]]), SKIN, { round: 3, bias: -0.06 }); stroke(c, [[48, 26], [48, 30]], SKIN[1]); c.fillRect(48, 34, 2, 2, col('gold', 2));
    portraitEye(c, 21, 25, { skin: SKIN, iris: [col('green', 2), col('green', 4)] });
    portraitEye(c, 36, 25, { skin: SKIN, iris: [col('green', 2), col('green', 4)] });
    // brows: one cocked
    stroke(c, [[20, 22], [24, 21], [28, 23]], col('red', 1)); stroke(c, [[20, 21], [24, 20], [28, 22]], col('red', 1));
    stroke(c, [[35, 21], [40, 18], [44, 20]], col('red', 1)); stroke(c, [[35, 22], [40, 19], [44, 21]], col('red', 1));
    portraitNose(c, 31, 34, SKIN);
    blush(c, 20, 33, 5); blush(c, 40, 33, 5);
    for (const [x, y] of [[21, 32], [24, 32], [27, 34], [37, 34], [40, 32], [43, 32]] as const) c.set(x, y, SKIN[2]);
    // open, lopsided grin
    c.flat(blob(c, [[25, 38], [32, 39], [41, 36], [39, 41], [33, 44], [28, 42]]), col('red', 0));
    c.flat(c.poly([[26, 38], [32, 40], [40, 37], [39, 39], [32, 42], [27, 40]]), INK(5));
    c.fillRect(31, 42, 4, 1, col('pink', 1));
    // fringe and side locks
    c.paint(c.poly([[14, 34], [12, 20], [17, 9], [27, 2], [39, 2], [48, 8], [52, 19], [51, 28], [47, 25], [45, 17], [42, 23], [38, 13], [34, 21], [30, 13], [25, 22], [23, 15], [19, 23], [18, 35], [16, 39]]), HAIR, { round: 9, bias: 0.06, tex: streaks(1.0, 9, 0.3, 5) });
    for (const p of [[[36, 4], [40, 10], [42, 20]], [[28, 4], [28, 11], [25, 19]], [[21, 8], [18, 15], [17, 28]]] as Pt[][]) stroke(c, p, col('red', 0));
    stroke(c, [[20, 9], [26, 5], [33, 5]], col('red', 4)); stroke(c, [[42, 7], [46, 12], [47, 17]], col('red', 3));
    // hair tie, scarf
    c.paint(c.ellipse(50, 13, 2.6, 4), SCARF, { round: 2 });
    const scarf = blob(c, [[13, 50], [23, 47], [32, 51], [42, 46], [52, 49], [52, 56], [43, 61], [32, 63], [21, 61], [13, 56]]);
    c.paint(scarf, SCARF, { round: 6, tex: streaks(1.5, 2, 0.2, 8, 2) });
    for (const x of [18, 28, 39, 48]) { stroke(c, [[x, 47], [x + 1, 54], [x - 1, 63]], col('gold', 1), scarf); stroke(c, [[x + 1, 47], [x + 2, 54], [x, 63]], col('gold', 0), scarf); }
    stroke(c, [[14, 54], [24, 56], [34, 57], [50, 51]], col('green', 1), scarf);
    c.outline({ lit: false });
    return c;
  },
};
