// Dev helper: render canvases upscaled into one PNG for quick visual review.
import { writeFileSync } from 'node:fs';
import { Canvas, col } from './canvas';
import { encodePNG } from './png';

export function previewSheet(path: string, items: Canvas[], scale = 4, cols = 6, bg = col('ink', 2)): void {
  const cw = Math.max(...items.map((c) => c.w));
  const ch = Math.max(...items.map((c) => c.h));
  const rows = Math.ceil(items.length / cols);
  const W = (cw + 2) * cols * scale;
  const H = (ch + 2) * rows * scale;
  const big = new Canvas(W, H);
  big.px.fill(bg);
  items.forEach((c, i) => {
    const ox = ((i % cols) * (cw + 2) + 1) * scale;
    const oy = (Math.floor(i / cols) * (ch + 2) + 1) * scale;
    for (let y = 0; y < c.h; y++)
      for (let x = 0; x < c.w; x++) {
        const p = c.px[y * c.w + x];
        if (!p) continue;
        for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) big.px[(oy + y * scale + sy) * W + ox + x * scale + sx] = p;
      }
  });
  writeFileSync(path, encodePNG(W, H, big.toRGBA()));
}
