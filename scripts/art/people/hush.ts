import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, streaks, stroke, tones } from '../detail';
import { FAIR_SKIN } from './face';
import type { PersonArt } from './types';

const LINING = [INK(0), INK(0), INK(1), INK(1)];
const PALE = tones('frost', 0, 1);
const GREY = [col('slate', 0), ...tones('slate', 0, 1, 1, 2), INK(4)];
const DUSK = [INK(0), INK(1), INK(2), INK(2), INK(3), INK(4)];

/** Two soft lights in the shadow of the hood. */
function hoodEyes(c: Canvas, xs: number[], y: number, w: number): void {
  for (const x of xs) { c.fillRect(x, y, w, w > 2 ? 2 : 1, col('gold', 2)); c.fillRect(x, y, w > 2 ? 2 : 1, 1, INK(5)); if (w > 2) c.fillRect(x, y + 2, w, 1, col('gold', 0)); }
}

/** Jar of drained memory, glowing faintly. */
function jar(c: Canvas, x: number, y: number, lit: boolean): void {
  c.paint(blob(c, [[x, y], [x + 9, y], [x + 11, y + 6], [x + 8, y + 12], [x + 1, y + 12], [x - 2, y + 6]]), [...tones('blue', 2, 3, 4), ...PALE, INK(5)], { round: 5, bias: lit ? 0.12 : -0.02 });
  c.paint(c.rect(x, y - 3, 10, 3), BRASS, { round: 1.5 });
  stroke(c, [[x + 2, y + 8], [x + 4, y + 4], [x + 7, y + 7], [x + 8, y + 3]], INK(5));
}

/** Robed agent of the Hush. One hushes you with a finger to the lips; the other carries what was taken. */
function agent(robe: number[], carriesJar: boolean): PersonArt['battle'] {
  const fold = robe[0];
  return (t) => {
    const c = new Canvas(64, 64);
    const b = t;
    // robe to the ground, heavy folds
    const body = blob(c, [[22, 25 + b], [30, 22 + b], [40, 24 + b], [46, 32 + b], [47, 45], [52, 60], [46, 62], [16, 62], [12, 60], [17, 45], [18, 32 + b]]);
    c.paint(body, robe, { round: 10, tex: streaks(1.5, 10, 0.16, 4) });
    for (const p of [[[23, 42], [20, 52], [19, 62]], [[31, 46], [30, 54], [32, 62]], [[39, 42], [42, 52], [44, 62]]] as Pt[][]) stroke(c, p, fold, body);
    stroke(c, [[13, 59], [30, 60], [51, 59]], robe[4], body);
    // cord belt with a small muffled bell
    stroke(c, [[19, 39 + b], [31, 42 + b], [46, 38 + b]], col('brown', 4), body); stroke(c, [[19, 40 + b], [31, 43 + b], [46, 39 + b]], col('brown', 2), body);
    stroke(c, [[36, 42 + b], [37, 47 + b]], col('brown', 3)); c.paint(blob(c, [[35, 47 + b], [39, 47 + b], [41, 52 + b], [33, 52 + b]]), BRASS, { round: 2 });
    // hood with a drooping point
    c.paint(blob(c, [[18, 14 + b], [21, 5 + b], [30, 1 + b], [40, 3 + b], [47, 10 + b], [48, 17 + b], [43, 26 + b], [31, 29 + b], [20, 25 + b]]), robe, { round: 8, bias: 0.05, tex: streaks(0.8, 6, 0.12, 2) });
    const inside = blob(c, [[19, 15 + b], [23, 8 + b], [31, 8 + b], [35, 15 + b], [33, 23 + b], [27, 26 + b], [21, 23 + b]]);
    c.paint(inside, LINING, { round: 4 });
    // only the chin catches the light
    c.paint(Canvas.inter(blob(c, [[22, 19 + b], [31, 19 + b], [30, 24 + b], [26, 26 + b], [22, 23 + b]]), inside), FAIR_SKIN.slice(0, 4), { round: 3, line: false });
    c.line(23, 22 + b, 26, 22 + b, FAIR_SKIN[0]);
    hoodEyes(c, [22, 28], 16 + b, 2);
    stroke(c, [[37, 6 + b], [42, 14 + b], [39, 24 + b]], fold);
    if (carriesJar) {
      // both sleeves cradle the jar
      jar(c, 14, 33 + b, t === 1);
      c.paint(blob(c, [[36, 27 + b], [43, 32 + b], [40, 41 + b], [28, 46 + b], [21, 45 + b], [22, 40 + b], [31, 37 + b]]), robe, { round: 5, bias: 0.04 });
      c.paint(blob(c, [[15, 42 + b], [23, 41 + b], [24, 45 + b], [17, 47 + b]]), FAIR_SKIN, { round: 3 }); for (const x of [17, 19, 21]) c.set(x, 44 + b, FAIR_SKIN[1]);
    } else {
      // a snuffed lantern low in one hand, one finger raised
      stroke(c, [[45, 41 + b], [48, 38 + b], [51, 41 + b]], col('slate', 2)); c.paint(c.poly([[44, 42 + b], [52, 42 + b], [55, 45 + b], [41, 45 + b]]), tones('slate', 0, 1, 2), { round: 2 });
      c.paint(c.rect(43, 45 + b, 11, 9), LINING, { round: 2 }); c.fillRect(48, 45 + b, 1, 9, col('slate', 1)); c.paint(c.rect(42, 54 + b, 13, 2), tones('slate', 0, 1, 2), { round: 1 });
      c.paint(blob(c, [[42, 26 + b], [48, 31 + b], [52, 38 + b], [46, 42 + b], [41, 37 + b]]), robe, { round: 4, bias: -0.06 });
      c.paint(blob(c, [[21, 30 + b], [31, 30 + b], [34, 36 + b], [27, 42 + b], [16, 40 + b], [14, 33 + b], [17, 28 + b]]), robe, { round: 5, bias: 0.12 });
      c.paint(blob(c, [[17, 26 + b], [23, 26 + b], [24, 31 + b], [17, 32 + b]]), FAIR_SKIN, { round: 3 });
      c.paint(c.capsule(21, 27 + b, 23, 21 + b, 1.2), FAIR_SKIN, { round: 2, bias: 0.1 });
    }
    c.outline({ lit: false });
    if (carriesJar) for (const [x, y] of t ? [[12, 26], [21, 29]] as const : [[10, 29], [17, 27]] as const) { c.set(x, y, INK(5)); c.set(x, y + 1, col('blue', 5)); }
    return c;
  };
}

