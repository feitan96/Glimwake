import { Canvas, col, eye, INK, type Pt } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

// ── Toadstoic — hermit toadstool with a lantern-gill hat ─────
const CAP = { levels: [0, 1, 2, 3] };
const ROBE = { levels: [2, 3, 4, 5] };

export const toadstoic: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // root staff
    c.shade(c.curve([10, 59], [13, 44], [9, 30], 1.8, 1.6), 'brown', { levels: [0, 1, 2, 3] });
    c.shade(c.curve([9, 31], [4, 24], [11, 24], 1.8, 1.2), 'brown', { levels: [0, 1, 2, 3] });
    // robe-like stem, wide at the hem
    c.shade(c.poly([[25, 30 + b], [41, 30 + b], [47, 52], [50, 59], [18, 59], [21, 50]]), 'brown', { ...ROBE, round: 6 });
    for (const [x0, x1] of [[28, 25], [35, 36], [40, 44]] as const) c.line(x0, 46, x1, 58, col('brown', 2));
    // moss shawl
    c.shade(c.poly([[23, 38 + b], [43, 38 + b], [47, 47 + b], [40, 45 + b], [36, 50 + b], [31, 45 + b], [26, 49 + b], [20, 46 + b]]), 'green', { levels: [1, 2, 3, 4], round: 3 });
    // arm holding the staff
    c.shade(c.curve([24, 43 + b], [17, 47 + b], [12, 42], 3.2, 2.6), 'brown', ROBE);
    // glowing gills under the hat
    c.shade(c.ellipse(33, 27 + b, 22, 6), 'gold', { levels: t ? [1, 2, 2] : [0, 1, 2], inner: 'none' });
    for (let x = 14; x <= 52; x += 4) c.line(33 + (x - 33) * 0.55, 23 + b, x, 30 + b, col('gold', 0));
    // face in the shade of the hat
    c.shade(c.ellipse(31, 34 + b, 9, 6), 'brown', { levels: [2, 3, 4, 4], inner: 'none' });
    c.fillRect(24, 33 + b, 5, 1, INK(0)); c.fillRect(33, 33 + b, 5, 1, INK(0));
    c.fillRect(25, 34 + b, 3, 1, col('gold', 2)); c.fillRect(34, 34 + b, 3, 1, col('gold', 2));
    c.line(28, 38 + b, 32, 38 + b, col('brown', 1));
    // drooping hat
    const dome = c.poly([[4, 29 + b], [9, 19 + b], [20, 9 + b], [33, 4 + b], [46, 9 + b], [56, 19 + b], [61, 30 + b], [52, 25 + b], [33, 22 + b], [13, 25 + b]]);
    c.shade(dome, 'purple', { ...CAP, round: 8 });
    for (const [x, y, rx, ry] of [[22, 14, 3.4, 2.4], [37, 10, 4, 2.6], [48, 19, 2.8, 2.2], [13, 22, 2.2, 1.8], [32, 18, 2.2, 1.5]] as const) c.shade(c.ellipse(x, y + b, rx, ry), 'purple', { levels: [3, 4, 4, 4], inner: 'none' });
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    os(c, c.poly([[9, 11], [15, 11], [18, 22], [6, 22]]), 'brown', ROBE);
    os(c, c.poly([[8, 14], [16, 14], [17, 18], [12, 17], [7, 18]]), 'green', { levels: [1, 2, 3, 4] });
    c.flat(c.ellipse(12, 10 + b, 7, 2), col('gold', t ? 2 : 1));
    if (dir === 'down') { c.fillRect(9, 12 + b, 2, 1, INK(0)); c.fillRect(13, 12 + b, 2, 1, INK(0)); }
    if (dir === 'side') { c.fillRect(8, 12 + b, 2, 1, INK(0)); c.fillRect(12, 12 + b, 1, 1, INK(0)); }
    os(c, c.poly([[1, 11 + b], [4, 6 + b], [12, 2 + b], [20, 6 + b], [23, 11 + b], [12, 8.5 + b]]), 'purple', { ...CAP, round: 3 });
    for (const [x, y] of [[8, 5], [14, 4], [17, 7], [5, 8]] as const) { c.set(x, y + b, col('purple', 4)); c.set(x + 1, y + b, col('purple', 4)); }
    const sx = dir === 'up' ? 20 : 4;
    c.line(sx, 13, sx, 22, col('brown', 1)); c.line(sx + 1, 13, sx + 1, 22, col('brown', 2));
    c.outline();
    return c;
  },
};

