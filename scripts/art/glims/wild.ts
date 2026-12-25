import { Canvas, col, eye, INK } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

// ── Filamite — caterpillar with a glowing bulb filament ──────
export const filamite: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // body segments, rear to front
    const segs: Array<[number, number, number]> = [[52, 52, 5.5], [45, 50 - b, 6.5], [37, 49, 7.5], [29, 48 - b, 8]];
    segs.forEach(([x, y, r], i) => {
      c.shade(c.circle(x, y, r), 'gold', { levels: [0, 1, 1, 2] });
      c.line(x - 1, y - r + 1, x + 1, y + r - 1, col('gold', 0));
      c.set(x, y + r, col('slate', 0)); c.set(x - 2, y + r - 1, col('slate', 0));
      if (i % 2 === 0) c.set(x - 2, y - r + 2, col('gold', 2));
    });
    // head
    c.shade(c.circle(18, 42 + b, 10), 'gold', { levels: [0, 1, 2, 2] });
    // bulb screw base
    c.shade(c.rect(14, 27 + b, 8, 5), 'slate', { levels: [0, 1, 2], round: 1 });
    c.line(14, 29 + b, 21, 28 + b, col('slate', 0)); c.line(14, 31 + b, 21, 30 + b, col('slate', 0));
    // glass bulb
    c.shade(c.ellipse(18, 18 + b, 7, 8.5), 'frost', { inner: 'none' });
    c.set(14, 13 + b, INK(5)); c.set(14, 14 + b, INK(5)); c.set(15, 12 + b, INK(5));
    // filament
    const fy = 19 + b;
    const fc = t ? col('gold', 2) : col('red', 4);
    for (const [x, y] of [[15, fy], [16, fy - 2], [17, fy], [18, fy - 2], [19, fy], [20, fy - 2], [21, fy]] as const) c.set(x, y, fc);
    c.line(16, fy + 1, 16, fy + 6, col('slate', 1)); c.line(20, fy + 1, 20, fy + 6, col('slate', 1));
    // glow sparks
    if (t) { c.set(8, 14, col('gold', 2)); c.set(28, 12, col('gold', 2)); c.set(27, 22, col('gold', 1)); }
    else { c.set(9, 18, col('gold', 2)); c.set(27, 15, col('gold', 2)); }
    eye(c, 11, 40 + b, { w: 4, h: 5, look: -1 });
    eye(c, 19, 40 + b, { w: 3, h: 5, look: -1 });
    c.set(14, 47 + b, col('gold', 0)); c.set(15, 48 + b, col('gold', 0)); c.set(16, 47 + b, col('gold', 0));
    c.set(9, 46 + b, col('red', 3)); c.set(22, 46 + b, col('red', 3));
    // stubby feet
    for (const x of [24, 33, 42, 50]) c.fillRect(x, 56, 2, 2, col('gold', 0));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.circle(13, 12, 2.5), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(10, 12 - b, 3), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(5, 10, 3.5), 'gold', { levels: [0, 1, 2, 2] });
      c.set(3, 9, INK(0)); c.set(3, 10, INK(0));
      c.flat(c.rect(4, 5, 3, 1), col('slate', 1));
      os(c, c.ellipse(5.5, 3, 2.5, 2.5), 'frost');
      c.set(5, 3, col('gold', 2));
    } else {
      os(c, c.circle(8, 13, 2.5), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(8, 10.5 - b, 3.2), 'gold', { levels: [0, 1, 1, 2] });
      os(c, c.circle(8, 8, 3.8), 'gold', { levels: [0, 1, 2, 2] });
      if (dir === 'down') { c.set(6, 8, INK(0)); c.set(10, 8, INK(0)); c.set(6, 7, INK(0)); c.set(10, 7, INK(0)); }
      c.flat(c.rect(7, 3, 3, 1), col('slate', 1));
      os(c, c.ellipse(8.5, 1.5, 2.5, 2), 'frost');
      c.set(8, 1, col('gold', 2));
    }
    c.outline();
    return c;
  },
};

