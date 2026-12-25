import { Canvas, col, eye, INK } from '../canvas';
import type { GlimArt } from './types';
import { os } from './util';

// ── Riggle — ghost jellyfish tangled in ship rope ────────────
const BELL = { levels: [1, 2, 3, 4] };
const ROPE = { levels: [2, 3, 4, 5] };

export const riggle: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t * 2;
    // trailing tentacles
    for (const [x, sway, len] of [[19, -4, 54], [26, 3, 60], [38, -3, 60], [45, 4, 54]] as const)
      c.shade(c.curve([x, 34 + b], [x + sway * (t ? -1 : 1), 45], [x + sway, len], 2.2, 0.9), 'purple', { levels: [1, 2, 3, 3], inner: 'none' });
    c.shade(c.curve([32, 34 + b], [35 - t * 6, 45], [31, 58], 2.6, 1), 'frost', { inner: 'none' });
    // bell
    const dome = Canvas.inter(c.ellipse(32, 28 + b, 20, 20), c.rect(0, 0, 64, 34 + b));
    c.shade(dome, 'purple', { ...BELL, round: 9 });
    for (const x of [15, 23, 32, 41, 49]) c.shade(c.circle(x, 34 + b, 4), 'purple', BELL);
    c.flat(c.ellipse(25, 16 + b, 6, 3), col('purple', 4));
    // rope wound around it, with a loose end
    c.shade(c.curve([13, 24 + b], [31, 34 + b], [51, 20 + b], 2.2), 'brown', ROPE);
    for (let i = 0; i < 9; i++) c.line(15 + i * 4, 25 + b + Math.round(Math.sin(i / 2.6) * 3), 17 + i * 4, 28 + b + Math.round(Math.sin(i / 2.6) * 3), col('brown', 2));
    c.shade(c.curve([49, 21 + b], [59, 28], [54, 42 + b], 2, 1.6), 'brown', ROPE);
    c.shade(c.circle(54, 44 + b, 2.8), 'brown', ROPE);
    // sleepy, worried eyes
    eye(c, 20, 29 + b, { w: 5, h: 5, look: -1, iris: col('purple', 1) });
    eye(c, 34, 29 + b, { w: 5, h: 5, look: -1, iris: col('purple', 1) });
    c.fillRect(28, 35 + b, 3, 1, INK(0));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(16, 16);
    for (const [x, d] of [[4, 1], [7, -1], [10, 1], [12, -1]] as const) c.line(x, 9, x + (t ? d : -d), 14, col('purple', 3));
    os(c, Canvas.inter(c.ellipse(8, 7, 6, 6), c.rect(0, 0, 16, 10)), 'purple', BELL);
    for (let x = 2; x < 15; x++) c.set(x, 6 + (x > 5 && x < 11 ? 1 : 0), col('brown', x % 3 ? 4 : 2));
    if (dir === 'down') { c.fillRect(5, 8, 1, 2, col('gold', 2)); c.fillRect(10, 8, 1, 2, col('gold', 2)); }
    if (dir === 'side') c.fillRect(4, 8, 1, 2, col('gold', 2));
    c.outline();
    return c;
  },
};

// ── Shroudsail — hooded ghost of barnacled sailcloth ─────────
const CLOTH = { levels: [2, 3, 4, 5] };