// ── Bellowtoad — toad whose throat is a forge bellows ────────
const HIDE = { levels: [0, 1, 1, 2] };

export const bellowtoad: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const puff = t ? 3 : 0;
    // haunch and back
    c.shade(c.ellipse(48, 50, 11, 9), 'slate', HIDE);
    c.shade(c.ellipse(52, 58, 8, 2.6), 'slate', { levels: [0, 1, 2] });
    c.shade(c.poly([[26, 18], [40, 18], [54, 34], [57, 52], [30, 56], [24, 40]]), 'slate', { levels: [0, 1, 1, 2], round: 8 });
    // vents along the spine
    for (const [x, y] of [[44, 20], [51, 28], [56, 38]] as const) {
      c.shade(c.capsule(x - 2, y + 3, x + 2, y - 2, 3, 2.4), 'ink', { levels: [1, 2, 3, 4] });
      c.set(x + 2, y - 3, col('red', 4)); c.set(x + 1, y - 3, col('red', 3)); c.set(x + 3, y - 3, col('red', 3));
    }
    // far arm
    c.shade(c.capsule(40, 44, 43, 57, 4.5, 3.4), 'slate', { levels: [0, 0, 1, 1] });
    // bellows throat: leather folds with wooden ribs and heat between them
    for (let i = 4; i >= 0; i--) {
      const y = 33 + i * (4.6 + puff * 0.25);
      const rx = 12 + Math.sin((i / 4) * Math.PI) * (4 + puff);
      c.shade(c.ellipse(25, y + 2, rx - 2, 3), 'red', { levels: [2, 3, 4, 4], inner: 'none' });
      c.shade(c.ellipse(25, y, rx, 2.6), 'brown', { levels: [1, 2, 3, 4], inner: 'none' });
    }
    // head with a broad smug mouth
    c.shade(c.ellipse(27, 23, 17, 9.5), 'slate', { levels: [0, 1, 2, 2] });
    c.shade(c.circle(20, 13, 5.5), 'slate', { levels: [0, 1, 2, 2] });
    c.shade(c.circle(35, 13, 5.5), 'slate', { levels: [0, 1, 2, 2] });
    eye(c, 17, 11, { w: 4, h: 4, look: -1, iris: col('red', 1), lid: col('slate', 0) });
    eye(c, 32, 11, { w: 4, h: 4, look: -1, iris: col('red', 1), lid: col('slate', 0) });
    // glowing grin
    for (let x = 12; x <= 38; x++) {
      const y = 25 + Math.round(Math.sin(((x - 12) / 26) * Math.PI) * 3);
      c.set(x, y, col('red', x % 5 === 0 ? 1 : 3)); c.set(x, y + 1, col('red', x % 5 === 0 ? 1 : 4)); c.set(x, y - 1, col('slate', 0));
    }
    // brass nozzle in the corner of the mouth, puffing
    c.shade(c.capsule(13, 26, 6, 27, 3, 2), 'gold', { round: 2 });
    if (t) { c.set(2, 26, col('red', 4)); c.set(1, 28, col('gold', 2)); c.set(3, 29, col('red', 3)); }
    // near arm, planted
    c.shade(c.curve([42, 37], [35, 54], [14, 56], 5, 3.4), 'slate', { levels: [0, 1, 2, 2] });
    for (const x of [9, 12, 15]) c.shade(c.capsule(14, 57, x, 59, 1.6), 'slate', { levels: [0, 1, 2], inner: 'none' });
    for (const [x, y] of [[39, 41], [33, 47]] as const) { c.fillRect(x, y, 2, 2, col('ink', 4)); c.set(x, y, col('ink', 5)); }
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const p = t * 0.8;
    os(c, c.ellipse(dir === 'side' ? 15 : 12, 17, 7.5, 5.5), 'slate', HIDE);
    if (dir === 'up') {
      os(c, c.ellipse(12, 9, 7, 5), 'slate', { levels: [0, 1, 2, 2] });
      for (const y of [8, 13, 18]) { c.fillRect(11, y, 3, 2, col('ink', 3)); c.set(12, y, col('red', 3)); }
    } else {
      const x = dir === 'side' ? 9 : 12;
      for (const [y, r] of [[20, 5], [17.5, 6 + p], [15, 5.5 + p]] as const) {
        os(c, c.ellipse(x, y + 1, r - 1, 1.4), 'red', { levels: [2, 3, 4, 4] });
        os(c, c.ellipse(x, y, r, 1.3), 'brown', { levels: [1, 2, 3, 4] });
      }
      os(c, c.ellipse(x + 0.5, 9.5, 7, 4.2), 'slate', { levels: [0, 1, 2, 2] });
      c.line(x - 5, 11, x + 5, 11, col('red', 3));
    }
    for (const x of dir === 'side' ? [7, 13] : [8, 16]) {
      os(c, c.circle(x, 5.5, 2.4), 'slate', { levels: [0, 1, 2, 2] });
      if (dir !== 'up') { c.set(x - 1, 5, col('red', 2)); c.set(x, 5, INK(0)); }
    }
    if (dir === 'side') {
      os(c, c.ellipse(1.5, 11, 1.5, 1.2), 'gold');
      c.set(18, 11, col('red', 3)); c.set(20, 14, col('red', 3));
    }
    os(c, c.capsule(dir === 'side' ? 13 : 4, 19, dir === 'side' ? 12 : 3, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    os(c, c.capsule(20, 19, 21, 22, 1.8), 'slate', { levels: [0, 1, 2, 2] });
    c.outline();
    return c;
  },
};

