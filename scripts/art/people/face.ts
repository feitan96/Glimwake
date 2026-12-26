// Shared parts for people: skin tones and portrait features.
import { col, INK, type Canvas, type Pt } from '../canvas';
import { blob, BRASS, stamp, stroke, tones } from '../detail';

/** Skin, dark to light. Each has six steps so shading can use the same positions for everyone. */
export const FAIR_SKIN = tones('tan', 1, 2, 3, 4, 5, 5);
export const TAN_SKIN = tones('tan', 1, 2, 2, 3, 4, 5);
export const BROWN_SKIN = tones('tan', 0, 1, 2, 2, 3, 4);
export const DEEP_SKIN = tones('tan', 0, 0, 1, 2, 3, 4);

interface EyeLook {
  skin: number[];
  /** Iris, dark then light. */
  iris: [number, number];
  lash?: number;
  /** Half-lowered lids. */
  calm?: boolean;
}

/** Portrait eye, seven pixels wide, with its top left corner at x, y. */
export function portraitEye(c: Canvas, x: number, y: number, look: EyeLook): void {
  const key = { k: look.lash ?? INK(0), w: INK(4), h: INK(5), i: look.iris[0], j: look.iris[1], o: INK(0), l: look.skin[2], s: look.skin[3] };
  stamp(c, x, y, look.calm
    ? ['.sssss.', '.kkkkk.', 'kkhoikk', '.wiojw.', '..lll..']
    : ['.kkkkk.', 'kkhiikk', 'kwhooiw', '.wiooiw', '.wjjjw.', '..lll..'], key);
}

/** Portrait eye closed in a wink. */
export function portraitWink(c: Canvas, x: number, y: number, skin: number[]): void {
  stroke(c, [[x, y + 1], [x + 3, y - 1], [x + 6, y + 1]], INK(0)); stroke(c, [[x, y + 2], [x + 3, y], [x + 6, y + 2]], INK(0));
  c.line(x + 2, y + 3, x + 5, y + 3, skin[2]);
}

/** Portrait shoulders in a plain garment, with a fold at each sleeve. */
export function bust(c: Canvas, cloth: number[]): void {
  const body = blob(c, [[0, 68], [3, 57], [13, 51], [24, 48], [42, 48], [53, 51], [61, 57], [64, 68]]);
  c.paint(body, cloth, { round: 8, grad: 0.3 });
  stroke(c, [[12, 57], [14, 61], [13, 66]], cloth[1], body);
  stroke(c, [[51, 57], [50, 61], [52, 66]], cloth[1], body);
}

/** Portrait neck and head with a soft shadow under the jaw. Hair and features go on top. */
export function portraitHead(c: Canvas, skin: number[], head: Pt[], neck: Pt[]): void {
  c.paint(blob(c, neck), skin, { round: 5, bias: -0.24 });
  c.paint(blob(c, head), skin.slice(1), { round: 7, grad: 0.16, bias: 0.12 });
}

/** Small portrait nose: a lit bridge, a shaded side and the tip. */
export function portraitNose(c: Canvas, x: number, y: number, skin: number[]): void {
  stroke(c, [[x + 1, y - 5], [x + 2, y - 2], [x + 2, y]], skin[3]);
  c.fillRect(x - 1, y - 2, 2, 2, skin[5]);
  c.fillRect(x - 1, y + 1, 3, 1, skin[2]);
}

/** Battle eye for a figure facing left; the far eye is one pixel narrower. */
export function battleEyes(c: Canvas, far: Pt, near: Pt, iris: number): void {
  stamp(c, far[0], far[1], ['kk', 'iw', 'iw'], { k: INK(0), i: iris, w: INK(5) });
  stamp(c, near[0], near[1], ['kkk', 'iiw', 'iiw'], { k: INK(0), i: iris, w: INK(5) });
}

/** Rosy cheek for portraits. */
export const blush = (c: Canvas, x: number, y: number, w: number): void => c.fillRect(x, y, w, 2, col('pink', 2));

/** Brass goggles pushed up on the brow. */
export function goggles(c: Canvas, xs: number[], y: number, r: number): void {
  for (const x of xs) { c.paint(c.circle(x, y, r), BRASS, { round: 2 }); c.paint(c.circle(x, y, r * 0.6), tones('green', 0, 1, 3), { round: 2, line: false }); c.set(x - 1, y - 1, INK(5)); }
}

/** Round portrait spectacles around eyes drawn at x = 21 and 36. */
export function portraitGlasses(c: Canvas, y: number, frame: number): void {
  for (const x of [24, 39.5]) {
    for (let a = 0; a < 32; a++) c.set(Math.round(x + Math.cos((a / 32) * Math.PI * 2) * 6), Math.round(y + Math.sin((a / 32) * Math.PI * 2) * 5.4), frame);
    c.line(x - 4, y - 2, x - 2, y - 4, INK(5));
  }
  c.line(30, y - 1, 33, y - 1, frame); c.line(16, y - 1, 18, y - 1, frame); c.line(46, y - 1, 49, y - 2, frame);
}