export const shroudsail: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // a torn sail billows behind like a cape
    c.shade(c.poly([[30, 14 + b], [58, 22 - b], [61, 40 + b], [54, 37], [55, 52], [46, 46], [40, 57]]), 'ink', { levels: [1, 2, 3, 3], round: 5 });
    for (const x of [44, 51]) c.line(x, 22, x + 1, 42, col('ink', 2));
    // robe with a ragged, dripping hem
    c.shade(c.poly([[20, 26], [40, 26], [47, 52], [42, 58], [38, 53], [33, 61], [28, 54], [22, 60], [18, 53], [13, 56]]), 'ink', { ...CLOTH, round: 6 });
    c.line(27, 36, 25, 52, col('ink', 3)); c.line(35, 34, 38, 50, col('ink', 3));
    // hood, dark inside
    c.shade(c.poly([[14, 27 + b], [15, 13 + b], [26, 4 + b], [40, 10 + b], [45, 27 + b], [31, 33 + b]]), 'ink', { ...CLOTH, round: 6 });
    c.flat(c.ellipse(26, 21 + b, 9.5, 8.5), col('purple', 0));
    for (const x of [20, 29]) { c.fillRect(x, 19 + b, 4, 4, col('teal', 2)); c.fillRect(x + 1, 20 + b, 2, 2, col('blue', 5)); }
    // patched sleeve reaching out
    c.shade(c.curve([19, 35], [11, 37], [8, 30 + b * 2], 4.4, 2.8), 'ink', CLOTH);
    c.fillRect(11, 34, 4, 4, col('red', 1)); c.set(10, 33, col('gold', 1)); c.set(15, 38, col('gold', 1));
    // rope belt and barnacles
    c.shade(c.curve([18, 40], [31, 45], [44, 39], 1.7), 'brown', ROPE);
    for (const [x, y, r] of [[38, 13, 2.6], [41, 18, 2], [23, 50, 2.4], [40, 49, 2.6], [36, 52, 1.8]] as const) { c.shade(c.circle(x, y + (y < 20 ? b : 0), r), 'frost', { inner: 'none' }); c.set(x, y + (y < 20 ? b : 0), col('slate', 0)); }
    c.outline();
    for (const [x, y] of t ? [[14, 60], [34, 63], [43, 61]] as const : [[13, 58], [33, 62], [42, 60]] as const) c.fillRect(x, y, 1, 2, col('blue', 4));
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    os(c, c.poly([[6, 11], [17, 11], [20, 20], [17, 22 - b], [14, 20], [11, 23 - b], [8, 20], [5, 22 - b], [3, 19]]), 'ink', CLOTH);
    os(c, c.poly([[4, 13 + b], [5, 5 + b], [11, 1 + b], [18, 5 + b], [19, 13 + b], [11, 15 + b]]), 'ink', CLOTH);
    c.fillRect(6, 16, 12, 1, col('brown', 4));
    if (dir === 'down') { c.flat(c.ellipse(11.5, 9 + b, 4.6, 4), col('purple', 0)); c.fillRect(8, 8 + b, 2, 2, col('teal', 2)); c.fillRect(13, 8 + b, 2, 2, col('teal', 2)); }
    if (dir === 'side') { c.flat(c.ellipse(8, 9 + b, 3.6, 4), col('purple', 0)); c.fillRect(6, 8 + b, 2, 2, col('teal', 2)); os(c, c.poly([[17, 9], [23, 12], [21, 19], [17, 17]]), 'ink', { levels: [1, 2, 3, 3] }); }
    c.fillRect(16, 5 + b, 2, 2, col('frost', 1)); c.fillRect(15, 18, 2, 2, col('frost', 1));
    c.outline();
    return c;
  },
};

// ── Figurehaunt — a ship's figurehead come to mournful life ──
const OAK = { levels: [1, 2, 3, 4] };

