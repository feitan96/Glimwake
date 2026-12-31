// UI pieces, emotes, particles, item icons, battle backdrops and the title art.
import { Canvas, col, INK, sheet } from './canvas';
import { hash } from './tiles';

export function frame(kind: 'light' | 'dark' | 'select' | 'paper'): Canvas {
  const c = new Canvas(24, 24);
  const fill = kind === 'light' ? col('ink', 5) : kind === 'paper' ? col('brown', 5) : col('ink', 1);
  const edge = kind === 'select' ? col('gold', 2) : kind === 'dark' ? col('ink', 3) : col('brown', 2);
  const out = col('ink', 0);
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 24; x++) {
      const cornerCut = (x === 0 || x === 23) && (y === 0 || y === 23);
      if (cornerCut) continue;
      let v = fill;
      if (x === 0 || y === 0 || x === 23 || y === 23) v = out;
      else if (x === 1 || y === 1 || x === 22 || y === 22) v = edge;
      else if (kind !== 'dark' && kind !== 'select' && (y === 2 || x === 2)) v = kind === 'paper' ? col('ink', 5) : col('ink', 5);
      else if (kind !== 'dark' && kind !== 'select' && (y === 21 || x === 21)) v = kind === 'paper' ? col('brown', 4) : col('ink', 4);
      else if ((kind === 'dark' || kind === 'select') && (y === 2 || x === 2)) v = col('ink', 2);
      c.set(x, y, v);
    }
  if (kind === 'select') { c.set(1, 1, col('gold', 2)); c.set(22, 22, col('gold', 1)); }
  return c;
}

function bubble(draw: (c: Canvas) => void, accent = col('ink', 5)): Canvas {
  const c = new Canvas(16, 16);
  c.shade(c.ellipse(8, 7, 7, 6), 'ink', { levels: [4, 5, 5, 5], inner: 'none' });
  c.set(6, 13, accent); c.set(5, 14, accent); c.set(7, 13, accent);
  c.outline({ lit: false });
  draw(c);
  return c;
}

export function emotes(): Canvas {
  const f: Canvas[] = [];
  f.push(bubble((c) => { c.fillRect(7, 2, 2, 7, col('red', 2)); c.fillRect(7, 10, 2, 2, col('red', 2)); }));
  f.push(bubble((c) => { c.fillRect(6, 2, 4, 1, col('blue', 2)); c.set(10, 3, col('blue', 2)); c.set(10, 4, col('blue', 2)); c.set(9, 5, col('blue', 2)); c.set(8, 6, col('blue', 2)); c.set(8, 7, col('blue', 2)); c.set(8, 10, col('blue', 2)); c.set(5, 3, col('blue', 2)); }));
  f.push(bubble((c) => { c.line(4, 4, 8, 4, col('slate', 1)); c.line(8, 4, 4, 8, col('slate', 1)); c.line(4, 8, 8, 8, col('slate', 1)); c.line(9, 7, 11, 7, col('slate', 1)); c.line(11, 7, 9, 9, col('slate', 1)); c.line(9, 9, 11, 9, col('slate', 1)); }));
  f.push(bubble((c) => { for (const x of [4, 7, 10]) c.fillRect(x, 7, 2, 2, col('ink', 2)); }));
  f.push(bubble((c) => { for (const [x, y] of [[5, 4], [6, 4], [9, 4], [10, 4], [4, 5], [7, 5], [8, 5], [11, 5], [4, 6], [11, 6], [5, 7], [10, 7], [6, 8], [9, 8], [7, 9], [8, 9]] as const) c.set(x, y, col('pink', 1)); c.fillRect(5, 5, 6, 2, col('pink', 1)); c.fillRect(6, 7, 4, 1, col('pink', 1)); c.fillRect(7, 8, 2, 1, col('pink', 1)); c.set(5, 5, col('pink', 2)); }));
  // sparkles (no bubble)
  const sp = (big: boolean) => { const c = new Canvas(16, 16); const g = col('gold', 2); const w = INK(5); c.line(8, big ? 1 : 4, 8, big ? 15 : 12, g); c.line(big ? 1 : 4, 8, big ? 15 : 12, 8, g); c.set(8, 8, w); c.set(7, 7, w); c.set(9, 9, w); c.set(9, 7, g); c.set(7, 9, g); if (big) { c.set(3, 3, g); c.set(13, 13, g); c.set(13, 3, w); } return c; };
  f.push(sp(false), sp(true));
  // music note
  f.push(bubble((c) => { c.fillRect(9, 2, 1, 7, col('purple', 2)); c.fillRect(10, 2, 2, 1, col('purple', 2)); c.fillRect(6, 8, 4, 3, col('purple', 2)); }));
  return sheet(f, 8);
}

export function particles(): Canvas {
  const w = INK(5);
  const f: Canvas[] = [];
  const mk = (fn: (c: Canvas) => void) => { const c = new Canvas(8, 8); fn(c); f.push(c); };
  mk((c) => c.fillRect(3, 3, 2, 2, w));
  mk((c) => { c.fillRect(3, 2, 2, 4, w); c.fillRect(2, 3, 4, 2, w); });
  mk((c) => { c.set(3, 1, w); c.fillRect(2, 2, 3, 1, w); c.fillRect(1, 3, 5, 1, w); c.fillRect(2, 4, 3, 1, w); c.set(3, 5, w); });
  mk((c) => c.flat(c.circle(4, 4, 3), w));
  mk((c) => { c.line(4, 0, 4, 7, w); c.line(0, 4, 7, 4, w); c.set(2, 2, w); c.set(6, 6, w); c.set(6, 2, w); c.set(2, 6, w); });
  mk((c) => { const m = Canvas.sub(c.circle(4, 4, 3.6), c.circle(4, 4, 2.2)); c.flat(m, w); });
  mk((c) => { c.fillRect(1, 3, 6, 2, w); });
  mk((c) => { c.set(1, 6, w); c.set(2, 5, w); c.set(3, 4, w); c.set(4, 3, w); c.set(5, 2, w); c.set(6, 1, w); c.set(2, 6, w); c.set(6, 2, w); });
  return sheet(f, 8);
}

