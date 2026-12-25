// Indexed-colour raster used by every art generator. Pixels hold palette ids
// (1..48, 0 = transparent). Shapes are filled with a colour ramp and shaded by
// a pseudo-normal map lit from the top-left; outlines use the darkest colour of
// the neighbouring shape's own ramp ("selective outline"), never pure black.
import { ART_RAMPS, type RampName } from '../../src/data/palette';

export interface ColorInfo {
  hex: string;
  rgb: [number, number, number];
  ramp: RampName;
  pos: number;
}

export const COLORS: ColorInfo[] = [];
const RAMP_IDS: Record<string, number[]> = {};
for (const [name, list] of Object.entries(ART_RAMPS)) {
  RAMP_IDS[name] = [];
  list.forEach((hex, pos) => {
    COLORS.push({ hex, rgb: [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)], ramp: name as RampName, pos });
    RAMP_IDS[name].push(COLORS.length); // ids are 1-based
  });
}

/** Palette id for a ramp position (clamped). */
export function col(ramp: RampName, pos: number): number {
  const ids = RAMP_IDS[ramp];
  return ids[Math.max(0, Math.min(ids.length - 1, pos))];
}
export function info(id: number): ColorInfo {
  return COLORS[id - 1];
}
export function rampLen(r: RampName): number {
  return RAMP_IDS[r].length;
}

export interface Mask {
  w: number;
  h: number;
  d: Uint8Array;
}

export type Pt = [number, number];

/** Light direction (from the top left, towards the viewer) and its length. */
const LIGHT: [number[], number] = [[-1, -1.3, 1.6], Math.hypot(-1, -1.3, 1.6)];

export interface ShadeOpts {
  levels?: number[]; // ramp positions dark → light
  round?: number; // bevel radius in px
  bias?: number; // + brighter / - darker
  inner?: 'shadow' | 'full' | 'none';
  flat?: boolean; // no shading, uses levels[1] or base
  highlight?: boolean; // allow top level (default true)
}

export interface PaintOpts {
  round?: number; // bevel radius in px
  bias?: number; // + brighter / - darker
  grad?: number; // how much the whole shape falls from light (top left) to dark (bottom right)
  tex?: (x: number, y: number) => number; // surface detail, added to the light
  line?: boolean; // dark contour where the shape overlaps an earlier one (default true)
}

interface Relief {
  height: (x: number, y: number) => number;
  cx: number;
  cy: number;
  bw: number;
  bh: number;
}

