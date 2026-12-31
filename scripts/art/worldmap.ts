// The travel map and its markers.
import { Canvas, col, INK } from './canvas';

export const MAP_W = 304;
export const MAP_H = 226;
const hash = (x: number, y: number, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };

/** Low-frequency wobble that makes coasts look hand-drawn. */
const wobble = (x: number, y: number) => Math.sin(x / 9 + y / 17) * 4 + Math.sin(y / 7 - x / 23) * 3 + Math.sin((x + y) / 4) * 1.4;

/** Above 0 is land. The mainland fills the north and east; the Market has its own shoals. */
function land(x: number, y: number): number {
  const coast = y < 150 ? x - (112 + (y > 90 ? (y - 90) * 0.35 : (90 - y) * 0.12)) : Math.min(x - 133, 184 - y + (x > 220 ? (x - 220) * 0.35 : 0));
  return coast + wobble(x, y);
}
const shoal = (x: number, y: number) => 30 - Math.hypot((x - 65) * 0.62, (y - 164) * 0.5) + wobble(x, y);

/** Galehook: a tall island of cliffs in the northwest. */
const cliffs = (x: number, y: number) => 27 - Math.hypot((x - 48) * 0.78, (y - 62) * 0.62) + wobble(x, y) * 0.6;

/** Palefrost: the white northern shore between the cliffs and the mainland. */
const snow = (x: number, y: number) => Math.max(29 - Math.hypot((x - 108) * 0.86, (y - 20) * 0.72), 20 - Math.hypot((x - 78) * 0.8, (y - 10) * 0.9)) + wobble(x, y) * 0.6;

