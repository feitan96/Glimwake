// 16x24 character sprites, 4 directions x 3 frames (stand, step A, step B).
// Sheet layout: rows = down, left, right, up; columns = stand, stepA, stepB.
import { Canvas, col, INK, sheet } from './canvas';
import type { RampName } from '../../src/data/palette';

type Tone = [RampName, number]; // ramp + base position (shadow = base - 1, light = base + 1)

export interface CharSpec {
  skin: Tone;
  hair: Tone;
  style: 'short' | 'long' | 'ponytail' | 'bun' | 'spiky' | 'bald' | 'hood' | 'curly' | 'bob';
  top: Tone;
  bottom: Tone;
  shoes: Tone;
  coat?: boolean; // long coat/robe over the legs
  accent?: { tone: Tone; kind: 'scarf' | 'apron' | 'satchel' | 'belt' };
  hat?: { tone: Tone; kind: 'cap' | 'beanie' | 'wide' };
  beard?: Tone;
  glasses?: boolean;
  shadeFace?: boolean; // Hush hood shadow
}

type Dir = 'down' | 'left' | 'right' | 'up';

const sh = (t: Tone, d = 0) => col(t[0], t[1] + d);

function px(c: Canvas, x: number, y: number, v: number) {
  c.set(x, y, v);
}
function rect(c: Canvas, x: number, y: number, w: number, h: number, v: number) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) c.set(xx, yy, v);
}
/** Rect shaded with a light top-left and dark right column. */
function srect(c: Canvas, x: number, y: number, w: number, h: number, t: Tone) {
  rect(c, x, y, w, h, sh(t));
  for (let yy = y; yy < y + h; yy++) px(c, x + w - 1, yy, sh(t, -1));
  for (let xx = x; xx < x + w - 1; xx++) px(c, xx, y, sh(t, 1));
}

function drawFront(c: Canvas, s: CharSpec, f: number, back: boolean) {
  const lift = f === 1 ? 'L' : f === 2 ? 'R' : '';
  const bob = f ? -1 : 0;
  // legs + shoes
  const legTop = 19 + bob;
  const legs: Array<[number, boolean]> = [[5, lift === 'L'], [8, lift === 'R']];
  for (const [x, up] of legs) {
    if (!s.coat) rect(c, x, legTop, 3, up ? 2 : 3, sh(s.bottom, x === 8 ? -1 : 0));
    rect(c, x, up ? 21 : 22, 3, 2, sh(s.shoes, 0));
    px(c, x + 2, up ? 22 : 23, sh(s.shoes, -1));
  }
  // torso
  const ty = 13 + bob;
  srect(c, 4, ty, 8, s.coat ? 9 : 6, s.coat ? s.top : s.top);
  if (!s.coat) {
    rect(c, 4, ty + 5, 8, 1, sh(s.bottom, 0));
  } else {
    // coat split
    for (let y = ty + 5; y < ty + 9; y++) px(c, 7, y, sh(s.top, -1));
  }
  if (s.accent?.kind === 'apron') {
    srect(c, 5, ty + 1, 6, s.coat ? 8 : 6, s.accent.tone);
  }
  if (s.accent?.kind === 'belt') rect(c, 4, ty + 4, 8, 1, sh(s.accent.tone));
  if (s.accent?.kind === 'satchel' && !back) {
    for (let i = 0; i < 6; i++) px(c, 5 + i, ty + i, sh(s.accent.tone, -1));
  }
  if (s.accent?.kind === 'satchel' && back) {
    for (let i = 0; i < 6; i++) px(c, 10 - i, ty + i, sh(s.accent.tone, -1));
  }
  // arms (swing)
  const la = lift === 'R' ? 1 : lift === 'L' ? -1 : 0;
  const armTone = s.coat ? s.top : s.top;
  rect(c, 2, ty + 0 + Math.max(0, -la), 2, 5, sh(armTone, 0));
  rect(c, 12, ty + 0 + Math.max(0, la), 2, 5, sh(armTone, -1));
  px(c, 2, ty + 5 + Math.max(0, -la), sh(s.skin));
  px(c, 3, ty + 5 + Math.max(0, -la), sh(s.skin));
  px(c, 12, ty + 5 + Math.max(0, la), sh(s.skin, -1));
  px(c, 13, ty + 5 + Math.max(0, la), sh(s.skin, -1));
  // head
  const hy = 3 + bob;
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 10; x++) {
      const corner = (x === 0 || x === 9) && (y === 0 || y === 9);
      if (!corner) px(c, 3 + x, hy + y, sh(s.skin, x >= 8 || y >= 8 ? -1 : 0));
    }
  // hair
  hairFront(c, s, hy, back);
  if (!back) {
    // eyes
    const eyeC = s.shadeFace ? col('gold', 2) : INK(0);
    if (s.shadeFace) {
      rect(c, 4, hy + 4, 8, 5, col('slate', 0));
      px(c, 6, hy + 6, eyeC);
      px(c, 9, hy + 6, eyeC);
    } else {
      rect(c, 5, hy + 5, 1, 2, eyeC);
      rect(c, 10, hy + 5, 1, 2, eyeC);
      px(c, 4, hy + 7, col('pink', 1));
      px(c, 11, hy + 7, col('pink', 1));
      if (s.glasses) {
        px(c, 4, hy + 5, col('gold', 1)); px(c, 6, hy + 5, col('gold', 1)); px(c, 9, hy + 5, col('gold', 1)); px(c, 11, hy + 5, col('gold', 1));
        rect(c, 7, hy + 5, 2, 1, col('gold', 1));
      }
    }
    if (s.beard) {
      rect(c, 4, hy + 7, 8, 3, sh(s.beard));
      rect(c, 5, hy + 10, 6, 2, sh(s.beard));
      rect(c, 6, hy + 12, 4, 1, sh(s.beard, -1));
      px(c, 7, hy + 7, sh(s.skin, -1)); px(c, 8, hy + 7, sh(s.skin, -1));
    }
  }
  if (s.accent?.kind === 'scarf') {
    srect(c, 3, ty - 1, 10, 2, s.accent.tone);
    if (!back) rect(c, 9, ty + 1, 2, 3, sh(s.accent.tone, 0));
    else rect(c, 5, ty + 1, 2, 4, sh(s.accent.tone, -1));
  }
  if (s.hat) hatFront(c, s, hy);
}

