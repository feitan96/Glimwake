import type { Canvas } from '../canvas';

export type OwDir = 'down' | 'up' | 'side';

/** Art definition for one Glim. Battle: 64x64 facing left. Overworld: square frame of species size; 'side' faces left. */
export interface GlimArt {
  battle(t: 0 | 1): Canvas;
  ow(dir: OwDir, t: 0 | 1): Canvas;
}
