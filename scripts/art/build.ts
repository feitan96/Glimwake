// Generates every PNG the game loads, plus public/assets/manifest.json for /gallery.
// Run with `npm run art`. Replace any PNG afterwards and the game picks it up.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { encodePNG } from './png';
import { Canvas, sheet } from './canvas';
import { GLIM_ART } from './glims';
import { CHARACTERS, characterSheet } from './characters';
import { PEOPLE_ART } from './people';
import { buildTilesets } from './tiles';
import { mapClouds, mapMarks, MARK_FRAMES, worldMap } from './worldmap';
import { buildFont } from './font';
import { VIGIL_COLS, vigilBuilds } from './vigil';
import { categories, daytime, frame, emotes, particles, shadow, lanterns, LANTERN_FRAMES, disguises, itemIcons, battleBg, titleBg, appIcon } from './ui';
import { SPECIES_LIST } from '../../src/data/species';

const ROOT = join(process.cwd(), 'public', 'assets');

interface Entry {
  path: string;
  group: string;
  name: string;
  frameW?: number;
  frameH?: number;
  frames?: number;
  cols?: number;
  anim?: number[][]; // frame index sequences to preview
}
const manifest: Entry[] = [];

function write(rel: string, c: Canvas, meta: Omit<Entry, 'path'>) {
  const p = join(ROOT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, encodePNG(c.w, c.h, c.toRGBA()));
  manifest.push({ path: `assets/${rel}`, ...meta });
}

// Glims
for (const sp of SPECIES_LIST) {
  const art = GLIM_ART[sp.id];
  if (!art) {
    console.warn(`! no art definition for ${sp.id} (expects hand-made PNGs)`);
    continue;
  }
  write(`glims/${sp.id}.png`, sheet([art.battle(0), art.battle(1)], 2), { group: 'Glims — battle (64x64, 2-frame idle)', name: sp.name, frameW: 64, frameH: 64, frames: 2, cols: 2, anim: [[0, 1]] });
  const frames: Canvas[] = [];
  for (const d of ['down', 'side', 'right', 'up'] as const)
    for (const t of [0, 1] as const) {
      const f = d === 'right' ? art.ow('side', t).flipX() : art.ow(d, t);
      if (f.w !== sp.overworld.size) throw new Error(`${sp.id} overworld frame is ${f.w}px, species says ${sp.overworld.size}`);
      frames.push(f);
    }
  write(`glims/${sp.id}_ow.png`, sheet(frames, 2), { group: 'Glims — overworld (4 directions)', name: sp.name, frameW: sp.overworld.size, frameH: sp.overworld.size, frames: 8, cols: 2, anim: [[0, 1], [2, 3], [4, 5], [6, 7]] });
}

// Characters
for (const [id, spec] of Object.entries(CHARACTERS)) {
  write(`chars/${id}.png`, characterSheet(spec), { group: 'Characters (16x24, 4-direction walk)', name: id, frameW: 16, frameH: 24, frames: 12, cols: 3, anim: [[1, 0, 2, 0], [4, 3, 5, 3], [7, 6, 8, 6], [10, 9, 11, 9]] });
}

// People: detailed battle sprites and dialogue portraits
for (const [id, art] of Object.entries(PEOPLE_ART)) {
  if (!CHARACTERS[id]) throw new Error(`Detailed art for unknown character ${id}`);
  if (art.battle) write(`people/${id}.png`, sheet([art.battle(0), art.battle(1)], 2), { group: 'People — battle (64x64, 2-frame idle)', name: id, frameW: 64, frameH: 64, frames: 2, cols: 2, anim: [[0, 1]] });
  if (art.portrait) write(`portraits/${id}.png`, art.portrait(), { group: 'People — portraits (64x64)', name: id });
}

// Tilesets
for (const [area, ts] of Object.entries(buildTilesets())) {
  write(`tiles/${area}.png`, ts.canvas, { group: 'Tilesets (16x16)', name: area });
  writeFileSync(join(ROOT, `tiles/${area}.json`), JSON.stringify(ts.names, null, 0));
}