/** Move category markers: physical (burst), magic (spiral), support (shield). */
export function categories(): Canvas {
  const art: Array<['red' | 'purple' | 'slate', number, string]> = [
    ['red', 1, '.....#.....|.#...#...#.|..##.#.##..|..#######..|####...####|..#######..|..##.#.##..|.#...#...#.|.....#.....'],
    ['purple', 1, '...#####...|..#.....#..|.#..###..#.|.#.#...#.#.|.#.#.#.#.#.|.#.#..##.#.|.#..#....#.|..#.....#..|...#.###...'],
    ['slate', 1, '.....#.....|...#####...|.#########.|.####.####.|.###...###.|.####.####.|..#######..|...#####...|.....#.....'],
  ];
  return sheet(art.map(([ramp, lv, rows]) => {
    const c = new Canvas(13, 11);
    c.fillRect(0, 0, 13, 11, col(ramp, 0));
    c.fillRect(1, 1, 11, 9, col(ramp, lv));
    rows.split('|').forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') c.set(x + 1, y + 1, INK(5)); }));
    return c;
  }), 3);
}

/** Clock icons: sunrise, sun, sunset, moon. */
export function daytime(): Canvas {
  const sun = (disc: number, rays: number, horizon?: number) => {
    const c = new Canvas(13, 13);
    for (const [x, y] of [[6, 0], [6, 12], [0, 6], [12, 6], [2, 2], [10, 2], [2, 10], [10, 10]] as const) c.set(x, y, rays);
    c.flat(c.circle(6.5, 6.5, 3.6), disc);
    if (horizon !== undefined) {
      c.fillRect(0, 8, 13, 5, 0);
      c.fillRect(0, 8, 13, 1, horizon);
      c.fillRect(3, 10, 7, 1, horizon);
    }
    return c;
  };
  const moon = new Canvas(13, 13);
  const crescent = ['....###', '..###..', '.###...', '.###...', '####...', '####...', '####...', '.####..', '.#####.', '..#####', '....##.'];
  crescent.forEach((row, y) => [...row].forEach((ch, x) => ch === '#' && moon.set(x + 2, y + 1, col('frost', y < 7 ? 1 : 2))));
  moon.set(9, 5, col('gold', 2));
  return sheet([sun(col('gold', 2), col('pink', 2), col('pink', 1)), sun(col('gold', 2), col('gold', 1)), sun(col('red', 3), col('red', 4), col('purple', 3)), moon], 4);
}

export function shadow(): Canvas {
  const c = new Canvas(16, 6);
  c.flat(c.ellipse(8, 3, 7, 2.6), col('ink', 0));
  return c;
}

/** Tin, brass, silver and starglass, each unlit and lit. */
export const LANTERN_FRAMES = 8;

export function lanterns(): Canvas {
  const f: Canvas[] = [];
  for (const ramp of ['slate', 'gold', 'frost', 'blue'] as const)
    for (const lit of [false, true]) {
      const c = new Canvas(16, 16);
      c.shade(c.curve([5, 3], [8, -1], [11, 3], 0.8), ramp, { inner: 'none' });
      c.shade(c.rect(4, 3, 8, 2), ramp, { round: 1 });
      c.shade(c.rect(5, 5, 6, 7), lit ? 'gold' : ramp === 'frost' ? 'blue' : 'frost', { round: 2, inner: 'none' });
      if (lit) { c.set(8, 8, col('red', 4)); c.set(7, 9, col('red', 3)); c.set(8, 9, INK(5)); }
      for (let y = 5; y < 12; y++) { c.set(5, y, col(ramp, 0)); c.set(10, y, col(ramp, 0)); }
      c.shade(c.rect(4, 12, 8, 2), ramp, { round: 1 });
      c.outline();
      f.push(c);
    }
  return sheet(f, LANTERN_FRAMES);
}

export function disguises(): Canvas {
  const f: Canvas[] = [];
  // crate (same look as dock crates)
  let c = new Canvas(16, 16);
  c.shade(c.rect(2, 2, 12, 12), 'brown', { levels: [1, 2, 3, 4], round: 1 });
  c.line(3, 7, 12, 7, col('brown', 1)); c.fillRect(2, 2, 2, 2, col('slate', 1)); c.fillRect(12, 12, 2, 2, col('slate', 1)); c.line(7, 9, 7, 12, col('ink', 4));
  c.outline(); f.push(c);
  // crate peeking (eyes)
  c = new Canvas(16, 16);
  c.shade(c.rect(2, 2, 12, 12), 'brown', { levels: [1, 2, 3, 4], round: 1 });
  c.line(3, 7, 12, 7, col('brown', 0)); c.set(5, 6, INK(5)); c.set(9, 6, INK(5)); c.fillRect(2, 2, 2, 2, col('slate', 1)); c.fillRect(12, 12, 2, 2, col('slate', 1));
  c.outline(); f.push(c);
  // shadow blob
  c = new Canvas(16, 16); c.flat(c.ellipse(8, 11, 6, 3), col('green', 0)); c.flat(c.ellipse(8, 11, 3, 1.5), col('ink', 0)); f.push(c);
  c = new Canvas(16, 16); c.flat(c.ellipse(8, 11, 5, 2.6), col('green', 0)); c.flat(c.ellipse(9, 11, 2.5, 1.2), col('ink', 0)); f.push(c);
  // ripple frames
  for (const r of [3, 5]) { c = new Canvas(16, 16); const m = Canvas.sub(c.ellipse(8, 9, r + 1.5, (r + 1.5) * 0.5), c.ellipse(8, 9, r, r * 0.5)); c.flat(m, col('blue', 5)); c.set(8, 9, col('blue', 4)); f.push(c); }
  // rustling bush
  for (const dx of [0, 1]) { c = new Canvas(16, 16); c.shade(Canvas.union(c.circle(8 + dx, 9, 6), c.circle(4 + dx, 10, 4), c.circle(12 + dx, 10, 4)), 'green', { levels: [1, 2, 3, 4] }); c.set(6, 8, INK(5)); c.outline(); f.push(c); }
  return sheet(f, 8);
}

