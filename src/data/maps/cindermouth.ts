import type { Cmd, Cond, MapData } from '../mapSchema';
import { waylamp } from './waylamp';
import { afterwards, ENDED } from './theEnding';

/** Grandma Ash sits by her garden vent in the day and by her hearth at night. */
const ashScript: Cmd[] = [{
  if: { quest: 'ash_bellows', done: true },
  then: [{
    if: { night: true },
    then: [{ say: ['The mountain snores at night. Quietest snoring you ever heard.', 'When I was small it was louder. We used to fall asleep to it.'], who: 'Grandma Ash' }],
    else: [{ say: ['Hearth is roaring, thanks to you. I am down to one pair of socks.', 'Marl found more of those coals, if you know another cold paw.'], who: 'Grandma Ash' }],
  }],
  else: [{
    if: { item: 'old_bellows' },
    then: [
      { say: ["My Joss's bellows! He pumped these every morning, singing. Terribly.", 'Listen, they still wheeze in his key. Here, dear. A coal from our first fire. A Teakit would treasure it.'], who: 'Grandma Ash' },
      { take: 'old_bellows' }, { give: 'hearth_coal' }, { quest: 'ash_bellows', done: true }, { sfx: 'jingle' },
    ],
    else: [
      { say: ['The ground is cooler this year, and my hearth keeps dying. It wants proper bellows.', "My husband left a pair in the old foundry, at the far end of the Cinder Depths. My knees won't go. Would yours?"], who: 'Grandma Ash' },
      { quest: 'ash_bellows', stage: 0 },
    ],
  }],
}];

const FIRST_VIGIL_OPEN: Cond = { quest: 'first_vigil', done: false };
/** A night was won, and the quest is still at one of these stages. */
const justHeld = (night: string, ...stages: number[]): Cond => ({ all: [{ held: night }, { any: stages.map((stage): Cond => ({ quest: 'first_vigil', stage, done: false })) }] });

/** What Brannoc says about nights that were won since the last talk. Also catches up if the game was closed in between. */
const afterVigil = (otherwise: Cmd[]): Cmd[] => [{
  if: { all: [FIRST_VIGIL_OPEN, { held: 'cindermouth_3' }] },
  then: [
    { say: ['Three nights, and the fire never went out. I counted who ran home. More than eleven. Many more.', 'My father would have liked you. He would not have said so.'], who: 'Warden Brannoc' },
    {
      if: { item: 'ferry_ticket' },
      then: [{ say: 'You have your ticket already. So take my thanks. I do not hand those out either.', who: 'Warden Brannoc' }],
      else: [{ say: 'Here. A ferry ticket, my own stamp. Skipper Juno sails from Wickham pier. Give Orlo my regards. He will not enjoy them.', who: 'Warden Brannoc' }, { give: 'ferry_ticket' }],
    },
    { quest: 'first_vigil', done: true }, { autosave: true },
  ],
  else: [{
    if: justHeld('cindermouth_2', 0, 1),
    then: [
      { say: ['The wall held. Good bricks. Good Glims.', 'Something big was moving out there at dawn. It has seen the fire. Next time you get the bellows, the hearth, and me.'], who: 'Warden Brannoc' },
      { quest: 'first_vigil', stage: 2 }, { autosave: true },
    ],
    else: [{
      if: justHeld('cindermouth_1', 0),
      then: [
        { say: ['Dawn. And they ran home in color. I had not seen that before. I will not forget it.', 'More will come. Next time we build a wall. I have bricks.'], who: 'Warden Brannoc' },
        { quest: 'first_vigil', stage: 1 }, { autosave: true },
      ],
      else: otherwise,
    }],
  }],
}];

