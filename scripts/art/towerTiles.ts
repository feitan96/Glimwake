// Rooms inside the lighthouse: the usual furniture by lamplight, and the things Orlo and Lise left there.
import { Canvas, col, INK } from './canvas';

type Painter = (c: Canvas, x: number, y: number) => void;
interface TileBuilder {
  add(name: string, fn: Painter): void;
  add2x2(base: string, fn: Painter): void;
}

const T = 16;
const WHITE = INK(5);
const standing = (draw: (t: Canvas) => void): Painter => (c, x, y) => { const t = new Canvas(T, T); draw(t); t.outline(); c.blit(t, x, y); };

/** Cottage colors and what they become in here. */
const WALL = new Map([[col('red', 1), col('blue', 1)], [col('pink', 0), col('blue', 0)], [col('brown', 4), col('gold', 0)], [col('brown', 2), col('slate', 0)]]);
const FLOOR = new Map([[col('brown', 4), col('brown', 3)], [col('brown', 3), col('brown', 2)], [col('brown', 2), col('brown', 1)]]);

const RUGS = [['red', 1], ['blue', 2], ['gold', 0], ['teal', 1]] as const;

export function towerRooms(b: TileBuilder, furniture: string[], paint: (c: Canvas, name: string) => void): void {
  const boards = new Canvas(T, T);
  paint(boards, 'i_floor');
  for (const name of furniture) b.add(name, (c, ox, oy) => {
    const t = new Canvas(T, T);
    paint(t, name);
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const v = t.get(x, y);
      // Boards show round the furniture too, so only what still looks like the floor is made darker.
      const swap = name.startsWith('i_wall') ? WALL.get(v) : v === boards.get(x, y) ? FLOOR.get(v) : undefined;
      c.set(ox + x, oy + y, swap ?? v);
    }
  });
  const floor: Painter = (c, ox, oy) => { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) c.set(ox + x, oy + y, FLOOR.get(boards.get(x, y)) ?? boards.get(x, y)); };

  // Four rugs that look equally harmless.
  RUGS.forEach(([ramp, k], n) => b.add(`i_patch_${n + 1}`, (c, ox, oy) => {
    floor(c, ox, oy);
    c.fillRect(ox + 1, oy + 1, 14, 14, col(ramp, k)); c.fillRect(ox + 2, oy + 2, 12, 12, col(ramp, k + 1));
    for (let i = 2; i < 14; i++) for (let j = 2; j < 14; j++) if (n === 0 ? (i + j) % 5 === 0 : n === 1 ? j % 4 === 0 : n === 2 ? Math.abs(i - 7.5) + Math.abs(j - 7.5) === 4 : (i % 4 === 0 && j % 4 === 0)) c.set(ox + i, oy + j, col(ramp, k + 2 > 2 && ramp === 'gold' ? 2 : k + 2));
    for (let i = 1; i < 15; i += 2) { c.set(ox + i, oy, col(ramp, k)); c.set(ox + i, oy + 15, col(ramp, k)); }
  }));
  b.add('i_stairs_up', (c, ox, oy) => {
    c.fillRect(ox, oy, T, T, INK(0));
    for (let i = 0; i < 4; i++) { c.fillRect(ox, oy + 12 - i * 4, T, 4, col('slate', 2 - Math.min(2, i))); c.fillRect(ox, oy + 12 - i * 4, T, 1, i < 2 ? col('gold', 1) : col('slate', 1)); }
  });
  b.add('i_stairs_down', (c, ox, oy) => { for (let i = 0; i < 4; i++) { c.fillRect(ox, oy + i * 4, T, 4, i === 3 ? INK(0) : col('slate', 2 - i)); c.fillRect(ox, oy + i * 4, T, 1, col('slate', Math.max(0, 2 - i))); } });

  const hanger = (t: Canvas) => { t.shade(t.rect(3, 1, 2, 14), 'slate', { levels: [0, 1, 2], round: 1 }); t.fillRect(1, 14, 6, 1, col('slate', 0)); t.fillRect(4, 1, 7, 1, col('slate', 1)); };
  b.add('emptyhook', standing(hanger));
  b.add('greylantern', standing((t) => { hanger(t); t.set(10, 3, INK(2)); t.shade(t.rect(7, 4, 7, 8), 'ink', { levels: [1, 2, 3], round: 1 }); t.fillRect(9, 6, 3, 4, INK(4)); t.set(10, 7, WHITE); }));
  // mist over the way up, thicker in the middle
  b.add2x2('mist', (c) => {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot((x - 15.5) / 17, (y - 13) / 17) + Math.sin(x * 0.7 + y * 0.35) * 0.09;
      if (d > 1 || (d > 0.8 && (x + y) % 2)) continue;
      const swirl = Math.sin(x * 0.42 + Math.sin(y * 0.5) * 2) + Math.sin(y * 0.6);
      c.set(x, y, swirl > 1 ? INK(4) : swirl > -0.2 ? INK(3) : col('slate', 2));
    }
  });
  // footprints and big letters, drawn on a slate
  b.add('chalk', standing((t) => {
    t.shade(t.rect(1, 2, 14, 11), 'brown', { levels: [1, 2, 3], round: 1 }); t.fillRect(2, 3, 12, 9, INK(1));
    for (const [x, y] of [[4, 9], [6, 7], [8, 8], [10, 5]] as const) t.fillRect(x, y, 1, 2, WHITE); t.line(9, 4, 12, 4, col('gold', 2)); t.line(12, 4, 12, 7, col('gold', 2)); t.fillRect(4, 13, 1, 2, col('brown', 1)); t.fillRect(11, 13, 1, 2, col('brown', 1));
  }));
  // The lamp room: a tall window on the night, and the great lamp, with and without somebody asleep in it.
  b.add2x2('nightwindow', (c) => {
    c.fillRect(1, 1, 30, 31, col('slate', 0)); c.fillRect(2, 2, 28, 28, col('slate', 2)); c.fillRect(4, 4, 24, 25, INK(0));
    for (let y = 4; y < 29; y++) for (let x = 4; x < 28; x++) { if (y > 20) c.set(x, y, col('blue', y > 25 ? 2 : 1)); else if ((x * 7 + y * 13) % 47 === 0) c.set(x, y, (x + y) % 3 ? col('blue', 4) : col('gold', 2)); }
    c.fillRect(15, 4, 2, 25, col('slate', 1)); c.fillRect(4, 14, 24, 1, col('slate', 1)); c.fillRect(1, 30, 30, 2, col('gold', 0)); c.fillRect(1, 30, 30, 1, col('gold', 1));
  });
  for (const asleep of [false, true]) b.add2x2(asleep ? 'greatlamp_asleep' : 'greatlamp', (c) => {
    c.shade(c.poly([[3, 32], [3, 11], [9, 4], [23, 4], [29, 11], [29, 32]]), 'gold', { levels: [0, 0, 1], round: 2 });
    c.flat(c.poly([[5, 31], [5, 12], [10, 7], [22, 7], [27, 12], [27, 31]]), col('blue', asleep ? 2 : 1));
    c.fillRect(13, 0, 6, 4, col('gold', 1)); c.fillRect(14, 0, 4, 1, col('gold', 2));
    if (asleep) {
      c.flat(c.ellipse(16, 24, 11, 8), col('blue', 3));
      c.shade(c.ellipse(16, 25, 9, 6), 'red', { levels: [0, 1, 2], round: 4 }); c.shade(c.poly([[14, 20], [27, 24], [25, 30], [13, 30]]), 'red', { levels: [1, 2, 3], round: 3 });
      c.shade(c.circle(9, 23, 4), 'gold', { levels: [0, 1, 1], round: 3 }); c.fillRect(7, 23, 3, 1, INK(0)); c.fillRect(4, 24, 2, 2, col('gold', 0)); c.fillRect(14, 26, 3, 3, col('gold', 2)); c.set(15, 27, INK(5));
    } else c.flat(c.ellipse(16, 29, 7, 2), col('gold', 0));
    for (const x of [11, 21]) c.fillRect(x, 6, 1, 26, col('gold', 0));
    c.line(7, 13, 7, 27, col('blue', 5)); c.line(24, 11, 24, 16, col('blue', 5));
  });
  b.add2x2('greatlamp_lit', (c) => {
    c.shade(c.poly([[3, 32], [3, 11], [9, 4], [23, 4], [29, 11], [29, 32]]), 'gold', { levels: [1, 1, 2], round: 2 });
    c.flat(c.poly([[5, 31], [5, 12], [10, 7], [22, 7], [27, 12], [27, 31]]), col('gold', 2)); c.flat(c.ellipse(16, 20, 9, 11), WHITE);
    c.fillRect(13, 0, 6, 4, col('gold', 1)); c.fillRect(14, 0, 4, 1, WHITE);
    // the bird in the light, wings up
    for (const s of [-1, 1]) {
      c.flat(c.poly([[16 + s, 16], [16 + s * 6, 10], [16 + s * 11, 11], [16 + s * 10, 19], [16 + s * 6, 22], [16 + s, 23]]), col('red', 3));
      c.line(16 + s * 3, 18, 16 + s * 9, 13, col('gold', 1)); c.line(16 + s * 3, 20, 16 + s * 8, 18, col('gold', 1));
    }
    c.flat(c.poly([[14, 22], [18, 22], [20, 30], [16, 28], [12, 30]]), col('red', 2)); // tail
    c.flat(c.ellipse(16, 19, 3, 5), col('red', 3)); c.flat(c.circle(16, 12, 3), col('red', 3)); c.fillRect(14, 18, 4, 4, col('gold', 1));
    c.fillRect(16, 7, 1, 3, col('gold', 1)); c.set(15, 12, INK(0)); c.set(17, 12, INK(0)); c.fillRect(16, 13, 1, 2, col('gold', 0));
  });
  b.add2x2('greatlamp_flame', (c) => {
    c.shade(c.poly([[3, 32], [3, 11], [9, 4], [23, 4], [29, 11], [29, 32]]), 'gold', { levels: [1, 1, 2], round: 2 });
    c.flat(c.poly([[5, 31], [5, 12], [10, 7], [22, 7], [27, 12], [27, 31]]), col('gold', 2)); c.flat(c.ellipse(16, 20, 9, 11), WHITE);
    c.fillRect(13, 0, 6, 4, col('gold', 1)); c.fillRect(14, 0, 4, 1, WHITE);
    // only a flame now, with one feather in it
    c.flat(c.poly([[16, 9], [20, 17], [22, 23], [19, 29], [13, 29], [10, 23], [12, 17]]), col('gold', 1)); c.flat(c.poly([[16, 14], [19, 22], [18, 28], [14, 28], [13, 22]]), col('red', 3));
    c.flat(c.ellipse(16, 25, 1.8, 3), WHITE);
  });
  b.add2x2('greatlamp_foot', (c) => {
    c.shade(c.rect(1, 0, 30, 5), 'gold', { levels: [0, 1, 2], round: 1 });
    c.shade(c.poly([[6, 5], [26, 5], [23, 22], [9, 22]]), 'slate', { levels: [0, 1, 2], round: 4 }); c.fillRect(8, 11, 16, 2, col('gold', 0)); c.fillRect(8, 11, 16, 1, col('gold', 1));
    c.shade(c.rect(3, 22, 26, 5), 'slate', { levels: [0, 1, 2], round: 1 }); c.shade(c.rect(1, 26, 30, 5), 'slate', { levels: [0, 1, 1], round: 1 });
    c.fillRect(14, 14, 4, 5, col('gold', 1)); c.fillRect(15, 15, 2, 3, INK(0));
  });
  // a mirror on a stand, leaning one way or the other
  for (const [name, flip] of [['mirror_a', false], ['mirror_b', true]] as const) b.add(name, standing((t) => {
    const m = (x: number) => (flip ? 15 - x : x);
    t.fillRect(7, 10, 2, 5, col('brown', 2)); t.fillRect(4, 14, 8, 1, col('brown', 1));
    for (let i = 0; i < 11; i++) { const [x, y] = [m(2 + i), 1 + i]; t.fillRect(x, y, 2, 3, col('gold', i % 5 ? 1 : 2)); t.set(m(3 + i), y, col('blue', 5)); t.set(m(4 + i), y, WHITE); }
  }));
  for (const lit of [false, true]) {
    b.add(lit ? 'glassstar_lit' : 'glassstar', standing((t) => {
      t.fillRect(7, 14, 3, 1, col('brown', 1)); t.fillRect(8, 11, 1, 3, col('brown', 2));
      const ray = (r: number, ramp: 'gold' | 'blue', k: number) => { for (let y = 0; y < 14; y++) for (let x = 0; x < T; x++) { const [dx, dy] = [Math.abs(x - 8), Math.abs(y - 6)]; if (Math.sqrt(dx) + Math.sqrt(dy) <= r) t.set(x, y, col(ramp, k)); } };
      ray(2.5, lit ? 'gold' : 'blue', 1); ray(1.9, lit ? 'gold' : 'blue', 2); t.fillRect(7, 5, 3, 3, lit ? WHITE : col('blue', 4));
    }));
    b.add(lit ? 'floorlamp_lit' : 'floorlamp', standing((t) => {
      t.shade(t.rect(7, 8, 2, 7), 'gold', { levels: [0, 0, 1], round: 1 }); t.fillRect(4, 14, 8, 1, col('gold', 0));
      t.shade(t.poly([[4, 9], [3, 3], [6, 1], [10, 1], [13, 3], [12, 9]]), lit ? 'gold' : 'slate', { levels: lit ? [1, 2, 2] : [0, 0, 1], round: 2 });
      if (lit) { t.fillRect(7, 4, 2, 4, WHITE); t.set(7, 3, col('red', 4)); } else t.line(5, 4, 5, 7, col('slate', 2));
      t.fillRect(5, 0, 6, 1, col('gold', 0));
    }));
  }
}