// ── Porchmoth — great moth carrying a porch lamp ─────────────
const WING = { levels: [2, 3, 4, 5] };
const mirror = (pts: Pt[], axis: number): Pt[] => pts.map(([x, y]) => [axis * 2 - x, y]);

export const porchmoth: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const f = t ? 4 : 0; // wing beat
    const upper: Pt[] = [[30, 26], [20, 12 + f], [8, 5 + f], [2, 10 + f], [3, 22 + f], [10, 31 + f], [28, 34]];
    const lower: Pt[] = [[29, 32], [12, 32 + f], [7, 40 + f], [12, 50 + f * 0.5], [21, 47 + f * 0.5], [30, 38]];
    for (const side of [mirror(lower, 32), lower]) c.shade(c.poly(side), 'gold', { levels: [0, 1, 1, 2], round: 4 });
    for (const side of [mirror(upper, 32), upper]) c.shade(c.poly(side), 'brown', { ...WING, round: 5 });
    // window-pane eyespots, lit from inside
    for (const x of [12, 52]) {
      c.shade(c.circle(x, 18 + f, 6), 'purple', { levels: [0, 1, 2, 3], inner: 'none' });
      c.fillRect(x - 3, 15 + f, 6, 6, col('gold', 2));
      c.fillRect(x - 1, 15 + f, 1, 6, col('purple', 1)); c.fillRect(x - 3, 18 + f, 6, 1, col('purple', 1));
      c.shade(c.circle(x === 12 ? 15 : 49, 41 + f, 3), 'purple', { levels: [1, 2, 3, 3], inner: 'none' });
    }
    for (const s of [-1, 1]) for (const [dx, dy] of [[22, 27], [15, 30]] as const) c.line(32 + s * 6, 28, 32 + s * dx, dy + f, col('brown', 2));
    // body
    c.shade(c.ellipse(32, 36, 5.5, 12), 'brown', { levels: [1, 2, 3, 4] });
    for (const y of [36, 40, 44]) c.line(28, y, 36, y, col('gold', 1));
    // wool collar and head
    c.shade(Canvas.union(c.circle(27, 25, 5), c.circle(37, 25, 5), c.circle(32, 27, 6)), 'ink', { levels: [3, 4, 5, 5] });
    c.shade(c.circle(32, 18, 6.5), 'brown', WING);
    c.shade(c.ellipse(28.5, 18, 2.6, 3.4), 'purple', { levels: [0, 0, 1, 2], inner: 'none' });
    c.shade(c.ellipse(36.5, 18, 2.6, 3.4), 'purple', { levels: [0, 0, 1, 2], inner: 'none' });
    c.set(27, 16, INK(5)); c.set(35, 16, INK(5));
    // feathered antennae
    for (const s of [-1, 1]) {
      const pts: Pt[] = [[32 + s * 3, 12], [32 + s * 5, 8], [32 + s * 8, 5], [32 + s * 12, 3]];
      pts.slice(1).forEach(([x, y], i) => { c.line(pts[i][0], pts[i][1], x, y, col('brown', 3)); c.line(x, y, x, y + 3, col('brown', 4)); });
    }
    // legs hold the lamp by its ring
    c.line(28, 44, 30, 49, col('brown', 1)); c.line(36, 44, 34, 49, col('brown', 1));
    c.fillRect(29, 48, 7, 2, col('slate', 1));
    c.shade(c.poly([[28, 50], [36, 50], [39, 54], [25, 54]]), 'slate', { round: 2 });
    c.shade(c.rect(27, 54, 11, 6), 'gold', { levels: t ? [1, 2, 2] : [0, 1, 2], inner: 'none' });
    c.fillRect(31, 55, 3, 4, INK(5));
    c.fillRect(26, 60, 13, 2, col('slate', 0));
    for (const [x, y] of t ? [[21, 57], [44, 53]] : [[20, 53], [43, 59]]) c.set(x, y, col('gold', 2));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const f = t * 3;
    if (dir === 'side') {
      os(c, c.poly([[11, 11], [14, 1 + f], [22, 3 + f], [23, 10 + f], [16, 14]]), 'brown', WING);
      os(c, c.poly([[12, 12], [20, 12 + f / 2], [20, 17], [14, 16]]), 'gold');
      c.fillRect(17, 5 + f, 3, 3, col('gold', 2)); c.set(18, 6 + f, col('purple', 1));
      os(c, c.capsule(9, 12, 14, 16, 2.6, 2), 'brown', { levels: [1, 2, 3, 4] });
      os(c, c.circle(8, 11, 3), 'ink', { levels: [3, 4, 5, 5] });
      os(c, c.circle(5.5, 8.5, 3), 'brown', WING);
      c.fillRect(4, 8, 2, 2, col('purple', 0));
      c.line(5, 5, 2, 2, col('brown', 4)); c.line(7, 5, 7, 2, col('brown', 4));
    } else {
      for (const s of [-1, 1]) {
        const at = (pts: Pt[]) => (s < 0 ? pts : mirror(pts, 12));
        os(c, c.poly(at([[11, 11], [4, 13 + f / 2], [4, 18], [9, 17]])), 'gold');
        os(c, c.poly(at([[11, 11], [7, 3 + f], [1, 2 + f], [0, 9 + f], [5, 13 + f / 2]])), 'brown', WING);
        c.fillRect(s < 0 ? 3 : 18, 5 + f, 3, 3, col('gold', 2)); c.set(s < 0 ? 4 : 19, 6 + f, col('purple', 1));
      }
      os(c, c.ellipse(12, 14, 2.6, 4), 'brown', { levels: [1, 2, 3, 4] });
      os(c, c.ellipse(12, 10.5, 3.6, 2.4), 'ink', { levels: [3, 4, 5, 5] });
      os(c, c.circle(12, 7, 3), 'brown', WING);
      if (dir === 'down') { c.fillRect(10, 7, 1, 2, col('purple', 0)); c.fillRect(13, 7, 1, 2, col('purple', 0)); }
      c.line(11, 4, 9, 1, col('brown', 4)); c.line(13, 4, 15, 1, col('brown', 4));
    }
    const lx = dir === 'side' ? 9 : 10;
    c.fillRect(lx, 18, 4, 1, col('slate', 0)); c.fillRect(lx, 19, 4, 3, col('gold', 2)); c.set(lx + 1, 20, INK(5)); c.fillRect(lx, 22, 4, 1, col('slate', 1));
    c.outline();
    return c;
  },
};

