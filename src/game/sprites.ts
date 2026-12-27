import Phaser from 'phaser';
import { PALETTE, RAMPS } from '../data/palette';
import { SPECIES } from '../data/species';
import { ITEM_LIST } from '../data/items';
import { MAPS } from '../data/maps';
import { TRAINER_LIST } from '../data/trainers';

const PAL = PALETTE.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const remap = new Map<number, number[]>();

/** Rare-palette colour: rotate the hue, then snap back onto the 48 colours. */
function altColor(r: number, g: number, b: number): number[] {
  const k = (r << 16) | (g << 8) | b;
  let v = remap.get(k);
  if (v) return v;
  const c = Phaser.Display.Color.RGBToHSV(r, g, b) as { h: number; s: number; v: number };
  if (c.s < 0.28) v = [r, g, b];
  else {
    const t = Phaser.Display.Color.HSVToRGB((c.h + 0.5) % 1, c.s, c.v) as { r: number; g: number; b: number };
    let best = 1e9;
    for (const p of PAL) {
      const d = 2 * (p[0] - t.r) ** 2 + 4 * (p[1] - t.g) ** 2 + 3 * (p[2] - t.b) ** 2;
      if (d < best) { best = d; v = p; }
    }
  }
  remap.set(k, v!);
  return v!;
}

/** Texture key for a Glim sheet, creating the rare palette on first use. */
export function glimKey(scene: Phaser.Scene, species: string, alt: boolean, ow = false): string {
  return alt ? recolored(scene, species, ow, 'alt', altColor) : baseKey(species, ow);
}

const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const GREYS = [...RAMPS.ink.slice(0, 5), ...RAMPS.slate].map(rgb);
const light = ([r, g, b]: number[]): number => 0.3 * r + 0.59 * g + 0.11 * b;

/** The nearest grey of the palette. */
function dimColor(r: number, g: number, b: number): number[] {
  const l = light([r, g, b]);
  return GREYS.reduce((best, c) => (Math.abs(light(c) - l) < Math.abs(light(best) - l) ? c : best));
}

/** Texture key for a Dim: the same Glim with its color drained. */
export const dimKey = (scene: Phaser.Scene, species: string, ow = true): string => recolored(scene, species, ow, 'dim', dimColor);

const baseKey = (species: string, ow: boolean): string => `glims/${species}${ow ? '_ow' : ''}`;

/** A copy of a Glim sheet with every color changed, made on first use. */
function recolored(scene: Phaser.Scene, species: string, ow: boolean, name: string, change: (r: number, g: number, b: number) => number[]): string {
  const base = baseKey(species, ow);
  const key = `${base}#${name}`;
  if (scene.textures.exists(key)) return key;
  const src = scene.textures.get(base).getSourceImage() as HTMLImageElement;
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const cx = cv.getContext('2d')!;
  cx.drawImage(src, 0, 0);
  const d = cx.getImageData(0, 0, cv.width, cv.height);
  for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) [d.data[i], d.data[i + 1], d.data[i + 2]] = change(d.data[i], d.data[i + 1], d.data[i + 2]);
  cx.putImageData(d, 0, 0);
  const size = ow ? SPECIES[species].overworld.size : 64;
  scene.textures.addSpriteSheet(key, cv as unknown as HTMLImageElement, { frameWidth: size, frameHeight: size });
  return key;
}

export const itemIcon = (id: string) => ({ key: 'ui/items', frame: Math.max(0, ITEM_LIST.findIndex((i) => i.id === id)) });

/** Two-frame looping idle for a battle portrait. */
export function idle(scene: Phaser.Scene, img: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite, ms = 480): void {
  let f = 0;
  const ev = scene.time.addEvent({ delay: ms, loop: true, callback: () => {
    if (!img.active) return void ev.remove();
    f ^= 1;
    img.setFrame(f);
  } });
}

/** Character sprite id for every name that can appear on a dialogue tag. */
const SPEAKERS = new Map([...Object.values(MAPS).flatMap((m) => m.npcs), ...TRAINER_LIST].map((p) => [p.name, p.sprite]));

/** Texture key of a speaker's portrait, if one has been drawn. */
export function portraitKey(scene: Phaser.Scene, name: string): string | undefined {
  const key = `portraits/${SPEAKERS.get(name)}`;
  return scene.textures.exists(key) ? key : undefined;
}

/** Trainer standing in a battle intro: detailed art if drawn, else the walking sprite enlarged. */
export function trainerImage(scene: Phaser.Scene, sprite: string, x: number, y: number): Phaser.GameObjects.Image {
  const key = `people/${sprite}`;
  if (!scene.textures.exists(key)) return scene.add.image(x, y, `chars/${sprite}`, 0).setOrigin(0.5, 1).setScale(3);
  const img = scene.add.image(x, y, key, 0).setOrigin(0.5, 1);
  idle(scene, img);
  return img;
}