/** What Brannoc says before he asks. The first time he explains the Vigil. */
const vigilTalk: Cmd = {
  if: { quest: 'first_vigil', done: true },
  then: [{
    if: { night: true },
    then: [{ say: 'Eleven names, out loud, every night. The anvil stays warm until morning now.', who: 'Warden Brannoc' }],
    else: [{ say: ['Hear that? That is a forge. Flint swings the hammer now. The small one.', 'Your ferry ticket is good from Wickham pier. And the Dims still come after dark, if you want a night of it.'], who: 'Warden Brannoc' }],
  }],
  else: [{
    if: { quest: 'first_vigil', stage: 2 },
    then: [{ say: 'The third night. The big one is coming, and I have a hammer and eleven names. Are you ready?', who: 'Warden Brannoc' }],
    else: [{
      if: { quest: 'first_vigil', stage: 1 },
      then: [{ say: 'The bricks are stacked. The grey ones will be back after dark. Are you ready?', who: 'Warden Brannoc' }],
      else: [{
        if: { flag: 'vigil_told' },
        then: [{ say: 'They come after dark, for the fire. Hold them off until dawn. Are you ready?', who: 'Warden Brannoc' }],
        else: [
          { say: ['Look there. Grey ones, walking to my fire. Dims. Glims the Hush drained, until they forgot what they were.', 'They want the warmth, and they would smother it. We do not hurt them. We hold the light until dawn, and remind them. Will you stand with me?'], who: 'Warden Brannoc' },
          { set: 'vigil_told' },
        ],
      }],
    }],
  }],
};

const offerVigil: Cmd[] = [
  vigilTalk,
  { choice: ['Hold the light', 'Not now'], into: 'vigil_choice' },
  {
    if: { var: 'vigil_choice', eq: 0 },
    then: [{ unset: 'vigil_choice' }, { vigil: true }, ...afterVigil([])],
    else: [
      { unset: 'vigil_choice' },
      {
        if: { all: [FIRST_VIGIL_OPEN, { item: 'ferry_ticket' }] },
        then: [{ say: 'Your choice. Your ferry ticket is good from Wickham pier either way. Ask for Skipper Juno.', who: 'Warden Brannoc' }],
        else: [{ if: FIRST_VIGIL_OPEN, then: [{ say: 'Rest, then. I will keep it burning. In the smithy by day, at the anvil after dark.', who: 'Warden Brannoc' }] }],
      },
    ],
  },
];

/** Brannoc keeps the smithy by day and the Great Anvil after dark. His story continues in both places. */
const brannocScript: Cmd[] = [{
  if: { quest: 'embers', done: true },
  then: [{
    if: { all: [ENDED, { not: { flag: 'brannoc_ending' } }] },
    then: [{ set: 'brannoc_ending' }, ...afterwards('Warden Brannoc',
      ['So it was Orlo. He asked me for a lamp that makes things go quiet. I should have asked him why. I will, next time, whoever it is.', 'I have my father\'s whistle back. The apprentices beg me to stop. I do not.'],
      ['So it was Orlo. He wrote to me. Four pages, and the word "sorry" in all of them. I am making him a kettle that whistles.', 'A few people here have put something down. I keep the forge lit for them. They come and stand by it. That is enough.'])],
    else: afterVigil(offerVigil),
  }],
  else: [{
    if: { quest: 'embers', stage: 3 },
    then: [
      {
        if: { flag: 'brannoc_told' },
        then: [{ say: 'Back again. Good. Iron is not made in one heat.', who: 'Warden Brannoc' }],
        else: [
          { say: ['Yes. I asked the Hush here. The Cinderfall took eleven people. My father was one of them.', 'A town that forgot it might sleep better. So I stopped saying the names, and the fire went out of the place.'], who: 'Warden Brannoc' },
          { set: 'brannoc_told' },
        ],
      },
      { battle: 'brannoc' },
      { sfx: 'relight' }, { shake: 400 }, { flash: true },
      { say: 'Brannoc takes up his hammer and strikes once for every name. At the eleventh blow, the forge roars awake.' },
      { say: ['I will not need the Hush. Forgetting my father was never the same as missing him less.', 'You are from Wickham. Is Orlo still keeper? He once asked me for a lamp that makes things go quiet. I never asked him why.'], who: 'Warden Brannoc' },
      { heal: true },
      { set: 'chapter2' }, { quest: 'embers', done: true }, { chapter: 'Chapter 2 complete', sub: 'Cindermouth remembers' },
      { quest: 'first_vigil', stage: 0 }, { autosave: true },
      ...offerVigil,
    ],
    else: [{
      if: { quest: 'embers', stage: 2 },
      then: [{ say: 'There is a red-haired girl by the Great Anvil, asking for you. Loudly. See to her first. I am not going anywhere.', who: 'Warden Brannoc' }],
      else: [{
        if: { quest: 'embers', stage: 1 },
        then: [{ say: 'The old foundry. East gate, over the lava, then north. Tell me what you find. ...Or do not.', who: 'Warden Brannoc' }],
        else: [
          { say: ['Hm. You are the one who relit Mossback. Good. Somebody should. I am Brannoc, Warden here.', 'The forge is cooling, and no bellows will help it. Somebody in grey was seen at the old foundry, past the Depths. Go and look.'], who: 'Warden Brannoc' },
          { quest: 'embers', stage: 1 },
        ],
      }],
    }],
  }],
}];