// ── Cocoil — humming copper-coil cocoon ──────────────────────
export const cocoil: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    c.shade(c.ellipse(32, 57, 15, 4), 'slate', { levels: [0, 1, 2] });
    const rings = [[11, 8], [18, 10], [25, 12], [32, 13], [39, 13], [46, 12], [52, 9]];
    for (let i = rings.length - 1; i >= 0; i--) {
      const [y, rx] = rings[i];
      c.shade(c.ellipse(32, y + 1, rx, 4.2), 'brown', { levels: [1, 2, 3, 4] });
      c.line(32 - rx + 2, y - 1, 32 + rx - 4, y - 2, col('gold', 1));
    }
    // top hook
    c.shade(c.curve([32, 8], [36, 2], [30, 2], 1.4), 'slate', { levels: [0, 1, 2] });
    // face peeking through a gap
    c.shade(c.ellipse(30, 32, 9, 4.5), 'slate', { levels: [0, 0, 1] , inner: 'none'});
    const e = t ? col('gold', 2) : col('gold', 1);
    c.line(24, 32, 27, 33, e); c.line(32, 33, 35, 32, e);
    c.set(29, 34, col('gold', 0)); c.set(30, 34, col('gold', 0));
    // sparks
    const sp = t ? [[14, 20], [50, 28], [16, 44]] : [[48, 16], [13, 30], [50, 44]];
    for (const [x, y] of sp) { c.set(x, y, col('gold', 2)); c.set(x + 1, y - 1, col('gold', 2)); c.set(x - 1, y + 1, col('gold', 1)); }
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    os(c, c.ellipse(8, 14.5, 5, 1.5), 'slate', { levels: [0, 1, 2] });
    for (const [y, rx] of [[3, 3], [6, 4.5], [9, 5], [12, 4]] as const) {
      os(c, c.ellipse(8, y, rx, 1.8), 'brown', { levels: [1, 2, 3, 4] });
      c.set(7, y - 1, col('gold', 1));
    }
    if (dir === 'down') { c.set(6, 8, col('gold', 2)); c.set(9, 8, col('gold', 2)); }
    if (dir === 'side') c.set(5, 8, col('gold', 2));
    if (t) c.set(14, 4, col('gold', 2));
    else c.set(2, 6, col('gold', 2));
    c.outline();
    return c;
  },
};

