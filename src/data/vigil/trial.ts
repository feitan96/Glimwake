/** The Glims of the trial night: a team a player could have after beating Warden Brannoc. */
export const TRIAL_TEAM: Array<{ species: string; level: number; moves: string[] }> = [
  { species: 'wickhound', level: 22, moves: ['flame_lick', 'wick_lash', 'ember_spray', 'cinder'] },
  { species: 'puffkin', level: 20, moves: ['seed_pelt', 'pollen_burst', 'spore_puff', 'mend_pulse'] },
  { species: 'puffkin', level: 19, moves: ['seed_pelt', 'pollen_burst', 'leaf_nick', 'mend_pulse'] },
  { species: 'kitefinch', level: 20, moves: ['gust', 'cyclone', 'peck_dive', 'feather_feint'] },
  { species: 'cocoil', level: 21, moves: ['zap', 'arc_lash', 'static_nip', 'iron_hide'] },
  { species: 'mimicrate', level: 20, moves: ['crate_slam', 'pebble_toss', 'iron_hide', 'rockfall'] },
  { species: 'snailor', level: 20, moves: ['splash_shot', 'brine_slap', 'bubble_veil', 'shelter'] },
];

/** Five more with their usual moves, for the nights with room for twelve. */
export const TRIAL_CROWD = [
  { species: 'rivetoad', level: 19 }, { species: 'teakit', level: 19 }, { species: 'scarfox', level: 19 },
  { species: 'buzzbat', level: 19 }, { species: 'kitefinch', level: 19 },
];