// Legend: . basalt  , ember flowers  : cobbles  ~ lava  = bridge  T crag (2x2)  b bush  h secret hedge
// l lamp  S sign  B building  r rock  a coal  G gears  v steam vent
export const cindermouth: MapData = {
  id: 'cindermouth',
  name: 'Cindermouth',
  area: 'cindermouth',
  tileset: 'cindermouth',
  music: 'cindermouth',
  nightMusic: 'cindermouth_night',
  battleBg: 'cindermouth',
  glowingWater: true,
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTT....~~~~~~~~~~~~~~~~~~~~~~....TTTTTT',
    'TTTTTT....~~~~~~~~~~~~~~~~~~~~~~....TTTTTT',
    'TTTT......~~~~~~~~~~~~~~~~~~~~~~......TTTT',
    'TTTT....v.............................TTTT',
    'TT..............BBBBBBBBB.....r..v......TT',
    'TT...........,..BBBBBBBBB..,............TT',
    'TT.r.BBBBBBB....BBBBBBBBB...............TT',
    'TT...BBBBBBB..a.BBBBBBBBB.G...BBBBBB....TT',
    'TT...BBBBBBB..aaBBBBBBBBB.G...BBBBBB....TT',
    'TT...BBBBBBB........:.........BBBBBB.r..TT',
    'TT...BBBBBBB..l...S.:......l.aBBBBBB....TT',
    'TT....::::::::::::::::::::::::::::::..S.TT',
    'TT..a.::::::::::::::::::::::::::::::::::::',
    'TT.............::::::::::::.......::::::::',
    'TT..,.r........::::::::::::..r.,,..~~~~.TT',
    'TT..,,....,.v..::::::::::::.....,..~~~~.TT',
    'TT.............::::::::::::.G...........TT',
    'TT...BBBBB.....::::::::::::....BBBBB....TT',
    'TT...BBBBB....l.....::.....l...BBBBB..r.TT',
    'TT.r.BBBBB.,,.......::.......,.BBBBB....TT',
    'TT...BBBBB..........::.......,.BBBBB....TT',
    'TT.....::::::::::::::::::::::::::::...,.TT',
    'TT.....::::::::::::::::::::::::::::.....TT',
    'TT..v..,..........l.::.l..........,..v..TT',
    'TT..................::..................TT',
    'TT~~~~~~~~~~~~~~~~~~==~~~~~~~~~~~~~~~~~~TT',
    'TT~~~~~~~~~~~~~~~~~~==~~~~~~~~~~~~~~~~~~TT',
    'TT..................::...........b...,..TT',
    'TT...,.r..,..r....l.::.S...,.....h..r...TT',
    'TT....,.............::......,....b.,....TT',
    'TTTTTTTTTTTTTTTTTTTT::TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT::TTTTTTTTTTTTTTTTTTTT',
  ],
  buildings: [
    { x: 16, y: 6, w: 9, h: 5, roof: 'T', door: 4, sign: 2, chimney: 7 },
    { x: 5, y: 8, w: 7, h: 5, roof: 'R', door: 3, sign: 1, chimney: 5 },
    { x: 30, y: 9, w: 6, h: 4, roof: 'B', door: 2, sign: 4 },
    { x: 5, y: 19, w: 5, h: 4, roof: 'R', door: 2, chimney: 3 },
    { x: 31, y: 19, w: 5, h: 4, roof: 'B', door: 2, chimney: 1 },
  ],
  objects: [...waylamp('cindermouth').objects, { x: 20, y: 16, tile: 'anvil' }],
  warps: [
    { x: 20, y: 33, to: 'mossback', tx: 40, ty: 1, facing: 'down', sfx: 'step' },
    { x: 21, y: 33, to: 'mossback', tx: 41, ty: 1, facing: 'down', sfx: 'step' },
    { x: 41, y: 14, to: 'cinder_depths', tx: 1, ty: 20, facing: 'right', sfx: 'step' },
    { x: 41, y: 15, to: 'cinder_depths', tx: 1, ty: 21, facing: 'right', sfx: 'step' },
    { x: 20, y: 10, to: 'cinder_smithy', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 8, y: 12, to: 'cinder_inn', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 32, y: 12, to: 'cinder_shop', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 7, y: 22, to: 'ash_house', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
  ],
  signs: [
    { x: 23, y: 30, text: ['CINDERMOUTH. Built in a volcano. It is asleep. Please do not shout.', 'South: Mossback Trail.'] },
    { x: 38, y: 13, text: ['EAST: The Cinder Depths. Wild Glims, falling rocks, good company.'] },
    { x: 18, y: 12, text: ['THE FORGE GUILD. Lamps, bells, bridges and one very good spoon.'] },
  ],
  interacts: [
    ...waylamp('cindermouth').interacts,
    ...[[20, 16], [21, 16], [20, 17], [21, 17]].map(([x, y]) => ({ x, y, script: [{ say: ['The Great Anvil. A century of hammer marks, and somebody has polished every one.'] }] })),
    { x: 33, y: 22, script: [{ if: { night: true }, then: [{ say: "Old Bram's house. You can hear him telling a fish story to nobody." }], else: [{ say: "Old Bram's house. A note on the door: 'Fishing. Yes, in the lava. Mind your business.'" }] }] },
  ],
  items: [
    { id: 'cm_nook', x: 38, y: 30, item: 'brass_lantern', n: 2 },
    { id: 'cm_lake', x: 34, y: 3, item: 'forge_tonic' },
    { id: 'cm_coal', x: 14, y: 9, item: 'big_salve', hidden: true },
  ],
  npcs: [
    {
      id: 'rusk', sprite: 'guildhand', name: 'Guildhand Rusk', x: 19, y: 30, facing: 'right',
      script: [{ if: { night: true }, then: [{ say: 'Night shift. The lava does most of the lighting, so I mostly stand here and look official.', who: 'Guildhand Rusk' }], else: [{ say: ["You came up the Cinder Road? We moved every one of those boulders by hand!", "Welcome to Cindermouth. Hettie's inn is the red roof on the left. She'll see to your team."], who: 'Guildhand Rusk' }] }],
    },
    {
      id: 'flint', sprite: 'flint', name: 'Flint', x: 18, y: 16, facing: 'right', night: 'home',
      script: [{
        if: { quest: 'unfinished_bell', done: true },
        then: [{ if: { flag: 'chapter2' }, then: [{ say: ['He took my list out of his apron and read it. Out loud! Every name. Then he gave me the hammer.', 'I get to SWING it now.'], who: 'Flint' }], else: [{ say: ["I asked my nan who the bell was for. She talked until supper. I wrote down every name.", "The Warden read my list. He didn't say anything. He put it in his apron pocket."], who: 'Flint' }] }],
        else: [{
          if: { quest: 'unfinished_bell', stage: 2 },
          then: [
            { say: ['That was YOU? I felt it in my teeth! Everybody stopped. Even the Warden.', "Nobody here talks about who that bell was for. I'm going to ask. Take these, you earned them."], who: 'Flint' },
            { give: 'big_salve', n: 3 }, { give: 'rekindle' }, { quest: 'unfinished_bell', done: true }, { sfx: 'jingle' },
          ],
          else: [
            { say: ["I'm the Warden's apprentice. I get to hold the hammer. Not swing it. Hold it.", "There's a bell in the old foundry that nobody ever finished. No clapper! It rolled off down a cooled lava tube, they say.", 'If you hung it, I bet we would hear it from here.'], who: 'Flint' },
            { if: { not: { quest: 'unfinished_bell' } }, then: [{ quest: 'unfinished_bell', stage: 0 }] },
          ],
        }],
      }],
    },
    {
      id: 'cole', sprite: 'cole', name: 'Courier Cole', x: 25, y: 23, facing: 'down', wander: 2, night: { x: 10, y: 14, facing: 'up' },
      script: [{ if: { night: true }, then: [{ say: "Hettie's stew smells better from out here. If I go in, I'll eat four bowls.", who: 'Courier Cole' }], else: [{ if: { flag: 'chapter2' }, then: [{ say: ['Remember the letter to whoever remembers? The Warden claimed it. It was from his father, about supper.', 'He read it twice. Then he asked me how much a frame costs.'], who: 'Courier Cole' }], else: [{ say: ["Letters for the smithy, letters for the inn, and one that just says 'To whoever remembers me'.", "I've carried that one for a year. Nobody has claimed it yet."], who: 'Courier Cole' }] }] }],
    },
    {
      id: 'bram', sprite: 'bram', name: 'Old Bram', x: 28, y: 26, facing: 'down', night: 'home',
      script: [{ say: ["Fishing in lava's all about patience. And spare rods.", 'Caught a boot once. It was on fire. Best day of my life.'], who: 'Old Bram' }],
    },
    { id: 'ash', sprite: 'ash', name: 'Grandma Ash', x: 5, y: 25, facing: 'left', night: 'home', script: ashScript },
    {
      id: 'brannoc', sprite: 'brannoc', name: 'Warden Brannoc', x: 19, y: 17, facing: 'right', cond: { night: true },
      script: brannocScript,
    },
    {
      id: 'tamsin', sprite: 'tamsin', name: 'Tamsin', x: 23, y: 16, facing: 'left', cond: { quest: 'embers', stage: 2, done: false },
      script: [
        { say: ["There you are! A YEAR I looked for him, and he's been walking around in a grey hood!", "If he won't come home, I'll have to make him. So I need to be strong. Now. Here, let me patch up your team, no excuses."], who: 'Tamsin' },
        { heal: true }, { sfx: 'heal' },
        { battle: 'tamsin_2', lose: 'continue' },
        { heal: true },
        { say: ['Okay. That helped. My hands stopped shaking, anyway.', "That big smith went white when I said 'Hush'. Go and ask him why. I'm going to look for boats."], who: 'Tamsin' },
        { quest: 'embers', stage: 3 },
        { move: 'tamsin', path: 'DDDDDD', speed: 7 }, { hide: 'tamsin' }, { autosave: true },
      ],
    },
  ],
  onEnter: [{ if: { all: [{ quest: 'embers', done: false }, { not: { flag: 'chapter2_card' } }] }, then: [{ set: 'chapter2_card' }, { chapter: 'Chapter 2', sub: 'Embers' }] }],
};

