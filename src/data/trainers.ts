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
    id: 'twins', name: 'Kit & Kay', title: 'Pell Twins', sprite: 'kit', partner: 'kay', ai: 'trainer', reward: 300, doublesSpecialist: true,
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

  // ── The Cinder Depths ────────────────────────────────────
  {
    id: 'dell', name: 'Dell', title: 'Miner', sprite: 'dell', ai: 'trainer', reward: 240,
    team: [{ species: 'rivetoad', level: 14 }, { species: 'mimicrate', level: 15 }],
    intro: ['Mind your head, mind your feet, mind my Glims.'],
    defeat: ['I minded the wrong thing.'],
    after: ['Not every crate in the foundry is a crate. I sat on one once.'],
  },
  {
    id: 'torv', name: 'Torv', title: 'Smith', sprite: 'torv', ai: 'trainer', reward: 260,
    team: [{ species: 'cocoil', level: 14 }, { species: 'bellowtoad', level: 16 }],
    intro: ['I test everything I make. Today I test you.'],
    defeat: ['No cracks. Well made, Lamplighter.'],
    after: ['The metal down here is cooler every week. A smith feels it in the elbows.'],
  },
  {
    id: 'vera', name: 'Vera', title: 'Prospector', sprite: 'vera', ai: 'trainer', reward: 260,
    team: [{ species: 'buzzbat', level: 15 }, { species: 'kitefinch', level: 15 }, { species: 'teakit', level: 15 }],
    intro: ["I'm looking for gold. You'll do for now."],
    defeat: ['All that glitters beat me.'],
    after: ['There is an old lava tube to the south, all cooled off. Things roll down there and stay.'],
  },
  {
    id: 'isolde', name: 'Isolde', title: 'Vent Scholar', sprite: 'isolde', ai: 'trainer', reward: 280,
    team: [{ species: 'teakit', level: 16 }, { species: 'mimicrate', level: 16 }, { species: 'teakit', level: 16 }],
    intro: ['Shh, I am counting steam. ...Lost count. This is your fault.'],
    defeat: ['Fascinating. I will write that down as a draw.'],
    after: ['Teakit gather by the warm vents in the morning. I bring biscuits. For science.'],
  },
  {
    id: 'haul_crew', name: 'Bo & Tansy', title: 'Haul Crew', sprite: 'bo', partner: 'tansy', ai: 'trainer', reward: 420, doublesSpecialist: true,
    team: [{ species: 'snailor', level: 16, moves: ['splash_shot', 'brine_slap', 'bubble_veil', 'shelter'] }, { species: 'bellowtoad', level: 18, moves: ['rivet_ram', 'rockfall', 'slag_spit', 'iron_hide'] }],
    intro: ['BO: Nobody hauls alone down here!', 'TANSY: Two against two. Fair and heavy.'],
    defeat: ['BO: Dropped it.', 'TANSY: On my foot.'],
    after: ['BO: The foundry is all yours. Watch the crates. Some of them watch back.'],
    waitForTwo: ['BO: This is a two-person job.', 'TANSY: Come back with two Glims that can fight!'],
  },

  // ── Act 2: Embers ────────────────────────────────────────
  {
    id: 'hush_c', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 600, music: 'hush',
    team: [{ species: 'buzzbat', level: 19 }, { species: 'mimicrate', level: 19 }, { species: 'scarfox', level: 20, moves: ['gloom_bite', 'nip', 'headbutt', 'quick_dash'] }],
    intro: ['You would keep them cold, and grieving? Then we must insist.'],
    defeat: ['You fight so hard to keep something that hurts.'],
    after: ['...'],
  },
  {
    id: 'tamsin_2', name: 'Tamsin', title: 'Rival', sprite: 'tamsin', ai: 'trainer', reward: 700, music: 'rival',
    team: [{ species: 'kitefinch', level: 17 }, { species: 'scarfox', level: 17 }, { species: '$rival', level: 19 }],
    intro: ['This one counts! ...They all count. But THIS one!'],
    defeat: ['Okay. That was two out of three hundred.'],
    after: ['Go. I need to shout at the sea for a bit.'],
  },
  {
    id: 'brannoc', name: 'Warden Brannoc', title: 'Warden of Cindermouth', sprite: 'brannoc', ai: 'warden', reward: 1500, music: 'warden', doublesSpecialist: true,
    team: [
      { species: 'samovarr', level: 19, moves: ['ember_spray', 'kettle_shriek', 'high_tea', 'cinder'] },
      { species: 'buzzbat', level: 19, moves: ['bell_toll', 'arc_lash', 'gloom_bite', 'static_nip'] },
      { species: 'bellowtoad', level: 19, moves: ['bellows_blast', 'iron_hide', 'slag_spit', 'pebble_toss'] },
      { species: 'cocoil', level: 23, moves: ['bell_toll', 'arc_lash', 'static_nip', 'iron_hide'] },
    ],
    intro: ['Wardens do not argue with words. Show me what is worth keeping.'],
    defeat: ['Hah! ...Hot enough. Hot enough.'],
    after: ['The forge is loud again. Good.'],
    waitForTwo: ['One Glim? A forge takes two: one for the fire, one for the bellows. Come back with a pair that can fight.'],
  },

  // ── The Sunken Streets ───────────────────────────────────
  {
    id: 'clem', name: 'Clem', title: 'Tourist', sprite: 'clem', ai: 'trainer', reward: 340,
    team: [{ species: 'teakit', level: 24 }, { species: 'kitefinch', level: 25 }, { species: 'snailor', level: 25 }],
    intro: ["Excuse me, is this the way to the beach? No? Then I'll have a battle, please."],
    defeat: ['Marvelous. I shall put it in my letter.'],
    after: ['My guidebook says this street has three excellent cafes. My guidebook is quite old.'],
  },
  {
    id: 'sedge', name: 'Sedge', title: 'Reed Cutter', sprite: 'sedge', ai: 'trainer', reward: 340,
    team: [{ species: 'scarfox', level: 23 }, { species: 'snailor', level: 22 }, { species: 'bellowtoad', level: 25 }],
    intro: ['You came through my reeds. Nobody comes through my reeds without a bit of a fuss.'],
    defeat: ['Fuss over. You may pass.'],
    after: ['The ripples out there are not all ripples. Walk around the ones that look at you.'],
  },
  {
    id: 'odo', name: 'Odo', title: 'Salvager', sprite: 'odo', ai: 'trainer', reward: 360,
    team: [{ species: 'mimicrate', level: 24 }, { species: 'cocoil', level: 25 }, { species: 'buzzbat', level: 25 }],
    intro: ["Finders keepers is the law down here. Let's see who finds what."],
    defeat: ['Found: one good beating. Not keeping it.'],
    after: ['This hall sold everything once. Now the crates have legs, and they do not take coins.'],
  },
  {
    id: 'perla', name: 'Perla', title: 'Wreck Diver', sprite: 'perla', ai: 'trainer', reward: 380,
    team: [{ species: 'snailor', level: 24 }, { species: 'lampret', level: 25 }, { species: 'shroudsail', level: 26 }],
    intro: ['Mind the deep bits. Mind me, too.'],
    defeat: ['Out of breath. That never happens to me.'],
    after: ['Something in a hood walks the wreck from dusk. It runs if you look at it. So look at your boots.'],
  },
  {
    id: 'lamp_patrol', name: 'Ines & Tull', title: 'Lamp Patrol', sprite: 'ines', partner: 'tull', ai: 'trainer', reward: 560, doublesSpecialist: true,
    team: [
      { species: 'conchord', level: 26, moves: ['splash_shot', 'brine_slap', 'shelter', 'sea_shanty'] },
      { species: 'lampret', level: 26, moves: ['static_nip', 'zap', 'flicker', 'charge_up'] },
      { species: 'shroudsail', level: 25 },
    ],
    intro: ['INES: Halt! Who goes there?', 'TULL: You always say that. Just battle them.'],
    defeat: ['INES: They may go there.', 'TULL: They were already going there.'],
    after: ['INES: Tide, then Volt. The whole ship lights up. It is worth losing just to see it.'],
    waitForTwo: ['INES: Halt! Patrols go in twos.', 'TULL: Come back with two Glims that can fight.'],
  },

  // ── Act 3 ────────────────────────────────────────────────
  {
    id: 'hush_d', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 800, music: 'hush',
    team: [{ species: 'buzzbat', level: 25 }, { species: 'shroudsail', level: 27 }, { species: 'cargolem', level: 27 }],
    intro: ['They came to us, Lamplighter. Nobody was dragged. Please step aside.'],
    defeat: ['You are loud. So is the sea. She has to listen to both of you now.'],
    after: ['...'],
  },
  {
    id: 'ysolde', name: 'Warden Ysolde', title: 'Warden of the Drowned Market', sprite: 'ysolde', ai: 'warden', reward: 2400, music: 'warden', doublesSpecialist: true,
    team: [
      { species: 'lampret', level: 26, moves: ['zap', 'static_nip', 'splash_shot', 'brine_slap'] },
      { species: 'conchord', level: 25, moves: ['splash_shot', 'brine_slap', 'beckon', 'shelter'] },
      { species: 'porchmoth', level: 27, moves: ['moth_dust', 'gust', 'zap', 'charge_up'] },
      { species: 'samovarr', level: 28, moves: ['kettle_shriek', 'ember_spray', 'high_tea', 'cinder'] },
    ],
    intro: ['Two against two, no refunds. Shall we?'],
    defeat: ['Oh, well struck. I would not have sold you that one at any price.'],
    after: ['A pleasure doing business.'],
    waitForTwo: ['I only deal in pairs, love. Come back with two Glims that can fight.'],
  },

  // ── The Galehook Cliffs ──────────────────────────────────
  {
    id: 'ansel', name: 'Ansel', title: 'Birdwatcher', sprite: 'ansel', ai: 'trainer', reward: 480,
    team: [{ species: 'kitefinch', level: 29 }, { species: 'buzzbat', level: 29 }, { species: 'gustrel', level: 30 }, { species: 'porchmoth', level: 31 }],
    intro: ["Shh! Don't move. There's a very rare one right... oh. It was you. Well, now you have to battle me."],
    defeat: ['Note to self: do not startle this one.'],
    after: ["Kitefinches change when they grow up in this wind. I've seen it. I dropped my sandwich."],
  },
  {
    id: 'petra', name: 'Petra', title: 'Climber', sprite: 'petra', ai: 'trainer', reward: 480,
    team: [{ species: 'cargolem', level: 31 }, { species: 'scarfox', level: 30 }, { species: 'gustrel', level: 30 }, { species: 'bellowtoad', level: 32 }],
    intro: ['Everybody here floats about on the wind. I go up with my hands. Let me show you what hands can do.'],
    defeat: ['Good grip. You would do well on the north face.'],
    after: ['That little island east of here? I climbed to it once. Took nine hours. The wind does it in two seconds.'],
  },
  {
    id: 'cosmo', name: 'Cosmo', title: 'Balloonist', sprite: 'cosmo', ai: 'trainer', reward: 500,
    team: [
      { species: 'kitefinch', level: 30 },
      { species: 'samovarr', level: 32, moves: ['kiln_breath', 'kettle_shriek', 'ember_spray', 'hearth_glow'] },
      { species: 'porchmoth', level: 32, moves: ['moth_dust', 'arc_lash', 'kite_string', 'charge_up'] },
      { species: 'bellwether', level: 32 },
      { species: 'gustrel', level: 32, moves: ['thunder_talon', 'storm_stoop', 'kite_string', 'peck_dive'] },
    ],
    intro: ['I came here by balloon. The balloon went on without me. A battle would cheer me up enormously.'],
    defeat: ['Deflated! Again!'],
    after: ['If you see a big striped balloon, tell it I am not angry. Tell it dinner is at six.'],
  },
  {
    id: 'rope_team', name: 'Otis & Faye', title: 'Rope Team', sprite: 'otis', partner: 'faye', ai: 'trainer', reward: 720, doublesSpecialist: true,
    team: [
      { species: 'gustrel', level: 31, moves: ['gust_lane', 'peck_dive', 'thunder_talon', 'feather_feint'] },
      { species: 'foundrake', level: 31 },
      { species: 'bellwether', level: 31 },
      { species: 'cargolem', level: 31 },
    ],
    intro: ['OTIS: Nobody crosses the gully without a partner. Safety first!', 'FAYE: He means hello.'],
    defeat: ['OTIS: Well tied together.', 'FAYE: He means well done.'],
    after: ['OTIS: Let the wind pick your side of the gully first. Then find the vane and change its mind.'],
    waitForTwo: ['OTIS: Alone? On a cliff? Certainly not.', 'FAYE: Bring two Glims that can fight.'],
  },
  {
    id: 'nettie', name: 'Nettie', title: 'Cloud Shepherd', sprite: 'nettie', ai: 'trainer', reward: 540,
    team: [
      { species: 'scarfox', level: 30 },
      { species: 'yarnulf', level: 32, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'belfright', level: 32, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'bell_toll'] },
      { species: 'hollowstag', level: 32, moves: ['dusk_charge', 'thorn_lash', 'gloom_bite', 'quick_dash'] },
      { species: 'bellwether', level: 32, moves: ['weather_chime', 'cyclone', 'bell_toll', 'snuggle_up'] },
    ],
    intro: ['Keep your voice down, the flock is asleep. We can battle, though. They like a bit of noise that means something.'],
    defeat: ['Softly done. Not one of them woke up.'],
    after: ['They sleep facing the bell, all of them, even when it is quiet. On bad days I find that a comfort.'],
  },

  // ── The Snowfields ───────────────────────────────────────
  {
    id: 'henrik', name: 'Henrik', title: 'Birdwatcher', sprite: 'henrik', ai: 'trainer', reward: 560,
    team: [
      { species: 'driftlop', level: 36, moves: ['drift_ride', 'kite_string', 'globe_shake', 'snow_pounce'] },
      { species: 'hollowstag', level: 36, moves: ['dusk_charge', 'thorn_lash', 'quick_dash', 'gloom_bite'] },
      { species: 'verdantome', level: 36, moves: ['page_cut', 'last_chapter', 'thorn_lash', 'gust'] },
      { species: 'gustrel', level: 37, moves: ['storm_stoop', 'thunder_talon', 'kite_string', 'peck_dive'] },
    ],
    intro: ['You can see me? Nobody has seen me since Tuesday. Somebody hung a tag on me and watered me.'],
    defeat: ['Back to being a bush, then.'],
    after: ["There's a bush in town with my name on it. We've met. We get along."],
  },
  {
    id: 'ivar', name: 'Ivar', title: 'Ice Fisher', sprite: 'ivar', ai: 'trainer', reward: 560,
    team: [
      { species: 'yarnulf', level: 36, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'lampret', level: 36, moves: ['arc_lash', 'undertow', 'bottle_rocket', 'static_nip'] },
      { species: 'driftlop', level: 36, moves: ['drift_ride', 'kite_string', 'snow_pounce', 'globe_shake'] },
      { species: 'aurorabbit', level: 36, moves: ['northern_ribbon', 'drift_ride', 'kite_string', 'globe_shake'] },
      { species: 'cargolem', level: 37, moves: ['cargo_drop', 'undertow', 'rockfall', 'brine_slap'] },
    ],
    intro: ['Shh. I have been waiting for one fish since October. We can battle quietly.'],
    defeat: ['That was not quiet at all. Worth it.'],
    after: ['On the ice, look for the stone that stops you, not the shore you want. Works for fishing too. Somehow.'],
  },
  {
    id: 'firewood_crew', name: 'Nils & Maja', title: 'Firewood Crew', sprite: 'nils', partner: 'maja', ai: 'trainer', reward: 820, doublesSpecialist: true,
    team: [
      { species: 'samovarr', level: 36, moves: ['ember_spray', 'kettle_shriek', 'high_tea', 'kiln_breath'] },
      { species: 'driftlop', level: 36, moves: ['gust_lane', 'cyclone', 'drift_ride', 'kite_string'] },
      { species: 'yarnulf', level: 37 },
      { species: 'foundrake', level: 37 },
    ],
    intro: ['NILS: We came out for firewood. We have the firewood!', "MAJA: It's the 'home' part we lost. A battle might shake it loose."],
    defeat: ['NILS: Wait. Blue door! Our house has a blue door!', 'MAJA: It DOES!'],
    after: ["NILS: Blue door. Behind the inn. I've written it on my hat, in case."],
    waitForTwo: ['NILS: There are two of us.', 'MAJA: So you need two Glims that can fight. I wrote that rule down.'],
  },
  {
    id: 'saga', name: 'Saga', title: 'Sled Racer', sprite: 'saga', ai: 'trainer', reward: 600,
    team: [
      { species: 'gustrel', level: 37, moves: ['storm_stoop', 'thunder_talon', 'kite_string', 'peck_dive'] },
      { species: 'wickhound', level: 37, moves: ['wick_lash', 'headbutt', 'flame_lick', 'kiln_breath'] },
      { species: 'belfright', level: 36, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'driftlop', level: 37, moves: ['drift_ride', 'kite_string', 'snow_pounce', 'globe_shake'] },
      { species: 'yarnulf', level: 37, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
    ],
    intro: ["You crossed the lake? How many slides? Never mind, I did it in fewer. Let's go!"],
    defeat: ['Okay. OKAY. You were fast.'],
    after: ["There's a way round the lake, in the woods to the west. It's for people who don't like fun."],
  },
  {
    id: 'astrid', name: 'Astrid', title: 'Sky Painter', sprite: 'astrid', ai: 'trainer', reward: 640,
    team: [
      { species: 'porchmoth', level: 37, moves: ['kite_string', 'arc_lash', 'moth_dust', 'charge_up'] },
      { species: 'belfright', level: 37, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'samovarr', level: 36, moves: ['kiln_breath', 'kettle_shriek', 'ember_spray', 'hearth_glow'] },
      { species: 'gustrel', level: 37, moves: ['storm_stoop', 'thunder_talon', 'kite_string', 'peck_dive'] },
      { species: 'aurorabbit', level: 37, moves: ['northern_ribbon', 'kite_string', 'drift_ride', 'snow_pounce'] },
    ],
    intro: ['The northern lights never hold still for a portrait. Mine does, if you battle it first. Do you mind?'],
    defeat: ['Oh, that last pose was perfect. Nobody move. You moved.'],
    after: ['Driftlop go up into the sky when they are ready. It only happens here. I have eleven paintings of the wrong moment.'],
  },

  // ── The Sea Road ─────────────────────────────────────────
  {
    id: 'sten', name: 'Sten', title: 'Ice Pilot', sprite: 'sten', ai: 'trainer', reward: 720,
    team: [
      { species: 'cargolem', level: 40, moves: ['cargo_drop', 'undertow', 'rockfall', 'brine_slap'] },
      { species: 'driftlop', level: 39, moves: ['drift_ride', 'kite_string', 'snow_pounce', 'globe_shake'] },
      { species: 'lampret', level: 40, moves: ['arc_lash', 'undertow', 'bottle_rocket', 'static_nip'] },
      { species: 'yarnulf', level: 40, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
    ],
    intro: ['Stop there! I test the ice. I test everything that walks on it, too. Hup!'],
    defeat: ['You hold. Good. So does the ice.'],
    after: ['By day I sit on this rock and wait for it to freeze again. It is a very quiet job. I like the hours.'],
  },
  {
    id: 'liv', name: 'Liv', title: 'Star Counter', sprite: 'liv', ai: 'trainer', reward: 740,
    team: [
      { species: 'porchmoth', level: 41, moves: ['kite_string', 'arc_lash', 'moth_dust', 'charge_up'] },
      { species: 'belfright', level: 40, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'aurorabbit', level: 40, moves: ['northern_ribbon', 'kite_string', 'drift_ride', 'snow_pounce'] },
      { species: 'gustrel', level: 40, moves: ['storm_stoop', 'thunder_talon', 'kite_string', 'peck_dive'] },
    ],
    intro: ['Four thousand and eleven, four thousand and... oh, you made me look down! Now you have to battle me.'],
    defeat: ['One, two, three...'],
    after: ["You can only see them all from here, because the lighthouse is dark. I'd still trade. You could see people with a light like that."],
  },
  {
    id: 'lamp_walkers', name: 'Marit & Jonas', title: 'Lamp Walkers', sprite: 'marit', partner: 'jonas', ai: 'trainer', reward: 980, doublesSpecialist: true,
    team: [
      { species: 'samovarr', level: 41, moves: ['ember_spray', 'kettle_shriek', 'high_tea', 'kiln_breath'] },
      { species: 'conchord', level: 41, moves: ['tidal_ring', 'undertow', 'sea_shanty', 'brine_slap'] },
      { species: 'belfright', level: 41, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'bellwether', level: 42, moves: ['gust_lane', 'weather_chime', 'cyclone', 'headbutt'] },
      { species: 'yarnulf', level: 41, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'toadstoic', level: 41, moves: ['spore_puff', 'night_peal', 'page_cut', 'mend_pulse'] },
    ],
    intro: ['MARIT: Sixty-one winters we have walked out here, and nobody ever came the other way!', 'JONAS: She means hello.'],
    defeat: ['MARIT: Well! That warmed my feet.', 'JONAS: Mine too, dear.'],
    after: ["MARIT: The lamp is dark, so we bring our own. That's all there is to it."],
    waitForTwo: ['MARIT: One Glim against the two of us? You will catch cold.', 'JONAS: Bring two that can fight.'],
  },
  {
    id: 'olaug', name: 'Olaug', title: 'Lighthouse Expert', sprite: 'olaug', ai: 'trainer', reward: 760,
    team: [
      { species: 'hollowstag', level: 41, moves: ['dusk_charge', 'thorn_lash', 'quick_dash', 'gloom_bite'] },
      { species: 'foundrake', level: 42, moves: ['ladle_pour', 'rockfall', 'bellows_blast', 'rivet_ram'] },
      { species: 'moorwhal', level: 41, moves: ['homecoming', 'anchor_drop', 'tidal_ring', 'undertow'] },
      { species: 'verdantome', level: 42, moves: ['page_cut', 'last_chapter', 'thorn_lash', 'gust_lane'] },
      { species: 'hearthorn', level: 41, moves: ['mantel_crash', 'kiln_breath', 'wick_lash', 'quake'] },
    ],
    intro: ['I have visited every lighthouse on the Isles! It took me forty years. There is one. I am in no hurry to finish.'],
    defeat: ['I shall write that down under "Weather".'],
    after: ['A hundred and ninety-six steps. Three keepers, and then a fourth that nobody will talk about. And now there is a light on the first landing!'],
  },
  {
    id: 'frode', name: 'Frode', title: 'Wreck Diver', sprite: 'frode', ai: 'trainer', reward: 800,
    team: [
      { species: 'shroudsail', level: 41, moves: ['night_peal', 'tidal_ring', 'bottle_rocket', 'hex_whisper'] },
      { species: 'lampret', level: 42, moves: ['arc_lash', 'undertow', 'bottle_rocket', 'static_nip'] },
      { species: 'cargolem', level: 41, moves: ['cargo_drop', 'undertow', 'rockfall', 'brine_slap'] },
      { species: 'yarnulf', level: 41, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'moorwhal', level: 41, moves: ['homecoming', 'anchor_drop', 'tidal_ring', 'undertow'] },
      { species: 'figurehaunt', level: 42, moves: ['long_lament', 'night_peal', 'tidal_ring', 'bottle_rocket'] },
    ],
    intro: ['I dive for wrecks. Tonight the wreck is on top of the water, so I have a free evening. Battle?'],
    defeat: ['Down I go. As usual.'],
    after: ['That boat brought supplies for two. The last crate was full of children\'s books. I put it back where I found it.'],
  },

  // ── The Unlit Lighthouse ─────────────────────────────────
  {
    id: 'hush_i', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 1200, music: 'hush',
    team: [
      { species: 'belfright', level: 44, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'samovarr', level: 43, moves: ['ember_spray', 'kettle_shriek', 'high_tea', 'kiln_breath'] },
      { species: 'yarnulf', level: 44, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'shroudsail', level: 45, moves: ['night_peal', 'tidal_ring', 'bottle_rocket', 'hex_whisper'] },
      { species: 'foundrake', level: 43, moves: ['ladle_pour', 'rockfall', 'bellows_blast', 'rivet_ram'] },
    ],
    intro: ['We had a kitchen like this. There were five of us at the table, and then there were four. I asked him to take the table.'],
    defeat: ['There was a green jug. I had forgotten the green jug.'],
    after: ['...'],
  },
  {
    id: 'hush_j', name: 'Hush Agent', title: 'The Hush', sprite: 'hush2', ai: 'trainer', reward: 1200, music: 'hush',
    team: [
      { species: 'figurehaunt', level: 44, moves: ['long_lament', 'night_peal', 'tidal_ring', 'bottle_rocket'] },
      { species: 'aurorabbit', level: 44, moves: ['northern_ribbon', 'kite_string', 'drift_ride', 'snow_pounce'] },
      { species: 'conchord', level: 44, moves: ['tidal_ring', 'undertow', 'sea_shanty', 'brine_slap'] },
      { species: 'hollowstag', level: 45, moves: ['dusk_charge', 'thorn_lash', 'quick_dash', 'gloom_bite'] },
      { species: 'foundrake', level: 43, moves: ['ladle_pour', 'rockfall', 'bellows_blast', 'rivet_ram'] },
    ],
    intro: ['I sat beside a bed for a whole winter. I do not know whose. I only know that I would do it again, and I cannot say why.'],
    defeat: ['She had cold hands. She always had such cold hands.'],
    after: ['...'],
  },
  {
    id: 'hush_k', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 1300, music: 'hush',
    team: [
      { species: 'belfright', level: 41, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'moorwhal', level: 40, moves: ['homecoming', 'anchor_drop', 'tidal_ring', 'undertow'] },
      { species: 'foundrake', level: 41, moves: ['ladle_pour', 'rockfall', 'bellows_blast', 'rivet_ram'] },
    ],
    intro: ['You have lit them all again. Do you know how long it took us to get used to the dark?'],
    defeat: ['It is so bright. I can see how old my hands are.'],
    after: ['...'],
  },
  {
    id: 'hush_l', name: 'Hush Agent', title: 'The Hush', sprite: 'hush2', ai: 'trainer', reward: 1300, music: 'hush',
    team: [
      { species: 'shroudsail', level: 40, moves: ['night_peal', 'tidal_ring', 'bottle_rocket', 'hex_whisper'] },
      { species: 'yarnulf', level: 40, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'verdantome', level: 41, moves: ['page_cut', 'last_chapter', 'thorn_lash', 'gust_lane'] },
    ],
    intro: ['...Gently.'],
    defeat: ['...'],
    after: ['...'],
  },

  {
    id: 'orlo', name: 'Keeper Orlo', title: 'Keeper of the Unlit Lighthouse', sprite: 'orlo', ai: 'warden', reward: 6000, music: 'last_battle',
    lamps: { count: 5, every: 2, loss: 0.12, says: { out: 'One for the boats. You will not need it.', back: 'You lit it again. How did you do that?' } },
    team: [
      { species: 'samovarr', level: 47, moves: ['kettle_shriek', 'high_tea', 'kiln_breath', 'ember_spray'] },
      { species: 'belfright', level: 47, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] },
      { species: 'hollowstag', level: 47, moves: ['dusk_charge', 'thorn_lash', 'night_peal', 'mend_pulse'] },
      { species: 'figurehaunt', level: 47, moves: ['long_lament', 'bottle_rocket', 'night_peal', 'hex_whisper'] },
      { species: 'toadstoic', level: 47, moves: ['spore_puff', 'night_peal', 'gill_glow', 'mend_pulse'] },
      { species: 'moorwhal', level: 47, moves: ['homecoming', 'anchor_drop', 'undertow', 'bottle_rocket'] },
    ],
    intro: ['I taught you to light lanterns. I never told you that I was better at the other thing.'],
    defeat: ['Oh. ...Oh, look at them all. I had forgotten how much light five lamps make.'],
    after: ['...'],
  },
  {
    id: 'phaross_ally', name: 'Phaross', title: 'The Light', sprite: 'orlo', ai: 'trainer', reward: 0, // a Glim on its own, so the sprite is never shown
    wakes: { foesLeft: 3, heals: 0.5, moves: ['homeward_beam', 'kite_string', 'gust_lane', 'hearth_glow'], enters: 'Phaross stands beside you. Its light is very low.' },
    team: [{ species: 'phaross', level: 45, moves: ['gust', 'hearth_glow', 'steady_breath'] }],
    intro: [], defeat: [], after: [],
  },

  // ── Act 4 ────────────────────────────────────────────────
  {
    id: 'hush_e', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 900, music: 'hush',
    team: [{ species: 'belfright', level: 32 }, { species: 'cargolem', level: 31 }, { species: 'yarnulf', level: 31 }],
    intro: ['She has not slept in three weeks, Lamplighter. Let her put it down.'],
    defeat: ['Then you hold it for her. See how heavy it gets.'],
    after: ['...'],
  },
  {
    id: 'hush_f', name: 'Hush Agent', title: 'The Hush', sprite: 'hush2', ai: 'trainer', reward: 900, music: 'hush',
    team: [{ species: 'figurehaunt', level: 31 }, { species: 'toadstoic', level: 31 }],
    intro: ['Quietly, please.'],
    defeat: ['...'],
    after: ['...'],
  },
  {
    id: 'tamsin_3', name: 'Tamsin', title: 'Rival', sprite: 'tamsin', ai: 'trainer', reward: 1300, music: 'rival',
    team: [{ species: 'gustrel', level: 31 }, { species: 'yarnulf', level: 31 }, { species: 'samovarr', level: 31 }, { species: '$rival', level: 32 }],
    intro: ["We've all grown a bit. Mine grew a LOT. Come on, look at the size of that!"],
    defeat: ["That's three. Out of three hundred. I'm pacing myself."],
    after: ['Race you over the pass!'],
  },
  {
    id: 'kestra', name: 'Warden Kestra', title: 'Warden of Galehook', sprite: 'kestra', ai: 'warden', reward: 3200, music: 'warden', doublesSpecialist: true,
    team: [
      { species: 'gustrel', level: 32, moves: ['gust_lane', 'kite_string', 'cyclone', 'thunder_talon'] },
      { species: 'scarfox', level: 31, moves: ['headbutt', 'pincer', 'quick_dash', 'cheer'] },
      { species: 'bellwether', level: 30, moves: ['gust_lane', 'weather_chime', 'cyclone', 'bell_toll'] },
      { species: 'hollowstag', level: 32, moves: ['dusk_charge', 'thorn_lash', 'leaf_nick', 'mend_pulse'] },
      { species: 'bellowtoad', level: 31, moves: ['bellows_blast', 'slag_spit', 'rockfall', 'iron_hide'] },
      { species: 'samovarr', level: 31, moves: ['ember_spray', 'kettle_shriek', 'high_tea', 'kiln_breath'] },
    ],
    intro: ["Two at once, on a cliff, in the wind! Oh, I've MISSED this!"],
    defeat: ['HA! Again! No, wait. First I have to go and do something stupid.'],
    after: ['Best battle in three weeks. Best battle in YEARS.'],
    waitForTwo: ["It's no fun with one! Bring two Glims that can fight, and I'll bring the weather."],
  },

  // ── Act 5 ────────────────────────────────────────────────
  {
    id: 'hush_g', name: 'Hush Agent', title: 'The Hush', sprite: 'hush', ai: 'trainer', reward: 1100, music: 'hush',
    team: [
      { species: 'belfright', level: 37, moves: ['midnight_toll', 'arc_lash', 'night_peal', 'hex_whisper'] },
      { species: 'toadstoic', level: 37 },
      { species: 'foundrake', level: 37 },
    ],
    intro: ['She asked us, Lamplighter. You did not even ask her.'],
    defeat: ['You are very sure that everybody wants to keep it all.'],
    after: ['...'],
  },
  {
    id: 'hush_h', name: 'Hush Agent', title: 'The Hush', sprite: 'hush2', ai: 'trainer', reward: 1100, music: 'hush',
    team: [
      { species: 'figurehaunt', level: 37 },
      { species: 'yarnulf', level: 37, moves: ['cold_snap', 'headbutt', 'snow_pounce', 'unravel'] },
      { species: 'shroudsail', level: 37 },
    ],
    intro: ['Softly, now.'],
    defeat: ['...'],
    after: ['...'],
  },
  {
    id: 'tamsin_ally_2', name: 'Tamsin', title: 'Rival', sprite: 'tamsin', ai: 'trainer', reward: 0,
    team: [{ species: '$rival', level: 36 }, { species: 'gustrel', level: 35 }],
    intro: [], defeat: [], after: [],
  },
  {
    id: 'edda', name: 'Warden Edda', title: 'Warden of Palefrost', sprite: 'edda', ai: 'warden', reward: 3800, music: 'warden', doublesSpecialist: true,
    team: [
      { species: 'toadstoic', level: 36, moves: ['spore_puff', 'night_peal', 'gill_glow', 'mend_pulse'] },
      { species: 'yarnulf', level: 37, moves: ['cold_snap', 'snow_pounce', 'pincer', 'gloom_bite'] },
      { species: 'belfright', level: 36, moves: ['hex_whisper', 'midnight_toll', 'gloom_bite', 'night_peal'] },
      { species: 'figurehaunt', level: 35, moves: ['long_lament', 'night_peal', 'snowed_in', 'bottle_rocket'] },
      { species: 'cargolem', level: 36, moves: ['cargo_drop', 'undertow', 'rockfall', 'brine_slap'] },
      { species: 'aurorabbit', level: 37, moves: ['globe_shake', 'northern_ribbon', 'night_peal', 'kite_string'] },
    ],
    intro: ["Now, which one of you is... never mind. They know who they are."],
    defeat: ["Oh! OH! I'll be thinking about that for days. Days!"],
    after: ['That was a good one. I kept it.'],
    waitForTwo: ['Two at a time, dear, so that if one of us forgets, the other can say. Bring a pair that can fight.'],
  },
  {
    id: 'rowan', name: 'Rowan', title: 'Warden of the Stairs', sprite: 'rowan', ai: 'warden', reward: 4400, music: 'warden', doublesSpecialist: true, tactic: 'echoThief',
    team: [
      { species: 'figurehaunt', level: 42, moves: ['long_lament', 'night_peal', 'beckon', 'echo_call'] },
      { species: 'belfright', level: 42, moves: ['midnight_toll', 'arc_lash', 'gloom_bite', 'echo_call'] },
      { species: 'verdantome', level: 42, moves: ['page_cut', 'last_chapter', 'gust_lane', 'echo_call'] },
      { species: 'aurorabbit', level: 43, moves: ['northern_ribbon', 'kite_string', 'night_peal', 'echo_call'] },
      { species: 'foundrake', level: 43, moves: ['ladle_pour', 'rockfall', 'rivet_ram', 'echo_call'] },
      { species: 'yarnulf', level: 43, moves: ['cold_snap', 'snow_pounce', 'pincer', 'gloom_bite'] },
    ],
    intro: ['I do not have many Echoes of my own left. I will have to borrow yours.'],
    defeat: ['That last one was mine. My own. I taught it that on the pier, in the rain, and somebody held the umbrella.'],
    after: ['Best of three? Tam always wants best of three.'],
    says: { steal: 'You left that lying there. I will look after it.', overwrite: 'Not that one, please. This one is quieter.' },
    waitForTwo: ['Two, please. I would like to do this properly. There is a stove at the other end of the room.'],
  },
];

export const TRAINERS: Record<string, TrainerData> = Object.fromEntries(TRAINER_LIST.map((t) => [t.id, t]));

/** Starter that beats each starter (used for Tamsin). */
export const RIVAL_PICK: Record<string, string> = { cindle: 'corkle', corkle: 'pressprig', pressprig: 'cindle' };
