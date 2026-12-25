import type { TrainerData } from './schema';

// '$rival' resolves to the starter that is strong against the player's choice.
export const TRAINER_LIST: TrainerData[] = [
  {
    id: 'tamsin_1', name: 'Tamsin', title: 'Rival', sprite: 'tamsin', ai: 'trainer', reward: 300, music: 'rival',
    team: [{ species: '$rival', level: 5, moves: ['bump', 'quick_dash'] }],
    intro: ["Hah! Mine's strong against yours. That's called strategy."],
    defeat: ['Wait, what? Okay. OKAY. Best of three hundred.'],
    after: ['Next time I\'m bringing snacks. For morale.'],
  },
  {
    id: 'pip', name: 'Cadet Pip', title: 'Lamp Cadet', sprite: 'pip', ai: 'trainer', reward: 120,
    team: [{ species: 'filamite', level: 4 }, { species: 'scarfox', level: 5 }],
    intro: ["Halt! Cadets must test every new Lamplighter. It's in a rule I made up."],
    defeat: ['You pass! I am writing that down.'],
    after: ['Tip: walk slowly near Glims. Running is loud. I learned that the hard way.'],
  },
  {
    id: 'lyle', name: 'Lyle', title: 'Forager', sprite: 'lyle', ai: 'trainer', reward: 160,
    team: [{ species: 'kitefinch', level: 6 }, { species: 'puffkin', level: 7 }],
    intro: ["You stepped on my mushroom map! It's fine. It's a battle now."],
    defeat: ['My mushrooms and I will recover.'],
    after: ['Puffkin sleep in rings. Sneak up from behind and they never see you coming.'],
  },
  {
    id: 'twins', name: 'Kit & Kay', title: 'Pell Twins', sprite: 'kit', ai: 'trainer', reward: 300, doublesSpecialist: true,
    team: [{ species: 'snailor', level: 8, moves: ['splash_shot', 'salt_mist', 'bubble_veil', 'bump'] }, { species: 'filamite', level: 9, moves: ['zap', 'static_nip', 'charge_up', 'flicker'] }],
    intro: ['KIT: We battle as one!', 'KAY: Tide, then Volt. Watch the Echo!'],
    defeat: ['KIT: Our Surge...', 'KAY: ...was not enough.'],
    after: ['KAY: Set an Echo with one Glim and react with the other. Partners matter!'],
    waitForTwo: ['KIT: We only battle pairs.', 'KAY: Come back with two Glims that can fight!'],
  },
  {
    id: 'jory', name: 'Jory', title: 'Rambler', sprite: 'jory', ai: 'trainer', reward: 140,
    team: [{ species: 'rivetoad', level: 8 }],
    intro: ['Lovely day for a ramble. And a rumble.'],
    defeat: ['Well rambled, friend.'],
    after: ['Sel and I walk this meadow every day. She never notices me first.'],
  },
  {
    id: 'sel', name: 'Sel', title: 'Rambler', sprite: 'sel', ai: 'trainer', reward: 140,
    team: [{ species: 'kitefinch', level: 8 }],
    intro: ['Oh! A Lamplighter! Show me what that lantern does.'],
    defeat: ['Bright! Very bright.'],
    after: ['If Jory and I both spot you, we team up. Fair warning!'],
  },
  {
    id: 'hush_a', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 400, music: 'hush',
    team: [{ species: 'buzzbat', level: 8, moves: ['static_nip', 'gloom_bite', 'flicker', 'zap'] }, { species: 'scarfox', level: 8 }],
    intro: ['Shh. It hurts less this way.'],
    defeat: ['You would rather it hurt?'],
    after: ['We will meet again, Lamplighter.'],
  },
  {
    id: 'hush_b', name: 'Hush Agent', title: 'The Hush', sprite: 'hush2', ai: 'trainer', reward: 400, music: 'hush',
    team: [{ species: 'mimicrate', level: 9, moves: ['crate_slam', 'pebble_toss', 'glare', 'bump'] }, { species: 'puffkin', level: 8, moves: ['spore_puff', 'seed_pelt', 'leech_root', 'pollen_burst'] }],
    intro: ['Let the shrine sleep.'],
    defeat: ['...'],
    after: ['...'],
  },
  {
    id: 'tamsin_ally', name: 'Tamsin', title: 'Rival', sprite: 'tamsin', ai: 'trainer', reward: 0,
    team: [{ species: '$rival', level: 11 }],
    intro: [], defeat: [], after: [],
  },
];

export const TRAINERS: Record<string, TrainerData> = Object.fromEntries(TRAINER_LIST.map((t) => [t.id, t]));

/** Starter that beats each starter (used for Tamsin). */
export const RIVAL_PICK: Record<string, string> = { cindle: 'corkle', corkle: 'pressprig', pressprig: 'cindle' };
