import { COMPANION_LINES, COMPANION_TIRED, TRUST_LEVELS } from '../data/companion';
import { displayName, maxHp, speciesOf, type GlimInstance } from './glim';

/** Below this share of its HP a Glim is too tired to play. */
const TIRED = 0.3;

/** The Glim that walks behind the player: the first one that can still fight. */
export function companionOf(party: GlimInstance[]): GlimInstance | null {
  return party.find((g) => g.hp > 0) ?? null;
}

export function trustOf(g: Pick<GlimInstance, 'friendship'>): (typeof TRUST_LEVELS)[number] {
  return TRUST_LEVELS.find((t) => g.friendship >= t.from) ?? TRUST_LEVELS[TRUST_LEVELS.length - 1];
}

export function isTired(g: GlimInstance): boolean {
  return g.hp < maxHp(g) * TIRED;
}

/** What it does when the player talks to it. */
export function companionLine(g: GlimInstance): string {
  const line = isTired(g) ? COMPANION_TIRED : COMPANION_LINES[speciesOf(g).overworld.behavior][trustOf(g).trust];
  return line.replace('{glim}', displayName(g));
}