// ── Cargolem — golem of stacked cargo and nets ───────────────
function crate(c: Canvas, x: number, y: number, w: number, h: number, dark = false): void {
  c.shade(c.rect(x, y, w, h), 'brown', { levels: dark ? [0, 1, 2, 3] : [1, 2, 3, 4], round: 1.5 });
  for (let yy = y + 5; yy < y + h - 2; yy += 5) c.line(x + 1, yy, x + w - 2, yy, col('brown', dark ? 0 : 1));
  for (const [cx, cy] of [[x, y], [x + w - 3, y], [x, y + h - 2], [x + w - 3, y + h - 2]] as const) c.fillRect(cx, cy, 3, 2, col('slate', 1));
}

export const cargolem: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // barrel legs
    for (const x of [24, 43]) {
      c.shade(Canvas.inter(c.ellipse(x, 53, 7.5, 12), c.rect(x - 8, 44, 16, 16)), 'brown', { levels: [0, 1, 2, 3] });
      c.fillRect(x - 7, 50, 14, 1, col('slate', 1)); c.fillRect(x - 7, 56, 14, 1, col('slate', 1));
    }
    // far arm of rope and a small crate fist
    c.shade(c.curve([48, 26 + b], [58, 30 + b], [56, 40 + b], 3.4, 3), 'gold', { levels: [0, 0, 1] });
    crate(c, 49, 38 + b, 13, 12, true);
    // chest crate
    crate(c, 16, 22 + b, 34, 26);
    // cargo net slung over one shoulder
    const net = c.poly([[30, 21 + b], [51, 21 + b], [51, 46 + b], [44, 48 + b]]);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (net.d[y * 64 + x] && ((x + y) % 6 === 0 || (x - y + 64) % 6 === 0)) c.set(x, y, col('teal', 2));
    c.shade(c.ellipse(46, 23 + b, 3, 2.4), 'red', { inner: 'none' });
    // stencilled arrow
    c.line(23, 30 + b, 23, 39 + b, col('ink', 5)); c.line(20, 33 + b, 23, 30 + b, col('ink', 5)); c.line(26, 33 + b, 23, 30 + b, col('ink', 5));
    // head crate with a lifted lid; the shy crab now looks out proudly
    c.fillRect(22, 9 + b, 20, 7, col('brown', 0));
    crate(c, 20, 13 + b, 24, 10);
    c.shade(c.poly([[18, 7], [44, 4], [46, 8], [19, 11]]), 'brown', { levels: [2, 3, 4, 5], round: 1 });
    eye(c, 24, 11 + b, { w: 4, h: 4, look: -1 });
    eye(c, 33, 11 + b, { w: 4, h: 4, look: -1 });
    c.shade(c.ellipse(20, 17 + b, 3, 2), 'red', { inner: 'none' }); c.shade(c.ellipse(40, 17 + b, 3, 2), 'red', { inner: 'none' });
    // near arm: rope and a great red claw
    c.shade(c.curve([18, 27 + b], [6, 28 + b], [9, 40 + b], 3.8, 3.4), 'gold', { levels: [0, 1, 2] });
    for (const [x, y] of [[13, 27], [9, 31], [8, 36]] as const) c.line(x - 2, y + 2 + b, x + 2, y - 2 + b, col('gold', 0));
    const claw = Canvas.sub(c.ellipse(10, 48 + b, 8.5, 8), c.poly([[7, 57 + b], [10, 47 + b], [13, 57 + b]]));
    c.shade(claw, 'red');
    // dripping seaweed
    c.line(17, 47 + b, 17, 51 + b, col('green', 3)); c.line(35, 48 + b, 35, 53 + b, col('green', 3)); c.line(36, 48 + b, 36, 50 + b, col('green', 2));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    const box = (x: number, y: number, w: number, h: number) => {
      os(c, c.rect(x, y, w, h), 'brown', { levels: [1, 2, 3, 4], round: 1 });
      c.line(x + 1, y + Math.floor(h / 2), x + w - 2, y + Math.floor(h / 2), col('brown', 1));
      for (const [cx, cy] of [[x, y], [x + w - 2, y], [x, y + h - 1], [x + w - 2, y + h - 1]] as const) c.fillRect(cx, cy, 2, 1, col('slate', 1));
    };
    for (const [x, y] of [[7, 30 - b], [17, 29 + b]] as const) {
      os(c, c.rect(x, 23, 8, y - 23), 'brown', { levels: [0, 1, 2, 3] });
      c.line(x, 27, x + 7, 27, col('slate', 1));
    }
    box(7, 12, 18, 12);
    for (let y = 12; y < 24; y++) for (let x = 16; x < 25; x++) if ((x + y) % 5 === 0 || (x - y + 40) % 5 === 0) c.set(x, y, col('teal', 2));
    box(9, 4 + b, 14, 8);
    c.fillRect(9, 3 + b, 14, 2, col('brown', 5));
    if (dir !== 'up') {
      const e = dir === 'side' ? [10, 15] : [11, 18];
      for (const x of e) { c.fillRect(x, 5 + b, 3, 3, INK(5)); c.fillRect(dir === 'side' ? x : x + 1, 6 + b, 1, 2, INK(0)); }
    }
    const cx = dir === 'up' ? 27 : 4;
    os(c, c.capsule(dir === 'up' ? 25 : 7, 14, cx, 18, 1.8), 'gold', { levels: [0, 1, 2] });
    os(c, c.circle(cx, 21, 3.4), 'red');
    c.line(cx, 21, cx, 24, col('red', 0));
    if (dir !== 'side') box(dir === 'up' ? 2 : 25, 16, 6, 7);
    c.outline();
    return c;
  },
};