export function itemIcons(): { canvas: Canvas; order: string[] } {
  const order = ['salve', 'big_salve', 'summit_salve', 'hot_cocoa', 'clear_tea', 'stamina_tonic', 'forge_tonic', 'rekindle', 'tin_lantern', 'brass_lantern', 'silver_lantern', 'starglass_lantern', 'lucky_float', 'lamplighter_badge', 'glowing_page', 'hearth_coal', 'old_bellows', 'bell_clapper', 'song_shell', 'old_compass', 'lost_ledger', 'lidless_kettle', 'mended_net', 'striped_scarf', 'storm_feather', 'name_tag', 'last_letter', 'ferry_ticket'];
  const f: Canvas[] = [];
  const jar = (ramp: 'green' | 'teal' | 'blue' | 'red' | 'gold', big: boolean) => {
    const c = new Canvas(16, 16);
    c.shade(c.rect(big ? 3 : 4, big ? 5 : 6, big ? 10 : 8, big ? 9 : 8), ramp, { round: 2.5 });
    c.shade(c.rect(5, big ? 2 : 3, 6, 3), 'brown', { levels: [2, 3, 4, 4], round: 1 });
    c.set(6, big ? 7 : 8, INK(5)); c.set(6, big ? 8 : 9, INK(5));
    c.outline();
    return c;
  };
  f.push(jar('green', false), jar('green', true), jar('gold', true));
  // hot cocoa, with something white on top
  let c = new Canvas(16, 16);
  c.shade(c.rect(3, 6, 9, 8), 'red', { levels: [1, 2, 3, 3], round: 2 });
  c.shade(c.curve([12, 8], [15, 10], [12, 12], 1), 'red', { levels: [1, 2, 3, 3], inner: 'none' });
  c.fillRect(4, 6, 7, 2, col('brown', 1)); c.fillRect(5, 5, 3, 2, INK(5)); c.fillRect(8, 6, 2, 1, INK(5));
  c.set(6, 2, INK(4)); c.set(7, 1, INK(4)); c.set(9, 2, INK(4));
  c.outline(); f.push(c);
  // clear tea cup
  c = new Canvas(16, 16);
  c.shade(c.rect(3, 6, 9, 7), 'ink', { levels: [3, 4, 5, 5], round: 2 });
  c.flat(c.rect(4, 6, 7, 2), col('teal', 2));
  c.shade(c.curve([12, 8], [15, 9], [12, 11], 1), 'ink', { levels: [3, 4, 5, 5], inner: 'none' });
  c.set(6, 3, col('ink', 4)); c.set(7, 2, col('ink', 4)); c.set(9, 3, col('ink', 4));
  c.outline(); f.push(c);
  f.push(jar('blue', false), jar('red', true));
  // rekindle (match + ember)
  c = new Canvas(16, 16);
  c.shade(c.capsule(4, 13, 11, 5, 1.2), 'brown', { levels: [3, 4, 5, 5] });
  c.shade(c.ellipse(12, 4, 2.6, 3.4), 'red', { levels: [2, 3, 4, 4], inner: 'none' });
  c.set(12, 5, col('gold', 2));
  c.outline(); f.push(c);
  // lanterns
  const L = lanterns();
  for (const idx of [1, 3, 5, 7]) { c = new Canvas(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) c.set(x, y, L.get(idx * 16 + x, y)); f.push(c); }
  // lucky float
  c = new Canvas(16, 16);
  c.shade(c.circle(8, 9, 5), 'red', { levels: [1, 2, 3, 4] });
  c.flat(c.rect(3, 9, 11, 5), 0);
  c.shade(Canvas.inter(c.circle(8, 9, 5), c.rect(0, 9, 16, 7)), 'ink', { levels: [3, 4, 5, 5] });
  c.fillRect(7, 1, 2, 4, col('brown', 2));
  c.set(6, 10, INK(0)); c.set(10, 10, INK(0)); c.set(7, 12, col('red', 1)); c.set(8, 12, col('red', 1)); c.set(9, 12, col('red', 1));
  c.outline(); f.push(c);
  // pin
  c = new Canvas(16, 16);
  c.shade(c.ellipse(8, 9, 4.5, 5.5), 'gold');
  c.shade(c.ellipse(8, 8, 2, 3), 'red', { levels: [2, 3, 4, 4], inner: 'none' });
  c.outline(); f.push(c);
  // glowing newspaper page
  c = new Canvas(16, 16);
  c.flat(c.rect(3, 2, 10, 12), col('gold', 2));
  c.fillRect(4, 3, 8, 2, col('brown', 2));
  c.fillRect(4, 6, 3, 3, col('gold', 1));
  for (const y of [6, 8]) c.fillRect(8, y, 4, 1, col('brown', 3));
  for (const y of [10, 12]) c.fillRect(4, y, y === 12 ? 5 : 8, 1, col('brown', 3));
  c.fillRect(11, 12, 2, 2, col('ink', 5));
  c.outline(); f.push(c);
  // hearth coal: black outside, never quite out
  c = new Canvas(16, 16);
  c.shade(c.poly([[2, 10], [5, 4], [11, 3], [14, 9], [11, 14], [4, 14]]), 'ink', { levels: [0, 1, 2, 3], round: 3 });
  for (const [x0, y0, x1, y1] of [[5, 7, 8, 9], [8, 9, 11, 7], [8, 9, 8, 12]]) c.line(x0, y0, x1, y1, col('red', 3));
  c.set(8, 9, col('gold', 2)); c.set(8, 10, col('gold', 2));
  c.outline(); f.push(c);
  // old bellows
  c = new Canvas(16, 16);
  c.shade(c.poly([[2, 5], [10, 2], [11, 8], [10, 14], [2, 11]]), 'brown', { levels: [1, 2, 3, 4], round: 2 });
  for (const x of [4, 6, 8]) c.line(x, 4, x, 12, col('red', 1));
  c.shade(c.capsule(11, 8, 14, 8, 1.4, 1), 'gold');
  c.outline(); f.push(c);
  // bell clapper
  c = new Canvas(16, 16);
  c.shade(c.capsule(11, 3, 6, 10, 1.2), 'slate', { levels: [0, 1, 2] });
  c.shade(c.circle(5, 11, 3.4), 'gold');
  c.outline(); f.push(c);
  // song shell
  c = new Canvas(16, 16);
  c.shade(c.poly([[2, 8], [6, 3], [14, 2], [12, 9], [7, 14], [3, 13]]), 'pink', { levels: [0, 1, 2, 2], round: 3 });
  c.line(6, 4, 9, 11, col('pink', 0)); c.line(9, 3, 11, 8, col('pink', 0));
  c.flat(c.ellipse(4, 10.5, 1.6, 2.4), col('brown', 1));
  c.outline(); f.push(c);
  // old compass
  c = new Canvas(16, 16);
  c.shade(c.rect(6, 1, 4, 3), 'gold', { round: 1 });
  c.shade(c.circle(8, 9, 6), 'gold');
  c.flat(c.circle(8, 9, 4.2), col('ink', 5));
  c.line(8, 9, 10, 6, col('red', 2)); c.line(8, 9, 6, 12, col('slate', 0));
  c.outline(); f.push(c);
  // lost ledger
  c = new Canvas(16, 16);
  c.shade(c.rect(2, 2, 12, 13), 'teal', { levels: [0, 0, 1, 1], round: 1 });
  c.fillRect(12, 3, 2, 11, col('ink', 5)); c.fillRect(4, 5, 6, 4, col('brown', 5)); c.line(5, 6, 8, 6, col('brown', 1)); c.fillRect(7, 11, 2, 3, col('blue', 4));
  c.outline(); f.push(c);
  // kettle without a lid
  c = new Canvas(16, 16);
  c.shade(c.curve([4, 6], [8, -2], [12, 6], 0.8), 'brown', { inner: 'none', levels: [1, 2, 3, 3] });
  c.shade(c.ellipse(8, 10, 5.4, 4.4), 'slate', { levels: [0, 1, 2] });
  c.shade(c.capsule(12, 10, 15, 6, 1.2, 0.8), 'slate', { levels: [0, 1, 2] });
  c.flat(c.ellipse(8, 6.6, 3.2, 1), INK(0));
  c.outline(); f.push(c);
  // mended net
  c = new Canvas(16, 16);
  c.shade(c.curve([1, 4], [8, 1], [14, 4], 1), 'brown', { levels: [2, 3, 4, 5], inner: 'none' });
  for (let i = 0; i < 5; i++) { c.line(2 + i * 3, 4, 5 + i * 1.5, 13, col('ink', 4)); c.line(14 - i * 3, 4, 11 - i * 1.5, 13, col('ink', 3)); }
  c.fillRect(6, 12, 4, 2, col('red', 2));
  c.outline(); f.push(c);
  // striped scarf
  c = new Canvas(16, 16);
  c.shade(c.curve([2, 5], [8, 1], [14, 5], 2.6), 'red', { levels: [1, 2, 3, 3] });
  c.shade(c.rect(9, 5, 5, 9), 'red', { levels: [1, 2, 3, 3], round: 1 });
  for (const y of [7, 10]) c.fillRect(9, y, 5, 1, col('gold', 2));
  c.fillRect(5, 2, 1, 4, col('gold', 2)); c.fillRect(8, 2, 1, 4, col('gold', 2));
  for (const x of [9, 11, 13]) c.set(x, 14, col('gold', 1));
  c.outline(); f.push(c);
  // storm feather, leaning with the wind
  c = new Canvas(16, 16);
  c.shade(c.poly([[2, 13], [4, 7], [9, 2], [14, 1], [13, 6], [9, 10], [4, 13]]), 'slate', { levels: [0, 1, 2, 2], round: 2 });
  c.line(1, 15, 12, 3, INK(5));
  for (const [x, y] of [[6, 5], [9, 9], [11, 6]] as const) c.fillRect(x, y, 2, 1, col('gold', 2));
  c.outline(); f.push(c);
  // a paper name tag on red string
  c = new Canvas(16, 16);
  c.shade(c.poly([[2, 8], [5, 5], [14, 5], [14, 13], [5, 13], [2, 10]]), 'brown', { levels: [4, 5, 5], round: 1 });
  c.set(4, 9, INK(0)); c.line(3, 8, 1, 3, col('red', 2)); c.line(1, 3, 6, 1, col('red', 2));
  c.line(7, 8, 12, 8, INK(1)); c.line(7, 10, 10, 10, INK(1));
  c.outline(); f.push(c);
  // the last letter: sealed, and a little frozen at one corner
  c = new Canvas(16, 16);
  c.shade(c.rect(1, 4, 14, 10), 'brown', { levels: [4, 5, 5], round: 1 });
  c.line(1, 4, 7, 9, col('brown', 2)); c.line(14, 4, 8, 9, col('brown', 2));
  c.shade(c.circle(7.5, 9, 2), 'red', { round: 1 }); c.flat(c.poly([[10, 14], [15, 9], [15, 14]]), col('blue', 4)); c.set(13, 12, INK(5));
  c.outline(); f.push(c);
  // ferry ticket: a brass plate with a wave on it
  c = new Canvas(16, 16);
  c.shade(c.rect(1, 4, 14, 9), 'gold', { round: 1.5 });
  for (const x of [1, 14]) c.fillRect(x, 8, 1, 1, 0);
  for (const [x, y] of [[4, 9], [5, 8], [6, 9], [7, 10], [8, 9], [9, 8], [10, 9], [11, 10]]) c.fillRect(x, y, 1, 2, col('blue', 2));
  c.fillRect(4, 6, 8, 1, col('gold', 0));
  c.outline(); f.push(c);
  return { canvas: sheet(f, 8), order };
}