export const figurehaunt: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // broken prow it rises from
    c.shade(c.poly([[22, 44], [62, 32], [63, 56], [44, 62], [26, 60]]), 'brown', { levels: [0, 1, 2, 2], round: 5 });
    for (const [y0, y1] of [[48, 39], [54, 46]] as const) c.line(27, y0, 62, y1, col('brown', 0));
    c.shade(c.poly([[56, 33], [60, 20], [62, 34]]), 'brown', { levels: [0, 1, 2, 2] });
    // carved gown sweeping back into the prow
    c.shade(c.poly([[20, 30 + b], [38, 30 + b], [52, 46], [40, 57], [20, 56]]), 'teal', { levels: [0, 0, 1, 2], round: 6 });
    for (const [x0, x1] of [[25, 28], [31, 38], [36, 46]] as const) c.line(x0, 38, x1, 54, col('teal', 0));
    c.line(21, 56, 39, 57, col('gold', 1)); c.line(39, 57, 51, 46, col('gold', 1));
    // long hair carved like waves
    c.shade(c.curve([31, 9 + b], [52, 12 + b], [53, 34 + b], 6, 3.4), 'brown', { levels: [0, 1, 1, 2] });
    c.shade(c.curve([53, 33 + b], [54, 40 + b], [47, 39 + b], 3.2, 1.8), 'brown', { levels: [0, 1, 1, 2] });
    // torso, folded hands holding a green flame
    c.shade(c.poly([[20, 25 + b], [36, 25 + b], [36, 38 + b], [22, 38 + b]]), 'brown', { ...OAK, round: 4 });
    c.shade(c.curve([35, 29 + b], [35, 41 + b], [18, 39 + b], 3.2, 2.4), 'brown', { levels: [2, 3, 4, 4] });
    c.shade(c.ellipse(14, 34 + b, 4, 5.5 + t), 'teal', { inner: 'none' });
    c.shade(c.ellipse(14, 36 + b, 1.8, 2.6), 'blue', { levels: [4, 5, 5, 5], inner: 'none' });
    // head
    c.shade(c.ellipse(25, 16 + b, 10, 10.5), 'brown', { levels: [2, 3, 4, 5] });
    c.shade(c.poly([[15, 12 + b], [22, 4 + b], [36, 7 + b], [36, 17 + b], [28, 10 + b]]), 'brown', { levels: [0, 1, 1, 2], round: 3 });
    c.shade(c.poly([[17, 7 + b], [20, 1 + b], [24, 4 + b], [28, 0 + b], [30, 5 + b], [35, 3 + b], [34, 9 + b]]), 'gold', { round: 1.5 });
    eye(c, 17, 15 + b, { w: 4, h: 3, look: -1, iris: col('teal', 2), lid: col('brown', 1) });
    eye(c, 25, 15 + b, { w: 4, h: 3, look: -1, iris: col('teal', 2), lid: col('brown', 1) });
    c.fillRect(21, 22 + b, 3, 1, col('red', 1)); c.set(20, 23 + b, col('red', 1));
    // a crack in the varnish, and tears
    c.line(31, 14 + b, 29, 20 + b, col('brown', 1));
    c.fillRect(18, 19 + b, 1, 4, col('blue', 4)); c.fillRect(27, 19 + b, 1, 3, col('blue', 4));
    c.outline();
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(32, 32);
    const b = t;
    if (dir === 'side') {
      os(c, c.poly([[10, 22], [29, 16], [30, 27], [21, 30], [11, 29]]), 'brown', { levels: [0, 1, 2, 2] });
      os(c, c.poly([[9, 14 + b], [18, 14 + b], [24, 23], [18, 28], [9, 28]]), 'teal', { levels: [0, 0, 1, 2] });
      os(c, c.curve([15, 5 + b], [24, 6 + b], [23, 18 + b], 3, 1.6), 'brown', { levels: [0, 1, 1, 2] });
      os(c, c.ellipse(12, 8 + b, 5, 5.4), 'brown', { levels: [2, 3, 4, 5] });
      os(c, c.poly([[8, 5 + b], [12, 2 + b], [18, 4 + b], [18, 9 + b]]), 'brown', { levels: [0, 1, 1, 2] });
      c.fillRect(8, 8 + b, 2, 2, INK(0)); c.fillRect(8, 10 + b, 1, 2, col('blue', 4));
      os(c, c.ellipse(6, 18 + b, 2.2, 3), 'teal');
    } else {
      os(c, c.poly([[6, 22], [25, 22], [22, 30], [9, 30]]), 'brown', { levels: [0, 1, 2, 2] });
      os(c, c.poly([[10, 14 + b], [21, 14 + b], [24, 26], [7, 26]]), 'teal', { levels: [0, 0, 1, 2] });
      os(c, c.ellipse(15.5, 8 + b, 6.4, 6), 'brown', dir === 'up' ? { levels: [0, 1, 1, 2] } : { levels: [2, 3, 4, 5] });
      for (const s of [-1, 1]) os(c, c.curve([15.5 + s * 5, 5 + b], [15.5 + s * 9, 9 + b], [15.5 + s * 7, 18 + b], 2.2, 1.4), 'brown', { levels: [0, 1, 1, 2] });
      if (dir === 'down') {
        os(c, c.ellipse(15.5, 3.6 + b, 6, 2), 'brown', { levels: [0, 1, 1, 2] });
        c.fillRect(12, 8 + b, 2, 2, INK(0)); c.fillRect(18, 8 + b, 2, 2, INK(0)); c.fillRect(12, 10 + b, 1, 2, col('blue', 4)); c.fillRect(19, 10 + b, 1, 2, col('blue', 4));
        os(c, c.ellipse(15.5, 19 + b, 2.2, 3), 'teal');
      } else os(c, c.poly([[11, 6 + b], [20, 6 + b], [19, 20 + b], [12, 20 + b]]), 'brown', { levels: [0, 1, 1, 2] });
    }
    for (const x of dir === 'side' ? [9, 12, 15] : [11, 15, 19]) c.fillRect(x, 1 + b, 2, 3, col('gold', 1));
    c.outline();
    return c;
  },
};

