import { Canvas, col, INK } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tones } from '../detail';
import { arm, head, legs, smile } from './body';
import { battleEyes, blush, bust, FAIR_SKIN, portraitGlasses } from './face';
import { bigNose, brows, eyes, face, mouth, scarf, wrinkles } from './portraitKit';
import type { PersonArt } from './types';

const SKIN = FAIR_SKIN;
const HAIR = [col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];
const COAT = tones('purple', 0, 1, 2, 3);
const LINING = [INK(3), INK(4), INK(4), INK(5), INK(5)];
const SCARF = tones('gold', 0, 0, 1, 2);
const SKIRT = tones('slate', 0, 0, 1, 2);
const BOOTS = [INK(0), INK(0), INK(1), INK(2), INK(3)];
const COVER = tones('blue', 0, 1, 2, 3);
const PAPER = SNOW[SNOW.length - 1];

/** A paper name tag on a red string. */
function tag(c: Canvas, x: number, y: number): void {
  c.line(x + 2, y - 3, x + 2, y - 1, col('red', 2));
  c.fillRect(x - 1, y - 1, 7, 6, INK(1)); c.fillRect(x, y, 5, 4, PAPER);
  c.fillRect(x + 1, y + 1, 3, 1, INK(2)); c.fillRect(x + 1, y + 3, 2, 1, INK(3));
}

// Warden Edda: has written down sixty winters, and wears the bits she needs today.
export const edda: PersonArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    legs(c, SKIRT, BOOTS);
    // far arm hugs the almanac to her side, with loose pages sticking out
    c.paint(c.poly([[39, 27 + b], [55, 24 + b], [58, 45 + b], [42, 48 + b]]), COVER, { round: 3 });
    c.paint(c.poly([[41, 28 + b], [43, 28 + b], [46, 47 + b], [43, 47 + b]]), LINING, { round: 1 });
    for (const [x, y] of [[46, 22], [51, 21]] as const) { c.fillRect(x, y + b, 4, 5, PAPER); c.fillRect(x + 1, y + 1 + b, 2, 1, INK(3)); }
    c.fillRect(48, 31 + b, 5, 3, col('gold', 2)); c.fillRect(49, 32 + b, 3, 1, col('gold', 0));
    // long quilted coat
    const coat = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [42, 36 + b], [47, 54], [33, 57], [17, 54], [21, 36 + b]]);
    c.paint(coat, COAT, { round: 8 });
    for (const y of [33, 41, 49]) stroke(c, [[18, y + 2], [30, y + 3], [46, y + 1]], COAT[0], coat);
    stroke(c, [[29, 27 + b], [27, 40 + b], [26, 56]], COAT[0], coat);
    for (const y of [31, 38, 45]) c.fillRect(25, y + b, 2, 2, col('gold', 2));
    for (const [x, y] of [[18, 54], [22, 56], [26, 57], [30, 57], [34, 57], [38, 57], [42, 56], [46, 54]] as const) c.paint(c.circle(x, y, 2.4), LINING, { round: 2 });
    tag(c, 33, 37 + b); tag(c, 19, 45 + b);
    arm(c, COAT, SKIN, [[41, 28 + b], [49, 36 + b], [45, 42 + b]], { bias: -0.05 });
    // bun, head and spectacles
    c.paint(c.circle(41, 3 + b, 5.4), HAIR, { round: 4, tex: streaks(0.9, 4, 0.3, 3) });
    head(c, SKIN, b);
    battleEyes(c, [22, 13 + b], [29, 13 + b], col('blue', 2));
    for (const [x, w] of [[21, 4], [28, 5]] as const) { c.line(x, 16 + b, x + w, 16 + b, col('gold', 0)); c.set(x - 1, 14 + b, col('gold', 0)); c.set(x + w + 1, 14 + b, col('gold', 0)); }
    c.line(34, 14 + b, 37, 13 + b, col('gold', 0));
    smile(c, b, SKIN[1]);
    c.paint(blob(c, [[20, 11 + b], [22, 4 + b], [29, 1 + b], [37, 2 + b], [42, 8 + b], [40, 15 + b], [37, 9 + b], [30, 6 + b], [24, 8 + b]]), HAIR, { round: 5, tex: streaks(0.7, 6, 0.3, 4) });
    c.line(36, -3 + b, 47, 7 + b, col('brown', 2)); c.set(47, 7 + b, INK(0)); // a pencil she has been looking for
    c.paint(blob(c, [[21, 23 + b], [31, 25 + b], [41, 22 + b], [42, 27 + b], [31, 30 + b], [21, 28 + b]]), SCARF, { round: 3 });
    c.paint(blob(c, [[34, 27 + b], [39, 27 + b], [41, 38 + b], [36, 39 + b]]), SCARF, { round: 2 });
    // near hand holds up her lantern
    arm(c, COAT, SKIN, [[23, 29 + b], [16, 34 + b], [10, 27 + b]], { r: 4.2 });
    stroke(c, [[7, 30 + b], [10, 27 + b], [13, 30 + b]], INK(2));
    c.paint(c.rect(5, 30 + b, 11, 12), BRASS, { round: 2 });
    c.paint(c.rect(7, 32 + b, 7, 8), tones('gold', 1, 2, 2), { round: 3, line: false }); c.fillRect(9, 34 + b, 3, 4, INK(5));
    c.outline({ lit: false });
    return c;
  },
  portrait() {
    const c = new Canvas(64, 64);
    bust(c, COAT);
    face(c, SKIN, 'round');
    wrinkles(c, SKIN); blush(c, 18, 35, 5); blush(c, 42, 35, 5);
    eyes(c, SKIN, [col('blue', 1), col('blue', 3)], true); brows(c, 'soft', HAIR[0], 1); bigNose(c, SKIN); mouth(c, 'smile', SKIN[2]);
    portraitGlasses(c, 28, col('gold', 0));
    c.paint(blob(c, [[13, 27], [13, 13], [22, 3], [38, 2], [50, 11], [52, 27], [47, 19], [38, 14], [27, 14], [18, 19]]), HAIR, { round: 6, tex: streaks(0.6, 7, 0.28, 5) });
    // parted in the middle and wound into a bun, with a pencil through it
    for (const d of [-1, 1]) for (const k of [0, 6, 12]) stroke(c, [[32 + d, 4], [32 + d * (7 + k * 0.6), 6 + k * 0.3], [32 + d * (15 + k * 0.3), 14 + k * 0.6]], HAIR[1]);
    c.flat(c.circle(32.5, 3, 9.4), HAIR[0]); c.paint(c.circle(32.5, 2.5, 8.4), HAIR, { round: 6 });
    stroke(c, [[27, 5], [30, 1], [35, 1], [37, 5], [33, 7]], HAIR[1]); stroke(c, [[25, 1], [28, 8], [36, 9]], HAIR[1]);
    c.line(20, 9, 46, 0, col('brown', 1)); c.line(20, 8, 46, -1, col('brown', 3)); c.fillRect(18, 8, 3, 3, col('pink', 2)); c.fillRect(21, 8, 2, 2, col('gold', 1));
    scarf(c, SCARF);
    tag(c, 45, 59);
    c.outline({ lit: false });
    return c;
  },
};
