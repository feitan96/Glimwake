import type { Canvas } from '../canvas';

/** Detailed art for one person. Battle: 64x64 facing left, feet on the bottom row, for trainers. Portrait: 64x64 head and shoulders, for people who speak under their own name. */
export interface PersonArt {
  battle?(t: 0 | 1): Canvas;
  portrait?(): Canvas;
}