// ── Backdrops ──────────────────────────────────────────────

function bands(c: Canvas, y0: number, y1: number, colors: number[]) {
  const n = colors.length;
  for (let y = y0; y < y1; y++) {
    const t = ((y - y0) / (y1 - y0)) * (n - 1);
    const i = Math.floor(t);
    const f = t - i;
    for (let x = 0; x < c.w; x++) {
      const dither = f > 0.66 || (f > 0.33 && (x + y) % 2 === 0);
      c.set(x, y, colors[Math.min(n - 1, i + (dither ? 1 : 0))]);
    }
  }
}

function lighthouse(c: Canvas, x: number, base: number, h: number, body: number, dark: number, lit: boolean) {
  for (let y = 0; y < h; y++) {
    const w = Math.round(12 - (y / h) * 6);
    for (let xx = -w; xx <= w; xx++) c.set(x + xx, base - y, xx > w - 3 ? dark : body);
  }
  c.fillRect(x - 8, base - h - 10, 17, 10, dark);
  c.fillRect(x - 6, base - h - 9, 13, 7, lit ? col('gold', 2) : col('slate', 1));
  c.fillRect(x - 9, base - h - 1, 19, 2, body);
  for (let xx = -5; xx <= 5; xx++) c.set(x + xx, base - h - 12 + Math.abs(xx) / 2, dark);
  c.fillRect(x - 1, base - h - 17, 2, 4, dark);
}

type BackdropArea = 'wickham' | 'mossback' | 'cindermouth' | 'market' | 'galehook' | 'palefrost' | 'lighthouse' | 'tower' | 'crown';
const PLATES: Record<BackdropArea, { ramp: 'brown' | 'green' | 'ink' | 'slate' | 'blue'; rim: number[]; top: number[] }> = {
  wickham: { ramp: 'brown', rim: [2, 3, 3, 4], top: [3, 4, 4, 5] },
  mossback: { ramp: 'green', rim: [0, 1, 2, 2], top: [1, 2, 3, 3] },
  cindermouth: { ramp: 'ink', rim: [0, 1, 1, 2], top: [1, 2, 2, 3] },
  market: { ramp: 'slate', rim: [0, 0, 1, 1], top: [0, 1, 1, 2] },
  galehook: { ramp: 'green', rim: [2, 2, 3, 3], top: [3, 4, 4, 5] },
  palefrost: { ramp: 'blue', rim: [2, 3, 3, 4], top: [4, 5, 5, 5] },
  lighthouse: { ramp: 'blue', rim: [0, 1, 1, 2], top: [1, 2, 2, 3] },
  tower: { ramp: 'slate', rim: [0, 0, 1, 1], top: [0, 1, 1, 2] },
  crown: { ramp: 'slate', rim: [0, 1, 1, 2], top: [1, 1, 2, 2] },
};