/** Both agents speak under the same name, so they share this portrait. */
function portrait(): Canvas {
  const robe = GREY;
  const fold = robe[0];
  const c = new Canvas(64, 64);
  const body = blob(c, [[-3, 68], [1, 56], [13, 50], [32, 48], [51, 50], [63, 56], [67, 68]]);
  c.paint(body, robe, { round: 9, grad: 0.3, tex: streaks(1.4, 9, 0.12, 3) });
  stroke(c, [[12, 54], [16, 60], [15, 66]], fold, body); stroke(c, [[52, 54], [48, 60], [50, 66]], fold, body);
  // deep hood
  const hood = blob(c, [[10, 30], [13, 13], [23, 3], [34, 0], [46, 5], [54, 17], [56, 33], [51, 47], [42, 55], [32, 57], [21, 55], [13, 46]]);
  c.paint(hood, robe, { round: 9, tex: streaks(1.0, 9, 0.12, 5) });
  const inside = blob(c, [[17, 30], [20, 17], [32, 9], [44, 17], [48, 30], [44, 43], [32, 51], [21, 43]]);
  c.paint(inside, LINING, { round: 6 });
  // face: shadow above, a gentle mouth in the light
  const face = blob(c, [[21, 27], [32, 22], [43, 27], [42, 38], [37, 44], [32, 47], [27, 44], [22, 38]]);
  c.paint(face, FAIR_SKIN.slice(0, 5), { round: 6, grad: -0.5, bias: -0.1, line: false });
  const shadow = (drop: number, color: number) => c.flat(Canvas.inter(c.poly([[14, 6], [50, 6], [50, 31 + drop], [32, 33 + drop], [14, 31 + drop]]), face), color);
  shadow(3, FAIR_SKIN[1]); shadow(2, FAIR_SKIN[0]); shadow(0, INK(0));
  hoodEyes(c, [23, 36], 27, 5);
  c.fillRect(30, 36, 3, 1, FAIR_SKIN[1]);
  stroke(c, [[27, 40], [30, 41], [34, 41], [37, 40]], FAIR_SKIN[0]); c.fillRect(30, 42, 4, 1, FAIR_SKIN[2]);
  // stitched hem and folds of the hood
  stroke(c, [[15, 31], [18, 15], [32, 7], [46, 15], [50, 31], [46, 44]], robe[4], hood);
  for (const p of [[[48, 10], [53, 24], [51, 40]], [[14, 18], [12, 30], [16, 44]]] as Pt[][]) stroke(c, p, fold, hood);
  stroke(c, [[27, 54], [29, 59], [28, 65]], col('brown', 4)); stroke(c, [[37, 54], [36, 59], [37, 65]], col('brown', 4));
  // finger to the lips
  c.paint(c.capsule(32, 52, 32, 39, 2.2, 1.9), FAIR_SKIN, { round: 3, bias: 0.12 }); c.fillRect(31, 38, 2, 2, INK(5));
  c.paint(blob(c, [[25, 52], [33, 49], [40, 52], [41, 60], [35, 66], [26, 65], [23, 58]]), FAIR_SKIN, { round: 6, bias: 0.04 });
  for (const y of [54, 57, 60]) c.line(34, y, 39, y, FAIR_SKIN[1]);
  c.paint(blob(c, [[19, 62], [30, 60], [44, 61], [48, 69], [15, 69]]), robe, { round: 3, bias: 0.14 });
  c.outline({ lit: false });
  return c;
}

export const hush: PersonArt = { battle: agent(GREY, false), portrait };
export const hush2: PersonArt = { battle: agent(DUSK, true) };
