// Interchangeable portrait parts for townspeople. Eyes sit at y 26, the mouth at about y 41.
import { Canvas, col, INK, type Pt } from '../canvas';
import { blob, BRASS, IRON_LIT, stamp, streaks, stroke, tones } from '../detail';
import { portraitEye, portraitHead } from './face';
import type { PersonArt } from './types';

type Tones = number[];

/** A portrait on a fresh canvas, outlined when done. */
export const person = (draw: (c: Canvas) => void): PersonArt => ({
  portrait() {
    const c = new Canvas(64, 64);
    draw(c);
    c.outline({ lit: false });
    return c;
  },
});

const FACES: Record<'slim' | 'round' | 'broad' | 'child', { head: Pt[]; neck: Pt[] }> = {
  slim: { head: [[17, 24], [19, 13], [32, 7], [45, 13], [48, 24], [46, 35], [40, 43], [32, 47], [24, 43], [18, 35]], neck: [[27, 40], [38, 40], [40, 55], [25, 55]] },
  round: { head: [[15, 25], [18, 13], [32, 7], [46, 13], [49, 25], [48, 36], [42, 44], [32, 47], [22, 44], [16, 36]], neck: [[25, 40], [40, 40], [42, 55], [23, 55]] },
  broad: { head: [[15, 24], [17, 11], [32, 4], [47, 11], [50, 24], [48, 36], [42, 45], [32, 49], [22, 45], [16, 36]], neck: [[22, 40], [43, 40], [46, 56], [19, 56]] },
  child: { head: [[14, 27], [18, 14], [32, 9], [46, 14], [50, 27], [48, 38], [40, 46], [32, 48], [24, 46], [16, 38]], neck: [[27, 44], [37, 44], [38, 55], [26, 55]] },
};

/** Neck, head and ears. */
export function face(c: Canvas, skin: Tones, shape: keyof typeof FACES): void {
  for (const [x, d] of [[14, 1], [51, -1]] as const) c.paint(blob(c, [[x + 3 * d, 24], [x - d, 24], [x, 33], [x + 3 * d, 35]]), skin, { round: 3 });
  portraitHead(c, skin, FACES[shape].head, FACES[shape].neck);
}

export function eyes(c: Canvas, skin: Tones, iris: [number, number], calm = false): void {
  for (const x of [21, 36]) portraitEye(c, x, 26, { skin, iris, calm });
}

/** Eyes closed in a smile. */
export function happyEyes(c: Canvas, xs: number[] = [21, 36]): void {
  for (const x of xs) for (const o of [0, 1]) stroke(c, [[x, 30 + o], [x + 3, 27 + o], [x + 6, 30 + o]], INK(0));
}

const BROWS: Record<'soft' | 'raised' | 'cross' | 'worried', [Pt[], Pt[]]> = {
  soft: [[[20, 24], [24, 22], [28, 23]], [[36, 23], [40, 22], [44, 24]]],
  raised: [[[20, 22], [24, 20], [28, 21]], [[36, 21], [40, 20], [44, 22]]],
  cross: [[[20, 23], [24, 24], [28, 25]], [[36, 25], [40, 24], [44, 23]]],
  worried: [[[20, 24], [24, 22], [27, 21]], [[37, 21], [40, 22], [44, 24]]],
};

export function brows(c: Canvas, kind: keyof typeof BROWS, color: number, thick = 1): void {
  for (const p of BROWS[kind]) for (let o = 0; o < thick; o++) stroke(c, p.map(([x, y]): Pt => [x, y + o]), color);
}

/** Mouth shapes; `lip` is the shade under the lower lip. */
export function mouth(c: Canvas, kind: 'smile' | 'grin' | 'laugh' | 'flat' | 'wry', lip: number): void {
  const dark = col('red', 0);
  if (kind === 'smile') { stroke(c, [[27, 40], [30, 42], [35, 42], [39, 40]], dark); c.fillRect(30, 43, 5, 1, lip); }
  if (kind === 'flat') { c.line(28, 41, 37, 41, dark); c.fillRect(30, 43, 5, 1, lip); }
  if (kind === 'wry') { stroke(c, [[27, 41], [33, 41], [39, 38]], dark); c.fillRect(30, 43, 5, 1, lip); }
  if (kind === 'grin') { c.flat(blob(c, [[26, 39], [32, 40], [39, 39], [37, 43], [32, 45], [28, 43]]), dark); c.fillRect(28, 40, 9, 2, INK(5)); }
  if (kind === 'laugh') { c.flat(blob(c, [[25, 38], [32, 39], [40, 38], [38, 44], [32, 47], [27, 44]]), dark); c.fillRect(27, 39, 11, 2, INK(5)); c.fillRect(30, 45, 5, 1, col('pink', 1)); }
}

