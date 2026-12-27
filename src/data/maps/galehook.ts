import type { Cmd, MapData } from '../mapSchema';
import { kestraHome } from './theWind';
import { waylamp } from './waylamp';

const osricChat: Cmd[] = [{
  if: { night: true },
  then: [{ say: ["I can hear all of them from bed. Forty-one vanes. Number nine squeaks. I'll get to it.", 'The big ones up on the cliffs sing along with the summit bell. You learn to miss it when it stops.'], who: 'Osric' }],
  else: [{ say: ["That's my mill. It grinds nothing. I just like to know somebody's keeping busy.", 'A weathervane only does one thing: it admits which way the wind is blowing. More people should try it.'], who: 'Osric' }],
}];

const osricAsks: Cmd[] = [
  { say: ["You're going up the cliffs? I'm building one big vane, for the whole village. It needs feathers from a storm.", "Three would do it. My knees won't go up there anymore. They held a vote."], who: 'Osric' },
  { choice: ["I'll find them", 'Maybe later'], into: 'osric_choice' },
  {
    if: { var: 'osric_choice', eq: 0 },
    then: [{ say: 'Good. Let the wind carry you. That is not poetry, it is directions.', who: 'Osric' }, { quest: 'weathervane', stage: 0 }],
    else: [{ say: "No hurry. It's been half a weathervane for six years.", who: 'Osric' }],
  },
  { unset: 'osric_choice' },
];

const osricThanks: Cmd[] = [
  { say: ['Three of them! Look, they lean before the wind does. Hand me that spanner. No, the other left.', "There. It's up. It's turning. It's facing... the right way? First try? I mean, of course it is."], who: 'Osric' },
  { take: 'storm_feather', n: 3 }, { sfx: 'vane' },
  { say: "Take these. I bought them to find my way home in the dark. Now I'll just look up.", who: 'Osric' },
  { give: 'silver_lantern', n: 3 }, { quest: 'weathervane', done: true }, { autosave: true },
];

const osricWaits: Cmd[] = [{ say: 'Storm feathers, three of them. The wind drops them where nobody walks: the two little islands, and up at the summit.', who: 'Osric' }];

/** Osric wants feathers once the way up is open. */
const osricScript: Cmd[] = [{
  if: { quest: 'weathervane', stage: 1, done: false }, then: osricThanks,
  else: [{
    if: { quest: 'weathervane', done: false }, then: osricWaits,
    else: [{ if: { all: [{ flag: 'cliff_gate' }, { not: { quest: 'weathervane' } }] }, then: osricAsks, else: osricChat }],
  }],
}];

const linnetTalk: Cmd[] = [{
  if: { quest: 'wind', stage: 0, done: false },
  then: [
    { say: ["The pass? It's shut. The summit bell calls the wild wind down, and it hasn't made a sound in three weeks. I pull the rope and nothing comes. I oiled it twice!", 'People in grey went up there, just before. And Warden Kestra climbs up every morning and just sits. She used to fly. Then she fell.', "They're still up there with her. I'm not brave. Would you go? Hale will open the gate, if you ask."], who: 'Linnet' },
    { quest: 'wind', stage: 1 },
  ],
  else: [{
  if: { any: [{ quest: 'wind', stage: 3 }, { quest: 'wind', stage: 4 }, { quest: 'wind', done: true }] },
  then: [{
    if: { night: true },
    then: [{ say: "One last ring at bedtime. Did you feel it, in your feet? Now I can go to sleep. ...In a minute. I'm still listening to it.", who: 'Linnet' }],
    else: [{ say: ['You rang it! I was hanging up washing, and I just sat down in the grass and cried on a pillowcase.', "The big wind lies still now. The little ones are only playing, so the lanes still blow. I'm to ring it every hour. I might do it every half hour."], who: 'Linnet' }],
  }],
  else: [{
  if: { night: true },
  then: [{ say: ['There was always one last ring at bedtime. You felt it in the pillow.', "Now I lie there and wait for it. Isn't that silly? Waiting for a sound to go to sleep."], who: 'Linnet' }],
  else: [{ say: ["I ring the summit bell. Well. I pull the rope. It hasn't made a sound in three weeks.", 'The bell calls the wind down, and then the pass is safe to walk. No bell, no pass. I oiled it twice!'], who: 'Linnet' }],
  }],
  }],
}];