// ── Lampret — lamprey of drowned lamplight ───────────────────
const EEL = { levels: [0, 1, 2, 3] };

export const lampret: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // tail end carries a little street lamp
    c.shade(c.curve([40, 53], [62, 56], [54, 32 + b], 4.6, 2.2), 'blue', EEL);
    c.fillRect(53, 24 + b, 2, 8, col('slate', 0));
    c.shade(c.rect(49, 13 + b, 10, 11), 'gold', { round: 2 });
    c.shade(c.poly([[47, 13 + b], [54, 8 + b], [61, 13 + b]]), 'slate', { levels: [0, 0, 1], round: 1 });
    c.fillRect(53, 16 + b, 2, 5, INK(5));
    // ribbon fin along the back, behind the body
    c.shade(c.poly([[20, 10 + b], [31, 7 + b], [36, 16 + b], [34, 28 + b], [28, 42], [20, 40]]), 'teal', { levels: [0, 1, 2, 2], round: 2 });
    // coiled body
    c.shade(c.curve([18, 40], [22, 62], [44, 53], 7.5, 5.4), 'blue', EEL);
    c.shade(c.curve([16, 42], [12, 26 + b], [22, 21 + b], 7, 8.5), 'blue', EEL);
    c.shade(c.curve([20, 44], [25, 57], [40, 55], 2.6, 1.8), 'teal', { levels: [1, 2, 2, 2], inner: 'none' });
    // round mouth with a ring of blunt teeth
    c.shade(c.circle(14, 20 + b, 9.4), 'blue', { levels: [1, 2, 3, 4] });
    c.flat(c.circle(12, 21 + b, 6.6), col('red', 0));
    for (let a = 0; a < 10; a++) c.fillRect(Math.round(11.5 + Math.cos((a * Math.PI) / 5) * 5.2), Math.round(20.5 + b + Math.sin((a * Math.PI) / 5) * 5.2), 2, 2, col('gold', 2));
    c.flat(c.circle(12, 21 + b, 2.4), col('gold', t ? 2 : 1));
    eye(c, 21, 13 + b, { w: 4, h: 4, look: -1, iris: col('gold', 1) });
    c.outline();
    // lights along the flank
    for (const [x, y] of [[13, 36], [16, 45], [22, 52], [31, 56], [41, 53], [50, 48]] as const) { c.fillRect(x, y, 2, 2, col('gold', (x + t) % 2 ? 2 : 1)); }
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    if (dir === 'side') {
      os(c, c.curve([6, 16], [14, 23 - b], [19, 15 + b], 3.4, 1.6), 'blue', { levels: [1, 2, 3, 4] });
      c.fillRect(18, 9 + b, 1, 6, col('slate', 1)); os(c, c.rect(16, 4 + b, 5, 6), 'gold');
      os(c, c.circle(7, 12 + b, 5), 'blue', { levels: [1, 2, 3, 4] });
      c.flat(c.circle(5, 13 + b, 2.4), col('red', 0)); c.set(5, 13 + b, col('gold', 2)); c.fillRect(9, 9 + b, 1, 2, INK(0));
      c.set(11, 18, col('gold', 2)); c.set(15, 18, col('gold', 2));
    } else {
      os(c, c.curve([12, 14], [5 + b * 3, 19], [14, 21], 4, 2), 'blue', { levels: [1, 2, 3, 4] });
      c.fillRect(17, 13 + b, 1, 7, col('slate', 1)); os(c, c.rect(15, 7 + b, 5, 6), 'gold');
      os(c, c.circle(10, 11 + b, 5.4), 'blue', { levels: [1, 2, 3, 4] });
      if (dir === 'down') { c.flat(c.circle(10, 13 + b, 2.8), col('red', 0)); c.fillRect(9, 12 + b, 2, 2, col('gold', 2)); c.fillRect(6, 8 + b, 1, 2, INK(0)); c.fillRect(13, 8 + b, 1, 2, INK(0)); }
      else c.fillRect(9, 7 + b, 2, 9, col('teal', 2));
    }
    c.outline();
    return c;
  },
};

// ── Conchord — conch that plays sea-shanties ─────────────────
const SHELL = { levels: [1, 1, 2, 2] };