/** Large round nose for older faces; replaces the small one. */
export function bigNose(c: Canvas, skin: Tones): void {
  c.paint(blob(c, [[31, 28], [34, 28], [37, 34], [34, 37], [30, 37], [28, 34]]), skin.slice(1), { round: 3, bias: 0.08, line: false });
  stroke(c, [[29, 36], [32, 38], [36, 36]], skin[1]);
}

/** Lines of age: forehead, eyes and cheeks. */
export function wrinkles(c: Canvas, skin: Tones): void {
  stroke(c, [[26, 17], [32, 16], [38, 17]], skin[2]);
  for (const [x, d] of [[19, 1], [45, -1]] as const) { c.line(x, 30, x - d, 32, skin[2]); c.line(x + d * 2, 33, x + d * 5, 34, skin[2]); }
  stroke(c, [[25, 36], [23, 39], [24, 42]], skin[2]); stroke(c, [[40, 36], [42, 39], [41, 42]], skin[2]);
}

const BEARDS: Record<'long' | 'full' | 'short', Pt[]> = {
  long: [[15, 27], [19, 34], [25, 38], [39, 38], [46, 34], [50, 27], [51, 42], [46, 53], [38, 61], [32, 65], [26, 61], [18, 53], [14, 42]],
  full: [[15, 27], [19, 34], [25, 38], [39, 38], [46, 34], [50, 27], [51, 42], [45, 52], [32, 58], [20, 52], [14, 42]],
  short: [[15, 28], [18, 35], [25, 39], [39, 39], [46, 35], [50, 28], [49, 41], [43, 48], [32, 52], [21, 48], [16, 41]],
};

/** Beard and moustache with a mouth between them. */
export function beard(c: Canvas, hair: Tones, shape: keyof typeof BEARDS, smile = true): void {
  const m = blob(c, BEARDS[shape]);
  c.paint(m, hair, { round: 7, bias: 0.04, tex: streaks(1.5, 7, 0.3, 5) });
  if (shape !== 'short') for (const p of [[[21, 41], [23, 47], [27, 54]], [[32, 48], [32, 52], [32, 57]], [[44, 41], [42, 47], [37, 54]]] as Pt[][]) stroke(c, p, hair[0], m);
  if (smile) { c.flat(blob(c, [[26, 42], [33, 43], [40, 42], [37, 46], [29, 46]]), col('red', 0)); c.fillRect(29, 43, 8, 1, INK(5)); } else c.line(28, 44, 37, 44, col('red', 0));
  c.paint(blob(c, [[33, 38], [27, 38], [21, 43], [27, 43], [33, 41], [39, 43], [45, 43], [40, 38]]), hair, { round: 3, bias: 0.12, tex: streaks(0.2, 5, 0.2, 2) });
}

/** Tight curls: every circle is shaded on its own. */
export const curls = (c: Canvas, hair: Tones, at: Array<[number, number, number]>): void => at.forEach(([x, y, r]) => { c.paint(c.circle(x, y, r), hair, { round: r * 0.8, bias: 0.06 }); });

/** Hair hanging at both sides of the face, down to the given height. */
export function sideLocks(c: Canvas, hair: Tones, bottom: number): void {
  c.paint(blob(c, [[11, 20], [18, 20], [19, 31], [18, bottom - 4], [13, bottom], [9, bottom - 6], [9, 31]]), hair, { round: 4, bias: 0.06, tex: streaks(1.5, 8, 0.3, 6) });
  c.paint(blob(c, [[46, 20], [53, 20], [55, 31], [55, bottom - 6], [51, bottom], [46, bottom - 4], [46, 31]]), hair, { round: 4, tex: streaks(1.5, 8, 0.3, 7) });
}

