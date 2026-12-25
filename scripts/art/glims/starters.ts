import { Canvas, col, INK } from '../canvas';
import { corkleBattle, dispatterBattle, pressprigBattle, thornquillBattle, wickhoundBattle } from './detailedStarters';
import type { GlimArt } from './types';
import { os } from './util';

// ── Wickhound — lanky hound with a lantern-cage ribcage ──────
export const wickhound: GlimArt = {
  battle: wickhoundBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      os(c, c.capsule(7, 15, 6 + b, 22, 1.6), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.capsule(16, 15, 17 - b, 22, 1.6), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.curve([17, 12], [22, 11], [21, 5], 1.4, 1), 'brown');
      os(c, c.ellipse(12, 13, 7, 4.5), 'brown');
      os(c, c.ellipse(12, 13.5, 3.5, 2.5), 'red', { levels: [3, 3, 4, 4] });
      c.set(11, 12, col('brown', 0)); c.set(11, 13, col('brown', 0)); c.set(11, 14, col('brown', 0)); c.set(13, 12, col('brown', 0)); c.set(13, 13, col('brown', 0)); c.set(13, 14, col('brown', 0));
      os(c, c.capsule(7, 11, 5, 7, 2.5), 'brown');
      os(c, c.ellipse(5, 6, 3.5, 3), 'brown');
      os(c, c.capsule(3, 7, 0.5, 8, 1.5), 'brown', { levels: [2, 3, 4, 5] });
      c.set(4, 5, INK(0)); c.set(0, 7, INK(0));
      os(c, c.capsule(7, 4, 9, 8, 1.3), 'brown', { levels: [0, 1, 1, 2] });
      c.set(21, 3, col('red', 3)); c.set(21, 4, col('gold', 2)); c.set(20, 4, col('red', 3));
      c.set(6 + b, 22, col('brown', 1)); c.set(17 - b, 22, col('brown', 1));
    } else if (dir === 'down') {
      os(c, c.capsule(9, 16, 9, 22 - b, 1.6), 'brown');
      os(c, c.capsule(15, 16, 15, 21 + b, 1.6), 'brown');
      os(c, c.ellipse(12, 14, 5.5, 5), 'brown');
      os(c, c.rect(9, 13, 7, 4), 'red', { levels: [3, 3, 4, 4] });
      for (const x of [9, 11, 13, 15]) for (let y = 12; y <= 17; y++) c.set(x, y, col('brown', 0));
      os(c, c.ellipse(12, 7, 5, 4.5), 'brown');
      os(c, c.ellipse(12, 9, 2.5, 2), 'brown', { levels: [2, 3, 4, 5] });
      c.set(12, 9, INK(0));
      c.set(10, 6, INK(0)); c.set(14, 6, INK(0));
      os(c, c.capsule(7, 4, 6, 9, 1.4), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.capsule(17, 4, 18, 9, 1.4), 'brown', { levels: [0, 1, 1, 2] });
    } else {
      os(c, c.capsule(9, 16, 9, 22 - b, 1.6), 'brown');
      os(c, c.capsule(15, 16, 15, 21 + b, 1.6), 'brown');
      os(c, c.ellipse(12, 14, 5.5, 5), 'brown');
      os(c, c.ellipse(12, 7, 5, 4.5), 'brown');
      os(c, c.capsule(7, 4, 6, 9, 1.4), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.capsule(17, 4, 18, 9, 1.4), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.curve([12, 18], [14, 20], [12, 23], 1.2, 1), 'brown');
      c.set(12, 23, col('red', 3));
    }
    c.outline();
    return c;
  },
};