// Legend: ~ open sky  . high meadow  , flowers  : cobbles  = and i rope bridges  d lift platform  D its edge
// T tree (2x2)  b bush  h hedge you can walk through  r rock  l L lamps  S sign  V windsock  j pinwheel  W crate  K barrel
export const galehook: MapData = {
  id: 'galehook',
  name: 'Galehook',
  area: 'galehook',
  tileset: 'galehook',
  music: 'galehook',
  nightMusic: 'galehook_night',
  battleBg: 'galehook',
  rows: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~.::.~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~.::.~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~.::.~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~.::.~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~.r........rr::r~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~.bbBBBBBBBBB.::...~~~~~~~~~~~',
    '~~~~~~~~~~~~~~TT..BBBBBBBBB.::TT.~~~~~~~~~~~',
    '~~~~~~~~~~~~~~TT..BBBBBBBBB.::TT.~~~~~~~~~~~',
    '~~~~~~~~~~~~~~....BBBBBBBBBl::...~~~~~~~~~~~',
    '~~~~~~~~~~~~~~..,VBBBBBBBBB.::...~~~~~~~~~~~',
    '~~~~~~~~~~~~~~...:::::::::::::...~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~..:::l:::::S:::b.~~~~~~~~~~~~',
    '~~~....~~~~~~~~~.,,..::..,,....~~~~~~~~~~~~~',
    '~~......~~~~~~~~~~~..::..~~~~~~~~~~~~~~~~~~~',
    '~......r.~~~~~.....,.::.,.......~~~~~~...V~~',
    '~........~~~~BBBBBBB.::..BBBBBB.Vb~~~b.,...~',
    '~........~~~.BBBBBBB.::..BBBBBB..b~~~...,.b~',
    '~........~~~.BBBBBBBj::.jBBBBBB..hiii....,.~',
    '~.,....,.~~~.BBBBBBB.::.,BBBBBBj.b~~~.TT...~',
    '~.BBBBB..~~~.BBBBBBB.::..,.::....b~~~.TT.r.~',
    '~.BBBBB..~~~....::l:::::S:l::...b.~~~~~...~~',
    '~.BBBBBj.~~~....:::::::::::::.,,..~~~~~~~~~~',
    '~.BBBBB.S~~~.:::::::::::::::::::..~~~~~~~~~~',
    '~..::::::iii::::::::::::::::::::..~~~~~~~~~~',
    '~.b::::::~~~..TT..:::::::::.,...j.~~~~~~~~~~',
    '~~...,,.~~~~..TT,.:::::::::..,....~~~~~~~~~~',
    '~~~....~~~~~~b...,l:::::::l...b..~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~......::.S...r..~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~==~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~==~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~==~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~ddLddddLWW~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~ddddddddKW~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~dddddddddd~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~DDDDDDDDDD~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  buildings: [
    { x: 18, y: 5, w: 9, h: 5, roof: 'B', door: 4, sign: 2 },
    { x: 13, y: 15, w: 7, h: 5, roof: 'R', door: 3, sign: 1, chimney: 5 },
    { x: 25, y: 15, w: 6, h: 4, roof: 'T', door: 2, sign: 4 },
    { x: 2, y: 19, w: 5, h: 4, roof: 'T', door: 2 },
  ],
  objects: [...waylamp('galehook').objects,
    { x: 3, y: 13, tile: 'mill_a', frames: ['mill2_a'] }, { x: 5, y: 13, tile: 'mill_b', frames: ['mill2_b'] },
    { x: 3, y: 15, tile: 'mill_c', frames: ['mill2_c'] }, { x: 5, y: 15, tile: 'mill_d', frames: ['mill2_d'] },
    { x: 28, y: 3, tile: 'windgate', cond: { not: { flag: 'cliff_gate' } } },
    { x: 21, y: 34, tile: 'gondola' }, { x: 23, y: 34, tile: 'liftpost' },
    { x: 30, y: 24, tile: 'kitepole', frames: ['kitepole2'] },
    ...[[4, 5], [9, 1], [20, 1], [36, 6], [41, 9], [33, 1], [10, 30], [2, 32], [29, 35], [38, 26], [12, 36]].map(([x, y]) => ({ x, y, tile: 'cloud' })),
    ...[[0, 9], [10, 9], [22, 2], [38, 2], [36, 22], [33, 31], [5, 29], [40, 33], [13, 32], [24, 1]].map(([x, y]) => ({ x, y, tile: 'cloudb' })),
  ],
  warps: [
    { x: 28, y: 0, to: 'galehook_cliffs', tx: 23, ty: 44, facing: 'up', sfx: 'step' },
    { x: 29, y: 0, to: 'galehook_cliffs', tx: 24, ty: 44, facing: 'up', sfx: 'step' },
    { x: 16, y: 19, to: 'gale_inn', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 27, y: 18, to: 'kite_shop', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 4, y: 22, to: 'osric_house', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
  ],
  signs: [
    { x: 24, y: 27, text: ['GALEHOOK. Elevation: yes. Please hold on to your hat, your lunch and your smaller friends.', 'South: the sky-lift to the Drowned Market.'] },
    { x: 26, y: 11, text: ['NORTH: the cliff path. When the gate is shut, the wind has asked you nicely. Next time it will not ask.'] },
    { x: 8, y: 22, text: ['OSRIC. Weathervanes made and mended. If the door is stuck, wait for the wind to change.'] },
    { x: 24, y: 20, text: ["Left: THE ANCHORED INN. Right: FENNA'S KITES. Straight up: a long way."] },
  ],
  interacts: [
    ...waylamp('galehook').interacts,
    ...[3, 4, 5, 6].map((x) => ({ x, y: 16, script: [{ say: 'The windmill turns and turns. Inside, something goes clonk, happily, once per round.' }] })),
    ...[28, 29].map((x) => ({ x, y: 4, script: [{ if: { not: { flag: 'cliff_gate' } }, then: [{ say: 'The gate is barred on this side. On the other side, the wind is trying the handle.' }] }] })),
    ...[30, 31].map((x) => ({ x, y: 25, script: [{ say: 'A pole for tying up kites. Three are flying from it. One of them is a tablecloth.' }] })),
    {
      x: 22, y: 9,
      script: [{
        if: { flag: 'chapter4' },
        then: [{ say: ["THE WEATHER HOUSE. Warden Kestra. A slate hangs on the door: 'OUT. LOOK UP.'", 'The tally of days underneath has been rubbed out with a sleeve.'] }],
        else: [{ say: ["THE WEATHER HOUSE. Warden Kestra. A slate hangs on the door: 'Up top. Back when the wind is.'", 'Under it, in small letters: a tally of days. There are twenty-two.'] }],
      }],
    },
  ],
  items: [
    { id: 'gh_ledge', x: 40, y: 15, item: 'silver_lantern', n: 2 },
    { id: 'gh_mill', x: 3, y: 18, item: 'summit_salve' },
    { id: 'gh_platform', x: 17, y: 33, item: 'forge_tonic', hidden: true },
  ],
  npcs: [
    {
      id: 'wim', sprite: 'wim', name: 'Liftkeeper Wim', x: 20, y: 33, facing: 'right',
      script: [
        { say: 'Down to the Market? The trick is not to look at the bit where there is nothing.', who: 'Liftkeeper Wim' },
        { choice: ['Ride to the Drowned Market', 'Stay here'], into: 'lift_choice' },
        {
          if: { var: 'lift_choice', eq: 0 },
          then: [{ unset: 'lift_choice' }, { sfx: 'lift' }, { wait: 900 }, { warp: 'drowned_market', x: 28, y: 7, facing: 'down' }],
          else: [{ unset: 'lift_choice' }, { say: 'Good. I had just got the cushion warm.', who: 'Liftkeeper Wim' }],
        },
      ],
    },
    {
      id: 'hale', sprite: 'hale', name: 'Gatekeeper Hale', x: 27, y: 6, facing: 'down', cond: { not: { flag: 'pass_open' } },
      script: [{
        if: { flag: 'chapter4' },
        then: [{ say: ['Hear that? Every hour. My hat has not moved since Tuesday.', "The pass is full of snow, mind. I'm up there digging, every chance I get. Nearly through! Go and look."], who: 'Gatekeeper Hale' }],
        else: [{
        if: { flag: 'cliff_gate' },
        then: [{ say: "Turn a vane and the wind turns with it. If you get lost, go down. Down always works here.", who: 'Gatekeeper Hale' }],
        else: [
          { say: ["The summit bell calms the wind, and the bell has gone quiet. Yesterday it took two hats and a goat. The goat looked thrilled.", "But Osric has the old wind vanes turning again. That's enough for the cliffs. Not for the pass beyond. You want to go up?"], who: 'Gatekeeper Hale' },
          { set: 'cliff_gate' }, { sfx: 'door' }, { shake: 200 },
          { say: "There. It's open. Let the wind carry you, and keep your hat in your pocket.", who: 'Gatekeeper Hale' },
        ],
        }],
      }],
    },
    {
      id: 'linnet', sprite: 'linnet', name: 'Linnet', x: 24, y: 12, facing: 'up', night: { x: 22, y: 25, facing: 'up' },
      script: linnetTalk,
    },
    {
      id: 'tuck', sprite: 'tuck', name: 'Tuck', x: 28, y: 25, facing: 'right', wander: 1, night: 'home',
      script: [{ if: { flag: 'chapter4' }, then: [{ say: "SHE'S FLYING! Did you see? She went upside down and waved! At ME! She said tomorrow I can hold the string!", who: 'Tuck' }], else: [{ if: { quest: 'kite_race', done: true }, then: [{ say: "You WON? You beat Rudi's clock? Teach me. Teach me everything. Start with running.", who: 'Tuck' }], else: [{ say: ["I'm going to win the Kite Race! Warden Kestra won it six times. Then she stopped flying. Nobody will say why.", "Want to see the best launching spot? Go through the hedge by Fenna's shop. Don't tell. I already told everybody."], who: 'Tuck' }] }] }],
    },
    { id: 'osric', sprite: 'osric', name: 'Osric', x: 7, y: 17, facing: 'left', night: 'home', script: osricScript },
    kestraHome,
  ],
  onEnter: [{ if: { all: [{ quest: 'wind', done: false }, { not: { flag: 'chapter4_card' } }] }, then: [{ set: 'chapter4_card' }, { chapter: 'Chapter 4', sub: 'The Wind' }] }],
};