export function wideBrim(c: Canvas, felt: Tones, band: Tones): void {
  c.paint(blob(c, [[17, 15], [20, 3], [32, -1], [44, 3], [48, 15]]), felt, { round: 7, bias: 0.04 });
  c.paint(blob(c, [[17, 11], [32, 9], [47, 11], [48, 15], [32, 14], [16, 15]]), band, { round: 2 });
  c.paint(blob(c, [[1, 17], [14, 14], [32, 12], [50, 14], [63, 17], [52, 20], [32, 18], [12, 20]]), felt, { round: 3, bias: 0.12 });
}

/** Knitted cap with a ribbed cuff. */
export function beanie(c: Canvas, wool: Tones): void {
  c.paint(blob(c, [[13, 20], [15, 8], [25, 0], [39, 0], [49, 8], [51, 20], [32, 17]]), wool, { round: 9, tex: streaks(1.5, 3, 0.16, 4, 2.4) });
  const cuff = blob(c, [[12, 15], [32, 12], [52, 15], [52, 22], [32, 19], [12, 22]]);
  c.paint(cuff, wool, { round: 3, bias: 0.08 });
  for (let x = 14; x < 52; x += 4) stroke(c, [[x, 13], [x, 23]], wool[1], cuff);
}

/** Miner's helmet with a lit lamp. */
export function minerHelmet(c: Canvas, shell: Tones): void {
  c.paint(blob(c, [[13, 18], [16, 6], [32, -1], [48, 6], [52, 18], [32, 17]]), shell, { round: 9 });
  stroke(c, [[21, 3], [18, 9], [18, 16]], col('gold', 0)); stroke(c, [[44, 3], [47, 9], [47, 16]], col('brown', 1));
  c.paint(blob(c, [[7, 19], [18, 16], [32, 15], [47, 16], [58, 19], [47, 21], [32, 20], [18, 21]]), shell, { round: 2.5, bias: -0.06 });
  c.paint(c.circle(32.5, 9, 6.6), IRON_LIT, { round: 3 }); c.paint(c.circle(32.5, 9, 4.6), tones('gold', 1, 2, 2), { round: 3, line: false }); c.flat(c.circle(32, 8.5, 2.6), INK(5));
}

/** Two straps, each with a button, for aprons and braces. */
export function straps(c: Canvas, cloth: Tones, button: number): void {
  for (const x of [12, 47]) { c.paint(c.poly([[x, 53], [x + 6, 51], [x + 6, 68], [x, 68]]), cloth, { round: 3 }); c.fillRect(x + 2, 60, 2, 2, button); }
}

/** Bib of an apron between two straps. */
export function apron(c: Canvas, cloth: Tones, button: number): void {
  c.paint(c.poly([[16, 60], [48, 60], [48, 68], [16, 68]]), cloth, { round: 4 });
  straps(c, cloth, button);
}

/** Open shirt collar. */
export function collar(c: Canvas, cloth: Tones): void {
  c.paint(c.poly([[24, 50], [32, 58], [41, 50], [46, 55], [35, 65], [30, 65], [18, 55]]), cloth, { round: 3, bias: 0.12 });
}

/** Scarf wound round the neck. */
export function scarf(c: Canvas, wool: Tones): void {
  const m = blob(c, [[14, 49], [24, 47], [32, 50], [41, 47], [51, 49], [51, 56], [42, 60], [32, 62], [22, 60], [13, 56]]);
  c.paint(m, wool, { round: 5, tex: streaks(1.5, 2, 0.16, 8, 2) });
  stroke(c, [[15, 53], [25, 55], [35, 56], [49, 51]], wool[1], m); stroke(c, [[20, 58], [31, 59], [43, 56]], wool[1], m);
}

/** Lapels of a heavy coat. */
export function lapels(c: Canvas, cloth: Tones): void {
  for (const p of [[[17, 51], [24, 48], [31, 61], [29, 68], [20, 68]], [[48, 51], [41, 48], [34, 61], [36, 68], [45, 68]]] as Pt[][]) c.paint(c.poly(p), cloth, { round: 4, bias: 0.08 });
}

/** Small brass keepsake on a cord. */
export function pendant(c: Canvas, gem: number): void {
  stroke(c, [[25, 52], [32, 60], [40, 52]], col('brown', 1));
  c.paint(c.circle(32.5, 61, 2.8), BRASS, { round: 2 }); c.fillRect(32, 60, 2, 2, gem);
}

/** Missing front tooth, for a grin or a laugh. */
export const toothGap = (c: Canvas): void => stamp(c, 32, 39, ['..', 'dd', 'dd'], { d: col('red', 0) });