// Font
mkdirSync(join(ROOT, 'ui'), { recursive: true });
const font = buildFont('glim');
write('ui/glim.png', font.canvas, { group: 'UI', name: 'pixel font' });
writeFileSync(join(ROOT, 'ui/glim.xml'), font.xml);

// UI
for (const k of ['light', 'dark', 'select', 'paper'] as const) write(`ui/frame_${k}.png`, frame(k), { group: 'UI', name: `frame ${k}` });
write('ui/emotes.png', emotes(), { group: 'UI', name: 'emotes', frameW: 16, frameH: 16, frames: 8, cols: 8 });
write('ui/particles.png', particles(), { group: 'UI', name: 'particles (tinted at runtime)', frameW: 8, frameH: 8, frames: 8, cols: 8 });
write('ui/category.png', categories(), { group: 'UI', name: 'move category: physical, magic, support', frameW: 13, frameH: 11, frames: 3, cols: 3 });
write('ui/daytime.png', daytime(), { group: 'UI', name: 'clock: sunrise, sun, sunset, moon', frameW: 13, frameH: 13, frames: 4, cols: 4 });
write('ui/shadow.png', shadow(), { group: 'UI', name: 'shadow' });
write('ui/lanterns.png', lanterns(), { group: 'UI', name: 'bond lanterns', frameW: 16, frameH: 16, frames: LANTERN_FRAMES, cols: LANTERN_FRAMES });
write('ui/disguise.png', disguises(), { group: 'UI', name: 'hidden-Glim disguises', frameW: 16, frameH: 16, frames: 8, cols: 8 });
const items = itemIcons();
write('ui/items.png', items.canvas, { group: 'Items', name: 'item icons', frameW: 16, frameH: 16, frames: items.order.length, cols: 8 });
writeFileSync(join(ROOT, 'ui/items.json'), JSON.stringify(items.order));
write('ui/map.png', worldMap(), { group: 'UI', name: 'travel map' });
write('ui/mapclouds.png', mapClouds(), { group: 'UI', name: 'travel map: places not found yet' });
write('ui/mapmarks.png', mapMarks(), { group: 'UI', name: 'travel map markers', frameW: 16, frameH: 16, frames: MARK_FRAMES, cols: MARK_FRAMES });
write('ui/builds.png', vigilBuilds(), { group: 'UI', name: 'Vigil structures: whole and cracked', frameW: 16, frameH: 24, frames: 16, cols: VIGIL_COLS, anim: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15]] });
write('ui/icon.png', appIcon(), { group: 'UI', name: 'app icon' });

// Backdrops
write('bg/battle_wickham.png', battleBg('wickham'), { group: 'Backdrops', name: 'battle — Wickham' });
write('bg/battle_mossback.png', battleBg('mossback'), { group: 'Backdrops', name: 'battle — Mossback' });
write('bg/battle_cindermouth.png', battleBg('cindermouth'), { group: 'Backdrops', name: 'battle — Cindermouth' });
write('bg/battle_market.png', battleBg('market'), { group: 'Backdrops', name: 'battle — Drowned Market' });
write('bg/battle_galehook.png', battleBg('galehook'), { group: 'Backdrops', name: 'battle — Galehook' });
write('bg/battle_palefrost.png', battleBg('palefrost'), { group: 'Backdrops', name: 'battle — Palefrost' });
write('bg/battle_tower.png', battleBg('tower'), { group: 'Backdrops', name: 'battle — Inside the lighthouse' });
write('bg/battle_crown.png', battleBg('crown'), { group: 'Backdrops', name: 'battle — The lamp room' });
write('bg/battle_lighthouse.png', battleBg('lighthouse'), { group: 'Backdrops', name: 'battle — Lighthouse' });
write('bg/title.png', titleBg(), { group: 'Backdrops', name: 'title' });
write('bg/title_lit.png', titleBg(true), { group: 'Backdrops', name: 'title, once the light is lit' });

writeFileSync(join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`wrote ${manifest.length} assets to public/assets`);
