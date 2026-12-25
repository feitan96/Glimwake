// Shared parts for battle figures of ordinary build, turned to the left. `b` is the idle bob.
import { Canvas, INK, type Mask, type Pt } from '../canvas';
import { blob, stroke } from '../detail';

/** Two legs with the near foot forward, in ankle boots. */
export function legs(c: Canvas, trousers: number[], boots: number[]): void {
  c.paint(blob(c, [[32, 41], [42, 41], [44, 49], [43, 57], [36, 57], [34, 49]]), trousers, { round: 5, bias: -0.14 });
  c.paint(blob(c, [[22, 41], [34, 41], [31, 50], [27, 57], [20, 57], [21, 49]]), trousers, { round: 5, bias: 0.08 });
  c.paint(blob(c, [[35, 53], [44, 53], [45, 59], [44, 62], [32, 62], [32, 59]]), boots, { round: 3 });
  c.paint(blob(c, [[19, 53], [28, 53], [29, 59], [28, 62], [14, 62], [14, 59]]), boots, { round: 3, bias: 0.08 });
}

/** Far arm with the fist on the hip. */
export function hipArm(c: Canvas, sleeve: number[], skin: number[], b: number): void {
  c.paint(blob(c, [[39, 26 + b], [44, 27 + b], [51, 34 + b], [50, 38 + b], [43, 41 + b], [41, 38 + b], [44, 35 + b], [39, 32 + b]]), sleeve, { round: 4, bias: -0.14 });
  c.paint(c.circle(41.5, 40 + b, 2.8), skin, { round: 3, bias: -0.1 });
}

/** Arm through shoulder, elbow and hand. With `bare` the sleeve stops at the elbow. */
export function arm(c: Canvas, sleeve: number[], skin: number[], [sh, el, ha]: [Pt, Pt, Pt], o: { bare?: boolean; r?: number; bias?: number } = {}): void {
  const { bare = false, r = 4, bias = 0.12 } = o;
  const upper = c.capsule(sh[0], sh[1], el[0], el[1], r, r * 0.85);
  const fore = c.capsule(el[0], el[1], ha[0], ha[1], r * 0.8, r * 0.68);
  if (bare) {
    c.paint(fore, skin, { round: r, bias });
    c.paint(upper, sleeve, { round: r, bias });
  } else c.paint(Canvas.union(upper, fore), sleeve, { round: r, bias });
  c.paint(c.circle(ha[0], ha[1], r * 0.76), skin, { round: 3, bias: bias - 0.06 });
}

/** Shirt or jacket from the shoulders to the hips. Returns its mask for folds and trim. */
export function torso(c: Canvas, cloth: number[], b: number): Mask {
  const m = blob(c, [[21, 26 + b], [27, 23 + b], [37, 23 + b], [42, 27 + b], [41, 35 + b], [43, 44], [34, 46], [21, 44], [22, 35 + b]]);
  c.paint(m, cloth, { round: 7 });
  return m;
}

export function head(c: Canvas, skin: number[], b: number): void {
  c.paint(blob(c, [[20, 13 + b], [22, 6 + b], [30, 3 + b], [38, 6 + b], [40, 13 + b], [37, 20 + b], [30, 24 + b], [23, 21 + b], [20, 17 + b]]), skin.slice(1), { round: 5, grad: 0.16, bias: 0.12 });
  c.paint(blob(c, [[36, 13 + b], [39, 12 + b], [39, 17 + b], [36, 18 + b]]), skin, { round: 2, bias: -0.06 });
}

/** Broad-brimmed hat with a band, for the battle head. */
export function wideHat(c: Canvas, felt: number[], band: number, b: number): void {
  c.paint(blob(c, [[22, 9 + b], [24, 2 + b], [31, 0 + b], [38, 2 + b], [41, 9 + b]]), felt, { round: 5, bias: 0.04 });
  for (const y of [6, 7]) stroke(c, [[23, y + b], [32, y - 1 + b], [40, y + b]], band);
  c.paint(blob(c, [[11, 11 + b], [20, 9 + b], [32, 7 + b], [44, 8 + b], [52, 11 + b], [44, 13 + b], [32, 12 + b], [20, 14 + b]]), felt, { round: 3, bias: 0.12 });
}

/** Closed smile for the battle head. */
export const smile = (c: Canvas, b: number, lip: number): void => { c.line(24, 20 + b, 28, 20 + b, lip); c.set(29, 19 + b, lip); };

/** Small open mouth for the battle head. */
export const shout = (c: Canvas, b: number, inside: number): void => { c.fillRect(23, 19 + b, 5, 2, inside); c.fillRect(24, 19 + b, 3, 1, INK(5)); };
