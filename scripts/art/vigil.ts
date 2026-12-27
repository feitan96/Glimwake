// The structures of a Vigil: whole and cracked, two frames each. They stand on the bottom edge of a 16x24 frame.
import { Canvas, col, INK, sheet } from './canvas';

const W = 16;
const H = 24;
type Draw = (c: Canvas, f: number) => void;

/** Basalt feet that the towers share. */
function base(c: Canvas, y = 19): void {
  c.shade(c.rect(2, y, 12, 4), 'slate', { levels: [0, 1, 1, 2], round: 1 });
  c.line(5, y + 1, 5, y + 3, col('slate', 0));
  c.line(10, y + 1, 10, y + 3, col('slate', 0));
}

/** Low flames that lean from side to side. */
function fire(c: Canvas, x: number, y: number, f: number, big = 1): void {
  const lean = f ? 1 : -1;
  c.shade(c.poly([[x - 4 * big, y], [x - 3 * big, y - 4 * big], [x + lean, y - 9 * big], [x + 3 * big, y - 4 * big], [x + 4 * big, y]]), 'red', { levels: [2, 3, 3, 4], inner: 'none' });
  c.shade(c.poly([[x - 2 * big, y], [x - lean, y - 5 * big], [x + 2 * big, y]]), 'gold', { levels: [1, 2, 2], inner: 'none' });
}

/** A timber wall with a plank floor on top, where a Glim can stand. */
const wall: Draw = (c) => {
  c.shade(c.rect(1, 11, 14, 12), 'brown', { levels: [1, 2, 2, 3], round: 1 });
  for (const x of [5, 10]) c.line(x, 13, x, 22, col('brown', 1));
  c.fillRect(1, 17, 14, 2, col('slate', 1));
  for (const x of [3, 7, 12]) c.set(x, 17, col('slate', 2));
  c.shade(c.rect(0, 8, 16, 4), 'brown', { levels: [2, 3, 4, 5], round: 1 });
  c.line(1, 11, 14, 11, col('brown', 1));
};

/** An iron basket of embers on three legs. */
const brazier: Draw = (c, f) => {
  base(c);
  c.line(4, 19, 6, 14, col('slate', 1));
  c.line(11, 19, 9, 14, col('slate', 1));
  fire(c, 8, 12, f);
  c.shade(c.poly([[2, 11], [13, 11], [11, 16], [4, 16]]), 'slate', { levels: [0, 1, 1, 2], round: 1 });
  for (const x of [5, 8, 11]) c.set(x, 13, col('red', 3));
};

/** Leather bellows that breathe, with a brass nozzle. */
const bellows: Draw = (c, f) => {
  base(c);
  const top = f ? 9 : 6;
  c.shade(c.rect(3, top + 2, 9, 17 - top), 'red', { levels: [0, 1, 1, 2], round: 1 });
  for (let y = top + 4; y < 18; y += 3) c.line(3, y, 11, y, col('red', 0));
  c.shade(c.rect(2, top, 11, 3), 'brown', { levels: [2, 3, 4, 4], round: 1 });
  c.shade(c.rect(2, 17, 11, 3), 'brown', { levels: [1, 2, 3, 3], round: 1 });
  c.line(7, top - 3, 7, top - 1, col('brown', 2));
  c.fillRect(5, top - 4, 5, 2, col('brown', 3));
  c.shade(c.rect(12, 15, 4, 3), 'gold', { levels: [0, 1, 2], inner: 'none' });
};

/** A small stone hearth with a kettle over the fire. */
const hearth: Draw = (c, f) => {
  c.shade(c.poly([[1, 22], [1, 12], [4, 7], [11, 7], [14, 12], [14, 22]]), 'slate', { levels: [0, 1, 2, 2], round: 2 });
  c.shade(c.rect(9, 3, 4, 6), 'slate', { levels: [0, 1, 1, 2], round: 1 });
  c.flat(c.ellipse(7.5, 18, 5, 5), INK(0));
  c.fillRect(2, 22, 12, 1, col('slate', 0));
  fire(c, 7, 21, f, 0.7);
  c.shade(c.ellipse(7.5, 14, 2.4, 1.8), 'teal', { levels: [0, 1, 2], inner: 'none' });
  c.line(3, 11, 11, 11, col('slate', 0));
};

const CRACKS: Array<[number, number, number, number]> = [[3, 10, 6, 14], [6, 14, 4, 18], [6, 14, 9, 16], [12, 9, 10, 13], [10, 13, 12, 17], [9, 18, 11, 21]];

function frames(draw: Draw): Canvas[] {
  return [0, 1, 2, 3].map((i) => {
    const c = new Canvas(W, H);
    draw(c, i % 2);
    if (i > 1) {
      const cracked = new Canvas(W, H);
      for (const [x0, y0, x1, y1] of CRACKS) cracked.line(x0, y0, x1, y1, INK(0));
      // Only on the thing itself, not in the air beside it.
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cracked.get(x, y)) c.setOn(x, y, INK(0));
      // A corner has already gone.
      for (const [x, y] of [[13, 8], [14, 8], [15, 8], [14, 9], [15, 9], [15, 10], [14, 12], [14, 11]]) c.clear(x, y);
    }
    c.outline();
    return c;
  });
}

export const VIGIL_COLS = 4;
/** One row for each build, in the order of BUILD_LIST. */
export const vigilBuilds = (): Canvas => sheet([wall, brazier, bellows, hearth].flatMap(frames), VIGIL_COLS);