// ── Corkle — round seal pup with a cork ──────────────────────
export const corkle: GlimArt = {
  battle: corkleBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.ellipse(13, 13, 2.5, 1.6), 'blue', { levels: [1, 2, 3, 3] });
      os(c, c.ellipse(8.5, 11, 5.5, 4), 'blue', { levels: [2, 3, 4, 5] });
      os(c, c.ellipse(5.5, 8.5, 4, 3.5), 'blue', { levels: [2, 3, 4, 5] });
      c.flat(c.rect(4, 3, 4, 3), col('brown', 3)); c.set(4, 3, col('brown', 4)); c.set(5, 3, col('brown', 4));
      c.set(3, 8, INK(0)); c.set(3, 7, INK(0)); c.set(1, 9, INK(0));
      c.set(5 + b, 14, col('blue', 2)); c.set(6 + b, 14, col('blue', 2));
    } else if (dir === 'down') {
      os(c, c.ellipse(8, 11, 5.5, 4), 'blue', { levels: [2, 3, 4, 5] });
      os(c, c.ellipse(8, 11.5, 3, 2.5), 'frost');
      os(c, c.ellipse(8, 7, 4.5, 4), 'blue', { levels: [2, 3, 4, 5] });
      c.flat(c.rect(6, 1, 4, 3), col('brown', 3)); c.set(6, 1, col('brown', 4)); c.set(7, 1, col('brown', 4));
      c.set(6, 6, INK(0)); c.set(6, 7, INK(0)); c.set(10, 6, INK(0)); c.set(10, 7, INK(0)); c.set(8, 8, INK(0));
      c.set(3, 13 - b, col('blue', 2)); c.set(13, 12 + b, col('blue', 2));
    } else {
      os(c, c.ellipse(8, 10.5, 5.5, 4.5), 'blue', { levels: [2, 3, 4, 5] });
      os(c, c.ellipse(8, 6.5, 4.5, 4), 'blue', { levels: [2, 3, 4, 5] });
      c.flat(c.rect(6, 1, 4, 3), col('brown', 3)); c.set(6, 1, col('brown', 4));
      os(c, c.ellipse(8, 15, 2.5, 1.2), 'blue', { levels: [1, 2, 3, 3] });
      c.set(3, 13 - b, col('blue', 2)); c.set(13, 12 + b, col('blue', 2));
    }
    c.outline();
    return c;
  },
};

// ── Dispatter — upright otter courier with a kelp satchel ────
export const dispatter: GlimArt = {
  battle: dispatterBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      os(c, c.curve([14, 19], [21, 21], [21, 15], 1.8, 1), 'brown', { levels: [1, 2, 3, 4] });
      os(c, c.capsule(11, 18, 10 + b, 23, 1.6), 'brown');
      os(c, c.capsule(13, 18, 14 - b, 23, 1.6), 'brown', { levels: [0, 1, 2, 3] });
      os(c, c.ellipse(12, 15, 4.5, 5.5), 'brown');
      os(c, c.rect(14, 15, 5, 4), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(10.5, 7.5, 4.5, 4), 'brown');
      os(c, c.ellipse(7, 9, 2.5, 2), 'brown', { levels: [3, 4, 5, 5] });
      c.set(5, 8, INK(0)); c.set(8, 6, INK(0));
      c.flat(c.rect(8, 2, 6, 2), col('blue', 2)); c.set(7, 4, col('blue', 1)); c.set(6, 4, col('blue', 1));
    } else if (dir === 'down') {
      os(c, c.capsule(10, 18, 10, 23 - b, 1.6), 'brown');
      os(c, c.capsule(14, 18, 14, 22 + b, 1.6), 'brown');
      os(c, c.ellipse(12, 15, 5, 5.5), 'brown');
      os(c, c.ellipse(12, 16, 2.5, 4), 'brown', { levels: [3, 4, 5, 5] });
      c.line(15, 11, 9, 19, col('green', 2));
      os(c, c.ellipse(12, 7.5, 4.5, 4), 'brown');
      os(c, c.ellipse(12, 9, 2.5, 1.8), 'brown', { levels: [3, 4, 5, 5] });
      c.set(12, 9, INK(0)); c.set(10, 7, INK(0)); c.set(14, 7, INK(0));
      c.flat(c.rect(8, 2, 8, 2), col('blue', 2)); c.set(12, 2, col('gold', 2));
    } else {
      os(c, c.curve([12, 19], [15, 21], [12, 23], 1.6, 1), 'brown', { levels: [1, 2, 3, 4] });
      os(c, c.capsule(10, 18, 10, 23 - b, 1.6), 'brown');
      os(c, c.capsule(14, 18, 14, 22 + b, 1.6), 'brown');
      os(c, c.ellipse(12, 15, 5, 5.5), 'brown');
      c.line(9, 11, 15, 19, col('green', 2));
      os(c, c.rect(7, 15, 4, 4), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(12, 7.5, 4.5, 4), 'brown');
      c.flat(c.rect(8, 2, 8, 3), col('blue', 2));
    }
    c.outline();
    return c;
  },
};