export function worldMap(): Canvas {
  const c = new Canvas(MAP_W, MAP_H);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const l = land(x, y);
    const h = hash(x, y);
    let v: number;
    if (snow(x, y) > 0) v = snow(x, y) < 2 && l <= 0 ? col('slate', 2) : snow(x, y + 5) <= 0 ? col('frost', 0) : h > 0.94 ? col('frost', 0) : h < 0.03 ? col('blue', 4) : col('frost', 1);
    else if (l > 0) {
      const ember = y < 84 + wobble(y, x) * 1.5;
      if (l < 3) v = col('brown', 5);
      else if (ember) v = h > 0.93 ? col('ink', 3) : h < 0.08 ? col('brown', 1) : (x + y) % 7 === 0 ? col('ink', 1) : col('ink', 2);
      else if (l < 9 && y > 130) v = col('brown', 4);
      else v = h > 0.94 ? col('green', 4) : h < 0.05 ? col('green', 2) : col('green', 3);
    } else if (cliffs(x, y) > 0) {
      // meadow on top, and rock wherever the ground drops off to the south
      v = cliffs(x, y + 6) <= 0 ? (h > 0.7 ? col('slate', 0) : col('slate', 1)) : cliffs(x, y + 8) <= 0 ? col('slate', 2) : h > 0.93 ? col('gold', 2) : h < 0.07 ? col('green', 3) : col('green', 4);
    } else if (shoal(x, y) > 0) v = shoal(x, y) < 2 ? col('teal', 2) : h > 0.93 ? col('teal', 2) : col('teal', 1);
    else if (l > -3) v = col('blue', 4);
    else if (l > -9) v = col('blue', 3);
    else v = y % 9 === 4 && (x + y * 5) % 23 < 5 ? col('blue', 3) : col('blue', 2);
    c.set(x, y, v);
  }
  // roads, and the ferry line
  const trail = (pts: Array<[number, number]>, color: number, gap = 0) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) if (!gap || k % (gap * 2) < gap) c.fillRect(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), 2, 2, color);
    }
  };
  trail([[176, 164], [178, 148], [192, 136], [200, 116], [196, 98], [180, 84], [173, 58]], col('brown', 4));
  trail([[174, 58], [196, 62], [222, 54], [250, 54]], col('brown', 4));
  trail([[170, 184], [150, 196], [116, 190], [96, 166], [78, 146]], col('blue', 5), 4);
  // the sky-lift, on its long cable
  trail([[62, 130], [54, 92]], INK(5), 2);
  // peaks around Cindermouth
  for (const [x, y, s] of [[134, 24, 13], [152, 14, 15], [206, 18, 16], [232, 24, 13], [272, 20, 17], [290, 40, 12], [284, 72, 11], [222, 78, 9], [140, 70, 10]] as const) {
    c.shade(c.poly([[x - s, y + s], [x, y - s], [x + s, y + s]]), 'slate', { levels: [0, 0, 1, 2], round: 4 });
    if (s > 12) c.flat(c.poly([[x - 3, y - s + 5], [x, y - s], [x + 3, y - s + 5]]), col('red', 3));
  }
  // the lava lake
  c.flat(c.ellipse(178, 33, 19, 6), col('red', 2));
  c.flat(c.ellipse(178, 32, 15, 3.6), col('red', 3));
  // trees, thickest around Mossback
  for (let i = 0; i < 260; i++) {
    const x = 118 + Math.floor(hash(i, 1) * 180);
    const y = 88 + Math.floor(hash(i, 2) * 84);
    if (land(x, y) < 12 || hash(i, 3) < Math.hypot(x - 204, (y - 112) * 1.6) / 105) continue;
    if (Math.hypot(x - 176, y - 166) < 20 || (Math.abs(x - 200) < 12 && y > 98 && y < 124)) continue;
    c.shade(c.circle(x, y, 3 + hash(i, 4)), 'green', { levels: [0, 1, 2, 3] });
    c.set(x, y + 4, col('brown', 1));
  }
  // little houses: Wickham, Cindermouth and the Market
  const house = (x: number, y: number, roof: 'red' | 'teal' | 'slate' | 'blue') => {
    c.fillRect(x, y, 7, 4, col('brown', 5)); c.fillRect(x + 3, y + 1, 2, 3, col('brown', 1));
    c.flat(c.poly([[x - 1, y], [x + 3.5, y - 5], [x + 8, y]]), col(roof, 1));
    c.line(x - 1, y, x + 7, y, INK(0));
  };
  for (const [x, y, r] of [[153, 160, 'red'], [192, 160, 'teal'], [159, 171, 'blue'], [190, 173, 'red'], [150, 48, 'slate'], [187, 46, 'red'], [154, 62, 'red']] as const) house(x, y, r);
  for (const [x, y, r] of [[43, 132, 'red'], [80, 129, 'teal'], [48, 146, 'blue'], [80, 147, 'red']] as const) {
    c.fillRect(x - 2, y + 4, 11, 2, col('brown', 2)); c.fillRect(x, y + 6, 1, 3, col('brown', 1)); c.fillRect(x + 6, y + 6, 1, 3, col('brown', 1));
    house(x, y, r);
  }
  // drowned roofs, and the wreck
  for (const [x, y] of [[40, 182], [80, 181], [86, 198], [36, 200]] as const) { c.flat(c.poly([[x, y + 5], [x + 4, y], [x + 10, y + 5]]), col('slate', 1)); c.line(x - 1, y + 6, x + 11, y + 6, col('teal', 2)); }
  c.line(104, 176, 107, 186, col('brown', 2)); c.line(100, 180, 109, 178, col('brown', 2)); c.flat(c.poly([[97, 185], [112, 183], [109, 189], [100, 189]]), col('brown', 1));
  // Galehook: peaks, houses and a windmill
  for (const [x, y, s] of [[34, 48, 12], [58, 42, 15], [46, 34, 10]] as const) c.shade(c.poly([[x - s, y + s], [x - 2, y - s], [x + 3, y - s + 2], [x + s, y + s]]), 'slate', { levels: [0, 1, 2, 2], round: 4 });
  for (const [x, y, r] of [[30, 76, 'red'], [64, 78, 'teal'], [56, 68, 'blue']] as const) house(x, y, r);
  c.flat(c.poly([[38, 80], [40, 70], [44, 70], [46, 80]]), INK(4)); for (const s of [-1, 1]) { c.line(42 - 5, 70 - 5 * s, 42 + 5, 70 + 5 * s, col('brown', 1)); }
  trail([[54, 72], [48, 58], [46, 50]], col('gold', 2), 1);
  // Palefrost: white peaks, pines and roofs, and the road over the pass
  for (const [x, y, s] of [[96, 9, 10], [126, 10, 13], [104, 5, 9]] as const) {
    c.shade(c.poly([[x - s, y + s], [x, y - s], [x + s, y + s]]), 'slate', { levels: [0, 1, 2, 2], round: 4 });
    c.flat(c.poly([[x - s * 0.5, y], [x, y - s], [x + s * 0.5, y], [x + 1, y - 2], [x - 2, y + 2]]), INK(5));
  }
  for (const [x, y] of [[84, 34], [90, 40], [128, 34], [122, 42], [132, 28], [96, 47], [110, 50]] as const) { c.shade(c.poly([[x - 4, y + 4], [x, y - 5], [x + 4, y + 4]]), 'teal', { levels: [0, 0, 1], round: 2 }); c.fillRect(x - 1, y - 4, 2, 2, INK(5)); }
  for (const [x, y, r] of [[93, 28, 'red'], [122, 24, 'blue'], [100, 38, 'teal']] as const) house(x, y, r);
  trail([[50, 42], [66, 34], [84, 32], [108, 30]], col('slate', 1), 2);
  // the snowfields: a frozen lake
  c.flat(c.ellipse(74, 18, 9, 3.4), col('blue', 4)); c.line(68, 18, 72, 17, INK(5)); c.line(75, 19, 79, 18, INK(5));
  trail([[106, 24], [96, 23], [86, 19]], col('slate', 1), 2);
  // the way over the frozen sea, and the lighthouse on its rock
  trail([[108, 40], [106, 56], [101, 80]], col('frost', 1), 2);
  c.flat(c.ellipse(100, 91, 11, 5), col('blue', 4)); c.shade(c.ellipse(100, 90, 9, 4), 'slate', { levels: [0, 1, 1, 2], round: 3 });
  c.flat(c.poly([[97, 90], [98, 76], [102, 76], [103, 90]]), INK(4)); c.fillRect(101, 76, 1, 14, INK(3)); c.fillRect(98, 80, 4, 2, col('blue', 1)); c.fillRect(97, 85, 5, 2, col('blue', 1));
  c.fillRect(97, 75, 6, 1, INK(1)); c.fillRect(98, 72, 4, 3, col('blue', 0)); c.line(98, 71, 101, 71, INK(1)); c.fillRect(99, 70, 2, 1, INK(1));
  // smoke over the depths, and a compass rose in the open sea
  for (const [x, y, r] of [[262, 34, 3], [266, 28, 2.4], [264, 23, 1.8]] as const) c.flat(c.circle(x, y, r), col('ink', 3));
  const [rx, ry] = [212, 207];
  c.flat(c.poly([[rx, ry - 12], [rx + 3, ry], [rx, ry + 12], [rx - 3, ry]]), col('ink', 5));
  c.flat(c.poly([[rx - 12, ry], [rx, ry - 3], [rx + 12, ry], [rx, ry + 3]]), col('ink', 4));
  c.flat(c.poly([[rx, ry - 12], [rx + 3, ry], [rx - 3, ry]]), col('red', 2));
  return c;
}

