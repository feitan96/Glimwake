export interface QuestData {
  id: string;
  name: string;
  kind: 'main' | 'side';
  area: string;
  after?: string; // starts by itself once this quest is done
  orWith?: string; // or for anyone who already has this item, as in older saves
  at: string[]; // place on the travel map per stage
  stages: string[]; // objective text per stage
  doneText: string;
  onBond?: { species: string; stage: number }; // bonding with this species moves the quest to this stage
}

export const QUEST_LIST: QuestData[] = [
  {
    id: 'main', name: 'The New Lamplighter', kind: 'main', area: 'Wickham',
    at: ['wickham', 'mossback', 'wickham'],
    stages: [
      'Meet Keeper Orlo at the Lamp House (the big green roof).',
      'Check on the Mossback Shrine, north through Mossback Trail.',
      'Return to Wickham and tell Orlo about the Hush.',
    ],
    doneText: 'Chapter 1 complete. The Cinder Road to Cindermouth is open.',
  },
  {
    id: 'embers', name: 'Embers', kind: 'main', area: 'Cindermouth', after: 'main',
    at: ['cindermouth', 'cinder_depths', 'cindermouth', 'cindermouth'],
    stages: [
      'Meet Warden Brannoc in Cindermouth, at the end of the Cinder Road.',
      'Find out who is at the old foundry, at the far end of the Cinder Depths.',
      'Meet Tamsin by the Great Anvil in Cindermouth.',
      'Ask Warden Brannoc why the Hush came. He is in the smithy by day and at the anvil after dark. Bring two Glims that can fight.',
    ],
    doneText: 'Chapter 2 complete. The forge is roaring, and Cindermouth says the names out loud again.',
  },
  {
    id: 'low_tide', name: 'Low Tide', kind: 'main', area: 'The Drowned Market', after: 'first_vigil', orWith: 'ferry_ticket',
    at: ['drowned_market', 'sunken_streets', 'sunken_streets', 'drowned_market'],
    stages: [
      "Sail from Wickham to the Drowned Market and meet Warden Ysolde. Skipper Juno's ferry waits at the pier.",
      'Find out who is talking to the grieving sailors in the old market hall, on the east side of the Sunken Streets.',
      'Search the wreck in the Sunken Streets for whatever the Hush left behind.',
      'Ask Warden Ysolde about Rowan. She is in the Counting House by day and in the square after dark.',
    ],
    doneText: 'Chapter 3 complete. The Market keeps its lamps lit for everyone who is missed.',
  },
  {
    id: 'wind', name: 'The Wind', kind: 'main', area: 'Galehook', after: 'low_tide',
    at: ['galehook', 'galehook_cliffs', 'galehook_cliffs', 'galehook_cliffs', 'galehook_cliffs'],
    stages: [
      'Ride the sky-lift from the Drowned Market to Galehook, and ask Linnet the bell-ringer about the pass north.',
      'Climb the Galehook Cliffs to the summit bell. Gatekeeper Hale opens the way, north of the village.',
      'Take what the Hush left out of the summit bell, and ring it.',
      'Talk to Tamsin by the summit bell.',
      'Battle Warden Kestra by the summit bell. Bring two Glims that can fight.',
    ],
    doneText: 'Chapter 4 complete. The bell rings again, and Warden Kestra is back in the sky, laughing.',
  },
  {
    id: 'snow', name: 'The Snow', kind: 'main', area: 'Palefrost', after: 'wind',
    at: ['palefrost', 'snowfields', 'snowfields', 'snowfields', 'palefrost'],
    stages: [
      'Cross the pass to Palefrost and find Warden Edda. She lives in the Almanac House, north of the square.',
      'Edda has gone to meet the Hush by the last door of the echo-rooms, behind the frozen door in the Snowfields. Free the echoes on the way.',
      'Talk to Warden Edda by the last door of the echo-rooms.',
      'See who is humming behind the last door.',
      'Battle Warden Edda by the statue in Palefrost. Bring two Glims that can fight.',
    ],
    doneText: 'Chapter 5 complete. Warden Edda remembers the first person who asked to forget: a lighthouse keeper with a very small lantern.',
  },
  {
    id: 'light', name: 'The Light', kind: 'main', area: 'The Sea Road', after: 'snow',
    at: ['wickham', 'palefrost', 'causeway', 'palefrost', 'causeway', 'causeway', 'causeway', 'causeway', 'causeway', 'causeway', 'causeway', 'causeway'],
    stages: [
      'Tell Keeper Orlo what Warden Edda remembers. He is at the Lamp House in Wickham.',
      'Orlo has gone back to the lighthouse. Ask Birk, the watchman of Palefrost, how to get over the sea.',
      'Cross the frozen sea after dark, south-east of Palefrost, and knock on the lighthouse door.',
      'Rowan bars the lighthouse door, and hums the goose song without its last line. Tamsin knows all of it. She is at the inn in Palefrost.',
      'Tamsin has gone ahead with the last line of the goose song. Meet her at the lighthouse door, over the frozen sea.',
      'Climb the lighthouse. Every floor is a memory, held by a grey lantern, and Orlo is at the top.',
      'Rowan is sitting on the stairs below the lamp room. He needs a little more time to remember.',
      'Rowan will not leave the stairs, because he promised. Fetch Tamsin. She is outside, at the lighthouse door.',
      'Battle Rowan on the top stairs of the lighthouse. Bring two Glims that can fight.',
      'Rowan remembers. The hatch at the top of the stairs is held shut, and Orlo is talking to somebody behind it.',
      'Orlo opened the hatch. He is in the lamp room at the top of the lighthouse, with the last of the light.',
      'The last flame is awake, and Orlo has put down his lantern. Talk to him, and light the great lamp again.',
    ],
    doneText: 'The lighthouse is not dark any more.',
  },
  {
    // Part of Act 2. It comes last so that it never replaces the followed quest in an older save.
    id: 'first_vigil', name: 'First Vigil', kind: 'main', area: 'Cindermouth', after: 'embers',
    at: ['cindermouth', 'cindermouth', 'cindermouth'],
    stages: [
      'Hold the light by the Great Anvil until dawn. Ask Warden Brannoc, in the smithy by day or at the anvil after dark.',
      'Hold the light for a second night. Warden Brannoc has bricks for a wall.',
      'Hold the light for a third night, then talk to Warden Brannoc.',
    ],
    doneText: 'Three nights by the Great Anvil. The fire never went out, and a lot of grey Glims ran home in color.',
  },
  {
    id: 'lucky_float', name: 'The Lucky Float', kind: 'side', area: 'Wickham',
    at: ['mossback', 'wickham'],
    stages: ["Find Fisher Dunn's lucky float somewhere in Mossback Trail.", 'Bring the float back to Fisher Dunn on Wickham beach.'],
    doneText: 'Returned the float. Dunn gave you his mum\'s Brass Lanterns.',
  },
  {
    id: 'fernlight', name: 'Fernlight Survey', kind: 'side', area: 'Mossback Trail',
    at: ['mossback', 'mossback'],
    stages: ['Bond with a Puffkin. They nap on the forest floor.', 'Show a Puffkin in your team to Forager Ivo near the rest camp.'],
    onBond: { species: 'puffkin', stage: 1 },
    doneText: 'Ivo completed the survey and shared Stamina Tonics.',
  },
  {
    id: 'midnight_paper', name: 'The Midnight Paper', kind: 'side', area: 'Wickham',
    at: ['wickham', 'wickham'],
    stages: [
      "Find Old Gil's lost page in Wickham after dark. Ask Mara, by her street lamp.",
      'Bring the page to Old Gil at the end of the pier, after dark.',
    ],
    doneText: "Read the last news from the lighthouse days with Old Gil. He shared his gran's salve.",
  },
  {
    id: 'ash_bellows', name: 'Bellows for Grandma Ash', kind: 'side', area: 'Cindermouth',
    at: ['cinder_depths', 'cindermouth'],
    stages: ['Find the old bellows in the foundry, at the far end of the Cinder Depths.', 'Bring the bellows to Grandma Ash in Cindermouth.'],
    doneText: "Grandma Ash's hearth is roaring again. She gave you a Hearth Coal.",
  },
  {
    id: 'unfinished_bell', name: 'The Unfinished Bell', kind: 'side', area: 'Cindermouth',
    at: ['cinder_depths', 'cinder_depths', 'cindermouth'],
    stages: [
      'Find the missing clapper in the cooled lava tube, south of the vent gardens in the Cinder Depths.',
      'Hang the clapper in the bell at the old foundry.',
      'Tell Flint about the bell. He is by the Great Anvil in the daytime.',
    ],
    doneText: 'The bell rang for the first time. Flint wrote down who it was for.',
  },
  {
    id: 'lost_ledger', name: 'The Lost Ledger', kind: 'side', area: 'The Drowned Market',
    at: ['sunken_streets', 'drowned_market'],
    stages: [
      "Find Ysolde's first ledger outside her old shop on Low Street. The way there is dry only at night, south of the gardens in the Sunken Streets.",
      'Bring the ledger to Ysolde. She is in the Counting House by day and in the square after dark.',
    ],
    doneText: 'Ysolde crossed out every debt in her first ledger, and gave you an Old Compass.',
  },
  {
    id: 'haggling', name: 'Haggling Lessons', kind: 'side', area: 'The Drowned Market',
    at: ['drowned_market', 'drowned_market', 'drowned_market'],
    stages: [
      "Swap Bibi's kettle with Net-mender Ama, in the house on the west side. Never take the first offer.",
      'Swap the net with Diver Corvin. He is by the stairs by day and at the inn after dark.',
      'Show Bibi what you got for one kettle with no lid.',
    ],
    doneText: 'Turned a kettle with no lid into a Song Shell, without ever taking the first offer.',
  },
  {
    id: 'weathervane', name: 'Feathers for the Weathervane', kind: 'side', area: 'Galehook',
    at: ['galehook_cliffs', 'galehook'],
    stages: [
      'Find three storm feathers on the Galehook Cliffs. The wind drops them on two small islands and at the summit.',
      'Bring the three feathers to Osric. He is by his windmill by day and at home after dark.',
    ],
    doneText: 'Osric finished the big weathervane. It faced the right way on the first try, and he pretended not to be surprised.',
  },
  {
    id: 'kite_race', name: 'The Kite Race', kind: 'side', area: 'Galehook',
    at: ['galehook_cliffs'],
    stages: ['Race from Marshal Rudi, on the ridge of the Galehook Cliffs, to the camp in the south meadow before the clock runs out.'],
    doneText: "Won the Galehook Kite Race, the first winner since Warden Kestra. Rudi's clock has asked for a rest.",
  },
  {
    id: 'snowman', name: 'Name the Snowman', kind: 'side', area: 'Palefrost',
    at: ['snowfields', 'palefrost'],
    stages: [
      'Find the bench where Anders used to skate. It stands on the north shore of the lake in the Snowfields.',
      'Tell Anders the name on the bench. He is by the snowman by day and at home after dark.',
    ],
    doneText: 'Anders remembered Solveig, who was better at skating and never let him forget it. The snowman has a name tag now.',
  },
  {
    id: 'fourth_note', name: 'The Fourth Note', kind: 'side', area: 'Palefrost',
    at: ['palefrost', 'snowfields', 'snowfields', 'snowfields'],
    stages: [
      'Find out how the tune behind the frozen door ends. Runa at the Second Blanket in Palefrost hums all day.',
      'Hum the last note, a low one, to the frozen door at the north end of the Snowfields.',
      'Three echoes are caught in the rooms behind the frozen door. Watch each one, then do what it shows you.',
      'All three echoes are free. See who is humming behind the last door of the echo-rooms.',
    ],
    doneText: 'Three echoes are free. Behind the last ice a young man hums somebody to sleep, holding a very small lantern.',
  },
  {
    id: 'last_letter', name: 'The Last Letter', kind: 'side', area: 'Palefrost',
    at: ['snowfields', 'palefrost'],
    stages: [
      'Find the last letter the old postman was carrying. It was lost on the lake in the Snowfields, on the little island to the east.',
      'Bring the letter to Greta. She is by the frozen pond in Palefrost in the daytime.',
    ],
    doneText: "Greta read her brother's last letter, and cried, and was glad of it. She gave back the grey lantern.",
  },
  {
    id: 'way_lights', name: 'The Way Lights', kind: 'side', area: 'The Sea Road',
    at: ['causeway', 'causeway'],
    stages: [
      'Light the three old marker lamps on the frozen sea: one by the wreck, and two on the little rocks in the smooth ice.',
      'Tell Jonas that the lamps are burning. He is at the camp on the lighthouse island.',
    ],
    doneText: 'Three lamps burn on the ice between Palefrost and the island. Jonas and Marit count them every night.',
  },
  {
    id: 'deep_tide', name: 'The Deepest Tide', kind: 'side', area: 'The Drowned Market', after: 'light',
    at: ['drowned_market', 'sunken_streets', 'sunken_streets', 'sunken_streets'],
    stages: [
      'Something woke up when the light came back. Ask Diver Corvin in the Drowned Market. He is by the stairs by day, and at the inn after dark.',
      'Something is crying under Low Street. At low tide, after dark, take the stair by the old shop in the Sunken Streets.',
      'Three things are missing from the rim of the Low Well: a small one, a round one and a wide one. Look round the old square.',
      'Mournwell has come up out of the Low Well. Stay with it, and bring lanterns.',
    ],
    doneText: 'The Low Well is quiet, and the things people lost are on their way home.',
  },
];

export const QUESTS: Record<string, QuestData> = Object.fromEntries(QUEST_LIST.map((q) => [q.id, q]));
