import type { AbilityData } from './schema';

export const ABILITY_LIST: AbilityData[] = [
  // Starters
  { id: 'kindling', name: 'Kindling', description: 'Ember moves deal 30% more when HP is below a third.' },
  { id: 'undercurrent', name: 'Undercurrent', description: 'Tide moves deal 30% more when HP is below a third.' },
  { id: 'overgrowth', name: 'Overgrowth', description: 'Grove moves deal 30% more when HP is below a third.' },
  // General
  { id: 'echo_sense', name: 'Echo Sense', description: 'Echo reactions this Glim triggers deal 25% more.' },
  { id: 'shell_knot', name: 'Shell Knot', description: 'Takes 25% less damage from strong hits.' },
  { id: 'skittish', name: 'Skittish', description: 'Always escapes from wild battles. Speed +1 when hit.' },
  { id: 'drowsy_spores', name: 'Drowsy Spores', description: 'Physical attackers have a 20% chance to fall asleep.' },
  { id: 'static_coat', name: 'Static Coat', description: 'Physical attackers have a 25% chance to be Dazed.' },
  { id: 'disguise_box', name: 'Packed Tight', description: 'The first hit it takes in battle deals half damage.' },
  { id: 'tailwind_heart', name: 'Updraft', description: 'Gale moves gain +1 priority while HP is full.' },
  { id: 'night_hunter', name: 'Night Hunter', description: 'Speed x1.3 at night.' },
  { id: 'hard_head', name: 'Rivet Skin', description: 'Takes no recoil and resists critical hits.' },
  { id: 'cozy', name: 'Cozy', description: 'Heals 1/16 of max HP at the end of each turn.' },
  // Doubles
  { id: 'bulwark', name: 'Bulwark', description: 'Its partner takes 20% less damage.', doubles: true },
  { id: 'kindred', name: 'Kindred', description: "Partner's moves that share a type with this Glim deal 20% more.", doubles: true },
  { id: 'chorus', name: 'Chorus', description: 'Echo reactions its partner triggers deal 30% more.', doubles: true },
  { id: 'decoy', name: 'Decoy', description: 'On its first turn out, draws foes\' single-target moves.', doubles: true },
  { id: 'warmhearth', name: 'Warmhearth', description: 'Heals its partner 1/12 of max HP at the end of each turn.', doubles: true },
  { id: 'rally', name: 'Rally', description: 'When its partner faints, sharply raises Attack and Magic.', doubles: true },
];

export const ABILITIES: Record<string, AbilityData> = Object.fromEntries(ABILITY_LIST.map((a) => [a.id, a]));