/** Clouds that hide a place until it has been found. */
export function mapClouds(): Canvas {
  const c = new Canvas(88, 58);
  for (const [x, y, r] of [[16, 34, 12], [70, 34, 13], [30, 42, 13], [54, 43, 13], [28, 22, 14], [56, 20, 15], [43, 30, 18]] as const) c.shade(c.circle(x, y, r), 'ink', { levels: [3, 4, 5, 5], inner: 'none' });
  return c;
}

export const MARK_FRAMES = 4;

/** Marker frames: lit Waylamp, dark Waylamp, wild area, quest. */
export function mapMarks(): Canvas {
  const c = new Canvas(16 * MARK_FRAMES, 16);
  for (const lit of [true, false]) {
    const t = new Canvas(16, 16);
    t.fillRect(7, 9, 2, 5, col('slate', 0)); t.fillRect(5, 13, 6, 2, col('slate', 1));
    t.shade(t.circle(8, 6, 4.4), lit ? 'gold' : 'slate', { round: 2 });
    if (lit) t.fillRect(7, 5, 2, 2, col('ink', 5));
    t.fillRect(6, 1, 4, 1, col('slate', 0));
    t.outline();
    c.blit(t, lit ? 0 : 16, 0);
  }
  const w = new Canvas(16, 16);
  w.shade(w.poly([[8, 1], [14, 8], [8, 15], [2, 8]]), 'green', { levels: [2, 3, 4, 5], round: 2 });
  w.fillRect(7, 5, 2, 6, col('green', 0)); w.fillRect(5, 7, 6, 2, col('green', 0));
  w.outline();
  c.blit(w, 32, 0);
  const q = new Canvas(16, 16);
  q.shade(q.poly([[8, 1], [10, 6], [15, 6], [11, 9.5], [12.6, 15], [8, 11.6], [3.4, 15], [5, 9.5], [1, 6], [6, 6]]), 'red', { levels: [1, 2, 3, 4], round: 1.5 });
  q.outline();
  c.blit(q, 48, 0);
  return c;
}