export class Canvas {
  readonly w: number;
  readonly h: number;
  px: Uint8Array;
  part: Uint16Array;
  private nextPart = 1;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h);
    this.part = new Uint16Array(w * h);
  }

  inb(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  get(x: number, y: number): number {
    return this.inb(x, y) ? this.px[y * this.w + x] : 0;
  }
  set(x: number, y: number, c: number, part = 0): void {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.inb(x, y)) return;
    this.px[y * this.w + x] = c;
    if (part) this.part[y * this.w + x] = part;
  }
  /** Set a pixel only if something is already drawn there. */
  setOn(x: number, y: number, c: number): void {
    if (this.get(Math.round(x), Math.round(y))) this.set(x, y, c);
  }
  clear(x: number, y: number): void {
    if (this.inb(x, y)) {
      this.px[y * this.w + x] = 0;
      this.part[y * this.w + x] = 0;
    }
  }

  // ── Masks ────────────────────────────────────────────────
  empty(): Mask {
    return { w: this.w, h: this.h, d: new Uint8Array(this.w * this.h) };
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot = 0): Mask {
    const m = this.empty();
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const u = (dx * c + dy * s) / rx;
        const v = (-dx * s + dy * c) / ry;
        if (u * u + v * v <= 1) m.d[y * this.w + x] = 1;
      }
    return m;
  }
  circle(cx: number, cy: number, r: number): Mask {
    return this.ellipse(cx, cy, r, r);
  }
  rect(x: number, y: number, w: number, h: number): Mask {
    const m = this.empty();
    for (let yy = Math.max(0, Math.floor(y)); yy < Math.min(this.h, Math.floor(y + h)); yy++)
      for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(this.w, Math.floor(x + w)); xx++) m.d[yy * this.w + xx] = 1;
    return m;
  }
  poly(pts: Pt[]): Mask {
    const m = this.empty();
    for (let y = 0; y < this.h; y++) {
      const py = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= py && y1 > py) || (y1 <= py && y0 > py)) xs.push(x0 + ((py - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x <= Math.min(this.w - 1, Math.floor(xs[i + 1] - 0.5)); x++) m.d[y * this.w + x] = 1;
    }
    return m;
  }
  /** Tapered capsule from (x0,y0,r0) to (x1,y1,r1). */
  capsule(x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0): Mask {
    const m = this.empty();
    const dx = x1 - x0;
    const dy = y1 - y0;
    const L2 = dx * dx + dy * dy || 1;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2));
        const cx = x0 + dx * t;
        const cy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        if ((px - cx) ** 2 + (py - cy) ** 2 <= r * r) m.d[y * this.w + x] = 1;
      }
    return m;
  }
  /** Quadratic-bezier tube (good for tails, horns, ribbons). */
  curve(p0: Pt, p1: Pt, p2: Pt, r0: number, r1 = r0): Mask {
    const m = this.empty();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
      const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
      const r = r0 + (r1 - r0) * t;
      const c = this.circle(x, y, r);
      for (let k = 0; k < m.d.length; k++) if (c.d[k]) m.d[k] = 1;
    }
    return m;
  }

  static union(...ms: Mask[]): Mask {
    const out: Mask = { w: ms[0].w, h: ms[0].h, d: new Uint8Array(ms[0].d.length) };
    for (const m of ms) for (let i = 0; i < m.d.length; i++) if (m.d[i]) out.d[i] = 1;
    return out;
  }
  static sub(a: Mask, ...bs: Mask[]): Mask {
    const out: Mask = { w: a.w, h: a.h, d: new Uint8Array(a.d) };
    for (const b of bs) for (let i = 0; i < b.d.length; i++) if (b.d[i]) out.d[i] = 0;
    return out;
  }
  static inter(a: Mask, b: Mask): Mask {
    const out: Mask = { w: a.w, h: a.h, d: new Uint8Array(a.d.length) };
    for (let i = 0; i < a.d.length; i++) out.d[i] = a.d[i] && b.d[i] ? 1 : 0;
    return out;
  }
  /** Mask of everything currently drawn. */
  drawn(): Mask {
    const m = this.empty();
    for (let i = 0; i < this.px.length; i++) m.d[i] = this.px[i] ? 1 : 0;
    return m;
  }

  // ── Painting ─────────────────────────────────────────────
  flat(m: Mask, c: number): number {
    const part = this.nextPart++;
    for (let i = 0; i < m.d.length; i++)
      if (m.d[i]) {
        this.px[i] = c;
        this.part[i] = part;
      }
    return part;
  }

  /** Height field of a rounded shape, with its centre and size. Null when the mask is empty. */
  private relief(m: Mask, round?: number): Relief | null {
    const { w, h } = this;
    // Distance to edge (chamfer).
    const INF = 255;
    const dist = new Float32Array(w * h);
    let minX = w, minY = h, maxX = 0, maxY = 0, sumX = 0, sumY = 0, n = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (m.d[i]) {
          dist[i] = INF;
          minX = Math.min(minX, x); maxX = Math.max(maxX, x);
          minY = Math.min(minY, y); maxY = Math.max(maxY, y);
          sumX += x; sumY += y; n++;
        } else dist[i] = 0;
      }
    if (n === 0) return null;
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : dist[y * w + x]);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!dist[i]) continue;
        dist[i] = Math.min(dist[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
      }
    for (let y = h - 1; y >= 0; y--)
      for (let x = w - 1; x >= 0; x--) {
        const i = y * w + x;
        if (!dist[i]) continue;
        dist[i] = Math.min(dist[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
      }
    let maxd = 0;
    for (let i = 0; i < dist.length; i++) maxd = Math.max(maxd, dist[i]);
    const R = round ?? Math.max(1.5, Math.min(9, maxd * 0.85));
    const height = (x: number, y: number) => {
      const d = at(x, y);
      if (d <= 0) return 0;
      const t = Math.min(d, R) / R;
      return R * Math.sqrt(1 - (1 - t) * (1 - t));
    };
    const cx = sumX / n;
    const cy = sumY / n;
    const bw = Math.max(4, maxX - minX + 1);
    const bh = Math.max(4, maxY - minY + 1);
    return { height, cx, cy, bw, bh };
  }

  /** Fill a mask with any number of palette ids (dark to light), for detailed 64x64 art. */
  paint(m: Mask, tones: number[], o: PaintOpts = {}): number {
    const part = this.nextPart++;
    const rel = this.relief(m, o.round);
    if (!rel) return part;
    const { height, cx, cy, bw, bh } = rel;
    const [L, ll] = LIGHT;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        if (!m.d[i]) continue;
        const nx = height(x - 1, y) - height(x + 1, y);
        const ny = height(x, y - 1) - height(x, y + 1);
        let v = (nx * L[0] + ny * L[1] + 2 * L[2]) / (Math.hypot(nx, ny, 2) * ll);
        v += (-((x - cx) / bw) - (y - cy) / bh) * (o.grad ?? 0.3) + (o.bias ?? 0) + (o.tex?.(x, y) ?? 0);
        this.px[i] = tones[Math.max(0, Math.min(tones.length - 1, Math.floor(v * tones.length * 0.92)))];
        this.part[i] = part;
      }
    if (o.line !== false) this.innerLine(m, part, tones[0], false);
    return part;
  }

  /** Fill a mask with a ramp, shaded as a rounded form lit from the top-left. */
  shade(m: Mask, ramp: RampName, o: ShadeOpts = {}): number {
    const len = rampLen(ramp);
    const levels = o.levels ?? (len >= 5 ? [1, 2, 3, 4] : len === 3 ? [0, 1, 2] : [0, 1]);
    const part = this.nextPart++;
    const { w, h } = this;
    if (o.flat) {
      const c = col(ramp, levels[Math.min(levels.length - 1, Math.max(0, levels.length - 2))]);
      for (let i = 0; i < m.d.length; i++) if (m.d[i]) {
        this.px[i] = c;
        this.part[i] = part;
      }
      return part;
    }
    const rel = this.relief(m, o.round);
    if (!rel) return part;
    const { height, cx, cy, bw, bh } = rel;
    const [L, ll] = LIGHT;
    const thresholds = [0.42, 0.62, 0.93];
    const allowHi = o.highlight !== false;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!m.d[i]) continue;
        const gx = height(x + 1, y) - height(x - 1, y);
        const gy = height(x, y + 1) - height(x, y - 1);
        const nx = -gx, ny = -gy, nz = 2;
        const nl = Math.hypot(nx, ny, nz);
        let I = (nx * L[0] + ny * L[1] + nz * L[2]) / (nl * ll);
        I += (-((x - cx) / bw) - (y - cy) / bh) * 0.22 + (o.bias ?? 0);
        let lv = 0;
        if (levels.length >= 4) {
          lv = I < thresholds[0] ? 0 : I < thresholds[1] ? 1 : I < thresholds[2] ? 2 : 3;
          if (!allowHi && lv === 3) lv = 2;
        } else if (levels.length === 3) lv = I < 0.5 ? 0 : I < 0.86 ? 1 : 2;
        else lv = I < 0.6 ? 0 : 1;
        this.px[i] = col(ramp, levels[Math.min(levels.length - 1, lv)]);
        this.part[i] = part;
      }
    const inner = o.inner ?? 'shadow';
    if (inner !== 'none') this.innerLine(m, part, col(ramp, Math.max(0, levels[0] - (rampLen(ramp) >= 5 ? 1 : 0))), inner === 'full');
    return part;
  }

  /** Darken this part's pixels where they meet an earlier part (shadow side by default). */
  private innerLine(m: Mask, part: number, c: number, full: boolean): void {
    const { w, h } = this;
    const marks: number[] = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!m.d[i]) continue;
        const nb: Array<[number, number, boolean]> = [[x + 1, y, true], [x, y + 1, true], [x - 1, y, full], [x, y - 1, full]];
        for (const [nx, ny, use] of nb) {
          if (!use || !this.inb(nx, ny)) continue;
          const j = ny * w + nx;
          if (this.px[j] && this.part[j] !== part && !m.d[j]) {
            marks.push(i);
            break;
          }
        }
      }
    for (const i of marks) this.px[i] = c;
  }

  line(x0: number, y0: number, x1: number, y1: number, c: number): void {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  fillRect(x: number, y: number, w: number, h: number, c: number): void {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.set(xx, yy, c);
  }

  /** Selective outline around everything drawn. Lit (top/left) side uses a lighter shade. */
  outline(opts: { lit?: boolean; diag?: boolean } = {}): void {
    const { w, h } = this;
    const out = new Uint8Array(this.px);
    const lit = opts.lit !== false;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (this.px[y * w + x]) continue;
        // Prefer the neighbour below/right (shadow side) for colour choice.
        const nbs: Array<[number, number, boolean]> = [[x, y + 1, true], [x + 1, y, true], [x, y - 1, false], [x - 1, y, false]];
        if (opts.diag) nbs.push([x + 1, y + 1, true], [x - 1, y - 1, false], [x + 1, y - 1, false], [x - 1, y + 1, false]);
        let pick = 0;
        let litSide = false;
        for (const [nx, ny, isLitSide] of nbs) {
          const c = this.get(nx, ny);
          if (c) {
            pick = c;
            litSide = isLitSide;
            break;
          }
        }
        if (!pick) continue;
        const ci = info(pick);
        const dark = ci.ramp === 'ink' ? 0 : 0;
        out[y * w + x] = col(ci.ramp, lit && litSide && rampLen(ci.ramp) >= 5 ? dark + 1 : dark);
      }
    this.px = out;
  }

  /** Dark-ramp outline for an unshaded silhouette (used for overworld shadows/hidden glims). */
  silhouette(c: number): void {
    for (let i = 0; i < this.px.length; i++) if (this.px[i]) this.px[i] = c;
  }

  flipX(): Canvas {
    const o = new Canvas(this.w, this.h);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        o.px[y * this.w + (this.w - 1 - x)] = this.px[y * this.w + x];
        o.part[y * this.w + (this.w - 1 - x)] = this.part[y * this.w + x];
      }
    return o;
  }

  blit(src: Canvas, dx: number, dy: number): void {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const c = src.px[y * src.w + x];
        if (c) this.set(dx + x, dy + y, c);
      }
  }

  /** Shift contents by (dx, dy) — used for idle bobs. */
  shifted(dx: number, dy: number): Canvas {
    const o = new Canvas(this.w, this.h);
    o.blit(this, dx, dy);
    return o;
  }

  /** Recolour every pixel of ramp `from` to the same position in ramp `to`. */
  recolor(map: Partial<Record<RampName, RampName>>): Canvas {
    const o = new Canvas(this.w, this.h);
    for (let i = 0; i < this.px.length; i++) {
      const c = this.px[i];
      if (!c) continue;
      const ci = info(c);
      const to = map[ci.ramp];
      o.px[i] = to ? col(to, Math.round((ci.pos / Math.max(1, rampLen(ci.ramp) - 1)) * (rampLen(to) - 1))) : c;
    }
    return o;
  }

  toRGBA(): Uint8Array {
    const out = new Uint8Array(this.w * this.h * 4);
    for (let i = 0; i < this.px.length; i++) {
      const c = this.px[i];
      if (!c) continue;
      const [r, g, b] = COLORS[c - 1].rgb;
      out[i * 4] = r;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = b;
      out[i * 4 + 3] = 255;
    }
    return out;
  }
}