function hairFront(c: Canvas, s: CharSpec, hy: number, back: boolean) {
  const h = s.hair;
  const H = (x: number, y: number, d = 0) => px(c, x, y, sh(h, d));
  switch (s.style) {
    case 'hood': {
      // hood covers the head and frames the face
      for (let y = -1; y < 11; y++)
        for (let x = -1; x < 11; x++) {
          const edge = (x === -1 || x === 10) && (y <= 0 || y >= 10);
          if (edge) continue;
          const inFace = !back && x >= 1 && x <= 8 && y >= 4 && y <= 9;
          if (!inFace) H(3 + x, hy + y, x >= 8 || y >= 9 ? -1 : y < 1 ? 1 : 0);
        }
      return;
    }
    case 'bald':
      for (let y = 3; y < 7; y++) { H(3, hy + y); H(12, hy + y, -1); }
      if (back) for (let y = 3; y < 8; y++) for (let x = 4; x < 12; x++) H(x, hy + y, x > 9 ? -1 : 0);
      H(4, hy + 2, 1); H(11, hy + 2);
      return;
    default:
      break;
  }
  // top cap of hair
  for (let y = -1; y < 4; y++) for (let x = 0; x < 10; x++) {
    if (y === -1 && (x < 2 || x > 7)) continue;
    H(3 + x, hy + y, y <= 0 ? 1 : x >= 8 ? -1 : 0);
  }
  // fringe
  if (!back) {
    if (s.style === 'spiky') { H(5, hy + 4); H(7, hy + 4, -1); H(10, hy + 4); }
    else if (s.style === 'curly') { H(4, hy + 4); H(6, hy + 4); H(9, hy + 4); H(11, hy + 4, -1); }
    else { H(4, hy + 4); H(5, hy + 4); H(10, hy + 4, -1); H(11, hy + 4, -1); }
  }
  // sides
  const sideLen = s.style === 'long' ? 12 : s.style === 'bob' ? 9 : 6;
  for (let y = 0; y < sideLen; y++) {
    H(s.style === 'long' ? 2 : 3, hy + y, 0);
    H(s.style === 'long' ? 13 : 12, hy + y, -1);
  }
  if (s.style === 'long') for (let y = 0; y < 10; y++) { H(3, hy + y); H(12, hy + y, -1); }
  if (s.style === 'bob') for (let y = 6; y < 9; y++) { H(4, hy + y); H(11, hy + y, -1); }
  if (back) for (let y = 3; y < (s.style === 'long' ? 13 : s.style === 'bob' ? 9 : 8); y++) for (let x = 3; x < 13; x++) H(x, hy + y, x >= 11 ? -1 : 0);
  if (s.style === 'spiky') { H(4, hy - 2, 1); H(7, hy - 2, 1); H(10, hy - 2); H(12, hy - 1); }
  if (s.style === 'bun') for (let y = -4; y < -1; y++) for (let x = 5; x < 10; x++) if (!((x === 5 || x === 9) && (y === -4 || y === -2))) H(x, hy + y, x === 9 ? -1 : y === -4 ? 1 : 0);
  if (s.style === 'ponytail' && back) {
    for (let y = 6; y < 13; y++) { H(7, hy + y, 1); H(8, hy + y, -1); }
    px(c, 7, hy + 5, col('green', 3)); px(c, 8, hy + 5, col('green', 3));
  }
  if (s.style === 'curly') { H(2, hy + 2); H(13, hy + 2, -1); H(2, hy + 5); H(13, hy + 5, -1); }
}