export const galeInn: MapData = {
  id: 'gale_inn', name: 'The Anchored Inn', area: 'galehook', tileset: 'interior', music: 'home', battleBg: 'galehook', indoor: true,
  rows: [
    '##############',
    '#PWHWwFWKWwHW#',
    '#.....f..B.B.#',
    '#CCC.....b.b.#',
    '#............#',
    '#.tT..tT...D.#',
    '#.c....c....p#',
    '#k..rrrr...xx#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 8, to: 'galehook', tx: 16, ty: 20, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'brisa', sprite: 'brisa', name: 'Brisa', x: 3, y: 4, facing: 'down',
      script: [
        { if: { night: true }, then: [{ say: "The beds are bolted down, the soup is thick on purpose, and the roof has only left once. Sleep well!", who: 'Brisa' }], else: [{ say: ['Welcome to the Anchored Inn! Everything here is nailed to something. If the floor creaks, that is it saying hello.', "Lamplighters stay free. The desk in the corner reaches Orlo's Vault."], who: 'Brisa' }] },
        { heal: true }, { sfx: 'heal' },
      ],
    },
  ],
  interacts: [
    { x: 9, y: 3, script: [{ rest: true }] },
    { x: 11, y: 3, script: [{ rest: true }] },
    { x: 11, y: 5, script: [{ say: "A lantern desk, nailed down twice. Its flame leans toward Wickham, and Orlo's Vault answers." }, { vault: true }] },
    { x: 1, y: 1, script: [{ say: "A photograph of a kite as big as a house. A girl hangs from it, laughing. 'KESTRA, 6TH WIN' is written below." }] },
    { x: 3, y: 1, script: [{ say: 'Guest book. Most entries end in the middle of a word, with a long line going off the page.' }] },
  ],
};