/** Lay out frames into a sprite sheet (row-major). */
export function sheet(frames: Canvas[], cols: number): Canvas {
  const fw = frames[0].w;
  const fh = frames[0].h;
  const rows = Math.ceil(frames.length / cols);
  const out = new Canvas(fw * cols, fh * rows);
  frames.forEach((f, i) => out.blit(f, (i % cols) * fw, Math.floor(i / cols) * fh));
  return out;
}

// ── Small drawing helpers ──────────────────────────────────

export const INK = (p: number) => col('ink', p);

/** A cute eye: sclera, pupil looking in a direction, and a shine. */
export function eye(c: Canvas, x: number, y: number, o: { w?: number; h?: number; look?: number; iris?: number; closed?: boolean; lid?: number } = {}): void {
  const w = o.w ?? 3;
  const h = o.h ?? 4;
  if (o.closed) {
    for (let i = 0; i < w; i++) c.set(x + i, y + h - 2 + (i === 0 || i === w - 1 ? -1 : 0), o.lid ?? INK(0));
    return;
  }
  for (let yy = 0; yy < h; yy++)
    for (let xx = 0; xx < w; xx++) {
      const corner = (xx === 0 || xx === w - 1) && (yy === 0 || yy === h - 1) && w > 2 && h > 2;
      if (!corner) c.set(x + xx, y + yy, INK(5));
    }
  const look = o.look ?? -1;
  const pw = Math.max(1, w - 1);
  const px = look < 0 ? x : x + w - pw;
  for (let yy = 1; yy < h; yy++) for (let xx = 0; xx < pw; xx++) c.set(px + xx, y + yy, o.iris ?? INK(0));
  c.set(px + (look < 0 ? 0 : pw - 1), y + 1, INK(5));
  if (o.lid) for (let xx = 0; xx < w; xx++) c.set(x + xx, y, o.lid);
}