export const cinderInn: MapData = {
  id: 'cinder_inn', name: 'The Warm Boot Inn', area: 'cindermouth', tileset: 'interior', music: 'home', battleBg: 'cindermouth', indoor: true,
  rows: [
    '##############',
    '#WwPWKFWwWwWH#',
    '#.....f..B.B.#',
    '#CCC.....b.b.#',
    '#............#',
    '#.tT...tT..D.#',
    '#.c.....c...p#',
    '#p..rrrr....k#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 8, to: 'cindermouth', tx: 8, ty: 13, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'hettie', sprite: 'hettie', name: 'Hettie', x: 4, y: 3, facing: 'down',
      script: [
        { if: { night: true }, then: [{ say: "Late one, are we? Sit. Eat. Your Glims too. There's always a pot on.", who: 'Hettie' }], else: [{ if: { quest: 'embers', stage: 1, done: false }, then: [{ say: ['The Cinderfall? Hush, love. We do not say that one in here.', '...It has got cold though, hasn\'t it? I keep putting on another log.'], who: 'Hettie' }], else: [{ say: ["Welcome to the Warm Boot! Lamplighters sleep free. House rule, older than the house.", "The desk by the wall is on Orlo's lantern line, if you want to swap Glims."], who: 'Hettie' }] }] },
        { heal: true }, { sfx: 'heal' },
      ],
    },
  ],
  interacts: [
    { x: 9, y: 3, script: [{ rest: true }] },
    { x: 11, y: 3, script: [{ rest: true }] },
    { x: 11, y: 5, script: [{ say: "A lantern desk. Its flame leans toward Wickham, and Orlo's Vault answers." }, { vault: true }] },
    { x: 6, y: 2, script: [{ say: 'A bronze boot hangs over the hearth. It is, in fact, warm.' }] },
  ],
};