// ── Rivetoad — riveted stone toad ────────────────────────────
export const rivetoad: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // back leg
    c.shade(c.ellipse(46, 50, 9, 7), 'slate', { levels: [0, 1, 1, 2] });
    c.shade(c.ellipse(50, 57, 7, 2.5), 'slate', { levels: [0, 1, 2] });
    // body
    c.shade(c.ellipse(32, 45 + b, 21, 12), 'slate', { levels: [0, 1, 2, 2] });
    c.shade(c.ellipse(26, 52 + b, 14, 4.5), 'brown', { levels: [3, 4, 5, 5], inner: 'none' });
    // eye bumps
    c.shade(c.circle(19, 33 + b, 5.5), 'slate', { levels: [0, 1, 2, 2] });
    c.shade(c.circle(31, 31 + b, 5.5), 'slate', { levels: [0, 1, 2, 2] });
    eye(c, 16, 31 + b, { w: 4, h: 4, look: -1, iris: col('red', 1), lid: col('slate', 0) });
    eye(c, 29, 29 + b, { w: 4, h: 4, look: -1, iris: col('red', 1), lid: col('slate', 0) });
    // rivets along the back
    for (const [x, y] of [[26, 38], [33, 37], [40, 38], [47, 41], [21, 43], [37, 44], [45, 47]] as const) {
      c.fillRect(x, y + b, 3, 3, col('ink', 3));
      c.set(x, y + b, col('ink', 5));
      c.set(x + 2, y + 2 + b, col('slate', 0));
    }
    // wide mouth
    for (let x = 10; x <= 30; x++) c.set(x, 45 + b + Math.round(Math.sin(((x - 10) / 20) * Math.PI) * 2), col('slate', 0));
    c.set(10, 44 + b, col('slate', 0));
    // ash smudge
    c.set(40, 34 + b, col('ink', 1)); c.set(41, 34 + b, col('ink', 2)); c.set(42, 35 + b, col('ink', 1));
    // front legs splayed
    c.shade(c.capsule(16, 50 + b, 9, 57, 4.2, 3), 'slate', { levels: [0, 1, 2, 2] });
    c.shade(c.capsule(30, 52 + b, 30, 57, 4, 3), 'slate', { levels: [0, 1, 2, 2] });
    for (const x of [5, 7, 9, 28, 30, 32]) c.set(x, 58, col('slate', 2));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      os(c, c.ellipse(16, 19, 4.5, 3.5), 'slate', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(12, 17 - b, 8.5, 5), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.circle(7, 12 - b, 2.5), 'slate', { levels: [0, 1, 2, 2] });
      c.set(6, 12 - b, col('red', 2));
      c.line(4, 18 - b, 11, 19 - b, col('slate', 0));
      for (const x of [11, 15, 18]) c.set(x, 14 - b, col('ink', 4));
      os(c, c.capsule(6, 20, 4, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    } else {
      os(c, c.ellipse(12, 17 - b, 8.5, 5.5), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.circle(8, 12 - b, 2.5), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.circle(16, 12 - b, 2.5), 'slate', { levels: [0, 1, 2, 2] });
      if (dir === 'down') {
        c.set(8, 12 - b, col('red', 2)); c.set(16, 12 - b, col('red', 2));
        c.line(7, 19 - b, 17, 19 - b, col('slate', 0));
      } else {
        for (const x of [9, 12, 15]) c.set(x, 16 - b, col('ink', 4));
      }
      os(c, c.capsule(5, 20, 3, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
      os(c, c.capsule(19, 20, 21, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    }
    c.outline();
    return c;
  },
};

// ── Puffkin — tiny puffball mushroom ─────────────────────────
export const puffkin: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    c.shade(c.ellipse(26, 57, 4, 2.4), 'brown', { levels: [2, 3, 4, 4] });
    c.shade(c.ellipse(38, 57, 4, 2.4), 'brown', { levels: [2, 3, 4, 4] });
    // stem/body
    c.shade(c.ellipse(32, 47, 11, 10), 'brown', { levels: [3, 4, 5, 5] });
    // cap
    c.shade(c.ellipse(32, 33 + b, 19, 13 - b * 0.5), 'pink');
    c.shade(c.ellipse(32, 41 + b, 15, 2.6), 'brown', { levels: [2, 2, 3, 3], inner: 'none' });
    for (const [x, y, r] of [[23, 28, 2.6], [35, 24, 3], [42, 32, 2.2], [30, 34, 1.8], [17, 35, 1.6]] as const) c.shade(c.circle(x, y + b, r), 'ink', { levels: [4, 5, 5, 5], inner: 'none' });
    // sprout on top
    c.line(32, 20 + b, 33, 16 + b, col('green', 2));
    c.shade(c.ellipse(36, 15 + b, 3.4, 1.6, -0.4), 'green', { levels: [2, 3, 4, 4], inner: 'none' });
    // sleepy face
    c.line(25, 47, 28, 48, col('brown', 1)); c.line(35, 48, 38, 47, col('brown', 1));
    c.set(31, 51, col('brown', 1)); c.set(32, 51, col('brown', 1));
    c.set(24, 50, col('pink', 1)); c.set(39, 50, col('pink', 1));
    // drifting spores / Zz
    const zz = t ? [[50, 18], [54, 13]] : [[49, 20], [53, 16]];
    for (const [x, y] of zz) { c.line(x, y, x + 2, y, col('green', 5)); c.line(x + 2, y, x, y + 2, col('green', 5)); c.line(x, y + 2, x + 2, y + 2, col('green', 5)); }
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    os(c, c.ellipse(8, 12, 4, 3.2), 'brown', { levels: [3, 4, 5, 5] });
    os(c, c.ellipse(8, 7 + b * 0.5, 6.5, 4.5), 'pink');
    c.set(6, 5, INK(5)); c.set(10, 6, INK(5)); c.set(8, 4, INK(5));
    if (dir === 'down') { c.line(6, 12, 7, 12, col('brown', 1)); c.line(9, 12, 10, 12, col('brown', 1)); }
    if (dir === 'side') c.line(5, 12, 6, 12, col('brown', 1));
    c.outline();
    return c;
  },
};

// ── Kitefinch — finch with a ribboned kite tail ──────────────
export const kitefinch: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // kite string from tail
    const kx = t ? 49 : 48;
    const ky = t ? 18 : 20;
    c.line(36, 42, kx, ky + 7, col('ink', 4));
    // ribbon tail of the kite
    const rib: Array<[number, number]> = [];
    for (let i = 0; i < 14; i++) rib.push([kx + 2 + i * 0.8 + Math.sin(i * 0.9 + t) * 2, ky + 8 + i * 1.8]);
    rib.forEach(([x, y]) => c.set(x, y, col('pink', 1)));
    for (const i of [4, 9]) c.shade(c.ellipse(rib[i][0], rib[i][1], 2.2, 1.2), 'pink', { inner: 'none' });
    // kite
    c.shade(c.poly([[kx, ky - 9], [kx + 7, ky - 1], [kx, ky + 8], [kx - 6, ky - 1]]), 'red', { levels: [1, 2, 3, 4], round: 2 });
    c.shade(c.poly([[kx, ky - 9], [kx + 7, ky - 1], [kx, ky - 1]]), 'gold', { levels: [0, 1, 2, 2], inner: 'none', round: 2 });
    c.line(kx, ky - 8, kx, ky + 7, col('red', 0)); c.line(kx - 5, ky - 1, kx + 6, ky - 1, col('red', 0));
    // legs
    c.line(25, 50, 24, 57, col('gold', 0)); c.line(30, 50, 31, 57, col('gold', 0));
    c.line(22, 57, 26, 57, col('gold', 0)); c.line(29, 57, 33, 57, col('gold', 0));
    // body
    c.shade(c.ellipse(28, 42 + b, 11, 9.5), 'teal');
    c.shade(c.ellipse(24, 46 + b, 7, 5), 'gold', { levels: [1, 2, 2], inner: 'none' });
    // tail feathers
    c.shade(c.poly([[36, 40 + b], [44, 44], [43, 48], [36, 46 + b]]), 'teal', { levels: [0, 1, 1] });
    // wing
    c.shade(c.ellipse(32, 41 + b, 7, 4.5, 0.4), 'teal', { levels: [0, 1, 2] });
    c.line(28, 42 + b, 36, 44 + b, col('teal', 0));
    // head
    c.shade(c.circle(20, 31 + b, 8), 'teal');
    c.shade(c.poly([[13, 31 + b], [6, 33 + b], [13, 35 + b]]), 'gold', { levels: [0, 1, 2], round: 1 });
    eye(c, 15, 28 + b, { w: 3, h: 4, look: -1 });
    c.set(15, 34 + b, col('pink', 1)); c.set(16, 34 + b, col('pink', 1));
    // little crest
    c.shade(c.curve([22, 24 + b], [24, 18 + b], [28, 19 + b], 1.6, 1), 'teal', { levels: [1, 2, 2] });
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      c.line(11, 9, 14, 3, col('ink', 4));
      os(c, c.poly([[14, 0], [16, 2], [14, 5], [12, 2]]), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8, 10 - b, 4.5, 3.5), 'teal');
      os(c, c.circle(5, 7 - b, 3), 'teal');
      c.set(2, 7 - b, col('gold', 1)); c.set(1, 7 - b, col('gold', 1)); c.set(4, 6 - b, INK(0));
      c.set(7, 14, col('gold', 0)); c.set(9, 14, col('gold', 0));
    } else {
      c.line(8, 9, 12, 2, col('ink', 4));
      os(c, c.poly([[12, 0], [14, 2], [12, 5], [10, 2]]), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8, 10 - b, 4.5, 3.5), 'teal');
      os(c, c.circle(8, 6 - b, 3), 'teal');
      if (dir === 'down') { c.set(6, 6 - b, INK(0)); c.set(10, 6 - b, INK(0)); c.set(8, 7 - b, col('gold', 1)); c.set(8, 10 - b, col('gold', 2)); }
      c.set(7, 14, col('gold', 0)); c.set(9, 14, col('gold', 0));
    }
    c.outline();
    return c;
  },
};

