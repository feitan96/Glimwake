import type { TypeId, ReactionData } from '../data/schema';
import { STRONG_AGAINST, REACTIONS, TYPES } from '../data/types';

export const STRONG = 1.5;
export const RESIST = 0.67;

/** Multiplier for one attacking type against one defending type. */
export function typeMultiplierSingle(attack: TypeId, defend: TypeId): number {
  if (attack === 'plain' || defend === 'plain') return 1;
  // Strength wins over resistance: Frost and Shade are strong against each
  // other, so they hit each other hard (a mutual weakness).
  if (STRONG_AGAINST[attack].includes(defend)) return STRONG;
  // A type resists itself and the types it is strong against.
  if (attack === defend || STRONG_AGAINST[defend].includes(attack)) return RESIST;
  return 1;
}

export function typeMultiplier(attack: TypeId, defenders: readonly TypeId[]): number {
  return defenders.reduce((m, d) => m * typeMultiplierSingle(attack, d), 1);
}

/** "x1.5", "x0.67" */
export const multiplierText = (mult: number): string => `x${Math.round(mult * 100) / 100}`;

/** What an attacking type is strong against, and what resists it. */
export function typesHit(attack: TypeId): { strong: TypeId[]; weak: TypeId[] } {
  const by = (want: string) => TYPES.filter((d) => effectivenessLabel(typeMultiplierSingle(attack, d)) === want);
  return { strong: by('strong'), weak: by('weak') };
}

/** Which attacking types hit a Glim hard, and which it resists. */
export function typesAgainst(defenders: readonly TypeId[]): { strong: TypeId[]; weak: TypeId[] } {
  const by = (want: string) => TYPES.filter((a) => effectivenessLabel(typeMultiplier(a, defenders)) === want);
  return { strong: by('strong'), weak: by('weak') };
}

export function effectivenessLabel(mult: number): 'strong' | 'weak' | 'neutral' {
  if (mult > 1.01) return 'strong';
  if (mult < 0.99) return 'weak';
  return 'neutral';
}

export function findReaction(echo: TypeId, incoming: TypeId): ReactionData | undefined {
  if (echo === incoming) return undefined;
  return REACTIONS.find((r) => (r.pair[0] === echo && r.pair[1] === incoming) || (r.pair[1] === echo && r.pair[0] === incoming));
}