export const cinderSmithy: MapData = {
  id: 'cinder_smithy', name: 'The Forge Guild', area: 'cindermouth', tileset: 'interior', music: 'home', battleBg: 'cindermouth', indoor: true,
  rows: [
    '##############',
    '#WHWWFWFWWHWW#',
    '#k...f.f...x.#',
    '#............#',
    '#..A..rr..A..#',
    '#.....rr.....#',
    '#L...........#',
    '#x..tT.....k.#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 8, to: 'cindermouth', tx: 20, ty: 11, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'brannoc', sprite: 'brannoc', name: 'Warden Brannoc', x: 6, y: 3, facing: 'down', night: 'home',
      script: brannocScript,
    },
  ],
  interacts: [
    ...[5, 7].map((x) => ({ x, y: 2, script: [{ if: { flag: 'chapter2' }, then: [{ say: 'The forge roars. You can feel it in your teeth, and it feels wonderful.' }], else: [{ say: 'The forge burns low and red. It ought to be roaring.' }] }] })),
    { x: 3, y: 4, script: [{ say: 'A half-made lamp bracket. The curls look just like Mossback ferns.' }] },
    { x: 10, y: 4, script: [{ say: "A practice anvil. 'FLINT'S. HANDS OFF.' is scratched into the side." }] },
    { x: 1, y: 6, script: [{ say: 'Mended lanterns, waiting for their owners. Some have waited a very long time.' }] },
  ],
};