export function battleBg(area: BackdropArea): Canvas {
  const c = new Canvas(480, 270);
  if (area === 'wickham') {
    bands(c, 0, 100, [col('blue', 3), col('blue', 4), col('blue', 5), col('frost', 1)]);
    // clouds
    for (const [cx, cy, s] of [[80, 30, 1], [300, 18, 1.4], [420, 50, 0.8]] as const)
      for (const [dx, dy, r] of [[0, 0, 10], [12, -4, 12], [26, 0, 9], [12, 4, 10]] as const) c.flat(c.ellipse(cx + dx * s, cy + dy * s, r * s * 1.4, r * s * 0.6), col('ink', 5));
    // sea + island with the dark lighthouse
    bands(c, 100, 140, [col('blue', 3), col('blue', 2), col('blue', 2)]);
    c.flat(c.ellipse(250, 102, 40, 6), col('slate', 1));
    lighthouse(c, 250, 100, 46, col('slate', 1), col('slate', 0), false);
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, 1) * 480); const y = 104 + Math.floor(hash(1, i) * 34); c.fillRect(x, y, 4 + Math.floor(hash(i, 2) * 6), 1, col('blue', 4)); }
    // sand
    bands(c, 140, 270, [col('brown', 5), col('brown', 4), col('brown', 4), col('brown', 3)]);
    for (let i = 0; i < 160; i++) c.set(Math.floor(hash(i, 5) * 480), 140 + Math.floor(hash(5, i) * 130), col('brown', 3));
    // foam line
    for (let x = 0; x < 480; x++) c.set(x, 140 + Math.round(Math.sin(x / 14) * 1.5), col('blue', 5));
  } else if (area === 'cindermouth') {
    // inside the crater: dark walls, a warm glow and a lava lake
    bands(c, 0, 130, [col('ink', 0), col('purple', 0), col('red', 0), col('red', 0), col('red', 1)]);
    for (let i = 0; i < 22; i++) {
      const x = i * 23 - 8;
      const top = 24 + hash(i, 21) * 46 + Math.abs(i - 11) * -2;
      c.shade(c.poly([[x, 132], [x, top + 6], [x + 9, top], [x + 24, top + 4], [x + 24, 132]]), 'ink', { levels: [0, 0, 1, 1], round: 5, inner: 'none' });
      if (i % 4 === 1) for (let y = top + 14; y < 130; y++) c.set(x + 12 + Math.round(Math.sin(y / 5) * 2), y, col('red', y % 5 ? 1 : 2));
    }
    // chimneys of the forge
    for (const [x, h] of [[196, 58], [226, 72], [256, 50]] as const) {
      c.fillRect(x, 130 - h, 16, h, col('slate', 0)); c.fillRect(x, 130 - h, 3, h, col('slate', 1)); c.fillRect(x - 2, 128 - h, 20, 4, col('brown', 1));
      c.fillRect(x + 6, 142 - h, 4, 5, col('red', 3));
      for (let k = 0; k < 3; k++) c.flat(c.ellipse(x + 10 + k * 7, 120 - h - k * 9, 7 + k * 2, 5 + k), col('ink', 2));
    }
    bands(c, 130, 156, [col('red', 4), col('red', 3), col('red', 2)]);
    for (let i = 0; i < 46; i++) c.fillRect(Math.floor(hash(i, 1) * 480), 132 + Math.floor(hash(1, i) * 22), 5 + Math.floor(hash(i, 2) * 10), 1, col(i % 3 ? 'red' : 'gold', i % 3 ? 4 : 2));
    bands(c, 156, 270, [col('ink', 2), col('ink', 1), col('ink', 1), col('ink', 0)]);
    for (let x = 0; x < 480; x++) c.fillRect(x, 154 + Math.round(Math.sin(x / 11) * 2), 1, 3, col('ink', 0));
    for (let i = 0; i < 150; i++) c.set(Math.floor(hash(i, 6) * 480), 162 + Math.floor(hash(6, i) * 106), col('ink', i % 3 ? 2 : 0));
    for (let i = 0; i < 26; i++) c.set(Math.floor(hash(i, 31) * 480), 30 + Math.floor(hash(31, i) * 200), col('red', 3));
  } else if (area === 'market') {
    // green evening haze over a city that is mostly under water
    bands(c, 0, 112, [col('blue', 1), col('teal', 0), col('teal', 1), col('teal', 2), col('blue', 5)]);
    for (let i = 0; i < 17; i++) {
      const x = i * 30 - 12;
      const w = 20 + hash(i, 41) * 16;
      const h = 14 + hash(41, i) * 34;
      c.flat(c.poly([[x, 114], [x, 114 - h], [x + w / 2, 104 - h], [x + w, 114 - h], [x + w, 114]]), col('slate', i % 3 ? 1 : 0));
      if (i % 2) c.fillRect(Math.round(x + w / 2) - 2, Math.round(110 - h / 2), 3, 4, col('gold', 2));
    }
    // the stopped clock tower
    c.fillRect(226, 44, 26, 70, col('slate', 0)); c.fillRect(226, 44, 4, 70, col('slate', 1));
    c.flat(c.poly([[222, 45], [239, 20], [256, 45]]), col('red', 0));
    c.flat(c.circle(239, 60, 8), col('gold', 1)); c.flat(c.circle(239, 60, 6), col('ink', 5)); c.line(239, 60, 239, 56, col('ink', 0)); c.line(239, 60, 242, 61, col('ink', 0));
    bands(c, 112, 152, [col('teal', 1), col('teal', 0), col('blue', 1)]);
    for (let i = 0; i < 60; i++) c.fillRect(Math.floor(hash(i, 1) * 480), 114 + Math.floor(hash(1, i) * 36), 4 + Math.floor(hash(i, 2) * 9), 1, col('teal', i % 3 ? 1 : 2));
    for (let i = 1; i < 17; i += 2) for (let k = 0; k < 4; k++) c.fillRect(i * 30 - 4 + (k % 2), 118 + k * 6, 4, 1, col('gold', k < 2 ? 2 : 1));
    // strings of lanterns
    for (const [x0, x1] of [[-20, 150], [150, 330], [330, 500]] as const)
      for (let x = Math.max(0, x0); x < Math.min(480, x1); x++) {
        const q = (x - x0) / (x1 - x0);
        const y = Math.round(10 + Math.sin(q * Math.PI) * 18);
        c.set(x, y, col('ink', 0));
        if ((x - x0) % 28 === 14) { c.fillRect(x - 2, y + 1, 5, 6, col('red', (x - x0) % 56 === 14 ? 2 : 3)); c.fillRect(x - 1, y + 2, 3, 4, col('gold', 2)); }
      }
    // boardwalk
    for (let y = 150; y < 270; y++) {
      const plank = Math.floor(Math.sqrt(y - 150) * 1.9);
      const seam = plank !== Math.floor(Math.sqrt(Math.max(0, y - 151)) * 1.9);
      for (let x = 0; x < 480; x++) {
        const joint = (x + plank * 67) % 120 === 0;
        c.set(x, y, y < 152 ? col('brown', 4) : seam || joint ? col('brown', 1) : hash(x >> 3, y, 8) > 0.94 ? col('brown', 3) : col('brown', 2));
      }
    }
  } else if (area === 'galehook') {
    // high above everything: pale sky, far peaks standing in cloud, a meadow at the edge
    bands(c, 0, 150, [col('blue', 3), col('blue', 4), col('blue', 4), col('blue', 5), INK(5)]);
    const puff = (x: number, y: number, s: number, v: number) => { for (const [dx, dy, r] of [[0, 0, 10], [12, -5, 12], [27, 0, 10], [14, 3, 11]] as const) c.flat(c.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.6), v); };
    for (const [x, y, s] of [[40, 34, 1.2], [250, 22, 0.9], [404, 52, 1.3]] as const) puff(x, y, s, INK(5));
    for (const [x, w, top, far] of [[60, 66, 74, 1], [178, 44, 58, 1], [262, 58, 82, 1], [420, 74, 66, 1], [120, 50, 104, 0], [330, 62, 98, 0]] as const) {
      c.shade(c.poly([[x - w / 2, 152], [x - w * 0.34, top + 14], [x - 6, top], [x + w * 0.26, top + 8], [x + w * 0.4, 118], [x + w / 2, 152]]), 'slate', { levels: far ? [1, 1, 2, 2] : [0, 1, 1, 2], round: 10, inner: 'none' });
      c.flat(c.ellipse(x - 2, top + 7, w * 0.27, 6), col('green', far ? 4 : 3));
    }
    for (let i = 0; i < 9; i++) puff(i * 60 - 20, 142 + (i % 3) * 4, 1.1, i % 2 ? INK(5) : col('blue', 5));
    // a line of small kites
    for (const [x, y, r] of [[196, 30, 'red'], [214, 38, 'gold'], [232, 48, 'pink']] as const) { c.flat(c.poly([[x, y - 6], [x + 4, y], [x, y + 6], [x - 4, y]]), col(r, r === 'red' ? 2 : 1)); c.line(x, y + 6, x + 16, y + 26, INK(4)); }
    bands(c, 156, 270, [col('green', 5), col('green', 4), col('green', 4), col('green', 3)]);
    for (let x = 0; x < 480; x++) c.fillRect(x, 154 + Math.round(Math.sin(x / 13) * 2), 1, 5, col('green', 5));
    for (let i = 0; i < 240; i++) { const x = Math.floor(hash(i, 6) * 480); const y = 162 + Math.floor(hash(6, i) * 106); c.line(x, y, x + 3, y - 2, col(i % 4 ? 'green' : 'gold', i % 4 ? 3 : 2)); }
  } else if (area === 'palefrost') {
    // a pale winter afternoon: white mountains, a dark line of pines and a frozen lake
    bands(c, 0, 118, [col('purple', 3), col('purple', 4), col('frost', 0), col('frost', 1), col('frost', 1)]);
    for (const [x, w, top, far] of [[40, 190, 40, 1], [206, 210, 26, 1], [392, 230, 34, 1], [118, 150, 66, 0], [300, 170, 60, 0], [478, 130, 70, 0]] as const) {
      const ridge: Array<[number, number]> = [[x - w / 2, 126], [x - w * 0.22, top + 34], [x - w * 0.1, top + 24], [x, top], [x + w * 0.12, top + 20], [x + w * 0.26, top + 44], [x + w / 2, 126]];
      c.shade(c.poly(ridge), 'slate', { levels: far ? [2, 2, 2, 2] : [1, 1, 2, 2], round: 12, inner: 'none' });
      c.flat(c.poly([[x, top], [x + w * 0.12, top + 20], [x + w * 0.05, top + 26], [x + 1, top + 20], [x - w * 0.06, top + 34], [x - w * 0.16, top + 32], [x - w * 0.1, top + 24]]), far ? col('frost', 1) : INK(5));
    }
    for (let i = 0; i < 70; i++) {
      const x = i * 7 + hash(i, 3) * 5;
      const h = 12 + hash(3, i) * 16;
      c.flat(c.poly([[x - 5, 128], [x, 128 - h], [x + 5, 128]]), col('teal', i % 3 ? 0 : 1));
      c.flat(c.poly([[x - 2, 128 - h * 0.55], [x, 128 - h], [x + 1, 128 - h * 0.6]]), col('frost', 1));
    }
    bands(c, 126, 158, [col('blue', 4), col('blue', 5), col('blue', 4)]);
    for (let i = 0; i < 34; i++) { const x = Math.floor(hash(i, 1) * 480); const y = 130 + Math.floor(hash(1, i) * 26); c.line(x, y, x + 8 + Math.floor(hash(i, 2) * 10), y - 2, INK(5)); }
    bands(c, 158, 270, [INK(5), col('frost', 1), col('frost', 1), col('frost', 0)]);
    for (let x = 0; x < 480; x++) c.fillRect(x, 155 + Math.round(Math.sin(x / 17) * 2), 1, 5, INK(5));
    for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 6) * 480); const y = 166 + Math.floor(hash(6, i) * 100); c.fillRect(x, y, 6 + Math.floor(hash(i, 7) * 8), 1, col('frost', y > 225 ? 1 : 0)); }
    for (let i = 0; i < 90; i++) c.fillRect(Math.floor(hash(i, 15) * 480), Math.floor(hash(15, i) * 150), i % 4 ? 1 : 2, i % 4 ? 1 : 2, INK(5));
  } else if (area === 'tower') {
    // inside the lighthouse: a round wall of blue plaster, tall windows on the night, and the stairs climbing past
    for (let x = 0; x < 480; x++) { const k = Math.abs(x - 240) / 240; c.fillRect(x, 0, 1, 150, k > 0.82 ? INK(0) : k > 0.5 ? col('blue', 0) : hash(x, 9) > 0.5 && k > 0.4 ? col('blue', 0) : col('blue', 1)); }
    for (let y = 6; y < 150; y += 12) for (let x = (y / 6) % 2 ? 0 : 14; x < 480; x += 28) if (hash(x, y) > 0.45) c.fillRect(x, y, 12, 1, col('blue', Math.abs(x - 240) > 130 ? 0 : 2));
    for (const [x, w] of [[92, 26], [226, 34], [366, 26]] as const) {
      c.shade(c.poly([[x - 4, 100], [x - 4, 34], [x + w / 2, 18], [x + w + 4, 34], [x + w + 4, 100]]), 'slate', { levels: [0, 1, 2], round: 3 });
      c.flat(c.poly([[x, 96], [x, 36], [x + w / 2, 23], [x + w, 36], [x + w, 96]]), INK(0));
      for (let i = 0; i < 16; i++) c.set(x + 2 + Math.floor(hash(i, x) * (w - 4)), 38 + Math.floor(hash(x, i) * 54), i % 3 ? col('blue', 4) : col('gold', 2));
      c.fillRect(x + w / 2, 24, 1, 72, col('slate', 1)); c.fillRect(x, 62, w, 1, col('slate', 1));
    }
    for (let i = 0; i < 17; i++) { const [x, y] = [i * 30 - 10, 146 - i * 7]; c.shade(c.rect(x, y, 32, 6), 'slate', { levels: [0, 1, 2], round: 1 }); c.fillRect(x + 14, y - 16, 1, 16, col('gold', 0)); c.fillRect(x, y - 17, 32, 1, col('gold', 1)); }
    // floorboards, with lamplight on them
    for (let y = 150; y < 270; y++) for (let x = 0; x < 480; x++) {
      const row = Math.floor((y - 150) / (6 + (y - 150) / 24)); const near = ((x - 240) / 230) ** 2 + ((y - 205) / 62) ** 2;
      const seam = Math.floor(150 + row * (6 + (y - 150) / 24)) === y || (x + row * 47) % 118 === 0;
      c.set(x, y, col('brown', Math.max(0, (near < 0.45 ? 3 : near < 1 ? 2 : 1) - (seam ? 1 : 0))));
    }
    c.fillRect(0, 148, 480, 4, col('slate', 0)); c.fillRect(0, 148, 480, 1, col('slate', 2));
  } else if (area === 'crown') {
    // the lamp room: glass all round, the night behind it, and the dark great lamp in the middle
    bands(c, 0, 150, [INK(0), INK(0), col('blue', 0), col('blue', 0), col('blue', 1), col('blue', 1)]);
    for (let i = 0; i < 170; i++) { const [x, y] = [Math.floor(hash(i, 6) * 480), Math.floor(hash(6, i) * 112)]; c.set(x, y, hash(i, 8) > 0.75 ? col('gold', 2) : col('blue', i % 3 ? 3 : 5)); }
    c.fillRect(0, 122, 480, 28, col('blue', 2)); for (let i = 0; i < 60; i++) c.fillRect(Math.floor(hash(i, 21) * 470), 124 + Math.floor(hash(21, i) * 24), 6 + (i % 9), 1, col('blue', i % 2 ? 3 : 1));
    // the panes, closer together where the room curves away
    for (const x of [6, 46, 104, 172, 304, 372, 430, 470]) { c.shade(c.rect(x, 0, 6, 150), 'slate', { levels: [0, 1, 2], round: 2 }); c.fillRect(x + 1, 0, 1, 150, col('gold', 0)); }
    c.fillRect(0, 60, 480, 3, col('slate', 1)); c.fillRect(0, 60, 480, 1, col('slate', 2)); c.shade(c.rect(0, 0, 480, 12), 'gold', { levels: [0, 0, 1], round: 2 });
    c.shade(c.poly([[204, 150], [204, 44], [222, 24], [258, 24], [276, 44], [276, 150]]), 'gold', { levels: [0, 0, 1], round: 3 });
    c.flat(c.poly([[209, 128], [209, 47], [225, 30], [255, 30], [271, 47], [271, 128]]), col('blue', 1)); c.flat(c.ellipse(240, 112, 24, 14), col('blue', 2)); c.flat(c.ellipse(240, 122, 12, 3), col('gold', 0));
    for (const x of [224, 240, 256]) c.fillRect(x, 30, 1, 98, col('gold', 0)); c.fillRect(214, 50, 2, 60, col('blue', 5)); c.fillRect(263, 46, 1, 30, col('blue', 5));
    for (let y = 150; y < 270; y++) for (let x = 0; x < 480; x++) {
      const near = ((x - 240) / 230) ** 2 + ((y - 205) / 62) ** 2; const ring = Math.sqrt(((x - 240) / 3.4) ** 2 + (y - 150) ** 2);
      c.set(x, y, col('slate', Math.max(0, (near < 0.5 ? 2 : near < 1.1 ? 1 : 0) - (Math.floor(ring) % 17 === 0 ? 1 : 0))));
    }
    c.fillRect(0, 148, 480, 4, col('gold', 0)); c.fillRect(0, 148, 480, 1, col('gold', 1));
  } else if (area === 'lighthouse') {
    // the longest night: stars, the frozen sea, and a tower with one small window lit
    bands(c, 0, 114, [INK(0), col('blue', 0), col('blue', 0), col('blue', 1), col('blue', 1)]);
    for (let i = 0; i < 130; i++) { const [x, y] = [Math.floor(hash(i, 3) * 480), Math.floor(hash(3, i) * 104)]; c.set(x, y, hash(i, 4) > 0.75 ? col('gold', 2) : col('blue', i % 3 ? 3 : 5)); }
    c.shade(c.circle(78, 34, 13), 'frost', { inner: 'none' }); c.flat(c.circle(84, 30, 11), col('blue', 0));
    // far land, low and white
    for (const [x, w, h] of [[30, 150, 12], [160, 120, 8], [440, 160, 14]] as const) c.flat(c.ellipse(x, 114, w / 2, h), col('blue', 2));
    lighthouse(c, 268, 118, 64, col('slate', 1), col('slate', 0), false);
    c.fillRect(266, 84, 3, 5, col('gold', 2)); c.flat(c.ellipse(268, 119, 44, 6), col('slate', 0));
    // sea ice, paler toward the front, with leads of open water
    bands(c, 114, 270, [col('blue', 1), col('blue', 2), col('blue', 3), col('blue', 3), col('blue', 4)]);
    for (let i = 0; i < 60; i++) {
      const y = 120 + Math.floor(hash(1, i) ** 1.4 * 148);
      const [x, w] = [Math.floor(hash(i, 1) * 480), 8 + Math.floor(((y - 110) / 160) * 46)];
      c.fillRect(x, y, w, 1 + Math.floor((y - 114) / 60), col('blue', y > 200 ? 5 : y > 150 ? 4 : 3)); c.fillRect(x + 3, y + 1 + Math.floor((y - 114) / 60), w, 1, col('blue', y > 170 ? 2 : 1));
    }
    for (let i = 0; i < 70; i++) c.fillRect(Math.floor(hash(i, 15) * 480), 150 + Math.floor(hash(15, i) * 118), i % 3 ? 1 : 2, 1, INK(5));
  } else {
    bands(c, 0, 150, [col('green', 0), col('green', 1), col('teal', 0), col('green', 1), col('green', 2)]);
    // light shafts
    for (const sx of [90, 230, 380]) for (let y = 0; y < 150; y++) for (let w = 0; w < 14; w++) if ((w + y) % 3 === 0) c.set(sx + w + Math.floor(y * 0.4), y, col('green', 2));
    // trunks
    for (const [tx, tw] of [[20, 26], [140, 18], [300, 30], [440, 22]] as const) {
      for (let y = 0; y < 150; y++) for (let x = 0; x < tw; x++) c.set(tx + x, y, x > tw - 6 ? col('brown', 0) : x < 4 ? col('brown', 2) : col('brown', 1));
    }
    // canopy
    for (let i = 0; i < 26; i++) c.flat(c.ellipse(hash(i, 8) * 480, hash(8, i) * 40, 30 + hash(i, 9) * 30, 16 + hash(9, i) * 10), col('green', i % 3 === 0 ? 2 : 1));
    // ground
    bands(c, 150, 270, [col('green', 2), col('green', 2), col('green', 1), col('green', 1)]);
    for (let i = 0; i < 220; i++) { const x = Math.floor(hash(i, 6) * 480); const y = 150 + Math.floor(hash(6, i) * 120); c.set(x, y, col('green', 3)); c.set(x, y - 1, col('green', 4)); }
    for (let i = 0; i < 30; i++) { const x = Math.floor(hash(i, 12) * 480); const y = 160 + Math.floor(hash(12, i) * 100); c.set(x, y, col('pink', 2)); }
  }
  // battle platforms
  const plate = (cx: number, cy: number, rx: number, ry: number) => {
    const { ramp, rim, top } = PLATES[area];
    c.shade(c.ellipse(cx, cy, rx, ry), ramp, { levels: rim, round: 6, inner: 'none' });
    c.shade(c.ellipse(cx, cy - 2, rx - 6, ry - 3), ramp, { levels: top, round: 4, inner: 'none' });
  };
  plate(370, 128, 92, 18);
  plate(120, 186, 104, 20);
  return c;
}

