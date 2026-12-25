import { Canvas, col, eye, INK } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

// ── Wickhound — lanky hound with a lantern-cage ribcage ──────
export const wickhound: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // far legs
    c.shade(c.capsule(24, 40, 26, 57, 2.6, 2.2), 'brown', { levels: [0, 1, 1, 2] });
    c.shade(c.capsule(44, 40, 48, 57, 2.8, 2.2), 'brown', { levels: [0, 1, 1, 2] });
    // tail with flame tip
    c.shade(c.curve([46, 34 + b], [57, 32], [58, 20], 2.6, 1.6), 'brown');
    // torso
    c.shade(c.ellipse(34, 36 + b, 15, 9), 'brown', { levels: [1, 2, 3, 4] });
    // lantern cage: glowing core and bars
    const glow = c.ellipse(33, 37 + b, 8, 6);
    c.shade(glow, 'red', { levels: [3, 3, 4, 4], inner: 'none', bias: t ? 0.1 : 0 });
    c.shade(c.ellipse(33, 38 + b, 4, 3), 'gold', { levels: [1, 2, 2], inner: 'none' });
    for (let x = 26; x <= 40; x += 3) for (let y = 29; y <= 45; y++) if (glow.d[(y + 0) * 64 + x] || c.get(x, y) && Math.abs(y - (37 + b)) < 7 && Math.abs(x - 33) < 9) c.set(x, y + 0, col('brown', 0));
    c.line(25, 31 + b, 41, 31 + b, col('gold', 0));
    c.line(25, 43 + b, 41, 43 + b, col('gold', 0));
    // near legs
    c.shade(c.capsule(21, 40 + b, 19, 57, 3, 2.6), 'brown');
    c.shade(c.capsule(43, 40 + b, 44, 57, 3.2, 2.6), 'brown');
    for (const x of [17, 18, 42, 43, 44]) c.set(x, 58, col('brown', 1));
    // neck & head
    c.shade(c.capsule(24, 33 + b, 15, 22 + b, 5.5, 5), 'brown');
    c.shade(c.ellipse(14, 20 + b, 7.5, 6.5), 'brown');
    c.shade(c.capsule(10, 22 + b, 3, 25 + b, 3.6, 2.8), 'brown', { levels: [2, 3, 4, 5] });
    c.set(2, 24 + b, INK(0)); c.set(2, 25 + b, INK(0)); c.set(3, 24 + b, INK(1));
    // floppy ear
    c.shade(c.curve([17, 15 + b], [24, 16 + b], [23, 27 + b], 3, 2.2), 'brown', { levels: [0, 1, 2, 2] });
    eye(c, 9, 18 + b, { w: 3, h: 3, look: -1, iris: col('red', 1) });
    c.line(4, 27 + b, 9, 27 + b, col('brown', 1));
    // brass collar ring
    c.shade(c.ellipse(21, 30 + b, 3, 4), 'gold', { inner: 'none' });
    c.set(21, 30 + b, col('brown', 1));
    // tail flame
    const f = t ? [58.5, 15, 2.8, 5] : [58, 16, 3.2, 4.4];
    c.shade(c.ellipse(f[0], f[1], f[2], f[3]), 'red', { levels: [2, 3, 4, 4], inner: 'none' });
    c.set(58, 17, col('gold', 2)); c.set(58, 18, col('gold', 2));
    c.outline();
    return c;
  },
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
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // tail flippers
    c.shade(c.ellipse(50, 55, 6, 3, -0.5), 'blue', { levels: [1, 2, 3, 3] });
    c.shade(c.ellipse(52, 51, 5, 2.6, -1.1), 'blue', { levels: [1, 2, 3, 3] });
    // body
    c.shade(c.ellipse(33, 44 + b, 18, 13), 'blue', { levels: [2, 3, 4, 5] });
    c.shade(c.ellipse(27, 47 + b, 10, 8), 'frost', {});
    // head
    c.shade(c.ellipse(24, 31 + b, 13, 11), 'blue', { levels: [2, 3, 4, 5] });
    c.shade(c.ellipse(19, 36 + b, 7, 4.5), 'frost', { inner: 'none' });
    // cork (slightly tilted)
    const ck = t ? 0.12 : 0.05;
    c.shade(c.poly([[18 - ck * 10, 13], [30 - ck * 10, 12], [31, 23 + b], [19, 24 + b]]), 'brown', { levels: [2, 3, 4, 4], round: 3 });
    c.shade(c.ellipse(24.5 - ck * 10, 12.5, 6, 2), 'brown', { levels: [3, 4, 5, 5], inner: 'none' });
    for (const [x, y] of [[21, 16], [26, 18], [23, 21], [28, 15]] as const) c.set(x, y + (y > 18 ? b : 0), col('brown', 1));
    // front flipper
    c.shade(c.capsule(22, 49 + b, 13, 56, 4, 3), 'blue', { levels: [1, 2, 3, 4] });
    eye(c, 13, 27 + b, { w: 4, h: 6, look: -1 });
    eye(c, 24, 27 + b, { w: 4, h: 6, look: -1 });
    c.set(17, 35 + b, INK(0)); c.set(18, 35 + b, INK(0)); c.set(17, 34 + b, INK(1));
    c.set(16, 37 + b, col('blue', 1)); c.set(17, 38 + b, col('blue', 1)); c.set(18, 38 + b, col('blue', 1)); c.set(19, 37 + b, col('blue', 1));
    // whiskers
    c.line(10, 35 + b, 13, 36 + b, col('blue', 1)); c.line(10, 38 + b, 13, 37 + b, col('blue', 1));
    c.line(23, 36 + b, 26, 35 + b, col('blue', 2));
    c.set(11, 33 + b, col('pink', 1)); c.set(28, 34 + b, col('pink', 1)); c.set(29, 34 + b, col('pink', 1));
    // little splash droplets
    if (t) { c.set(46, 30, col('blue', 4)); c.set(48, 28, col('blue', 5)); } else { c.set(45, 31, col('blue', 4)); }
    c.outline();
    return c;
  },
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
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // tail
    c.shade(c.curve([38, 50], [54, 54], [58, 42], 4.2, 2.2), 'brown', { levels: [1, 2, 3, 4] });
    // legs
    c.shade(c.capsule(36, 48, 39, 57, 3.6, 3), 'brown', { levels: [0, 1, 2, 3] });
    c.shade(c.capsule(28, 48, 26, 57, 3.8, 3.2), 'brown');
    c.set(23, 58, col('brown', 1)); c.set(24, 58, col('brown', 1)); c.set(38, 58, col('brown', 0)); c.set(40, 58, col('brown', 0));
    // body
    c.shade(c.ellipse(32, 38 + b, 11, 14), 'brown');
    c.shade(c.ellipse(28, 41 + b, 6, 10), 'brown', { levels: [3, 4, 5, 5], inner: 'none' });
    // satchel strap & bag
    c.line(38, 26 + b, 25, 49 + b, col('green', 1)); c.line(39, 26 + b, 26, 49 + b, col('green', 2));
    c.shade(c.rect(35, 40 + b, 13, 11), 'green', { levels: [1, 2, 3, 4], round: 2 });
    c.shade(c.rect(35, 40 + b, 13, 4), 'green', { levels: [2, 3, 4, 4], round: 1.5 });
    c.set(41, 44 + b, col('gold', 2)); c.set(41, 45 + b, col('gold', 1));
    c.fillRect(44, 37 + b, 3, 4, INK(5)); c.set(45, 38 + b, col('red', 2));
    // head
    c.shade(c.ellipse(27, 20 + b, 10, 8.5), 'brown');
    c.shade(c.ellipse(21, 24 + b, 5.5, 4), 'brown', { levels: [3, 4, 5, 5], inner: 'none' });
    c.set(17, 22 + b, INK(0)); c.set(18, 22 + b, INK(0)); c.set(17, 21 + b, INK(1));
    c.set(18, 26 + b, col('brown', 1)); c.set(19, 26 + b, col('brown', 1)); c.set(20, 26 + b, col('brown', 1));
    eye(c, 20, 16 + b, { w: 3, h: 4, look: -1 });
    eye(c, 28, 16 + b, { w: 3, h: 4, look: -1 });
    c.shade(c.circle(33, 13 + b, 2.6), 'brown', { levels: [1, 2, 3, 3] });
    // courier cap
    c.shade(c.poly([[20, 12 + b], [24, 7 + b], [33, 7 + b], [35, 12 + b]]), 'blue', { levels: [1, 2, 3, 4], round: 2 });
    c.line(16, 12 + b, 26, 12 + b, col('blue', 1)); c.line(16, 13 + b, 23, 13 + b, col('blue', 0));
    c.set(28, 9 + b, col('gold', 2));
    // arm holding a letter
    c.shade(c.capsule(27, 33 + b, 17, 37 + b, 3, 2.6), 'brown');
    c.shade(c.rect(7, 32 + b, 9, 6), 'frost', { round: 1.5 });
    c.line(8, 33 + b, 11, 35 + b, col('slate', 2)); c.line(11, 35 + b, 15, 33 + b, col('slate', 2));
    c.set(11, 36 + b, col('red', 2));
    // whiskers
    c.line(14, 24 + b, 18, 24 + b, col('brown', 1));
    c.outline();
    return c;
  },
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
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // back feet
    c.shade(c.ellipse(44, 56, 4, 2.5), 'brown', { levels: [1, 2, 3, 3] });
    // quill mass: leaves fanned around the back
    const cx = 36, cy = 46 + b;
    const leaves: Array<[number, number]> = [];
    for (let i = 0; i < 9; i++) leaves.push([Math.PI * (1.05 + i * 0.12), 1]);
    c.shade(c.ellipse(36, 45 + b, 15, 11), 'green', { levels: [1, 2, 3, 3] });
    leaves.forEach(([a], i) => {
      const r = 12;
      const x = cx + Math.cos(a) * r * -1 * -1;
      const lx = cx - Math.cos(a) * r;
      const ly = cy + Math.sin(a) * r;
      void x;
      const rot = a + Math.PI / 2;
      c.shade(c.ellipse(lx, ly, 3.4, 7, -rot), i % 3 === 1 ? 'gold' : 'green', { levels: i % 3 === 1 ? [0, 1, 1, 2] : i % 2 ? [2, 3, 4, 5] : [1, 2, 3, 4], round: 2.5 });
      // vein
      c.line(lx + Math.cos(a) * -4, ly + Math.sin(a) * 4 * -1 + 0, lx, ly, i % 3 === 1 ? col('brown', 2) : col('green', 1));
    });
    // ribbon bookmark tucked between the leaves
    c.shade(c.curve([46, 45 + b], [55, 45 + b], [56, 56], 2, 2), 'red', { levels: [1, 2, 2, 3], inner: 'none' });
    c.clear(56, 58); c.clear(56, 57);
    // face
    c.shade(c.ellipse(22, 47 + b, 10, 9), 'brown', { levels: [2, 3, 4, 5] });
    c.shade(c.ellipse(14, 50 + b, 4.5, 3.5), 'brown', { levels: [3, 4, 5, 5], inner: 'none' });
    c.set(10, 49 + b, INK(0)); c.set(11, 49 + b, INK(0)); c.set(10, 50 + b, INK(1));
    eye(c, 14, 43 + b, { w: 3, h: 4, look: -1 });
    eye(c, 21, 43 + b, { w: 3, h: 4, look: -1 });
    c.set(13, 49 + b, col('pink', 1)); c.set(24, 49 + b, col('pink', 1)); c.set(25, 49 + b, col('pink', 1));
    c.set(11, 54 + b, col('brown', 1)); c.set(12, 54 + b, col('brown', 1));
    // front feet
    c.shade(c.ellipse(20, 57, 4, 2.5), 'brown', { levels: [1, 2, 3, 4] });
    c.shade(c.ellipse(32, 57, 4, 2.5), 'brown', { levels: [1, 2, 3, 4] });
    c.outline();
    return c;
  },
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
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // far legs
    c.shade(c.capsule(26, 42, 27, 57, 2.4, 2), 'green', { levels: [0, 1, 1, 2] });
    c.shade(c.capsule(44, 42, 47, 57, 2.4, 2), 'green', { levels: [0, 1, 1, 2] });
    // quill pens sweeping back
    const quills: Array<[number, number, number, number]> = [[26, 34, 34, 10], [31, 33, 42, 11], [36, 33, 49, 15], [41, 34, 55, 21], [45, 36, 59, 29]];
    quills.forEach(([x0, y0, x1, y1], i) => {
      const dy = i % 2 ? t : 0;
      c.shade(c.capsule(x0, y0 + b, x1, y1 + dy, 2.2, 1.2), 'brown', { levels: [3, 4, 5, 5], round: 1.5 });
      c.set(x1, y1 + dy, INK(0)); c.set(x1 - 1, y1 + dy + 1, INK(1));
    });
    // bushy leaf tail
    c.shade(c.curve([46, 40 + b], [58, 44], [60, 34], 4.5, 3), 'green', { levels: [2, 3, 4, 5] });
    c.set(59, 33, col('green', 5)); c.set(60, 35, col('green', 5));
    // body
    c.shade(c.ellipse(35, 40 + b, 13, 7), 'green', { levels: [1, 2, 3, 4] });
    c.shade(c.ellipse(33, 44 + b, 9, 3), 'brown', { levels: [3, 4, 5, 5], inner: 'none' });
    // near legs
    c.shade(c.capsule(22, 42 + b, 20, 57, 2.8, 2.2), 'green', { levels: [1, 2, 3, 4] });
    c.shade(c.capsule(42, 42 + b, 42, 57, 2.8, 2.2), 'green', { levels: [1, 2, 3, 4] });
    for (const x of [18, 19, 40, 41, 42]) c.set(x, 58, col('green', 1));
    // neck mane & head
    c.shade(c.capsule(26, 38 + b, 18, 30 + b, 5, 5), 'green', { levels: [1, 2, 3, 4] });
    c.shade(c.ellipse(16, 29 + b, 7, 6), 'green', { levels: [2, 3, 4, 5] });
    c.shade(c.poly([[13, 27 + b], [2, 32 + b], [13, 34 + b]]), 'brown', { levels: [3, 4, 5, 5], round: 1.5 });
    c.set(2, 32 + b, INK(0)); c.set(3, 32 + b, INK(0));
    // tall ear
    c.shade(c.poly([[15, 25 + b], [19, 13 + b], [22, 26 + b]]), 'green', { levels: [1, 2, 3, 4], round: 1.5 });
    c.line(19, 17 + b, 19, 23 + b, col('pink', 0));
    eye(c, 10, 27 + b, { w: 3, h: 3, look: -1, iris: col('green', 0) });
    c.line(9, 26 + b, 13, 25 + b, col('green', 0)); // stern brow
    // spectacles on the snout (scholar)
    c.set(9, 28 + b, col('gold', 1)); c.set(13, 28 + b, col('gold', 1)); c.set(9, 26 + b, col('gold', 1)); c.set(13, 26 + b, col('gold', 1));
    c.outline();
    return c;
  },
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
