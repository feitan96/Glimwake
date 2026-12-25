import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, streaks, stroke, tones } from '../detail';
import { battleEyes, blush, FAIR_SKIN, portraitEye, portraitHead, portraitNose } from './face';
import type { PersonArt } from './types';

const SKIN = FAIR_SKIN;
const HAIR = tones('brown', 1, 2, 3, 4, 4);
const UNIFORM = tones('green', 0, 1, 1, 2, 3);
const CAP = tones('red', 0, 1, 2, 2, 3);
const SHORTS = tones('brown', 1, 2, 3, 4);
const LEATHER = tones('brown', 0, 1, 2, 3);
const SOCKS = [INK(3), INK(4), INK(5)];

/** Cap badge: a little brass lamp. */
function badge(c: Canvas, x: number, y: number): void {
  c.paint(c.circle(x, y, 3), BRASS, { round: 2 });
  c.fillRect(Math.floor(x) - 1, Math.floor(y) - 1, 2, 2, col('red', 3));
}

// Cadet Pip: the smallest Lamp Cadet, in a cap one size too big.
export const pip: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // bedroll and pack, bigger than the cadet
    c.paint(blob(c, [[37, 30 + b], [48, 29 + b], [52, 36 + b], [51, 48 + b], [40, 49 + b]]), LEATHER, { round: 5 });
    c.paint(c.capsule(41, 28 + b, 51, 28 + b, 4), tones('blue', 0, 1, 2, 3), { round: 3 }); for (const x of [43, 49]) c.line(x, 24 + b, x, 32 + b, col('brown', 3));
    c.fillRect(44, 40 + b, 5, 1, col('brown', 0)); c.fillRect(46, 40 + b, 2, 3, col('gold', 1));
    // legs: shorts, bare knees, slipping socks
    for (const [x, dim] of [[35, -0.12], [25, 0.05]] as const) {
      c.paint(blob(c, [[x - 3, 51], [x + 3, 51], [x + 3, 58], [x - 3, 58]]), SKIN, { round: 3, bias: dim });
      c.paint(c.rect(x - 3, x > 30 ? 57 : 55, 7, 4), SOCKS, { round: 2, bias: dim });
      c.paint(blob(c, [[x - 2, 58], [x + 4, 58], [x + 4, 62], [x - 7, 62], [x - 6, 59]]), LEATHER, { round: 2.5, bias: dim });
      c.paint(blob(c, [[x - 5, 46], [x + 5, 46], [x + 5, 53], [x - 5, 53]]), SHORTS, { round: 3, bias: dim });
    }
    c.fillRect(23, 54, 3, 1, col('pink', 1));
    // uniform with brass buttons
    const coat = blob(c, [[21, 32 + b], [27, 29 + b], [35, 29 + b], [40, 33 + b], [41, 48], [31, 50], [20, 48]]);
    c.paint(coat, UNIFORM, { round: 6 });
    stroke(c, [[27, 34 + b], [26, 42 + b], [26, 49]], col('green', 0), coat); for (const y of [36, 40, 47]) c.fillRect(24, y + b, 2, 1, col('gold', 2));
    c.paint(c.poly([[33, 30 + b], [37, 30 + b], [25, 47 + b], [21, 46 + b]]), LEATHER, { round: 2 });
    c.paint(Canvas.inter(c.rect(19, 43 + b, 23, 3), coat), LEATHER, { round: 1.5, bias: -0.1 }); c.fillRect(25, 43 + b, 3, 3, col('gold', 2));
    // near arm holding out a catching lantern on a pole
    c.paint(c.capsule(3, 24 + b, 19, 50 + b, 1.2), tones('brown', 1, 2, 3, 4), { round: 2 });
    c.paint(blob(c, [[20, 33 + b], [26, 33 + b], [26, 39 + b], [19, 43 + b], [13, 42 + b], [14, 37 + b]]), UNIFORM, { round: 4, bias: 0.14 });
    c.paint(c.circle(13, 40 + b, 3), SKIN, { round: 3 });
    c.paint(c.poly([[3, 23 + b], [6, 23 + b], [9, 26 + b], [0, 26 + b]]), BRASS, { round: 2 }); c.paint(c.rect(1, 26 + b, 8, 7), t ? [...tones('gold', 1, 2, 2), INK(5)] : tones('gold', 0, 1, 2, 2), { round: 3 });
    c.fillRect(4, 28 + b, 2, 3, INK(5)); c.paint(c.rect(0, 33 + b, 10, 2), BRASS, { round: 1 });
    // big round head, hair sticking out under the cap
    c.paint(blob(c, [[17, 19 + b], [20, 11 + b], [30, 8 + b], [40, 11 + b], [42, 19 + b], [39, 27 + b], [30, 31 + b], [21, 28 + b]]), SKIN.slice(1), { round: 6, grad: 0.16, bias: 0.12 });
    c.paint(c.poly([[33, 12 + b], [43, 10 + b], [46, 19 + b], [43, 18 + b], [44, 25 + b], [40, 22 + b], [39, 27 + b], [36, 20 + b], [34, 18 + b]]), HAIR, { round: 4, tex: streaks(1.2, 5, 0.3, 2) });
    c.paint(blob(c, [[36, 19 + b], [40, 18 + b], [40, 24 + b], [36, 24 + b]]), SKIN, { round: 2 });
    c.paint(c.poly([[17, 13 + b], [27, 12 + b], [26, 17 + b], [23, 14 + b], [21, 17 + b], [19, 14 + b]]), HAIR, { round: 2 });
    battleEyes(c, [19, 19 + b], [28, 19 + b], col('blue', 2)); c.fillRect(28, 22 + b, 2, 1, col('blue', 2)); c.set(19, 22 + b, col('blue', 2));
    c.line(28, 17 + b, 31, 16 + b, col('brown', 2)); c.set(19, 17 + b, col('brown', 2));
    c.set(24, 23 + b, SKIN[2]); c.fillRect(31, 24 + b, 3, 1, col('pink', 2)); c.set(19, 24 + b, col('pink', 2));
    c.flat(c.ellipse(24.5, 26.5 + b, 2.6, 1.6), col('red', 0)); c.fillRect(23, 25 + b, 3, 1, INK(5));
    // cap
    c.paint(blob(c, [[17, 12 + b], [20, 4 + b], [30, 0 + b], [41, 4 + b], [45, 13 + b], [31, 15 + b]]), CAP, { round: 7, bias: 0.04 });
    stroke(c, [[31, 1 + b], [36, 6 + b], [37, 13 + b]], col('red', 0));
    c.paint(blob(c, [[8, 14 + b], [16, 10 + b], [28, 11 + b], [27, 14 + b], [16, 15 + b]]), CAP, { round: 2, bias: -0.1 });
    badge(c, 24, 7 + b);
    c.outline({ lit: false });
    return c;
  },

  portrait() {
    const c = new Canvas(64, 64);
    const body = blob(c, [[5, 68], [7, 58], [17, 53], [27, 51], [38, 51], [48, 53], [58, 58], [60, 68]]);
    c.paint(body, UNIFORM, { round: 7, grad: 0.3 });
    // ears stick out
    for (const [x, d] of [[13, 1], [51, -1]] as const) { c.paint(blob(c, [[x + 3 * d, 27], [x - 2 * d, 27], [x - 2 * d, 34], [x + 3 * d, 37]]), SKIN, { round: 3 }); stroke(c, [[x, 29], [x + d, 33]], SKIN[2]); }
    portraitHead(c, SKIN, [[15, 28], [18, 16], [32, 11], [46, 16], [49, 28], [47, 38], [40, 46], [32, 49], [24, 46], [17, 38]], [[27, 44], [37, 44], [38, 55], [26, 55]]);
    // hair tufts
    c.paint(c.poly([[14, 17], [49, 16], [51, 28], [48, 26], [46, 32], [44, 24], [40, 20], [36, 24], [33, 20], [28, 25], [26, 20], [21, 25], [18, 32], [16, 26], [13, 28]]), HAIR, { round: 5, tex: streaks(1.3, 6, 0.3, 4) });
    const look = { skin: SKIN, iris: [col('blue', 2), col('blue', 4)] as [number, number] };
    portraitEye(c, 20, 28, look); portraitEye(c, 37, 28, look);
    stroke(c, [[20, 26], [23, 24], [26, 25]], col('brown', 2)); stroke(c, [[38, 25], [41, 24], [44, 26]], col('brown', 2));
    portraitNose(c, 31, 37, SKIN);
    blush(c, 18, 36, 5); blush(c, 41, 36, 5);
    for (const [x, y] of [[20, 35], [23, 36], [41, 36], [44, 35]] as const) c.set(x, y, SKIN[2]);
    // sticking plaster over the nose
    c.paint(c.poly([[28, 33], [35, 32], [35, 35], [28, 36]]), [INK(4), INK(5)], { round: 1.5, bias: 0.3, line: false }); c.fillRect(31, 33, 2, 2, col('pink', 2));
    // gap-toothed beam
    c.flat(blob(c, [[25, 40], [32, 41], [39, 40], [37, 44], [32, 46], [27, 44]]), col('red', 0));
    c.fillRect(28, 41, 3, 2, INK(5)); c.fillRect(32, 41, 4, 2, INK(5)); c.fillRect(30, 44, 4, 1, col('pink', 1));
    // cap with a brass lamp badge, peak pushed up
    c.paint(blob(c, [[12, 17], [15, 6], [26, 0], [40, 0], [50, 6], [53, 17], [32, 19]]), CAP, { round: 9, bias: 0.04 });
    for (const p of [[[32, 0], [32, 6], [32, 12]], [[44, 3], [47, 9], [48, 16]], [[20, 3], [17, 9], [16, 16]]] as Pt[][]) stroke(c, p, col('red', 1));
    c.paint(blob(c, [[10, 18], [18, 14], [32, 12], [46, 14], [55, 18], [46, 21], [32, 19], [18, 21]]), CAP, { round: 3, bias: -0.06 }); stroke(c, [[13, 17], [32, 13], [52, 17]], col('red', 3));
    badge(c, 32, 9);
    // collar, neckerchief, straps
    c.paint(c.poly([[22, 52], [32, 57], [43, 52], [45, 57], [35, 62], [30, 62], [20, 57]]), CAP, { round: 3 }); c.paint(c.circle(32.5, 60, 2.6), BRASS, { round: 2 });
    for (const p of [[[12, 55], [17, 53], [19, 68], [13, 68]], [[53, 55], [48, 53], [46, 68], [52, 68]]] as Pt[][]) c.paint(c.poly(p), LEATHER, { round: 2 });
    c.outline({ lit: false });
    return c;
  },
};
