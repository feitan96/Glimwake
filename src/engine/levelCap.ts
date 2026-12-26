import { LEVEL_CAPS } from '../data/levelCaps';
import { MAX_LEVEL, xpForLevel } from './glim';
import type { GameState } from './state';

/** The level at which Glims stop gaining XP for now. MAX_LEVEL when there is no cap. */
export function levelCap(s: Pick<GameState, 'difficulty' | 'flags'>): number {
  if (s.difficulty === 'story') return MAX_LEVEL;
  const step = LEVEL_CAPS.find((c) => !c.until || !s.flags[c.until]);
  return step?.caps[s.difficulty] ?? MAX_LEVEL;
}

/** How full the XP bar is, from 0 to 1. A Glim that cannot grow right now has a full one. */
export function xpProgress(g: { level: number; xp: number }, cap: number): number {
  if (g.level >= cap) return 1;
  const from = xpForLevel(g.level);
  return Math.max(0, Math.min(1, (g.xp - from) / (xpForLevel(g.level + 1) - from)));
}