function hatFront(c: Canvas, s: CharSpec, hy: number) {
  const t = s.hat!.tone;
  if (s.hat!.kind === 'cap') {
    for (let y = -2; y < 2; y++) for (let x = 0; x < 10; x++) if (!(y === -2 && (x < 2 || x > 7))) px(c, 3 + x, hy + y, sh(t, y < 0 ? 1 : x > 7 ? -1 : 0));
    rect(c, 2, hy + 2, 12, 1, sh(t, -1));
  } else if (s.hat!.kind === 'beanie') {
    for (let y = -3; y < 2; y++) for (let x = 0; x < 10; x++) if (!(y === -3 && (x < 2 || x > 7))) px(c, 3 + x, hy + y, sh(t, y < -1 ? 1 : x > 7 ? -1 : 0));
    rect(c, 3, hy + 2, 10, 1, sh(t, -1));
    px(c, 8, hy - 4, col('ink', 5));
  } else {
    rect(c, 1, hy + 1, 14, 1, sh(t, -1));
    for (let y = -3; y < 1; y++) for (let x = 2; x < 8; x++) px(c, 3 + x - 1, hy + y, sh(t, y < -2 ? 1 : 0));
  }
}

function drawSide(c: Canvas, s: CharSpec, f: number) {
  // facing left
  const bob = f ? -1 : 0;
  const legTop = 19 + bob;
  if (f === 0) {
    if (!s.coat) rect(c, 6, legTop, 4, 3, sh(s.bottom));
    rect(c, 5, 22, 5, 2, sh(s.shoes));
  } else {
    const fwd = f === 1;
    // back leg
    if (!s.coat) rect(c, fwd ? 8 : 5, legTop, 3, 3, sh(s.bottom, -1));
    rect(c, fwd ? 9 : 4, 22, 3, 2, sh(s.shoes, -1));
    // front leg
    if (!s.coat) rect(c, fwd ? 4 : 8, legTop, 3, 3, sh(s.bottom));
    rect(c, fwd ? 3 : 8, 22, 4, 2, sh(s.shoes));
  }
  const ty = 13 + bob;
  srect(c, 5, ty, 6, s.coat ? 9 : 6, s.top);
  if (!s.coat) rect(c, 5, ty + 5, 6, 1, sh(s.bottom));
  if (s.accent?.kind === 'apron') rect(c, 4, ty + 1, 2, s.coat ? 8 : 6, sh(s.accent.tone));
  if (s.accent?.kind === 'satchel') { srect(c, 9, ty + 3, 3, 3, s.accent.tone); }
  if (s.accent?.kind === 'belt') rect(c, 5, ty + 4, 6, 1, sh(s.accent.tone));
  // arm swing
  const ax = f === 1 ? 5 : f === 2 ? 8 : 7;
  rect(c, ax, ty + 1, 2, 5, sh(s.top, -1));
  rect(c, ax, ty + 6, 2, 1, sh(s.skin));
  // head
  const hy = 3 + bob;
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 9; x++) {
      const corner = (x === 0 || x === 8) && (y === 0 || y === 9);
      if (!corner) px(c, 3 + x, hy + y, sh(s.skin, x >= 7 || y >= 8 ? -1 : 0));
    }
  px(c, 2, hy + 6, sh(s.skin)); // nose
  const h = s.hair;
  const H = (x: number, y: number, d = 0) => px(c, x, y, sh(h, d));
  if (s.style === 'hood') {
    for (let y = -1; y < 11; y++) for (let x = 0; x < 11; x++) {
      if ((x === 0 || x === 10) && (y < 1 || y > 9)) continue;
      const face = x >= 0 && x <= 4 && y >= 4 && y <= 9;
      if (!face) H(2 + x, hy + y, x > 8 || y > 9 ? -1 : y < 1 ? 1 : 0);
    }
    rect(c, 2, hy + 4, 4, 5, col('slate', 0));
    px(c, 3, hy + 6, col('gold', 2));
  } else if (s.style === 'bald') {
    for (let y = 3; y < 8; y++) for (let x = 7; x < 11; x++) H(x + 1, hy + y, x > 9 ? -1 : 0);
    rect(c, 4, hy + 5, 1, 2, INK(0));
  } else {
    for (let y = -1; y < 4; y++) for (let x = 0; x < 9; x++) if (!(y === -1 && (x < 1 || x > 6))) H(3 + x, hy + y, y <= 0 ? 1 : 0);
    const backLen = s.style === 'long' ? 13 : s.style === 'bob' ? 9 : 8;
    for (let y = 3; y < backLen; y++) for (let x = 6; x < 10; x++) H(3 + x, hy + y, x > 7 ? -1 : 0);
    H(3, hy + 4); H(4, hy + 4);
    if (s.style === 'spiky') { H(4, hy - 2, 1); H(8, hy - 2, 1); H(11, hy - 1); H(12, hy + 1); }
    if (s.style === 'bun') for (let y = -3; y < 0; y++) for (let x = 8; x < 12; x++) H(x, hy + y, y === -3 ? 1 : 0);
    if (s.style === 'ponytail') { for (let y = 3; y < 11; y++) { H(12, hy + y, -1); H(13, hy + y + 1, -1); } px(c, 11, hy + 3, col('green', 3)); }
    if (s.style === 'curly') { H(12, hy + 1); H(12, hy + 5, -1); H(2, hy + 1); }
    rect(c, 4, hy + 5, 1, 2, s.shadeFace ? col('gold', 2) : INK(0));
    px(c, 4, hy + 7, col('pink', 1));
    if (s.glasses) { px(c, 3, hy + 5, col('gold', 1)); px(c, 5, hy + 5, col('gold', 1)); }
  }
  if (s.beard) {
    rect(c, 2, hy + 7, 5, 3, sh(s.beard));
    rect(c, 3, hy + 10, 3, 2, sh(s.beard, -1));
  }
  if (s.accent?.kind === 'scarf') {
    srect(c, 4, ty - 1, 8, 2, s.accent.tone);
    rect(c, 11, ty + 1, 2, 3, sh(s.accent.tone, -1));
  }
  if (s.hat) {
    const t = s.hat.tone;
    if (s.hat.kind === 'cap') {
      for (let y = -2; y < 2; y++) for (let x = 0; x < 9; x++) if (!(y === -2 && (x < 1 || x > 6))) px(c, 3 + x, hy + y, sh(t, y < 0 ? 1 : 0));
      rect(c, 0, hy + 2, 6, 1, sh(t, -1));
    } else if (s.hat.kind === 'beanie') {
      for (let y = -3; y < 2; y++) for (let x = 0; x < 9; x++) if (!(y === -3 && (x < 1 || x > 6))) px(c, 3 + x, hy + y, sh(t, y < -1 ? 1 : 0));
      rect(c, 3, hy + 2, 9, 1, sh(t, -1));
    } else {
      rect(c, 0, hy + 1, 14, 1, sh(t, -1));
      for (let y = -3; y < 1; y++) for (let x = 3; x < 10; x++) px(c, x, hy + y, sh(t, y < -2 ? 1 : 0));
    }
  }
}

