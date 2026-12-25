// Helpers for detailed 64x64 art: smooth outlines, surface texture and hand-placed strokes.
// They work together with Canvas.paint().
import { Canvas, col, info, INK, type Mask, type Pt } from './canvas';
import type { RampName } from '../../src/data/palette';

const SPLINE_STEPS = 8;

/** Palette ids from a ramp, dark to light. */
export const tones = (ramp: RampName, ...pos: number[]): number[] => pos.map((p) => col(ramp, p));

// Shared materials, dark to light.
export const BRASS = [col('brown', 1), ...tones('gold', 0, 0, 1, 2), INK(5)];
export const IRON = [INK(0), ...tones('slate', 0, 0, 1, 1, 2)];
export const IRON_LIT = [INK(0), ...tones('slate', 0, 1, 2), INK(4), INK(5)];
export const SNOW = [INK(2), INK(3), INK(4), INK(5), INK(5)];

/** Points along a smooth curve that passes through every given point. */
export function smooth(pts: Pt[], closed = true): Pt[] {
  const n = pts.length;
  const at = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const out: Pt[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < SPLINE_STEPS; s++) {
      const t = s / SPLINE_STEPS;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

/** Closed organic shape through the given points. */
export const blob = (c: Canvas, pts: Pt[]): Mask => c.poly(smooth(pts));

/** The same shape filled with a single colour. */
export const flat = (c: Canvas, pts: Pt[], color: number): number => c.flat(blob(c, pts), color);

/** Smooth one-pixel stroke. With `on`, it only marks pixels inside that mask. */
export function stroke(c: Canvas, pts: Pt[], color: number, on?: Mask): void {
  const s = smooth(pts, false);
  for (let i = 0; i + 1 < s.length; i++) {
    const [x0, y0] = s[i];
    const [x1, y1] = s[i + 1];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) {
      const x = Math.floor(x0 + ((x1 - x0) * k) / n);
      const y = Math.floor(y0 + ((y1 - y0) * k) / n);
      if (!on || (c.inb(x, y) && on.d[y * c.w + x])) c.set(x, y, color);
    }
  }
}

const hash = (x: number, y: number, seed: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Texture made of short streaks along an angle: fur, bark, beard, brushed metal. */
export function streaks(angle: number, length: number, amount: number, seed = 1, width = 1.6): (x: number, y: number) => number {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return (x, y) => {
    const v = Math.floor((-x * s + y * c) / width);
    const u = Math.floor((x * c + y * s) / length + hash(v, 3, seed));
    return (hash(u, v, seed) - 0.5) * amount;
  };
}

/** Move the pixels of a mask up or down their own ramp: cast shadows and glows. */
export function tint(c: Canvas, m: Mask, steps: number): void {
  for (let i = 0; i < m.d.length; i++) {
    if (!m.d[i] || !c.px[i]) continue;
    const { ramp, pos } = info(c.px[i]);
    c.px[i] = col(ramp, pos + steps);
  }
}

/** Draw rows of single characters at a position; '.' leaves the pixel alone. */
export function stamp(c: Canvas, x: number, y: number, rows: string[], key: Record<string, number>): void {
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') c.set(x + i, y + j, key[ch]); }));
}
