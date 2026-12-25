// Renders every map with its tileset to PNG (dev tool): tsx scripts/art/mappreview.ts <outdir>
import { buildTilesets } from './tiles';
import { previewSheet } from './preview';
import { Canvas } from './canvas';
import { MAPS } from '../../src/data/maps';
import { buildMap } from '../../src/engine/mapgrid';
const out = process.argv[2];
const ts = buildTilesets();
for (const map of Object.values(MAPS)) {
  const t = ts[map.tileset];
  const b = buildMap(map, t.names, () => false);
  const cv = new Canvas(b.w * 16, b.h * 16);
  const draw = (idx: number, x: number, y: number) => {
    if (idx < 0) return;
    const sx = (idx % 16) * 16, sy = Math.floor(idx / 16) * 16;
    for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 16; xx++) { const v = t.canvas.get(sx + xx, sy + yy); if (v) cv.set(x * 16 + xx, y * 16 + yy, v); }
  };
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; draw(b.ground[i], x, y); draw(b.deco[i], x, y); draw(b.over[i], x, y); }
  previewSheet(`${out}/map_${map.id}.png`, [cv], map.tileset === 'interior' ? 3 : 1, 1);
}