export const cinderShop: MapData = {
  id: 'cinder_shop', name: "Marl's Supplies", area: 'cindermouth', tileset: 'interior', music: 'home', battleBg: 'cindermouth', indoor: true,
  rows: [
    '##########',
    '#WHWwWHWW#',
    '#S.....LS#',
    '#s.CCC..s#',
    '#........#',
    '#x......k#',
    '#xp.....k#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'cindermouth', tx: 32, ty: 13, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'marl', sprite: 'marl', name: 'Marl', x: 6, y: 3, facing: 'down',
      script: [{ if: { night: true }, then: [{ say: 'Open all night. I count the stock when I cannot sleep, and I never can sleep.', who: 'Marl' }], else: [{ say: 'Try the Forge Tonic. Miners swear by it. Miners swear at most things, but still.', who: 'Marl' }] }, { shop: 'marl' }],
    },
  ],
};

export const ashHouse: MapData = {
  id: 'ash_house', name: "Grandma Ash's House", area: 'cindermouth', tileset: 'interior', music: 'home', battleBg: 'cindermouth', indoor: true,
  rows: [
    '##########',
    '#WwWFWwPW#',
    '#BO.f.R..#',
    '#b.......#',
    '#...tT...#',
    '#...c....#',
    '#p......k#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'cindermouth', tx: 7, ty: 23, facing: 'down', sfx: 'door' }],
  npcs: [{ id: 'ash', sprite: 'ash', name: 'Grandma Ash', x: 5, y: 3, facing: 'left', cond: { night: true }, script: ashScript }],
  interacts: [
    { x: 6, y: 2, script: [{ say: 'Buns baked on a hot rock. They are shaped like small volcanoes, with jam.' }] },
    { x: 7, y: 1, script: [{ say: 'A drawing of the town, signed by a child. The volcano is smiling.' }] },
  ],
};