// ── Snailor — snail with a sailor's-knot shell ───────────────
export const snailor: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // foot
    c.shade(c.capsule(12, 53, 50, 55, 5.5, 3.5), 'blue', { levels: [1, 2, 3, 4] });
    // neck
    c.shade(c.capsule(15, 53, 13, 39 + b, 5.5, 5), 'blue', { levels: [1, 2, 3, 4] });
    // eye stalks
    c.line(11, 36 + b, 7, 26 + b, col('blue', 2)); c.line(12, 36 + b, 8, 26 + b, col('blue', 3));
    c.line(16, 36 + b, 18, 27 + b, col('blue', 2)); c.line(17, 36 + b, 19, 27 + b, col('blue', 3));
    c.shade(c.circle(7.5, 24 + b, 3), 'frost', { inner: 'none' });
    c.shade(c.circle(18.5, 25 + b, 3), 'frost', { inner: 'none' });
    c.set(6, 24 + b, INK(0)); c.set(7, 24 + b, INK(0)); c.set(17, 25 + b, INK(0)); c.set(18, 25 + b, INK(0));
    c.set(10, 44 + b, col('blue', 1)); c.set(11, 45 + b, col('blue', 1)); c.set(12, 45 + b, col('blue', 1)); c.set(13, 44 + b, col('blue', 1));
    c.set(9, 42 + b, col('pink', 1)); c.set(17, 42 + b, col('pink', 1));
    // rope-knot shell
    const sx = 35, sy = 38;
    c.shade(c.circle(sx, sy, 15), 'brown', { levels: [2, 3, 4, 5] });
    // rope coils (spiral), with twist hatching
    for (let a = 0; a < Math.PI * 5; a += 0.04) {
      const r = 14 - a * 0.85;
      if (r < 1.5) break;
      const x = sx + Math.cos(a) * r;
      const y = sy + Math.sin(a) * r * 0.95;
      c.set(x, y, col('brown', 1));
    }
    for (let a = 0; a < Math.PI * 5; a += 0.35) {
      const r = 14 - a * 0.85 - 1.6;
      if (r < 2) break;
      const x = sx + Math.cos(a) * r;
      const y = sy + Math.sin(a) * r * 0.95;
      c.set(x, y, col('brown', 5));
      c.set(x + 1, y + 1, col('brown', 2));
    }
    // loose rope end tucked through
    c.shade(c.curve([46, 46], [54, 48], [55, 40], 2, 1.5), 'brown', { levels: [2, 3, 4, 5] });
    c.set(55, 39, col('brown', 5));
    // anchor charm
    c.set(sx, sy - 1, col('gold', 2)); c.set(sx, sy, col('gold', 1)); c.set(sx - 1, sy + 1, col('gold', 1)); c.set(sx + 1, sy + 1, col('gold', 1));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.capsule(3, 13, 13, 13.5, 2.2, 1.5), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.capsule(4, 13, 3, 8 + b, 2), 'blue', { levels: [1, 2, 3, 4] });
      c.set(2, 6 + b, col('frost', 1)); c.set(4, 6 + b, col('frost', 1));
      os(c, c.circle(9.5, 8.5, 5), 'brown', { levels: [2, 3, 4, 5] });
      c.set(9, 8, col('brown', 1)); c.set(10, 7, col('brown', 1)); c.set(11, 9, col('brown', 1)); c.set(8, 10, col('brown', 1));
    } else {
      os(c, c.ellipse(8, 13, 4, 2.4), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.circle(8, 8, 5), 'brown', { levels: [2, 3, 4, 5] });
      c.set(7, 7, col('brown', 1)); c.set(9, 8, col('brown', 1)); c.set(8, 10, col('brown', 1));
      if (dir === 'down') {
        os(c, c.capsule(8, 13, 8, 10 + b, 1.8), 'blue', { levels: [1, 2, 3, 4] });
        c.set(6, 9 + b, col('frost', 1)); c.set(10, 9 + b, col('frost', 1));
        c.set(6, 10 + b, INK(0)); c.set(10, 10 + b, INK(0));
      }
    }
    c.outline();
    return c;
  },
};