export const kiteShop: MapData = {
  id: 'kite_shop', name: "Fenna's Kites", area: 'galehook', tileset: 'interior', music: 'home', battleBg: 'galehook', indoor: true,
  rows: [
    '##########',
    '#WHPwwPHW#',
    '#S......S#',
    '#s.CCC..s#',
    '#........#',
    '#x......p#',
    '#xk.....k#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'galehook', tx: 27, ty: 19, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'fenna', sprite: 'fenna', name: 'Fenna', x: 6, y: 3, facing: 'down',
      script: [{ if: { all: [{ flag: 'chapter4' }, { not: { flag: 'fenna_kite' } }] }, then: [{ say: ['Kestra came in this morning. Took the red one off the wall, looked at the patches, and hugged me till my hat fell off.', "I've sold four hundred kites. That's the first one I ever gave back."], who: 'Fenna' }, { set: 'fenna_kite' }] }, { if: { night: true }, then: [{ say: "Can't fly a kite in the dark. You can still hold the string, though. It's nearly as nice.", who: 'Fenna' }], else: [{ say: "Kites, string, more string, and salves for people who ran out of string. Try the Summit Salve. It'd fix a cliff.", who: 'Fenna' }] }, { shop: 'fenna' }],
    },
  ],
  interacts: [
    { x: 3, y: 1, script: [{ if: { flag: 'chapter4' }, then: [{ say: "An empty frame. The label says 'SHE WANTED IT BACK.'" }], else: [{ say: "A red kite in a frame. The label says 'NOT FOR SALE. SHE MAY WANT IT BACK.'" }] }] },
    { x: 6, y: 1, script: [{ say: 'A drawing of every kind of knot. Half of them are labelled "no".' }] },
  ],
};

export const osricHouse: MapData = {
  id: 'osric_house', name: "Osric's House", area: 'galehook', tileset: 'interior', music: 'home', battleBg: 'galehook', indoor: true,
  rows: [
    '##########',
    '#WKWFWHwW#',
    '#BO.f...D#',
    '#b.......#',
    '#...tT...#',
    '#...c...x#',
    '#p.....xx#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'galehook', tx: 4, ty: 23, facing: 'down', sfx: 'door' }],
  npcs: [{ id: 'osric', sprite: 'osric', name: 'Osric', x: 6, y: 3, facing: 'down', cond: { night: true }, script: osricScript }],
  interacts: [
    { x: 8, y: 2, script: [{ say: "Plans for a very large weathervane, shaped like a bird. Every feather has its own number." }] },
    { x: 8, y: 5, script: [{ say: "Boxes of small brass roosters. One label says 'FACES THE WRONG WAY. HONEST ABOUT IT.'" }] },
  ],
};