// ── Pressprig — hedgehog with pressed-leaf quills ────────────
export const pressprig: GlimArt = {
  battle: pressprigBattle,
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    const leafy = (cx: number, cy: number) => {
      os(c, c.ellipse(cx, cy, 5.5, 4.5), 'green', { levels: [1, 2, 3, 4] });
      for (const [x, y] of [[cx - 4, cy - 3], [cx, cy - 5], [cx + 4, cy - 3], [cx + 5, cy + 1]] as const) os(c, c.ellipse(x, y, 1.6, 2.2), 'green', { levels: [2, 3, 4, 5] });
      for (const [x, y] of [[cx - 1, cy - 5], [cx, cy - 4], [cx + 4, cy - 2], [cx + 3, cy - 3]] as const) c.set(x, y, col('gold', 1));
      c.set(cx + 4, cy + 3, col('red', 2)); c.set(cx + 5, cy + 4, col('red', 2));
    };
    if (dir === 'side') {
      leafy(9, 10);
      os(c, c.ellipse(5, 11, 3.5, 3), 'brown', { levels: [2, 3, 4, 5] });
      c.set(1, 12, INK(0)); c.set(3, 10, INK(0)); c.set(2, 12, col('brown', 4));
      c.set(5 + b, 14, col('brown', 1)); c.set(10 - b, 14, col('brown', 1));
    } else if (dir === 'down') {
      leafy(8, 8);
      os(c, c.ellipse(8, 11, 4, 3.2), 'brown', { levels: [2, 3, 4, 5] });
      c.set(6, 10, INK(0)); c.set(10, 10, INK(0)); c.set(8, 12, INK(0));
      c.set(5, 14 - b, col('brown', 1)); c.set(11, 14 - (1 - b), col('brown', 1));
    } else {
      leafy(8, 9);
      c.set(5, 14 - b, col('brown', 1)); c.set(11, 14 - (1 - b), col('brown', 1));
    }
    c.outline();
    return c;
  },
};

// ── Thornquill — wiry porcupine-fox with quill-pen thorns ────
export const thornquill: GlimArt = {
  battle: thornquillBattle,
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      for (const [x0, y0, x1, y1] of [[11, 12, 14, 4], [14, 12, 19, 5], [16, 13, 22, 9]] as const) {
        c.line(x0, y0, x1, y1, col('brown', 5));
        c.set(x1, y1, INK(0));
      }
      os(c, c.curve([17, 15], [22, 16], [22, 11], 2, 1.4), 'green', { levels: [2, 3, 4, 5] });
      os(c, c.capsule(8, 16, 7 + b, 22, 1.3), 'green');
      os(c, c.capsule(16, 16, 17 - b, 22, 1.3), 'green');
      os(c, c.ellipse(12, 14, 6, 3.5), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(6, 10, 3.5, 3), 'green', { levels: [2, 3, 4, 5] });
      os(c, c.poly([[5, 9], [0, 11], [5, 12]]), 'brown', { levels: [3, 4, 5, 5] });
      os(c, c.poly([[6, 8], [8, 3], [9, 9]]), 'green', { levels: [1, 2, 3, 4] });
      c.set(4, 9, INK(0)); c.set(0, 11, INK(0));
    } else if (dir === 'down') {
      for (const [x1, y1] of [[6, 6], [9, 3], [15, 3], [18, 6]] as const) {
        c.line(12, 12, x1, y1, col('brown', 5));
        c.set(x1, y1, INK(0));
      }
      os(c, c.capsule(9, 16, 9, 22 - b, 1.3), 'green');
      os(c, c.capsule(15, 16, 15, 21 + b, 1.3), 'green');
      os(c, c.ellipse(12, 15, 4.5, 4), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(12, 10, 4, 3.5), 'green', { levels: [2, 3, 4, 5] });
      os(c, c.poly([[10, 11], [12, 15], [14, 11]]), 'brown', { levels: [3, 4, 5, 5] });
      os(c, c.poly([[8, 9], [8, 4], [11, 8]]), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[16, 9], [16, 4], [13, 8]]), 'green', { levels: [1, 2, 3, 4] });
      c.set(10, 10, INK(0)); c.set(14, 10, INK(0)); c.set(12, 15, INK(0));
    } else {
      for (const [x1, y1] of [[6, 7], [9, 4], [15, 4], [18, 7]] as const) {
        c.line(12, 14, x1, y1, col('brown', 5));
        c.set(x1, y1, INK(0));
      }
      os(c, c.capsule(9, 16, 9, 22 - b, 1.3), 'green');
      os(c, c.capsule(15, 16, 15, 21 + b, 1.3), 'green');
      os(c, c.ellipse(12, 15, 4.5, 4), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(12, 10, 4, 3.5), 'green', { levels: [1, 2, 3, 4] });
      os(c, c.curve([12, 18], [14, 21], [12, 23], 1.8, 1.4), 'green', { levels: [2, 3, 4, 5] });
    }
    c.outline();
    return c;
  },
};
