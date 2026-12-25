import type { MoveData } from './schema';

type M = Omit<MoveData, 'effects' | 'priority' | 'target'> & Partial<Pick<MoveData, 'effects' | 'priority' | 'target'>>;
const m = (d: M): MoveData => ({ effects: [], priority: 0, target: 'enemy', ...d });

export const MOVE_LIST: MoveData[] = [
  // ── Plain ────────────────────────────────────────────────
  m({ id: 'bump', name: 'Bump', type: 'plain', category: 'physical', power: 40, accuracy: 100, cost: 1, anim: 'strike',
    description: 'A friendly-ish shove.' }),
  m({ id: 'nip', name: 'Nip', type: 'plain', category: 'physical', power: 35, accuracy: 100, cost: 1, anim: 'strike',
    effects: [{ kind: 'highCrit' }], description: 'A quick bite. Lands critical hits more often.' }),
  m({ id: 'quick_dash', name: 'Quick Dash', type: 'plain', category: 'physical', power: 35, accuracy: 100, cost: 2, priority: 1, anim: 'strike',
    description: 'Darts in before the foe can react. Moves first.' }),
  m({ id: 'headbutt', name: 'Headbutt', type: 'plain', category: 'physical', power: 70, accuracy: 90, cost: 3, anim: 'strike',
    effects: [{ kind: 'status', status: 'daze', chance: 0.2 }], description: 'A hard knock. 20% chance to Daze.' }),
  m({ id: 'glare', name: 'Glare', type: 'plain', category: 'status', power: 0, accuracy: 100, cost: 1, anim: 'buff',
    effects: [{ kind: 'stage', stat: 'atk', amount: -1, who: 'target' }], description: "A withering look. Lowers the foe's Attack." }),
  m({ id: 'steady_breath', name: 'Steady Breath', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'buff',
    effects: [{ kind: 'stage', stat: 'def', amount: 1, who: 'self' }, { kind: 'stage', stat: 'spi', amount: 1, who: 'self' }],
    description: 'In through the nose. Raises Defense and Spirit.' }),
  m({ id: 'brace', name: 'Brace', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, priority: 4, target: 'self', anim: 'shield',
    effects: [{ kind: 'protect' }], description: 'Blocks every attack this turn. Fails if used twice in a row.' }),
  m({ id: 'snuggle_up', name: 'Snuggle Up', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'heal',
    effects: [{ kind: 'heal', fraction: 0.35, who: 'self' }], description: 'Curls up somewhere warm. Heals 35% HP.' }),
  // Doubles toolkit (Plain so they never disturb a partner's Echo)
  m({ id: 'shelter', name: 'Shelter', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, priority: 3, target: 'allySide', anim: 'shield', doubles: true,
    effects: [{ kind: 'shelter' }], description: 'Shields your side from multi-target moves this turn.' }),
  m({ id: 'beckon', name: 'Beckon', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, priority: 2, target: 'self', anim: 'buff', doubles: true,
    effects: [{ kind: 'beckon' }], description: "Waves the foes over. Their single-target moves hit this Glim instead." }),
  m({ id: 'pincer', name: 'Pincer', type: 'plain', category: 'physical', power: 45, accuracy: 100, cost: 2, anim: 'strike', doubles: true,
    effects: [{ kind: 'pincer' }], description: 'Double power if your partner also attacks the same foe this turn.' }),
  m({ id: 'cheer', name: 'Cheer', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'ally', anim: 'buff', doubles: true,
    effects: [{ kind: 'stage', stat: 'atk', amount: 1, who: 'ally' }, { kind: 'stage', stat: 'mag', amount: 1, who: 'ally' }],
    description: "Rallies your partner. Raises its Attack and Magic." }),
  m({ id: 'spur', name: 'Spur', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 1, priority: 5, target: 'ally', anim: 'buff', doubles: true,
    effects: [{ kind: 'spur' }], description: "Your partner's move this turn deals 50% more. Moves very first." }),
  m({ id: 'shield_wall', name: 'Shield Wall', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 3, target: 'allySide', anim: 'shield', doubles: true,
    effects: [{ kind: 'stage', stat: 'def', amount: 1, who: 'allySide' }, { kind: 'stage', stat: 'spi', amount: 1, who: 'allySide' }],
    description: 'You and your partner raise Defense and Spirit.' }),
  m({ id: 'echo_call', name: 'Echo Call', type: 'plain', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'buff', doubles: true,
    effects: [{ kind: 'echoCall' }], description: "Sings a memory into the air: leaves an Echo of this Glim's own type." }),

  // ── Ember ────────────────────────────────────────────────
  m({ id: 'cinder', name: 'Cinder', type: 'ember', category: 'magic', power: 40, accuracy: 100, cost: 1, anim: 'projectile',
    effects: [{ kind: 'status', status: 'burn', chance: 0.1 }], description: 'Flicks a hot spark. 10% chance to Burn.' }),
  m({ id: 'flame_lick', name: 'Flame Lick', type: 'ember', category: 'physical', power: 55, accuracy: 100, cost: 2, anim: 'strike',
    effects: [{ kind: 'status', status: 'burn', chance: 0.1 }], description: 'A licking flame. 10% chance to Burn.' }),
  m({ id: 'ember_spray', name: 'Ember Spray', type: 'ember', category: 'magic', power: 50, accuracy: 95, cost: 3, target: 'enemies', anim: 'wave', doubles: true,
    description: 'Sprays sparks over both foes.' }),
  m({ id: 'kiln_breath', name: 'Kiln Breath', type: 'ember', category: 'magic', power: 80, accuracy: 90, cost: 4, anim: 'burst',
    effects: [{ kind: 'status', status: 'burn', chance: 0.3 }], description: 'Breath like an open kiln. 30% chance to Burn.' }),
  m({ id: 'warm_up', name: 'Warm Up', type: 'ember', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'buff',
    effects: [{ kind: 'stage', stat: 'atk', amount: 1, who: 'self' }, { kind: 'stage', stat: 'spe', amount: 1, who: 'self' }],
    description: 'Stretches by the fire. Raises Attack and Speed.' }),
  m({ id: 'hearth_glow', name: 'Hearth Glow', type: 'ember', category: 'status', power: 0, accuracy: 0, cost: 3, target: 'ally', anim: 'heal', doubles: true,
    effects: [{ kind: 'heal', fraction: 0.25, who: 'ally', cure: true }], description: 'Warms your partner: heals 25% and cures its status.' }),
  m({ id: 'wick_lash', name: 'Wick Lash', type: 'ember', category: 'physical', power: 75, accuracy: 95, cost: 4, anim: 'strike',
    effects: [{ kind: 'highCrit' }], description: 'Whips a burning tail. Lands critical hits more often.' }),

  // ── Tide ─────────────────────────────────────────────────
  m({ id: 'splash_shot', name: 'Splash Shot', type: 'tide', category: 'magic', power: 40, accuracy: 100, cost: 1, anim: 'projectile',
    description: 'Spits a neat bead of seawater.' }),
  m({ id: 'brine_slap', name: 'Brine Slap', type: 'tide', category: 'physical', power: 55, accuracy: 100, cost: 2, anim: 'strike',
    description: 'A wet, salty slap.' }),
  m({ id: 'tidal_ring', name: 'Tidal Ring', type: 'tide', category: 'magic', power: 65, accuracy: 100, cost: 4, target: 'all', anim: 'wave', doubles: true,
    description: 'A ring of surf hits everyone else on the field, partner included.' }),
  m({ id: 'undertow', name: 'Undertow', type: 'tide', category: 'physical', power: 70, accuracy: 95, cost: 4, anim: 'wave',
    effects: [{ kind: 'stage', stat: 'spe', amount: -1, who: 'target' }], description: "Drags the foe under. Lowers its Speed." }),
  m({ id: 'salt_mist', name: 'Salt Mist', type: 'tide', category: 'status', power: 0, accuracy: 100, cost: 1, anim: 'buff',
    effects: [{ kind: 'stage', stat: 'acc', amount: -1, who: 'target' }], description: "Stinging spray. Lowers the foe's accuracy." }),
  m({ id: 'bubble_veil', name: 'Bubble Veil', type: 'tide', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'shield',
    effects: [{ kind: 'stage', stat: 'spi', amount: 2, who: 'self' }], description: 'Wraps up in bubbles. Sharply raises Spirit.' }),
  m({ id: 'bottle_rocket', name: 'Bottle Rocket', type: 'tide', category: 'magic', power: 80, accuracy: 90, cost: 4, anim: 'burst',
    description: 'Uncorks a pressurised blast of sea.' }),

  // ── Grove ────────────────────────────────────────────────
  m({ id: 'leaf_nick', name: 'Leaf Nick', type: 'grove', category: 'physical', power: 40, accuracy: 100, cost: 1, anim: 'strike',
    description: 'A papercut from a sharp leaf.' }),
  m({ id: 'seed_pelt', name: 'Seed Pelt', type: 'grove', category: 'magic', power: 45, accuracy: 100, cost: 2, anim: 'projectile',
    description: 'Pelts the foe with hard seeds.' }),
  m({ id: 'thorn_lash', name: 'Thorn Lash', type: 'grove', category: 'physical', power: 70, accuracy: 95, cost: 3, anim: 'strike',
    description: 'A lash of thorny vine.' }),
  m({ id: 'spore_puff', name: 'Spore Puff', type: 'grove', category: 'status', power: 0, accuracy: 75, cost: 3, anim: 'burst',
    effects: [{ kind: 'status', status: 'sleep', chance: 1 }], description: 'A puff of drowsy spores. Puts the foe to Sleep.' }),
  m({ id: 'pollen_burst', name: 'Pollen Burst', type: 'grove', category: 'magic', power: 50, accuracy: 100, cost: 3, target: 'enemies', anim: 'wave', doubles: true,
    effects: [{ kind: 'status', status: 'poison', chance: 0.1 }], description: 'Itchy pollen over both foes. 10% chance to Poison.' }),
  m({ id: 'mend_pulse', name: 'Mend Pulse', type: 'grove', category: 'status', power: 0, accuracy: 0, cost: 3, target: 'ally', anim: 'heal', doubles: true,
    effects: [{ kind: 'heal', fraction: 0.4, who: 'ally' }], description: 'Sends green life to your partner. Heals 40% of its HP.' }),
  m({ id: 'page_cut', name: 'Page Cut', type: 'grove', category: 'magic', power: 75, accuracy: 100, cost: 4, anim: 'projectile',
    effects: [{ kind: 'highCrit' }], description: 'Flings pressed leaves like pages. High critical rate.' }),
  m({ id: 'leech_root', name: 'Leech Root', type: 'grove', category: 'magic', power: 50, accuracy: 100, cost: 3, anim: 'heal',
    effects: [{ kind: 'drain', fraction: 0.5 }], description: 'Roots sip the foe. Heals half the damage dealt.' }),

  // ── Stone ────────────────────────────────────────────────
  m({ id: 'pebble_toss', name: 'Pebble Toss', type: 'stone', category: 'physical', power: 40, accuracy: 100, cost: 1, anim: 'projectile',
    description: 'Tosses a pocketful of pebbles.' }),
  m({ id: 'rivet_ram', name: 'Rivet Ram', type: 'stone', category: 'physical', power: 70, accuracy: 95, cost: 3, anim: 'strike',
    description: 'Charges with rivets first.' }),
  m({ id: 'rockfall', name: 'Rockfall', type: 'stone', category: 'physical', power: 60, accuracy: 90, cost: 4, target: 'enemies', anim: 'burst', doubles: true,
    effects: [{ kind: 'stage', stat: 'spe', amount: -1, who: 'target', chance: 0.3 }], description: 'Rocks rain on both foes. 30% chance to lower Speed.' }),
  m({ id: 'iron_hide', name: 'Iron Hide', type: 'stone', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'shield',
    effects: [{ kind: 'stage', stat: 'def', amount: 2, who: 'self' }], description: 'Hardens like cooled iron. Sharply raises Defense.' }),
  m({ id: 'quake', name: 'Quake', type: 'stone', category: 'physical', power: 85, accuracy: 100, cost: 5, target: 'all', anim: 'burst', doubles: true,
    description: 'Shakes the ground under everyone else, partner included.' }),
  m({ id: 'crate_slam', name: 'Crate Slam', type: 'stone', category: 'physical', power: 55, accuracy: 100, cost: 2, anim: 'strike',
    description: 'Slams its whole crate down.' }),

  // ── Volt ─────────────────────────────────────────────────
  m({ id: 'zap', name: 'Zap', type: 'volt', category: 'magic', power: 40, accuracy: 100, cost: 1, anim: 'projectile',
    effects: [{ kind: 'status', status: 'daze', chance: 0.1 }], description: 'A small shock. 10% chance to Daze.' }),
  m({ id: 'static_nip', name: 'Static Nip', type: 'volt', category: 'physical', power: 50, accuracy: 100, cost: 2, anim: 'strike',
    effects: [{ kind: 'status', status: 'daze', chance: 0.2 }], description: 'A crackling bite. 20% chance to Daze.' }),
  m({ id: 'arc_lash', name: 'Arc Lash', type: 'volt', category: 'magic', power: 75, accuracy: 95, cost: 4, anim: 'burst',
    description: 'An arc of lightning leaps between them.' }),
  m({ id: 'charge_up', name: 'Charge Up', type: 'volt', category: 'status', power: 0, accuracy: 0, cost: 2, target: 'self', anim: 'buff',
    effects: [{ kind: 'stage', stat: 'mag', amount: 2, who: 'self' }], description: 'Builds a charge. Sharply raises Magic.' }),
  m({ id: 'flicker', name: 'Flicker', type: 'volt', category: 'status', power: 0, accuracy: 100, cost: 1, anim: 'buff',
    effects: [{ kind: 'stage', stat: 'acc', amount: -1, who: 'target' }], description: "Strobes its light. Lowers the foe's accuracy." }),
  m({ id: 'bell_toll', name: 'Bell Toll', type: 'volt', category: 'magic', power: 60, accuracy: 100, cost: 3, target: 'enemies', anim: 'wave', doubles: true,
    effects: [{ kind: 'status', status: 'daze', chance: 0.1 }], description: 'A ringing shock wave over both foes. 10% Daze.' }),

  // ── Gale ─────────────────────────────────────────────────
  m({ id: 'gust', name: 'Gust', type: 'gale', category: 'magic', power: 40, accuracy: 100, cost: 1, anim: 'wave',
    description: 'A sharp puff of wind.' }),
  m({ id: 'peck_dive', name: 'Peck Dive', type: 'gale', category: 'physical', power: 55, accuracy: 100, cost: 2, anim: 'strike',
    description: 'Dives beak-first.' }),
  m({ id: 'feather_feint', name: 'Feather Feint', type: 'gale', category: 'physical', power: 35, accuracy: 100, cost: 2, priority: 1, anim: 'strike',
    description: 'A quick feint on the breeze. Moves first.' }),
  m({ id: 'cyclone', name: 'Cyclone', type: 'gale', category: 'magic', power: 55, accuracy: 95, cost: 3, target: 'enemies', anim: 'wave', doubles: true,
    description: 'A small cyclone sweeps both foes.' }),
  m({ id: 'gust_lane', name: 'Gust Lane', type: 'gale', category: 'status', power: 0, accuracy: 0, cost: 3, target: 'allySide', anim: 'buff', doubles: true,
    effects: [{ kind: 'gustLane', turns: 3 }], description: "A tailwind for your side: Speed x1.5 for 3 turns." }),
  m({ id: 'kite_string', name: 'Kite String', type: 'gale', category: 'magic', power: 70, accuracy: 100, cost: 3, anim: 'projectile',
    description: 'A ribbon of wind cuts like taut string.' }),

  // ── Shade ────────────────────────────────────────────────
  m({ id: 'gloom_bite', name: 'Gloom Bite', type: 'shade', category: 'physical', power: 55, accuracy: 100, cost: 2, anim: 'strike',
    effects: [{ kind: 'status', status: 'daze', chance: 0.1 }], description: 'Bites from the shadows. 10% chance to Daze.' }),
  m({ id: 'hex_whisper', name: 'Hex Whisper', type: 'shade', category: 'status', power: 0, accuracy: 85, cost: 2, anim: 'buff',
    effects: [{ kind: 'status', status: 'daze', chance: 1 }], description: 'Whispers a forgotten name. Dazes the foe.' }),
  m({ id: 'night_peal', name: 'Night Peal', type: 'shade', category: 'magic', power: 65, accuracy: 100, cost: 3, anim: 'wave',
    description: 'A bell no one else can hear.' }),

  // ── Frost ────────────────────────────────────────────────
  m({ id: 'frost_nip', name: 'Frost Nip', type: 'frost', category: 'magic', power: 40, accuracy: 100, cost: 1, anim: 'projectile',
    effects: [{ kind: 'status', status: 'chill', chance: 0.1 }], description: 'A cold pinch. 10% chance to Chill.' }),
];

export const MOVES: Record<string, MoveData> = Object.fromEntries(MOVE_LIST.map((mv) => [mv.id, mv]));

export const REST_INFO = {
  name: 'Rest',
  description: 'Catch your breath. Restores half of max Stamina.',
};
