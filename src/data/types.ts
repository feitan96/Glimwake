import type { TypeId, ReactionData } from './schema';
import { RAMPS } from './palette';

export const TYPES: TypeId[] = ['ember', 'tide', 'grove', 'stone', 'volt', 'gale', 'frost', 'shade', 'plain'];

/** attacker → types it hits for 1.5x */
export const STRONG_AGAINST: Record<TypeId, TypeId[]> = {
  ember: ['grove', 'frost'],
  tide: ['ember', 'stone'],
  grove: ['tide', 'stone'],
  stone: ['volt', 'ember'],
  volt: ['tide', 'gale'],
  gale: ['grove', 'shade'],
  frost: ['gale', 'shade'],
  shade: ['volt', 'frost'],
  plain: [],
};

export const TYPE_INFO: Record<TypeId, { name: string; color: string; dark: string; light: string }> = {
  ember: { name: 'Ember', color: RAMPS.red[3], dark: RAMPS.red[1], light: RAMPS.red[4] },
  tide: { name: 'Tide', color: RAMPS.blue[3], dark: RAMPS.blue[1], light: RAMPS.blue[4] },
  grove: { name: 'Grove', color: RAMPS.green[3], dark: RAMPS.green[1], light: RAMPS.green[4] },
  stone: { name: 'Stone', color: RAMPS.brown[3], dark: RAMPS.brown[1], light: RAMPS.brown[4] },
  volt: { name: 'Volt', color: RAMPS.gold[1], dark: RAMPS.gold[0], light: RAMPS.gold[2] },
  gale: { name: 'Gale', color: RAMPS.teal[2], dark: RAMPS.teal[0], light: RAMPS.green[5] },
  frost: { name: 'Frost', color: RAMPS.frost[0], dark: RAMPS.slate[1], light: RAMPS.frost[1] },
  shade: { name: 'Shade', color: RAMPS.purple[2], dark: RAMPS.purple[0], light: RAMPS.purple[4] },
  plain: { name: 'Plain', color: RAMPS.ink[4], dark: RAMPS.ink[2], light: RAMPS.ink[5] },
};

// Echo reactions. Pairs are order-independent.
export const REACTIONS: ReactionData[] = [
  { id: 'surge', name: 'Surge', pair: ['tide', 'volt'], powerMult: 1.5, splash: 0.25,
    description: 'Power x1.5. In doubles, 25% splashes onto the other foe.' },
  { id: 'steam_mist', name: 'Steam Mist', pair: ['ember', 'frost'], mist: 3,
    description: "Mist for 3 turns: the target's side has x0.75 accuracy." },
  { id: 'firewhirl', name: 'Firewhirl', pair: ['ember', 'gale'], spreadAll: true, spreadBonusSingles: 1.3,
    description: 'Hits every foe at full power (+30% if only one).' },
  { id: 'kindle', name: 'Kindle', pair: ['ember', 'grove'], powerMult: 1.2, status: { status: 'burn', chance: 0.6 },
    description: 'Power x1.2 and 60% chance to Burn.' },
  { id: 'rime', name: 'Rime', pair: ['tide', 'frost'], status: { status: 'chill', chance: 1 },
    description: 'The target is Chilled.' },
  { id: 'bloom', name: 'Bloom', pair: ['grove', 'tide'], healSide: 0.12,
    description: "The reactor's side heals 12% of max HP." },
  { id: 'sandblast', name: 'Sandblast', pair: ['stone', 'gale'], powerMult: 1.2, stage: { stat: 'def', amount: -1, who: 'target' },
    description: 'Power x1.2 and lowers the target\'s Defense.' },
  { id: 'blackout', name: 'Blackout', pair: ['shade', 'volt'], status: { status: 'daze', chance: 1 },
    description: 'The target is Dazed.' },
  { id: 'mudslide', name: 'Mudslide', pair: ['stone', 'tide'], stage: { stat: 'spe', amount: -1, who: 'allFoes' },
    description: 'Lowers the Speed of every foe.' },
  { id: 'hollow', name: 'Hollow', pair: ['frost', 'shade'], drainStamina: 4, stage: { stat: 'spi', amount: -1, who: 'target' },
    description: 'Target loses 4 Stamina and Spirit falls.' },
];