export function drawCharacter(s: CharSpec, dir: Dir, frame: number): Canvas {
  const c = new Canvas(16, 24);
  if (dir === 'down') drawFront(c, s, frame, false);
  else if (dir === 'up') drawFront(c, s, frame, true);
  else drawSide(c, s, frame);
  c.outline({ lit: true });
  return dir === 'right' ? c.flipX() : c;
}

export function characterSheet(s: CharSpec): Canvas {
  const frames: Canvas[] = [];
  for (const d of ['down', 'left', 'right', 'up'] as Dir[]) for (let f = 0; f < 3; f++) frames.push(drawCharacter(s, d, f));
  return sheet(frames, 3);
}

// ── Cast ────────────────────────────────────────────────────

const FAIR: Tone = ['brown', 5];
const TAN: Tone = ['brown', 4];
const BROWN: Tone = ['brown', 3];
const DEEP: Tone = ['brown', 2];

export const CHARACTERS: Record<string, CharSpec> = {
  // player appearances
  player0: { skin: FAIR, hair: ['brown', 2], style: 'short', top: ['teal', 1], bottom: ['slate', 1], shoes: ['brown', 1], accent: { tone: ['gold', 1], kind: 'satchel' } },
  player1: { skin: TAN, hair: ['ink', 1], style: 'long', top: ['red', 2], bottom: ['ink', 2], shoes: ['brown', 1], accent: { tone: ['gold', 1], kind: 'satchel' } },
  player2: { skin: BROWN, hair: ['gold', 1], style: 'spiky', top: ['blue', 2], bottom: ['brown', 2], shoes: ['ink', 1], accent: { tone: ['brown', 3], kind: 'satchel' } },
  player3: { skin: DEEP, hair: ['ink', 1], style: 'bun', top: ['purple', 2], bottom: ['slate', 1], shoes: ['brown', 1], accent: { tone: ['gold', 1], kind: 'satchel' } },
  // story cast
  tamsin: { skin: FAIR, hair: ['red', 2], style: 'ponytail', top: ['red', 3], bottom: ['brown', 2], shoes: ['brown', 1], accent: { tone: ['green', 3], kind: 'scarf' } },
  orlo: { skin: TAN, hair: ['ink', 4], style: 'bald', top: ['blue', 1], bottom: ['blue', 1], shoes: ['brown', 1], coat: true, beard: ['ink', 4], glasses: true, accent: { tone: ['gold', 1], kind: 'belt' } },
  bree: { skin: TAN, hair: ['brown', 3], style: 'bun', top: ['pink', 1], bottom: ['brown', 2], shoes: ['brown', 1], coat: true, accent: { tone: ['ink', 4], kind: 'apron' } },
  dunn: { skin: BROWN, hair: ['ink', 3], style: 'short', top: ['gold', 1], bottom: ['slate', 1], shoes: ['ink', 1], beard: ['ink', 3], hat: { tone: ['gold', 1], kind: 'beanie' } },
  hush: { skin: FAIR, hair: ['slate', 1], style: 'hood', top: ['slate', 1], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, shadeFace: true },
  hush2: { skin: FAIR, hair: ['ink', 2], style: 'hood', top: ['ink', 2], bottom: ['ink', 2], shoes: ['ink', 1], coat: true, shadeFace: true },
  // villagers & trainers
  pip: { skin: FAIR, hair: ['brown', 4], style: 'short', top: ['green', 2], bottom: ['brown', 3], shoes: ['brown', 1], hat: { tone: ['red', 2], kind: 'cap' } },
  kit: { skin: BROWN, hair: ['ink', 1], style: 'bob', top: ['teal', 2], bottom: ['ink', 2], shoes: ['ink', 1], accent: { tone: ['gold', 2], kind: 'scarf' } },
  kay: { skin: BROWN, hair: ['ink', 1], style: 'bob', top: ['pink', 1], bottom: ['ink', 2], shoes: ['ink', 1], accent: { tone: ['gold', 2], kind: 'scarf' } },
  ivo: { skin: DEEP, hair: ['ink', 1], style: 'curly', top: ['green', 2], bottom: ['brown', 2], shoes: ['brown', 1], hat: { tone: ['brown', 3], kind: 'wide' }, accent: { tone: ['brown', 4], kind: 'satchel' } },
  lyle: { skin: TAN, hair: ['gold', 0], style: 'spiky', top: ['gold', 1], bottom: ['green', 1], shoes: ['brown', 1] },
  mara: { skin: FAIR, hair: ['gold', 1], style: 'long', top: ['blue', 3], bottom: ['blue', 1], shoes: ['brown', 1] },
  gil: { skin: DEEP, hair: ['ink', 4], style: 'bald', top: ['brown', 3], bottom: ['brown', 1], shoes: ['ink', 1], beard: ['ink', 4] },
  nell: { skin: TAN, hair: ['purple', 1], style: 'bob', top: ['frost', 0], bottom: ['purple', 1], shoes: ['brown', 1], accent: { tone: ['purple', 3], kind: 'apron' }, glasses: true },
  tobin: { skin: BROWN, hair: ['brown', 1], style: 'curly', top: ['red', 1], bottom: ['slate', 1], shoes: ['ink', 1] },
  camper: { skin: FAIR, hair: ['red', 1], style: 'short', top: ['teal', 0], bottom: ['brown', 2], shoes: ['brown', 1], hat: { tone: ['green', 1], kind: 'beanie' }, beard: ['red', 1] },
  jory: { skin: TAN, hair: ['brown', 1], style: 'short', top: ['brown', 3], bottom: ['green', 1], shoes: ['brown', 1], hat: { tone: ['gold', 0], kind: 'wide' }, accent: { tone: ['red', 2], kind: 'satchel' } },
  sel: { skin: FAIR, hair: ['pink', 0], style: 'ponytail', top: ['teal', 2], bottom: ['brown', 2], shoes: ['brown', 1], hat: { tone: ['frost', 0], kind: 'wide' } },
  hob: { skin: BROWN, hair: ['brown', 1], style: 'curly', top: ['purple', 2], bottom: ['slate', 1], shoes: ['brown', 1], hat: { tone: ['red', 2], kind: 'wide' }, beard: ['brown', 1], accent: { tone: ['gold', 1], kind: 'satchel' } },
  brannoc: { skin: TAN, hair: ['ink', 2], style: 'bald', top: ['red', 1], bottom: ['ink', 2], shoes: ['ink', 1], beard: ['red', 2], accent: { tone: ['brown', 2], kind: 'apron' } },
  hettie: { skin: DEEP, hair: ['ink', 1], style: 'bun', top: ['gold', 1], bottom: ['red', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['ink', 4], kind: 'apron' } },
  marl: { skin: FAIR, hair: ['slate', 1], style: 'bob', top: ['brown', 2], bottom: ['slate', 1], shoes: ['ink', 1], glasses: true, accent: { tone: ['gold', 1], kind: 'belt' } },
  ash: { skin: TAN, hair: ['ink', 4], style: 'long', top: ['red', 1], bottom: ['red', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['gold', 1], kind: 'scarf' } },
  flint: { skin: BROWN, hair: ['red', 1], style: 'spiky', top: ['ink', 3], bottom: ['brown', 2], shoes: ['brown', 1], accent: { tone: ['brown', 3], kind: 'apron' } },
  guildhand: { skin: DEEP, hair: ['ink', 1], style: 'short', top: ['gold', 0], bottom: ['slate', 1], shoes: ['ink', 1], hat: { tone: ['gold', 1], kind: 'cap' }, accent: { tone: ['brown', 2], kind: 'belt' } },
  cole: { skin: FAIR, hair: ['brown', 1], style: 'curly', top: ['slate', 1], bottom: ['brown', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['gold', 1], kind: 'satchel' } },
  bram: { skin: BROWN, hair: ['ink', 4], style: 'short', top: ['teal', 1], bottom: ['brown', 1], shoes: ['ink', 1], beard: ['ink', 4], hat: { tone: ['ink', 2], kind: 'beanie' } },
  odda: { skin: BROWN, hair: ['ink', 3], style: 'ponytail', top: ['brown', 2], bottom: ['slate', 1], shoes: ['ink', 1], hat: { tone: ['gold', 1], kind: 'cap' }, accent: { tone: ['red', 2], kind: 'scarf' } },
  dell: { skin: FAIR, hair: ['brown', 2], style: 'short', top: ['slate', 1], bottom: ['brown', 1], shoes: ['ink', 1], beard: ['brown', 2], hat: { tone: ['gold', 1], kind: 'cap' } },
  vera: { skin: TAN, hair: ['red', 1], style: 'long', top: ['teal', 1], bottom: ['brown', 2], shoes: ['brown', 1], hat: { tone: ['brown', 2], kind: 'wide' }, accent: { tone: ['brown', 3], kind: 'satchel' } },
  torv: { skin: DEEP, hair: ['ink', 1], style: 'bald', top: ['ink', 3], bottom: ['slate', 1], shoes: ['ink', 1], beard: ['ink', 1], accent: { tone: ['brown', 2], kind: 'apron' } },
  isolde: { skin: FAIR, hair: ['gold', 1], style: 'bob', top: ['purple', 1], bottom: ['ink', 2], shoes: ['ink', 1], glasses: true, accent: { tone: ['gold', 1], kind: 'satchel' } },
  bo: { skin: TAN, hair: ['brown', 1], style: 'spiky', top: ['red', 2], bottom: ['slate', 1], shoes: ['ink', 1], accent: { tone: ['brown', 2], kind: 'belt' } },
  tansy: { skin: BROWN, hair: ['brown', 1], style: 'curly', top: ['blue', 2], bottom: ['slate', 1], shoes: ['ink', 1], accent: { tone: ['brown', 2], kind: 'belt' } },
  ysolde: { skin: DEEP, hair: ['ink', 1], style: 'long', top: ['teal', 1], bottom: ['teal', 0], shoes: ['gold', 0], coat: true, hat: { tone: ['red', 1], kind: 'wide' }, accent: { tone: ['gold', 2], kind: 'belt' } },
  juno: { skin: BROWN, hair: ['ink', 4], style: 'short', top: ['blue', 1], bottom: ['slate', 1], shoes: ['ink', 1], hat: { tone: ['ink', 4], kind: 'cap' }, accent: { tone: ['red', 2], kind: 'scarf' } },
  posy: { skin: FAIR, hair: ['red', 1], style: 'bun', top: ['green', 2], bottom: ['brown', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['ink', 4], kind: 'apron' } },
  lenna: { skin: TAN, hair: ['frost', 0], style: 'bob', top: ['slate', 1], bottom: ['ink', 1], shoes: ['ink', 1], glasses: true, accent: { tone: ['frost', 0], kind: 'apron' } },
  bibi: { skin: BROWN, hair: ['ink', 1], style: 'curly', top: ['red', 2], bottom: ['gold', 0], shoes: ['brown', 1], accent: { tone: ['gold', 2], kind: 'apron' } },
  corvin: { skin: TAN, hair: ['ink', 3], style: 'bald', top: ['gold', 0], bottom: ['gold', 0], shoes: ['slate', 1], beard: ['ink', 3], accent: { tone: ['slate', 2], kind: 'belt' } },
  maren: { skin: FAIR, hair: ['brown', 1], style: 'long', top: ['purple', 1], bottom: ['ink', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['blue', 2], kind: 'scarf' } },
  nim: { skin: DEEP, hair: ['ink', 1], style: 'spiky', top: ['gold', 1], bottom: ['teal', 1], shoes: ['brown', 1] },
  stig: { skin: FAIR, hair: ['gold', 0], style: 'short', top: ['teal', 2], bottom: ['brown', 1], shoes: ['ink', 1], beard: ['gold', 0], accent: { tone: ['brown', 2], kind: 'satchel' } },
  lark: { skin: TAN, hair: ['purple', 2], style: 'ponytail', top: ['pink', 1], bottom: ['slate', 1], shoes: ['brown', 1], hat: { tone: ['purple', 1], kind: 'beanie' } },
  ama: { skin: BROWN, hair: ['ink', 4], style: 'bun', top: ['blue', 2], bottom: ['blue', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['gold', 1], kind: 'scarf' } },
  tove: { skin: FAIR, hair: ['brown', 3], style: 'curly', top: ['green', 1], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['red', 2], kind: 'scarf' } },
  clem: { skin: FAIR, hair: ['ink', 4], style: 'short', top: ['pink', 2], bottom: ['brown', 4], shoes: ['brown', 2], glasses: true, hat: { tone: ['gold', 2], kind: 'wide' }, accent: { tone: ['brown', 2], kind: 'satchel' } },
  sedge: { skin: BROWN, hair: ['green', 1], style: 'long', top: ['green', 3], bottom: ['brown', 1], shoes: ['ink', 1], hat: { tone: ['brown', 4], kind: 'wide' } },
  odo: { skin: TAN, hair: ['ink', 1], style: 'bald', top: ['slate', 1], bottom: ['brown', 1], shoes: ['ink', 1], beard: ['brown', 1], accent: { tone: ['gold', 1], kind: 'belt' } },
  perla: { skin: DEEP, hair: ['blue', 3], style: 'bob', top: ['blue', 2], bottom: ['blue', 1], shoes: ['slate', 1], accent: { tone: ['gold', 1], kind: 'belt' } },
  ines: { skin: TAN, hair: ['ink', 1], style: 'ponytail', top: ['blue', 1], bottom: ['ink', 1], shoes: ['ink', 1], coat: true, hat: { tone: ['blue', 2], kind: 'cap' }, accent: { tone: ['gold', 2], kind: 'belt' } },
  tull: { skin: BROWN, hair: ['brown', 1], style: 'short', top: ['blue', 1], bottom: ['ink', 1], shoes: ['ink', 1], coat: true, beard: ['brown', 1], hat: { tone: ['blue', 2], kind: 'cap' }, accent: { tone: ['gold', 2], kind: 'belt' } },
  wim: { skin: FAIR, hair: ['red', 2], style: 'short', top: ['red', 1], bottom: ['slate', 1], shoes: ['ink', 1], hat: { tone: ['teal', 1], kind: 'cap' }, accent: { tone: ['gold', 1], kind: 'belt' } },
  brisa: { skin: DEEP, hair: ['ink', 1], style: 'curly', top: ['blue', 2], bottom: ['brown', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['ink', 4], kind: 'apron' } },
  fenna: { skin: TAN, hair: ['gold', 1], style: 'ponytail', top: ['green', 2], bottom: ['brown', 2], shoes: ['brown', 1], accent: { tone: ['gold', 1], kind: 'scarf' } },
  osric: { skin: FAIR, hair: ['ink', 4], style: 'spiky', top: ['brown', 2], bottom: ['slate', 1], shoes: ['ink', 1], beard: ['ink', 4], coat: true },
  tuck: { skin: FAIR, hair: ['brown', 3], style: 'spiky', top: ['blue', 3], bottom: ['brown', 2], shoes: ['brown', 1], accent: { tone: ['red', 2], kind: 'scarf' } },
  hale: { skin: BROWN, hair: ['blue', 1], style: 'hood', top: ['blue', 1], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['gold', 1], kind: 'belt' } },
  linnet: { skin: TAN, hair: ['purple', 1], style: 'long', top: ['teal', 1], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, hat: { tone: ['gold', 1], kind: 'beanie' } },
  kestra: { skin: BROWN, hair: ['frost', 0], style: 'ponytail', top: ['brown', 2], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['red', 2], kind: 'scarf' } },
  rudi: { skin: TAN, hair: ['gold', 0], style: 'curly', top: ['gold', 1], bottom: ['blue', 1], shoes: ['ink', 1], hat: { tone: ['red', 2], kind: 'cap' }, accent: { tone: ['red', 2], kind: 'satchel' } },
  ansel: { skin: BROWN, hair: ['ink', 1], style: 'short', top: ['green', 1], bottom: ['brown', 2], shoes: ['brown', 1], glasses: true, hat: { tone: ['brown', 3], kind: 'wide' }, accent: { tone: ['brown', 2], kind: 'satchel' } },
  petra: { skin: DEEP, hair: ['red', 1], style: 'ponytail', top: ['pink', 1], bottom: ['slate', 1], shoes: ['ink', 1], accent: { tone: ['gold', 1], kind: 'belt' } },
  cosmo: { skin: FAIR, hair: ['ink', 3], style: 'short', top: ['purple', 2], bottom: ['ink', 1], shoes: ['ink', 1], coat: true, beard: ['ink', 3], hat: { tone: ['brown', 2], kind: 'cap' }, accent: { tone: ['frost', 0], kind: 'scarf' } },
  otis: { skin: DEEP, hair: ['ink', 1], style: 'short', top: ['red', 2], bottom: ['slate', 1], shoes: ['brown', 1], beard: ['ink', 1], hat: { tone: ['blue', 2], kind: 'beanie' }, accent: { tone: ['gold', 1], kind: 'belt' } },
  faye: { skin: FAIR, hair: ['gold', 1], style: 'bob', top: ['blue', 2], bottom: ['slate', 1], shoes: ['brown', 1], hat: { tone: ['red', 2], kind: 'beanie' }, accent: { tone: ['gold', 1], kind: 'belt' } },
  nettie: { skin: TAN, hair: ['frost', 0], style: 'long', top: ['teal', 1], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['ink', 4], kind: 'scarf' } },
  runa: { skin: TAN, hair: ['red', 1], style: 'bun', top: ['purple', 2], bottom: ['purple', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['frost', 0], kind: 'apron' } },
  mikkel: { skin: FAIR, hair: ['gold', 0], style: 'curly', top: ['green', 1], bottom: ['brown', 1], shoes: ['ink', 1], beard: ['gold', 0], glasses: true, accent: { tone: ['brown', 4], kind: 'apron' } },
  signe: { skin: DEEP, hair: ['ink', 1], style: 'bob', top: ['blue', 1], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, hat: { tone: ['blue', 2], kind: 'cap' }, accent: { tone: ['brown', 3], kind: 'satchel' } },
  anders: { skin: FAIR, hair: ['ink', 4], style: 'short', top: ['slate', 1], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, beard: ['ink', 4], accent: { tone: ['purple', 2], kind: 'scarf' } },
  pia: { skin: TAN, hair: ['brown', 2], style: 'bob', hat: { tone: ['red', 2], kind: 'beanie' }, top: ['red', 2], bottom: ['brown', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['frost', 0], kind: 'scarf' } },
  birk: { skin: BROWN, hair: ['brown', 1], style: 'short', top: ['gold', 0], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, hat: { tone: ['brown', 3], kind: 'beanie' }, accent: { tone: ['gold', 1], kind: 'belt' } },
  greta: { skin: FAIR, hair: ['frost', 0], style: 'long', top: ['blue', 3], bottom: ['blue', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['frost', 1], kind: 'scarf' } },
  ivar: { skin: FAIR, hair: ['ink', 4], style: 'short', top: ['teal', 1], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, beard: ['ink', 4], hat: { tone: ['red', 2], kind: 'beanie' }, accent: { tone: ['blue', 3], kind: 'satchel' } },
  saga: { skin: DEEP, hair: ['ink', 1], style: 'ponytail', top: ['red', 2], bottom: ['slate', 1], shoes: ['brown', 1], hat: { tone: ['brown', 2], kind: 'cap' }, accent: { tone: ['frost', 1], kind: 'scarf' } },
  nils: { skin: TAN, hair: ['gold', 1], style: 'short', top: ['gold', 1], bottom: ['slate', 1], shoes: ['brown', 1], beard: ['gold', 0], hat: { tone: ['green', 2], kind: 'beanie' }, accent: { tone: ['brown', 2], kind: 'belt' } },
  maja: { skin: BROWN, hair: ['ink', 1], style: 'bob', top: ['blue', 3], bottom: ['brown', 2], shoes: ['brown', 1], hat: { tone: ['pink', 1], kind: 'beanie' }, accent: { tone: ['frost', 0], kind: 'scarf' } },
  henrik: { skin: FAIR, hair: ['green', 2], style: 'curly', top: ['green', 2], bottom: ['green', 1], shoes: ['brown', 1], coat: true, hat: { tone: ['green', 2], kind: 'wide' } },
  astrid: { skin: BROWN, hair: ['red', 2], style: 'long', top: ['purple', 2], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, hat: { tone: ['teal', 1], kind: 'beanie' }, accent: { tone: ['gold', 1], kind: 'scarf' } },
  // The Sea Road
  sten: { skin: TAN, hair: ['ink', 1], style: 'short', top: ['gold', 1], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, beard: ['ink', 1], hat: { tone: ['blue', 2], kind: 'beanie' }, accent: { tone: ['brown', 2], kind: 'belt' } },
  liv: { skin: DEEP, hair: ['ink', 1], style: 'long', top: ['blue', 1], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, hat: { tone: ['purple', 2], kind: 'beanie' }, accent: { tone: ['gold', 1], kind: 'scarf' } },
  marit: { skin: FAIR, hair: ['ink', 4], style: 'bun', top: ['red', 2], bottom: ['slate', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['frost', 1], kind: 'scarf' } },
  jonas: { skin: FAIR, hair: ['ink', 4], style: 'short', top: ['green', 2], bottom: ['brown', 2], shoes: ['brown', 1], beard: ['ink', 4], hat: { tone: ['red', 2], kind: 'beanie' }, accent: { tone: ['brown', 2], kind: 'satchel' } },
  olaug: { skin: BROWN, hair: ['red', 2], style: 'bob', top: ['purple', 2], bottom: ['slate', 1], shoes: ['brown', 1], hat: { tone: ['slate', 1], kind: 'wide' }, glasses: true },
  frode: { skin: BROWN, hair: ['ink', 1], style: 'short', top: ['teal', 1], bottom: ['teal', 1], shoes: ['brown', 1], hat: { tone: ['red', 2], kind: 'beanie' }, accent: { tone: ['gold', 1], kind: 'scarf' } },
  // Palefrost as it used to be, seen in the echo-rooms
  edda: { skin: FAIR, hair: ['frost', 0], style: 'bun', top: ['purple', 2], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, glasses: true, accent: { tone: ['gold', 1], kind: 'scarf' } },
  rowan: { skin: FAIR, hair: ['red', 2], style: 'spiky', top: ['slate', 1], bottom: ['slate', 1], shoes: ['ink', 1], coat: true },
  keeper_young: { skin: TAN, hair: ['brown', 1], style: 'short', top: ['blue', 1], bottom: ['blue', 1], shoes: ['brown', 1], coat: true, accent: { tone: ['gold', 1], kind: 'belt' } },
  edda_young: { skin: FAIR, hair: ['brown', 3], style: 'bun', top: ['purple', 2], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['gold', 1], kind: 'scarf' } },
  kestra_small: { skin: BROWN, hair: ['ink', 1], style: 'ponytail', top: ['red', 2], bottom: ['slate', 1], shoes: ['ink', 1], accent: { tone: ['frost', 1], kind: 'satchel' } },
  solveig: { skin: TAN, hair: ['gold', 1], style: 'long', top: ['purple', 3], bottom: ['slate', 1], shoes: ['ink', 1], hat: { tone: ['purple', 2], kind: 'wide' }, accent: { tone: ['purple', 1], kind: 'scarf' } },
  anders_young: { skin: FAIR, hair: ['brown', 2], style: 'short', top: ['slate', 1], bottom: ['slate', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['purple', 2], kind: 'scarf' } },
  greta_small: { skin: FAIR, hair: ['gold', 2], style: 'bob', top: ['blue', 3], bottom: ['blue', 1], shoes: ['ink', 1], coat: true, accent: { tone: ['frost', 1], kind: 'scarf' } },
  emil_small: { skin: FAIR, hair: ['gold', 1], style: 'curly', top: ['green', 2], bottom: ['brown', 1], shoes: ['ink', 1], hat: { tone: ['red', 2], kind: 'beanie' } },
  lise: { skin: TAN, hair: ['brown', 2], style: 'ponytail', top: ['gold', 1], bottom: ['gold', 0], shoes: ['red', 2], coat: true, accent: { tone: ['blue', 3], kind: 'scarf' } },
  wenna: { skin: FAIR, hair: ['ink', 4], style: 'bun', top: ['purple', 1], bottom: ['purple', 1], shoes: ['ink', 1], coat: true, glasses: true },
};
