import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, streaks, stroke, tint, tones } from '../detail';
import type { PersonArt } from './types';

const SKIN = tones('tan', 0, 1, 2, 3, 4, 5);
const BEARD = tones('red', 0, 1, 2, 2, 3, 3, 4);
const SHIRT = [...tones('purple', 0), ...tones('red', 0, 0, 1, 1)];
const LEATHER = tones('brown', 0, 1, 2, 2, 3, 4);
const IRON = [INK(0), ...tones('slate', 0, 1, 1, 2), INK(4)];
const TROUSERS = tones('blue', 0, 0, 0, 1, 1);

// Warden Brannoc: broad, bald smith with a great red beard and a leather apron.
export const brannoc: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // boots and trousers, feet planted wide
    c.paint(blob(c, [[36, 44], [47, 44], [48, 52], [47, 58], [39, 58], [36, 50]]), TROUSERS, { bias: -0.1 });
    c.paint(blob(c, [[20, 44], [33, 44], [32, 51], [29, 58], [20, 58], [18, 51]]), TROUSERS, { bias: 0.1 });
    c.paint(blob(c, [[38, 55], [48, 55], [49, 60], [48, 63], [36, 63], [35, 60]]), LEATHER.slice(0, 5), { round: 4 });
    c.paint(blob(c, [[19, 55], [29, 55], [30, 60], [29, 63], [15, 63], [14, 60]]), LEATHER.slice(0, 5), { round: 4 });
    for (const x of [18, 38]) stroke(c, [[x, 56], [x + 5, 57], [x + 10, 56]], col('brown', 0));
    // far arm on the hip
    c.paint(blob(c, [[43, 21 + b], [50, 21 + b], [55, 27 + b], [55, 34 + b], [48, 35 + b], [44, 30 + b]]), SHIRT, { round: 6 });
    c.paint(blob(c, [[49, 33 + b], [55, 33 + b], [56, 38 + b], [50, 44 + b], [45, 45 + b], [44, 41 + b], [49, 38 + b]]), SKIN, { round: 4, bias: -0.12 });
    // chest and shirt
    c.paint(blob(c, [[17, 22 + b], [25, 18 + b], [40, 18 + b], [48, 23 + b], [47, 34 + b], [45, 47], [20, 47], [17, 35 + b]]), SHIRT, { round: 9 });
    // apron with straps, a belt and burn marks
    const apron = blob(c, [[23, 27 + b], [40, 27 + b], [43, 36 + b], [44, 49], [33, 51], [22, 49], [20, 37 + b]]);
    c.paint(apron, LEATHER, { round: 6, tex: streaks(1.5, 6, 0.16, 4) });
    stroke(c, [[27, 44], [28, 47], [26, 50]], col('brown', 1), apron);
    stroke(c, [[37, 44], [38, 47], [37, 50]], col('brown', 1), apron);
    const belt = c.rect(19, 40 + b, 28, 4);
    c.paint(belt, tones('brown', 0, 0, 1, 1), { round: 2 });
    c.paint(c.rect(29, 39 + b, 7, 6), tones('gold', 0, 0, 1, 2), { round: 2 });
    c.fillRect(31, 41 + b, 3, 2, col('brown', 0));
    // hammer: held upright in the near hand, head resting by the shoulder
    c.paint(c.capsule(9, 17 + b, 13, 52 + b, 1.5), tones('brown', 0, 1, 2, 3, 4), { round: 2 });
    c.paint(c.poly([[1, 9 + b], [18, 7 + b], [19, 17 + b], [2, 19 + b]]), IRON, { round: 3, grad: 0.45, tex: streaks(0.1, 5, 0.12, 2) });
    c.line(5, 9 + b, 6, 18 + b, col('slate', 0)); c.line(14, 8 + b, 15, 17 + b, col('slate', 0));
    c.line(7, 10 + b, 12, 9 + b, INK(5));
    // near arm: rolled sleeve, thick forearm, fist round the handle
    c.paint(blob(c, [[17, 20 + b], [23, 20 + b], [26, 26 + b], [24, 33 + b], [16, 35 + b], [12, 30 + b], [13, 23 + b]]), SHIRT, { round: 6, bias: 0.12 });
    c.paint(blob(c, [[13, 32 + b], [24, 31 + b], [25, 34 + b], [14, 36 + b]]), tones('red', 0, 1, 2, 3), { round: 2 });
    c.paint(blob(c, [[14, 35 + b], [23, 34 + b], [23, 39 + b], [18, 44 + b], [11, 44 + b], [10, 39 + b]]), SKIN, { round: 5, bias: 0.04 });
    stroke(c, [[19, 36 + b], [18, 40 + b], [15, 42 + b]], SKIN[2]);
    c.paint(blob(c, [[8, 39 + b], [14, 38 + b], [17, 42 + b], [15, 46 + b], [9, 46 + b], [7, 43 + b]]), SKIN, { round: 3 });
    for (const y of [41, 43]) c.line(8, y + b, 12, y + b, SKIN[1]);
    // head: bald, turned to the left
    c.paint(blob(c, [[37, 11 + b], [40, 11 + b], [40, 16 + b], [37, 17 + b]]), SKIN, { bias: -0.1 });
    c.set(38, 13 + b, SKIN[1]); c.set(38, 14 + b, SKIN[1]);
    c.paint(blob(c, [[22, 9 + b], [25, 3 + b], [31, 1 + b], [37, 4 + b], [39, 10 + b], [37, 18 + b], [31, 21 + b], [24, 19 + b], [22, 14 + b]]), SKIN, { round: 7, grad: 0.35, bias: -0.04 });
    // brow, eyes, nose
    c.line(23, 10 + b, 26, 11 + b, col('red', 1)); c.line(29, 11 + b, 34, 9 + b, col('red', 1));
    c.line(23, 9 + b, 26, 10 + b, col('red', 2)); c.line(29, 10 + b, 34, 8 + b, col('red', 2));
    c.fillRect(24, 12 + b, 2, 1, INK(5)); c.set(24, 12 + b, INK(0));
    c.fillRect(30, 12 + b, 3, 1, INK(5)); c.fillRect(30, 12 + b, 1, 1, INK(0));
    c.line(30, 13 + b, 33, 13 + b, SKIN[2]);
    c.paint(blob(c, [[26, 11 + b], [28, 11 + b], [29, 15 + b], [27, 17 + b], [24, 16 + b]]), SKIN.slice(1), { round: 2, bias: 0.05, line: false });
    c.line(29, 12 + b, 29, 15 + b, SKIN[2]);
    // beard in three locks
    const beard = blob(c, [[37, 12 + b], [39, 18 + b], [38, 26 + b], [34, 32 + b], [30, 37 + b], [26, 32 + b], [21, 26 + b], [21, 18 + b], [26, 17 + b], [33, 18 + b]]);
    c.paint(beard, BEARD, { round: 7, bias: -0.08, tex: streaks(1.45, 6, 0.4, 7) });
    c.paint(blob(c, [[21, 19 + b], [26, 16 + b], [32, 17 + b], [36, 21 + b], [31, 21 + b], [27, 19 + b], [23, 22 + b]]), BEARD, { round: 2, bias: 0.12 });
    c.line(25, 20 + b, 28, 20 + b, col('red', 0));
    c.paint(c.rect(28, 32 + b, 5, 2), tones('gold', 0, 1, 2), { round: 1 });
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    // shoulders, shirt folds and apron straps
    const body = blob(c, [[-3, 68], [0, 53], [9, 46], [22, 42], [44, 42], [56, 46], [64, 53], [67, 68]]);
    c.paint(body, SHIRT, { round: 9, grad: 0.4 });
    for (const f of [[[6, 52], [9, 57], [8, 64]], [[57, 51], [55, 57], [57, 64]]] as Pt[][]) stroke(c, f, col('red', 0), body);
    for (const p of [[[11, 45], [17, 43], [22, 53], [22, 65], [15, 65], [15, 55]], [[47, 43], [54, 45], [51, 55], [52, 65], [44, 65], [44, 54]]] as Pt[][]) c.paint(c.poly(p), LEATHER, { round: 3 });
    c.paint(c.poly([[14, 57], [52, 57], [52, 66], [14, 66]]), LEATHER, { round: 4, tex: streaks(0, 7, 0.14, 3) });
    for (const x of [18, 48]) { c.paint(c.circle(x, 59.5, 2.4), tones('gold', 0, 1, 2), { round: 2 }); }
    // ear and skull
    c.paint(blob(c, [[15, 21], [18, 19], [20, 24], [20, 31], [16, 30], [14, 25]]), SKIN, { round: 3 });
    stroke(c, [[16, 23], [18, 25], [17, 28]], SKIN[1]);
    const head = blob(c, [[17, 20], [18, 11], [24, 4], [33, 1], [42, 4], [47, 11], [48, 21], [47, 32], [41, 42], [31, 45], [22, 41], [18, 31]]);
    c.paint(head, SKIN, { round: 11, grad: 0.32, bias: -0.06 });
    // planes of the face: temple, eye sockets, cheeks
    const plane = (pts: Pt[], color: number) => { const m = blob(c, pts); for (let i = 0; i < m.d.length; i++) if (m.d[i] && head.d[i]) c.px[i] = color; };
    plane([[43, 12], [48, 14], [48, 30], [45, 28], [44, 20]], SKIN[2]);
    plane([[22, 20], [28, 20], [32, 22], [31, 26], [25, 27], [22, 25]], SKIN[2]);
    plane([[37, 21], [45, 20], [45, 25], [41, 27], [37, 25]], SKIN[2]);
    plane([[21, 28], [26, 27], [30, 29], [27, 32], [22, 32]], SKIN[4]);
    // forehead: shine and worry lines
    plane([[23, 9], [27, 6], [32, 5], [29, 9], [25, 12]], SKIN[5]);
    stroke(c, [[24, 14], [30, 13], [34, 14]], SKIN[3]); stroke(c, [[37, 14], [41, 13], [44, 14]], SKIN[2]);
    stroke(c, [[33, 16], [34, 19]], SKIN[2]); stroke(c, [[37, 16], [36, 19]], SKIN[2]);
    // nose, broken once
    c.paint(blob(c, [[33, 19], [37, 19], [38, 25], [41, 30], [39, 33], [34, 33], [31, 31], [33, 26]]), SKIN.slice(1), { round: 4, bias: 0.06, line: false });
    stroke(c, [[38, 21], [39, 26], [41, 30], [39, 32]], SKIN[2]);
    c.line(33, 32, 34, 33, SKIN[1]); c.line(38, 33, 39, 32, SKIN[1]);
    c.fillRect(34, 27, 2, 3, SKIN[5]);
    // eyes: heavy lids, amber irises
    const eyeAt = (x: number, w: number) => {
      c.fillRect(x, 23, w, 2, INK(4)); c.line(x - 1, 22, x + w, 22, SKIN[0]);
      c.fillRect(x + 1, 23, 3, 2, col('gold', 0)); c.fillRect(x + 2, 23, 1, 2, INK(0)); c.set(x + 1, 23, INK(5));
      c.line(x, 25, x + w - 1, 25, SKIN[1]); c.line(x + 1, 27, x + w, 27, SKIN[3]);
    };
    eyeAt(25, 5); eyeAt(39, 4);
    // brows
    c.paint(blob(c, [[21, 18], [26, 16], [32, 19], [32, 22], [26, 20], [22, 21]]), BEARD, { round: 2, bias: -0.1, line: false });
    c.paint(blob(c, [[37, 19], [42, 16], [47, 18], [46, 21], [42, 19], [37, 22]]), BEARD, { round: 2, bias: -0.16, line: false });
    // beard: sideburns down to a thick point, then the moustache on top
    const beard = blob(c, [[18, 27], [21, 32], [27, 35], [35, 35], [43, 34], [47, 26], [49, 34], [49, 44], [44, 53], [37, 60], [33, 63], [28, 59], [20, 53], [16, 44], [16, 33]]);
    c.paint(beard, BEARD, { round: 7, grad: 0.2, bias: -0.03, tex: streaks(1.5, 8, 0.36, 5) });
    for (const p of [[[20, 38], [22, 47], [28, 56]], [[27, 43], [29, 51], [32, 59]], [[40, 43], [39, 51], [35, 59]], [[46, 38], [45, 46], [40, 54]]] as Pt[][]) stroke(c, p, col('red', 0), beard);
    for (const p of [[[19, 36], [20, 43], [24, 50]], [[24, 42], [26, 49], [30, 56]]] as Pt[][]) stroke(c, p, col('red', 4), beard);
    c.fillRect(31, 40, 9, 2, col('red', 0)); c.line(32, 42, 38, 42, SKIN[2]);
    c.paint(blob(c, [[35, 33], [30, 34], [23, 38], [19, 43], [26, 43], [32, 40], [36, 38]]), BEARD, { round: 3, bias: 0.02, tex: streaks(2.5, 6, 0.3, 2) });
    c.paint(blob(c, [[36, 33], [41, 34], [46, 37], [49, 42], [43, 42], [38, 40], [36, 38]]), BEARD, { round: 3, bias: -0.04, tex: streaks(0.7, 6, 0.3, 2) });
    // a brass ring in the beard, soot on the cheek
    c.paint(c.rect(30, 55, 7, 3), tones('gold', 0, 1, 2), { round: 1.5 });
    tint(c, c.ellipse(24, 30, 2.5, 1, -0.4), -1);
    c.outline({ lit: false });
    return c;
  },
};