/** The usual 4x4 order for even dithering. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** The title picture. `lit` once somebody has finished the story. */
export function titleBg(lit = false): Canvas {
  const c = new Canvas(480, 270);
  bands(c, 0, 190, [col('ink', 0), col('purple', 0), col('blue', 0), col('blue', 1), col('purple', 1)]);
  for (let i = 0; i < 120; i++) {
    const x = Math.floor(hash(i, 3) * 480);
    const y = Math.floor(hash(3, i) * 150);
    c.set(x, y, hash(i, 4) > 0.8 ? col('gold', 2) : col('ink', 4));
  }
  // moon
  c.shade(c.circle(70, 48, 16), 'frost', { inner: 'none' });
  c.flat(c.circle(77, 44, 14), col('purple', 0));
  // sea
  bands(c, 190, 270, [col('blue', 1), col('blue', 0), col('ink', 0)]);
  for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 7) * 480); const y = 192 + Math.floor(hash(7, i) * 70); c.fillRect(x, y, 3 + Math.floor(hash(i, 8) * 8), 1, col('blue', 2)); }
  if (lit) for (let y = 0; y < 190; y++) for (let x = 0; x < 480; x++) {
    // two beams from the lantern room, thinning out as they go
    const [dx, dy] = [x - 400, y - 73];
    const off = Math.abs(dy + dx * 0.3) / (6 + Math.abs(dx) * 0.12);
    if (Math.abs(dx) < 8 || off > 1) continue;
    const strength = (1 - off) * (1 - Math.abs(dx) / 460);
    const grain = BAYER[(y % 4) * 4 + (x % 4)] / 16;
    if (strength > 0.55 + grain * 0.3) c.set(x, y, col('gold', 2)); else if (strength > 0.12 + grain * 0.45) c.set(x, y, col('gold', 1)); else if (strength > grain * 0.3) c.set(x, y, col('purple', 2));
  }
  // island + dark lighthouse
  c.flat(c.ellipse(400, 192, 70, 10), col('ink', 1));
  c.flat(c.ellipse(380, 186, 30, 9), col('ink', 1));
  lighthouse(c, 400, 188, 110, col('ink', 1), col('ink', 0), lit);
  if (lit) { c.flat(c.circle(400, 73, 5), INK(5)); for (let i = 0; i < 26; i++) c.fillRect(384 + Math.floor(hash(i, 31) * 30), 200 + i * 2, 4 + (i % 7), 1, col('gold', i % 3 ? 1 : 2)); }
  // harbour lights of Wickham on the left
  c.flat(c.ellipse(40, 196, 70, 8), col('ink', 1));
  for (const [x, y] of [[14, 186], [30, 184], [52, 188], [70, 186], [90, 190]] as const) {
    c.fillRect(x, y, 8, 8, col('ink', 1));
    c.fillRect(x - 1, y - 3, 10, 3, col('ink', 0));
    c.set(x + 3, y + 3, col('gold', 2)); c.set(x + 4, y + 3, col('gold', 1));
  }
  // glims drifting over the water
  for (const [x, y, k] of [[160, 170, 0], [200, 150, 1], [250, 175, 2], [420, 160, 1], [450, 140, 0], [120, 130, 2]] as const) {
    const cc = [col('gold', 2), col('teal', 2), col('pink', 2)][k];
    c.set(x, y, cc); c.set(x + 1, y, cc); c.set(x, y + 1, cc); c.set(x + 1, y + 1, cc);
    c.set(x, y - 1, col('ink', 3)); c.set(x + 2, y + 1, col('ink', 3));
    for (let r = 0; r < 6; r++) c.set(x + Math.round(Math.sin(r) * 2), y + 4 + r * 2, col('blue', 2));
  }
  return c;
}

export function appIcon(): Canvas {
  const c = new Canvas(32, 32);
  const L = lanterns();
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = L.get(48 + x, y); if (v) c.fillRect(x * 2, y * 2, 2, 2, v); }
  return c;
}