// ── Scarfox — fox in a hand-knitted scarf ────────────────────
export const scarfox: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // big tail
    c.shade(c.curve([38, 54], [58, 52], [53, 32 + b], 7, 4.5), 'red', { levels: [1, 2, 3, 3] });
    c.shade(c.circle(53, 32 + b, 4), 'ink', { levels: [3, 4, 5, 5], inner: 'none' });
    // body (sitting)
    c.shade(c.ellipse(32, 47, 11, 11), 'red', { levels: [1, 2, 3, 4] });
    c.shade(c.ellipse(28, 49, 6, 7), 'ink', { levels: [3, 4, 5, 5], inner: 'none' });
    // feet
    c.shade(c.ellipse(26, 57, 4.5, 2), 'red', { levels: [0, 1, 2, 2] });
    c.shade(c.ellipse(37, 57, 4.5, 2), 'red', { levels: [0, 1, 2, 2] });
    // head
    c.shade(c.ellipse(25, 29 + b, 9.5, 8), 'red', { levels: [1, 2, 3, 4] });
    c.shade(c.poly([[19, 28 + b], [8, 33 + b], [19, 36 + b]]), 'red', { levels: [2, 3, 4, 4], round: 2 });
    c.shade(c.poly([[18, 32 + b], [9, 34 + b], [19, 36 + b]]), 'ink', { levels: [4, 5, 5, 5], inner: 'none', round: 1 });
    c.set(8, 33 + b, INK(0)); c.set(9, 33 + b, INK(0));
    // ears
    c.shade(c.poly([[19, 24 + b], [20, 11 + b], [26, 22 + b]]), 'red', { levels: [1, 2, 3, 4], round: 1.5 });
    c.shade(c.poly([[27, 22 + b], [31, 10 + b], [33, 24 + b]]), 'red', { levels: [0, 1, 2, 3], round: 1.5 });
    c.line(21, 15 + b, 22, 21 + b, col('red', 0));
    eye(c, 17, 26 + b, { w: 3, h: 3, look: -1, iris: col('brown', 0) });
    eye(c, 25, 26 + b, { w: 3, h: 3, look: -1, iris: col('brown', 0) });
    // scarf wrap + trailing end
    c.shade(c.ellipse(27, 37 + b, 11, 4), 'gold', { levels: [0, 1, 1, 2] });
    for (let x = 17; x <= 37; x += 3) c.line(x, 34 + b, x + 1, 40 + b, col('red', 2));
    c.shade(c.curve([33, 39 + b], [40, 46], [36, 56], 3, 2.8), 'gold', { levels: [0, 1, 1, 2] });
    for (const y of [44, 48, 52]) c.line(35, y, 40, y + 1, col('red', 2));
    for (const x of [33, 35, 37, 39]) c.set(x, 59, col('gold', 1));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    if (dir === 'side') {
      os(c, c.curve([10, 12], [15, 12], [14, 7], 2.2, 1.6), 'red', { levels: [1, 2, 3, 3] });
      c.set(14, 6, INK(5));
      os(c, c.ellipse(8, 11, 4, 3.4), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(5, 6.5, 3.5, 3), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[3, 6], [0, 8], [3, 9]]), 'ink', { levels: [4, 5, 5, 5] });
      os(c, c.poly([[4, 4], [5, 0], [7, 4]]), 'red', { levels: [1, 2, 3, 4] });
      c.set(3, 6, INK(0)); c.set(0, 8, INK(0));
      c.flat(c.rect(4, 9, 6, 2), col('gold', 1)); c.set(9, 11, col('gold', 1)); c.set(9, 12, col('gold', 1));
      c.set(6 + b, 14, col('red', 1)); c.set(10 - b, 14, col('red', 1));
    } else {
      os(c, c.ellipse(8, 11, 4, 3.4), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(8, 6.5, 4, 3), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[4, 5], [5, 0], [7, 4]]), 'red', { levels: [1, 2, 3, 4] });
      os(c, c.poly([[9, 4], [11, 0], [12, 5]]), 'red', { levels: [1, 2, 3, 4] });
      c.flat(c.rect(4, 9, 8, 2), col('gold', 1));
      if (dir === 'down') { c.set(6, 6, INK(0)); c.set(10, 6, INK(0)); c.set(8, 8, INK(0)); c.set(11, 11, col('gold', 1)); c.set(11, 12, col('gold', 1)); }
      else { os(c, c.curve([8, 13], [11, 14], [12, 11], 1.8, 1.4), 'red', { levels: [1, 2, 3, 3] }); }
      c.set(5, 14 - b, col('red', 1)); c.set(11, 13 + b, col('red', 1));
    }
    c.outline();
    return c;
  },
};

