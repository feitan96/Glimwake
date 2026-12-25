import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, streaks, stroke, tones } from '../detail';
import { battleEyes, DEEP_SKIN, portraitEye, portraitHead, portraitNose } from './face';
import type { PersonArt } from './types';

const SKIN = DEEP_SKIN;
const HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];
const COAT = [col('green', 0), ...tones('teal', 0, 0, 1, 1, 2)];
const HAT = tones('red', 0, 0, 1, 1, 2);
const SASH = [col('brown', 1), ...tones('gold', 0, 1, 2, 2)];
const PLUME = [INK(3), INK(4), INK(4), INK(5), INK(5)];

// Warden Ysolde: merchant queen of the Drowned Market.
export const ysolde: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // long hair behind the shoulders
    c.paint(blob(c, [[25, 10 + b], [40, 9 + b], [45, 18 + b], [47, 30 + b], [44, 36 + b], [36, 33 + b], [26, 26 + b]]), HAIR, { round: 6, tex: streaks(1.4, 7, 0.4, 3) });
    // boots under the coat hem
    c.paint(blob(c, [[36, 54], [44, 54], [45, 60], [44, 62], [32, 62], [33, 59]]), SASH, { round: 3, bias: -0.2 });
    c.paint(blob(c, [[22, 54], [29, 54], [30, 60], [29, 62], [16, 62], [17, 59]]), SASH, { round: 3, bias: -0.08 });
    // far arm, ledger under the elbow
    c.paint(c.poly([[43, 31 + b], [55, 29 + b], [57, 42 + b], [45, 44 + b]]), tones('purple', 0, 1, 2, 3), { round: 2 });
    c.line(46, 43 + b, 56, 41 + b, INK(5)); c.fillRect(49, 34 + b, 4, 3, col('gold', 1));
    c.paint(blob(c, [[39, 25 + b], [45, 26 + b], [51, 33 + b], [51, 39 + b], [44, 40 + b], [41, 34 + b]]), COAT, { round: 4, bias: -0.12 });
    c.paint(blob(c, [[43, 38 + b], [50, 37 + b], [51, 41 + b], [44, 42 + b]]), BRASS, { round: 2 });
    // greatcoat, flaring to a gilded hem
    const coat = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [43, 27 + b], [41, 36 + b], [46, 47], [50, 58], [40, 59], [31, 56], [22, 59], [13, 58], [18, 46], [22, 36 + b]]);
    c.paint(coat, COAT, { round: 8, tex: streaks(1.5, 9, 0.12, 5) });
    stroke(c, [[13, 56], [22, 57], [31, 54], [40, 57], [50, 56]], col('gold', 1), coat); stroke(c, [[13, 57], [22, 58], [31, 55], [40, 58], [50, 57]], col('gold', 0), coat);
    for (const p of [[[21, 43], [19, 49], [19, 55]], [[37, 43], [40, 49], [42, 56]]] as Pt[][]) stroke(c, p, col('green', 0), coat);
    // shirt front, lapels and buttons
    c.paint(c.poly([[25, 24 + b], [32, 24 + b], [29, 35 + b]]), PLUME, { round: 3 });
    stroke(c, [[23, 26 + b], [26, 32 + b], [29, 37 + b]], col('gold', 1)); stroke(c, [[34, 25 + b], [32, 32 + b], [29, 37 + b]], col('gold', 1));
    stroke(c, [[29, 44], [28, 50], [28, 55]], col('green', 0)); for (const y of [46, 50]) { c.fillRect(25, y, 2, 2, col('gold', 2)); c.fillRect(31, y, 2, 2, col('gold', 2)); }
    // sash with a hanging end and a purse
    c.paint(blob(c, [[21, 37 + b], [31, 39 + b], [42, 36 + b], [43, 41 + b], [31, 44 + b], [20, 42 + b]]), SASH, { round: 3 });
    c.paint(blob(c, [[36, 41 + b], [41, 40 + b], [42, 47 + b], [40, 52 + b], [36, 50 + b]]), SASH, { round: 2.5, bias: -0.1 });
    c.paint(c.circle(22, 45 + b, 3.4), tones('brown', 1, 2, 3, 4), { round: 3 }); c.line(20, 43 + b, 24, 43 + b, col('gold', 2));
    // near arm held out, flicking a coin
    c.paint(blob(c, [[20, 26 + b], [26, 26 + b], [26, 33 + b], [19, 38 + b], [11, 35 + b], [12, 30 + b], [18, 31 + b]]), COAT, { round: 4, bias: 0.12 });
    c.paint(blob(c, [[9, 29 + b], [14, 29 + b], [14, 37 + b], [9, 36 + b]]), BRASS, { round: 2 });
    c.paint(blob(c, [[4, 29 + b], [9, 30 + b], [10, 35 + b], [5, 35 + b], [3, 32 + b]]), SKIN, { round: 3, bias: 0.1 }); c.line(4, 28 + b, 5, 30 + b, SKIN[4]);
    // head
    c.paint(blob(c, [[21, 13 + b], [24, 8 + b], [33, 7 + b], [38, 11 + b], [38, 17 + b], [34, 22 + b], [28, 24 + b], [23, 21 + b]]), SKIN.slice(1), { round: 5, grad: 0.16, bias: 0.12 });
    c.paint(blob(c, [[34, 8 + b], [40, 9 + b], [41, 18 + b], [38, 24 + b], [35, 19 + b], [33, 12 + b]]), HAIR, { round: 3 });
    battleEyes(c, [23, 14 + b], [29, 14 + b], col('gold', 1));
    c.line(29, 12 + b, 32, 11 + b, INK(0)); c.set(23, 12 + b, INK(0)); c.set(32, 13 + b, INK(0));
    c.set(25, 17 + b, SKIN[1]); c.line(25, 20 + b, 28, 20 + b, col('red', 1)); c.set(29, 19 + b, col('red', 1));
    c.fillRect(35, 18 + b, 2, 3, col('gold', 2));
    // wide hat with a plume
    c.paint(blob(c, [[23, 9 + b], [25, 2 + b], [32, 0 + b], [39, 2 + b], [41, 8 + b]]), HAT, { round: 5, bias: 0.06 });
    c.paint(blob(c, [[12, 9 + b], [20, 8 + b], [32, 6 + b], [44, 4 + b], [52, 5 + b], [48, 10 + b], [36, 12 + b], [22, 13 + b]]), HAT, { round: 3, bias: 0.12 });
    stroke(c, [[23, 7 + b], [32, 5 + b], [40, 5 + b]], col('gold', 2)); stroke(c, [[13, 10 + b], [22, 12 + b], [36, 11 + b], [49, 8 + b]], col('gold', 0));
    c.paint(c.curve([38, 5 + b], [50, -5 + b], [60, 9 + b * 2], 2.6, 2.2), PLUME, { round: 3, tex: streaks(0.9, 3, 0.4, 2) });
    c.outline({ lit: false });
    // the coin in the air
    const y = t ? 17 : 21;
    c.paint(c.ellipse(5.5, y, t ? 1.6 : 2.8, 2.8), BRASS, { round: 2 }); c.set(5, y - 1, INK(5));
    c.line(5, y + 5, 5, y + 6, col('gold', 2));
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    // hair falling past the shoulders
    const hair = blob(c, [[15, 16], [32, 10], [49, 16], [53, 32], [56, 48], [54, 62], [44, 60], [20, 60], [9, 62], [8, 48], [12, 32]]);
    c.paint(hair, HAIR, { round: 8, tex: streaks(1.5, 9, 0.4, 3) });
    const body = blob(c, [[-2, 68], [2, 57], [13, 52], [25, 50], [40, 50], [51, 52], [62, 57], [66, 68]]);
    c.paint(body, COAT, { round: 8, grad: 0.3 });
    portraitHead(c, SKIN, [[18, 24], [21, 14], [32, 9], [43, 14], [46, 24], [44, 35], [39, 42], [32, 47], [26, 43], [20, 35]], [[27, 40], [38, 40], [40, 54], [32, 60], [25, 54]]);
    // tall gilded collar over a pale shirt
    c.paint(c.poly([[25, 52], [32, 60], [40, 52], [42, 66], [22, 66]]), PLUME, { round: 3 });
    for (const p of [[[12, 48], [18, 45], [28, 60], [26, 67], [20, 67]], [[53, 48], [47, 45], [37, 60], [39, 67], [45, 67]]] as Pt[][]) {
      c.paint(c.poly(p), COAT, { round: 4, bias: 0.08 }); stroke(c, [p[1], p[2], p[3]], col('gold', 1));
    }
    c.paint(c.circle(32.5, 59, 2.8), tones('red', 0, 1, 2, 4), { round: 2 }); stroke(c, [[25, 54], [32, 58], [40, 54]], col('gold', 1));
    // cheekbones catching the light
    stroke(c, [[21, 33], [24, 35], [27, 38]], SKIN[3]); c.fillRect(21, 31, 4, 1, SKIN[5]); c.fillRect(40, 31, 3, 1, SKIN[4]);
    const look = { skin: SKIN, iris: [col('gold', 0), col('gold', 2)] as [number, number], calm: true };
    portraitEye(c, 22, 25, look); portraitEye(c, 36, 25, look);
    c.fillRect(23, 25, 5, 1, col('teal', 1)); c.fillRect(37, 25, 5, 1, col('teal', 1)); c.set(21, 25, INK(0)); c.set(43, 25, INK(0));
    c.line(21, 23, 24, 22, INK(0)); c.line(25, 22, 28, 23, INK(0)); c.line(36, 23, 40, 21, INK(0)); c.line(41, 21, 43, 22, INK(0));
    portraitNose(c, 31, 35, SKIN);
    // knowing smile and a beauty mark
    stroke(c, [[27, 39], [30, 39], [32, 40], [35, 39], [39, 37]], col('red', 0)); c.fillRect(29, 40, 7, 1, col('red', 2)); c.fillRect(30, 41, 4, 1, col('red', 1)); c.line(30, 38, 34, 38, col('red', 1));
    c.set(38, 41, INK(0));
    // side locks and hoops
    c.paint(blob(c, [[14, 17], [20, 17], [19, 28], [17, 40], [14, 50], [10, 42], [11, 28]]), HAIR, { round: 4, tex: streaks(1.5, 7, 0.4, 6) });
    c.paint(blob(c, [[45, 16], [51, 18], [53, 32], [54, 45], [49, 51], [46, 39], [46, 27]]), HAIR, { round: 4, tex: streaks(1.5, 7, 0.4, 7) });
    for (const x of [18, 46]) c.paint(Canvas.sub(c.circle(x, 39, 3.6), c.circle(x, 39, 2)), BRASS, { round: 1.5 });
    // hat, tilted, with band, brooch and plume
    c.paint(blob(c, [[17, 14], [20, 3], [31, -1], [43, 1], [48, 11], [34, 16]]), HAT, { round: 7, bias: 0.04 });
    c.paint(blob(c, [[18, 9], [32, 9], [47, 6], [48, 11], [33, 15], [17, 14]]), SASH, { round: 3 });
    c.paint(blob(c, [[1, 18], [8, 13], [20, 13], [34, 12], [49, 8], [61, 8], [62, 13], [52, 18], [38, 20], [22, 20], [8, 22]]), HAT, { round: 4, bias: 0.12 });
    stroke(c, [[3, 20], [12, 20], [24, 19], [40, 18], [54, 15], [61, 11]], col('gold', 1));
    c.paint(c.curve([43, 9], [52, -6], [63, 6], 3.4, 3), PLUME, { round: 4, tex: streaks(0.8, 4, 0.4, 2) }); stroke(c, [[43, 9], [50, 2], [58, 2]], INK(3));
    c.paint(c.circle(42, 10, 3), BRASS, { round: 2 }); c.fillRect(41, 9, 2, 2, col('teal', 2));
    c.outline({ lit: false });
    return c;
  },
};