export const conchord: GlimArt = {
  battle(t) {
    const c = new Canvas(64, 64);
    const b = t;
    // foot
    c.shade(c.capsule(12, 56, 52, 57, 5.4, 3.6), 'blue', { levels: [1, 2, 3, 4] });
    // big conch: whorls climbing to the right, flared mouth to the left
    c.shade(c.poly([[56, 12], [63, 7], [60, 20]]), 'brown', { levels: [3, 4, 5, 5], round: 2 });
    c.shade(c.ellipse(53, 20, 7, 7), 'brown', { levels: [2, 3, 4, 5] });
    c.shade(c.ellipse(45, 28, 11, 11), 'brown', { levels: [2, 3, 4, 5] });
    c.shade(c.ellipse(34, 37, 17, 16), 'brown', { levels: [2, 3, 4, 5] });
    for (const [x, y] of [[29, 20], [39, 14], [48, 11]] as const) c.shade(c.poly([[x - 3, y + 5], [x, y - 3], [x + 5, y + 4]]), 'gold', { round: 1.5 });
    c.shade(c.poly([[27, 22], [15, 14 + b], [5, 20 + b], [10, 38], [20, 50], [32, 50]]), 'pink', { ...SHELL, round: 6 });
    c.flat(c.poly([[23, 27], [15, 20 + b], [10, 23 + b], [14, 37], [22, 45], [27, 42]]), col('pink', 0));
    c.line(38, 26, 47, 38, col('brown', 2)); c.line(48, 20, 53, 28, col('brown', 2));
    // finger holes, like a flute
    for (const [x, y] of [[35, 31], [39, 36], [41, 42]] as const) { c.fillRect(x, y, 3, 3, col('brown', 1)); c.set(x, y, INK(0)); }
    // face tucked under the lip of the shell
    c.shade(c.ellipse(15, 45, 8.5, 7.5), 'blue', { levels: [1, 2, 3, 4] });
    eye(c, 9, 41, { w: 4, h: 4, look: -1, iris: col('blue', 1) });
    eye(c, 18, 41, { w: 4, h: 4, look: -1, iris: col('blue', 1) });
    c.shade(c.ellipse(13.5, 48.5, 2.4, 1.6 + t * 0.6), 'red', { levels: [0, 1, 1, 1], inner: 'none' });
    c.fillRect(7, 46, 2, 1, col('pink', 1)); c.fillRect(20, 46, 2, 1, col('pink', 1));
    c.outline();
    // the tune
    for (const [x, y] of t ? [[4, 7], [13, 3]] as const : [[5, 10], [12, 5]] as const) { c.fillRect(x, y, 2, 2, col('gold', 2)); c.fillRect(x + 2, y - 4, 1, 6, col('gold', 2)); c.set(x + 3, y - 4, col('gold', 1)); }
    return c;
  },
  ow(dir, t) {
    const c = new Canvas(24, 24);
    const b = t;
    const shell = { levels: [2, 3, 4, 5] };
    if (dir === 'side') {
      os(c, c.capsule(4, 21, 19, 21, 2.2, 1.6), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.circle(20, 7, 2.6), 'brown', shell); os(c, c.circle(17, 10, 4.4), 'brown', shell); os(c, c.circle(13, 14, 6), 'brown', shell);
      os(c, c.poly([[10, 8], [4, 5 + b], [2, 9 + b], [5, 16], [11, 18]]), 'pink', SHELL);
      os(c, c.circle(5, 17, 3.4), 'blue', { levels: [1, 2, 3, 4] });
      c.fillRect(4, 16, 1, 2, INK(0)); c.set(13, 12, col('brown', 1)); c.set(15, 14, col('brown', 1));
    } else {
      os(c, c.ellipse(12, 20, 7, 2.6), 'blue', { levels: [1, 2, 3, 4] });
      os(c, c.circle(12, 4, 2.6), 'brown', shell); os(c, c.circle(12, 8, 4.8), 'brown', shell); os(c, c.circle(12, 13, 7), 'brown', shell);
      c.fillRect(5, 10, 14, 1, col('brown', 2));
      if (dir === 'down') {
        os(c, c.ellipse(12, 15, 5.6, 4.6), 'pink', SHELL);
        os(c, c.ellipse(12, 17, 4, 3.2), 'blue', { levels: [1, 2, 3, 4] });
        c.fillRect(10, 16, 1, 2, INK(0)); c.fillRect(14, 16, 1, 2, INK(0)); c.set(12, 18 + b, INK(0));
      }
    }
    c.outline();
    return c;
  },
};
