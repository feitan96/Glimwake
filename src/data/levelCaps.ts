import type { Difficulty } from '../engine/battle';

/** How far Glims can grow until a chapter is finished. */
export interface LevelCap {
  until?: string; // flag that ends this step; the last step has none
  caps: Record<Exclude<Difficulty, 'story'>, number>; // Story has no cap
}

/**
 * In story order. Hard allows no level above the strongest Glim of the chapter's Warden. Normal allows 2,
 * and 1 from Chapter 4 on: by then whole teams arrive at the cap, and 2 levels made those Wardens too easy.
 */
export const LEVEL_CAPS: LevelCap[] = [
  { until: 'chapter1', caps: { normal: 15, hard: 13 } }, // no Warden yet: room for the first evolutions
  { until: 'chapter2', caps: { normal: 25, hard: 23 } }, // Brannoc
  { until: 'chapter3', caps: { normal: 30, hard: 28 } }, // Ysolde
  { until: 'chapter4', caps: { normal: 33, hard: 32 } }, // Kestra
  { until: 'chapter5', caps: { normal: 38, hard: 37 } }, // Edda
  { until: 'chapter6', caps: { normal: 45, hard: 44 } }, // Rowan. After the story only the highest level counts
];