// ── Buzzbat — telegraph-wire bat with a bell clapper tail ────
export const buzzbat: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    const wy = t ? -3 : 0;
    // wings (wire frame + membrane)
    const lw: Array<[number, number]> = [[26, 28 + b], [8, 16 + wy], [4, 26 + wy], [9, 30 + wy], [8, 38 + wy], [15, 36], [24, 40 + b]];
    const rw: Array<[number, number]> = [[38, 28 + b], [56, 16 + wy], [60, 26 + wy], [55, 30 + wy], [56, 38 + wy], [49, 36], [40, 40 + b]];
    c.shade(c.poly(rw), 'slate', { levels: [0, 0, 1] });
    c.shade(c.poly(lw), 'slate', { levels: [0, 1, 1] });
    for (const w of [lw, rw]) {
      for (let i = 0; i < w.length - 1; i++) c.line(w[i][0], w[i][1], w[i + 1][0], w[i + 1][1], col('gold', 0));
      c.line(w[0][0], w[0][1], w[2][0], w[2][1], col('gold', 0));
      c.line(w[0][0], w[0][1], w[4][0], w[4][1], col('gold', 0));
    }
    // clapper tail
    c.line(32, 40 + b, 33, 50, col('gold', 0));
    c.shade(c.circle(33, 53, 3.5), 'gold', { levels: [0, 1, 2] });
    // body (bell-shaped)
    c.shade(c.poly([[25, 42 + b], [27, 26 + b], [32, 22 + b], [37, 26 + b], [39, 42 + b]]), 'slate', { levels: [0, 1, 2], round: 4 });
    c.shade(c.ellipse(32, 42 + b, 8, 2.4), 'gold', { levels: [0, 1, 2], inner: 'none' });
    // insulator ears
    c.shade(c.poly([[26, 26 + b], [24, 13 + b], [30, 23 + b]]), 'slate', { levels: [0, 1, 2], round: 1 });
    c.shade(c.poly([[34, 23 + b], [40, 13 + b], [38, 26 + b]]), 'slate', { levels: [0, 1, 2], round: 1 });
    c.shade(c.circle(24.5, 13 + b, 2.2), 'frost', { inner: 'none' });
    c.shade(c.circle(39.5, 13 + b, 2.2), 'frost', { inner: 'none' });
    // glowing eyes + fang
    const ec = t ? col('gold', 2) : col('gold', 1);
    c.fillRect(27, 30 + b, 3, 2, ec); c.fillRect(34, 30 + b, 3, 2, ec);
    c.set(27, 30 + b, col('ink', 5)); c.set(34, 30 + b, col('ink', 5));
    c.line(29, 36 + b, 35, 36 + b, col('slate', 0));
    c.set(30, 37 + b, INK(5)); c.set(34, 37 + b, INK(5));
    // sparks
    if (t) { c.set(5, 12, col('gold', 2)); c.set(58, 11, col('gold', 2)); }
    else { c.set(3, 34, col('gold', 2)); c.set(60, 34, col('gold', 2)); }
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const wy = t ? -2 : 0;
    os(c, c.poly([[6, 7], [0, 3 + wy], [1, 9 + wy], [5, 10]]), 'slate', { levels: [0, 1, 1] });
    os(c, c.poly([[10, 7], [16, 3 + wy], [15, 9 + wy], [11, 10]]), 'slate', { levels: [0, 1, 1] });
    c.line(6, 7, 0, 3 + wy, col('gold', 0)); c.line(10, 7, 15, 3 + wy, col('gold', 0));
    os(c, c.ellipse(8, 8, 3.5, 4), 'slate', { levels: [0, 1, 2] });
    c.set(6, 3, col('frost', 1)); c.set(10, 3, col('frost', 1));
    if (dir !== 'up') { c.set(7, 7, col('gold', 2)); c.set(9, 7, col('gold', 2)); }
    c.set(8, 13, col('gold', 1)); c.set(8, 12, col('gold', 0));
    c.outline();
    return c;
  },
};

