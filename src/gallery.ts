// Sprite gallery: shows every file in the art manifest, animated where it moves.
import { RAMPS } from './data/palette';
import type { AssetEntry } from './game/scenes/Boot';

type Entry = Omit<AssetEntry, 'anim'> & { anim?: number[][] };

const root = document.getElementById('root')!;
const light = document.getElementById('light') as HTMLInputElement;
const zoomSel = document.getElementById('zoom') as HTMLSelectElement;
const ANIM_MS = 240;
let anims: Array<(t: number) => void> = [];

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => bad(new Error(`Missing image: ${src}`));
    i.src = src;
  });

function canvas(w: number, h: number, zoom: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.style.width = `${w * zoom}px`;
  c.style.height = `${h * zoom}px`;
  if (light.checked) c.style.background = '#ece4d8';
  return [c, c.getContext('2d')!];
}

function card(e: Entry, img: HTMLImageElement, zoom: number): HTMLElement {
  const d = document.createElement('div');
  d.className = 'card';
  const fw = e.frameW ?? img.width;
  const fh = e.frameH ?? img.height;
  const cols = Math.floor(img.width / fw);
  if (e.anim) {
    // One animated cell per direction.
    const rows = e.anim;
    const [c, g] = canvas(fw * rows.length + 4 * (rows.length - 1), fh, zoom);
    anims.push((t) => {
      g.clearRect(0, 0, c.width, c.height);
      rows.forEach((r, i) => {
        const f = r[Math.floor(t / (e.frameW === 64 ? ANIM_MS * 2 : ANIM_MS)) % r.length];
        g.drawImage(img, (f % cols) * fw, Math.floor(f / cols) * fh, fw, fh, i * (fw + 4), 0, fw, fh);
      });
    });
    d.append(c);
  } else {
    const [c, g] = canvas(img.width, img.height, img.width > 300 ? 1 : zoom);
    g.drawImage(img, 0, 0);
    d.append(c);
  }
  const n = document.createElement('div');
  n.className = 'n';
  n.textContent = e.name;
  const s = document.createElement('div');
  s.className = 's';
  s.textContent = `${fw}x${fh}${e.frames ? `, ${e.frames} frames` : ''}`;
  d.append(n, s);
  return d;
}

async function draw(): Promise<void> {
  const list = (await (await fetch('../assets/manifest.json')).json()) as Entry[];
  const imgs = await Promise.all(list.map((e) => load(`../${e.path}`)));
  root.replaceChildren();
  anims = [];
  const zoom = Number(zoomSel.value);
  for (const group of new Set(list.map((e) => e.group))) {
    const h = document.createElement('h2');
    h.textContent = group;
    const grid = document.createElement('div');
    grid.className = 'grid';
    list.forEach((e, i) => {
      if (e.group === group) grid.append(card(e, imgs[i], zoom));
    });
    root.append(h, grid);
  }
  const h = document.createElement('h2');
  h.textContent = 'Palette (48 colors)';
  const grid = document.createElement('div');
  grid.className = 'grid';
  for (const [name, ramp] of Object.entries(RAMPS)) {
    const d = document.createElement('div');
    d.className = 'card';
    for (const c of ramp as readonly string[]) {
      const s = document.createElement('span');
      s.className = 'sw';
      s.style.background = c;
      s.title = c;
      d.append(s);
    }
    const n = document.createElement('div');
    n.className = 'n';
    n.textContent = name;
    d.append(n);
    grid.append(d);
  }
  root.append(h, grid);
}

const redraw = () => draw().catch((e: Error) => (root.textContent = e.message));
light.onchange = redraw;
zoomSel.onchange = redraw;
void redraw();
const tick = (t: number) => {
  for (const a of anims) a(t);
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);