// ── Mimicrate — crab hiding in a cargo crate ─────────────────
export const mimicrate: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // legs (far side)
    for (const [x0, x1] of [[44, 50], [48, 55], [40, 44]] as const) c.shade(c.capsule(x0, 48, x1, 57, 1.8, 1.4), 'red', { levels: [0, 1, 1, 2] });
    // crate: side, top, front faces
    c.shade(c.poly([[44, 28], [54, 20], [54, 44], [44, 52]]), 'brown', { levels: [0, 1, 2, 2], round: 1 });
    const lid = t ? 2 : 0;
    c.shade(c.poly([[12, 28 - lid], [22, 20 - lid], [54, 20 - lid], [44, 28 - lid]]), 'brown', { levels: [2, 3, 4, 5], round: 1 });
    c.shade(c.rect(12, 28, 33, 24), 'brown', { levels: [1, 2, 3, 4], round: 1.5 });
    // planks & brace
    for (const y of [34, 40, 46]) c.line(13, y, 43, y, col('brown', 1));
    c.line(14, 30, 42, 50, col('brown', 4)); c.line(15, 30, 43, 50, col('brown', 1));
    // metal corners
    for (const [x, y] of [[12, 28], [41, 28], [12, 49], [41, 49]] as const) c.fillRect(x, y, 4, 3, col('slate', 1));
    // stencil mark
    c.line(29, 37, 29, 44, col('ink', 4)); c.line(27, 39, 29, 37, col('ink', 4)); c.line(31, 39, 29, 37, col('ink', 4));
    // peeking eyes in the lid gap
    c.fillRect(18, 27 - lid, 22, 2 + lid, col('brown', 0));
    const ex = t ? 1 : 0;
    c.fillRect(22 + ex, 26 - lid, 3, 3, INK(5)); c.set(22 + ex, 27 - lid, INK(0)); c.set(22 + ex, 28 - lid, INK(0));
    c.fillRect(30 + ex, 26 - lid, 3, 3, INK(5)); c.set(30 + ex, 27 - lid, INK(0)); c.set(30 + ex, 28 - lid, INK(0));
    // claws
    c.shade(c.capsule(14, 44, 6, 46 + b, 2.6, 2.2), 'red');
    c.shade(c.ellipse(5, 44 + b, 4.5, 3.5), 'red');
    c.shade(c.ellipse(4, 49 + b, 3.5, 2.2), 'red', { levels: [1, 2, 3, 3] });
    c.set(2, 46 + b, col('red', 0)); c.set(3, 46 + b, col('red', 0)); c.set(1, 47 + b, col('red', 0));
    // near legs
    for (const [x0, x1] of [[16, 12], [22, 20], [30, 31]] as const) c.shade(c.capsule(x0, 50, x1, 58, 2, 1.5), 'red', { levels: [1, 2, 3, 3] });
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    const b = t;
    os(c, c.rect(2, 4, 12, 9), 'brown', { levels: [1, 2, 3, 4], round: 1 });
    c.flat(c.rect(2, 3, 12, 2), col('brown', 4));
    c.line(2, 8, 13, 8, col('brown', 1));
    c.set(2, 4, col('slate', 1)); c.set(13, 4, col('slate', 1)); c.set(2, 12, col('slate', 1)); c.set(13, 12, col('slate', 1));
    if (dir !== 'up') { c.set(5, 5, INK(5)); c.set(9, 5, INK(5)); c.set(5 + (dir === 'side' ? -1 : 0), 5, INK(5)); }
    c.set(3, 14 - b, col('red', 2)); c.set(6, 14, col('red', 2)); c.set(9, 14, col('red', 2)); c.set(12, 14 - (1 - b), col('red', 2));
    if (dir === 'side') { c.set(0, 9, col('red', 3)); c.set(1, 9, col('red', 2)); c.set(0, 8, col('red', 3)); }
    c.outline();
    return c;
  },
};
