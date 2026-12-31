import type { Cmd, MapData } from '../mapSchema';
import { waylamp } from './waylamp';
import { ENDED, endingInWickham } from './theEnding';

const s = (n: number) => 's'.repeat(n);
const w = (n: number) => '~'.repeat(n);

/** Dunn fishes by day and sits in his shack at night, with the same quest. */
export const dunnScript: Cmd[] = [
  {
    if: { quest: 'lucky_float', done: true },
    then: [{ say: 'The fish are biting again. Coincidence? I think not.', who: 'Fisher Dunn' }],
    else: [{
      if: { item: 'lucky_float' },
      then: [
        { say: ['My float! You found it! Look at that little painted smile.', "Here. This was my mum's lantern. It'll serve a Lamplighter better than a fisherman."], who: 'Fisher Dunn' },
        { take: 'lucky_float' }, { give: 'brass_lantern', n: 2 }, { quest: 'lucky_float', done: true }, { sfx: 'jingle' },
      ],
      else: [
        { say: ['Lost my lucky float in Mossback, chasing a Kitefinch that stole my sandwich.', "It's got a smiling fish painted on it. If you spot it, I'd be grateful."], who: 'Fisher Dunn' },
        { quest: 'lucky_float', stage: 0 },
      ],
    }],
  },
];

/** The ferry is free, but only for people with a ticket. */
const ferryScript: Cmd[] = [{
  if: { item: 'ferry_ticket' },
  then: [
    {
      if: { flag: 'rode_ferry' },
      then: [{ say: 'There you are. Same seat? It is the dry one.', who: 'Skipper Juno' }],
      else: [{ say: ["Is that Brannoc's stamp? Then you're good both ways, for life. Mine or yours.", 'Next stop, the Drowned Market. It used to be a city. It still is, from the second floor up.'], who: 'Skipper Juno' }],
    },
    { choice: ['Sail to the Drowned Market', 'Stay in Wickham'], into: 'ferry_choice' },
    {
      if: { var: 'ferry_choice', eq: 0 },
      then: [{ unset: 'ferry_choice' }, { set: 'rode_ferry' }, { sfx: 'horn' }, { wait: 700 }, { warp: 'drowned_market', x: 21, y: 31, facing: 'up' }],
      else: [{ unset: 'ferry_choice' }, { say: 'Suit yourself. The sea is not in a hurry, and neither am I.', who: 'Skipper Juno' }],
    },
  ],
  else: [{ say: ['Sorry, no ticket, no trip. The Drowned Market is a long swim.', 'The Warden up in Cindermouth hands them out to Lamplighters who earn one.'], who: 'Skipper Juno' }],
}];

const gilScript: Cmd[] = [
  {
    if: { night: true },
    then: [{
      if: { quest: 'midnight_paper', done: true },
      then: [{ say: ['I read it every night now. Same page, same weather. Never gets old.', 'I bring a chair, too. Just in case the light comes back.'], who: 'Old Gil' }],
      else: [{
        if: { item: 'glowing_page' },
        then: [
          { say: ["That's it! Still bright enough to read by. Let's see... 'Fog by dawn. The keeper's little girl waved at every boat.'", 'Huh. I never knew the keeper had a little girl.', "Here, my gran's own salve. Thank you for sitting with me."], who: 'Old Gil' },
          { take: 'glowing_page' }, { give: 'big_salve', n: 3 }, { quest: 'midnight_paper', done: true }, { sfx: 'jingle' },
        ],
        else: [
          { say: ['My grandfather could read a newspaper out here at midnight, the light was that strong.', 'I kept his last one. The light soaked right into it. Then the wind took a page, and it only shows after dark.', 'My eyes are no good for hunting around at night. Yours look sharp, though.'], who: 'Old Gil' },
          { quest: 'midnight_paper', stage: 0 },
        ],
      }],
    }],
    else: [{
      if: { item: 'glowing_page' },
      then: [{ say: ["You found my page? Can't see a thing on it in daylight.", "Bring it to the end of the pier after dark. We'll read it together."], who: 'Old Gil' }],
      else: [{ say: ['Every Glim is a memory that is still warm.', "Treat 'em kindly. Somebody loved whatever they used to be.", "I sit at the end of the pier after dark, if you'd like some company."], who: 'Old Gil' }],
    }],
  },
];

// Legend: . grass  , flowers  " fern  : path  s sand  ~ sea  w shallows  d dock  D dock end  P loose plank
// T tree  b bush  h secret hedge  l lamp  S sign  B building  c crate  k barrel  n nets  p tidepool  e shell
export const wickham: MapData = {
  id: 'wickham',
  name: 'Wickham',
  area: 'wickham',
  tileset: 'wickham',
  music: 'wickham',
  nightMusic: 'wickham_night',
  beacon: { x: 46, y: -5 },
  battleBg: 'wickham',
  rows: [
    'TTTTTTTT::TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTT::TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT......::......BBBBBBB.......bbbbbbbbTT',
    'TT.,,...::......BBBBBBB.......b......bTT',
    'TT.,,...::S.....BBBBBBB.......b.S....bTT',
    'TT......::......BBBBBBB.......b......bTT',
    'TT..l...::......BBBBBBB...l...bbbhbbbbTT',
    'TT......::::::::::::::::::::::::::::::TT',
    'TT..,,.............:.......,,.........TT',
    'TT.BBBBB...........:......BBBBB.......TT',
    'TT.BBBBB....l......:......BBBBB.......TT',
    'TT.BBBBB,,.........:......BBBBB,,.....TT',
    'TT.BBBBB,,.........:......BBBBB,,.....TT',
    'TT...:.............:........:.........TT',
    'TT..::::::::::::::::::::::::::::::....TT',
    'TT.,,..............:..........BBBB....TT',
    'TT.,,....l.........:..........BBBB....TT',
    'TT.................:..........BBBB....TT',
    'TT.................:..........BBBB....TT',
    'TT.................:...........:..nk..TT',
    '...................:...........:........',
    s(5) + 'p' + s(27) + 'e' + s(6),
    s(16) + 'cc' + 'S' + 'dd' + s(14) + 'p' + s(4),
    s(8) + 'e' + s(3) + 'k' + s(6) + 'dd' + s(9) + 'dd' + s(8),
    s(2) + 'p' + s(16) + 'dd' + s(9) + 'dd' + s(8),
    w(3) + 'wwwwwwwwwwww' + w(4) + 'dd' + w(9) + 'dd' + w(8),
    w(4) + 'wwwwwwwwww' + w(5) + 'dd' + w(9) + 'dd' + w(8),
    w(19) + 'dd' + w(9) + 'dd' + w(8),
    w(19) + 'dd' + w(9) + 'dP' + w(8),
    w(19) + 'dd' + w(9) + 'DD' + w(8),
    w(19) + 'DD' + w(19),
    w(40),
  ],
  objects: [...waylamp('wickham').objects, { x: 21, y: 26, tile: 'ferry_stern' }, { x: 23, y: 26, tile: 'ferry_bow' }],
  buildings: [
    { x: 16, y: 2, w: 7, h: 5, roof: 'T', door: 3, sign: 1, chimney: 5 },
    { x: 3, y: 9, w: 5, h: 4, roof: 'R', door: 2, chimney: 3 },
    { x: 26, y: 9, w: 5, h: 4, roof: 'B', door: 2 },
    { x: 30, y: 15, w: 4, h: 4, roof: 'R', door: 1 },
  ],
  warps: [
    { x: 8, y: 0, to: 'mossback', tx: 6, ty: 38, facing: 'up', sfx: 'step' },
    { x: 9, y: 0, to: 'mossback', tx: 7, ty: 38, facing: 'up', sfx: 'step' },
    { x: 19, y: 6, to: 'lamp_house', tx: 6, ty: 8, facing: 'up', sfx: 'door' },
    { x: 5, y: 12, to: 'bree_house', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 31, y: 18, to: 'dunn_shack', tx: 3, ty: 5, facing: 'up', sfx: 'door' },
  ],
  signs: [
    { x: 10, y: 4, text: ['WICKHAM. Mind the gulls.', 'North: Mossback Trail.'] },
    { x: 32, y: 4, text: ["LOOKOUT. On a clear night you can see the great lighthouse.", "It hasn't shone in a hundred years."], later: { cond: ENDED, text: ['LOOKOUT. On a clear night you can see the great lighthouse.', '"It hasn\'t shone in a hundred years" has been crossed out, three times, by somebody very happy.'] } },
    { x: 18, y: 22, text: ['WICKHAM PIER. Ferry to the Drowned Market. Tickets, please.'] },
  ],
  interacts: [
    ...waylamp('wickham').interacts,
    { x: 28, y: 12, script: [{ say: "The Halloway house. A note on the door: 'Gone fishing. Back when the fish say so.'" }] },
  ],
  items: [
    { id: 'wk_plank', x: 31, y: 28, item: 'stamina_tonic', n: 2, hidden: true },
    { id: 'wk_lookout', x: 35, y: 3, item: 'rekindle' },
    { id: 'wk_beach', x: 2, y: 21, item: 'salve', hidden: true },
    { id: 'wk_page', x: 3, y: 5, item: 'glowing_page', shines: true, cond: { all: [{ quest: 'midnight_paper' }, { night: true }] }, onPick: [{ quest: 'midnight_paper', stage: 1 }] },
  ],
  npcs: [
    {
      id: 'tobin', sprite: 'tobin', name: 'Tobin', x: 10, y: 3, facing: 'down', night: { x: 33, y: 4, facing: 'up' },
      script: [{ if: { all: [ENDED, { night: true }] }, then: [{ say: "It goes round every twenty-four seconds! I counted! I'm allowed to stay up for it. I didn't even have to use the gap in the hedge.", who: 'Tobin' }], else: [{ if: { night: true }, then: [{ say: ["Shh! There's a gap in the hedge. Don't tell my mum.", "You can almost see the big lighthouse from here. It's the bit with no stars in it."], who: 'Tobin' }], else: [{ if: { flag: 'got_starter' }, then: [{ say: "Bring me back a cool feather from Mossback! Or a cool rock. I'm not picky.", who: 'Tobin' }], else: [{ say: "Orlo's been waiting for you! The Lamp House is the big one with the green roof.", who: 'Tobin' }] }] }] }],
    },
    {
      id: 'mara', sprite: 'mara', name: 'Mara', x: 13, y: 8, facing: 'down', wander: 2, night: { x: 12, y: 11, facing: 'down' },
      script: [{ if: { night: true }, then: [{ if: { quest: 'midnight_paper', stage: 0, done: false }, then: [{ say: ["A page that glows? There's something shining by the lamp near the Mossback road.", "It hums, too, just like the lamps do. I think it's waiting for somebody."], who: 'Mara' }], else: [{ say: ['Hear that? The street lamps hum at night.', "Filamite come and sit under them. I think they're waiting for somebody."], who: 'Mara' }] }], else: [{ say: ["My gran says the lighthouse kept the memories safe. Now they just... wander off and turn into Glims.", 'Honestly? The Glims are cuter than most memories.'], who: 'Mara' }] }],
    },
    {
      id: 'gil', sprite: 'gil', name: 'Old Gil', x: 24, y: 20, facing: 'down', night: { x: 19, y: 29, facing: 'down' },
      script: gilScript,
    },
    { id: 'juno', sprite: 'juno', name: 'Skipper Juno', x: 20, y: 26, facing: 'left', script: ferryScript },
    {
      id: 'nell', sprite: 'nell', name: 'Nell', x: 24, y: 13, facing: 'down',
      script: [{ if: { night: true }, then: [{ say: 'Lamplighters keep odd hours, so I do too. Need anything for the dark?', who: 'Nell' }], else: [{ say: ['Glims hear footsteps. Walk and they barely notice you. Run and they hear you coming, even from behind.', 'Circle around and walk into its back and your team gets the jump on it! Now, need any trail supplies?'], who: 'Nell' }] }, { shop: 'nell' }],
    },
    {
      id: 'wenna', sprite: 'wenna', name: 'Wenna', x: 4, y: 16, facing: 'right', night: 'home',
      script: [{ say: ['Scarfox nap in my garden. Most of them turn up around sunset. Shy little things.', "If one bolts, don't chase it. Come back slowly. That's how my husband courted me."], who: 'Wenna' }],
    },
    {
      id: 'dunn', sprite: 'dunn', name: 'Fisher Dunn', x: 34, y: 21, facing: 'left', night: 'home',
      script: dunnScript,
    },
    ...endingInWickham,
  ],
  triggers: [
    {
      x: 8, y: 2, w: 2, h: 1, cond: { not: { flag: 'got_starter' } },
      script: [
        { face: 'tobin', dir: 'player' }, { emote: 'tobin', icon: 'alert' },
        { say: "Wait! You can't go into Mossback without a Glim! Orlo's at the Lamp House.", who: 'Tobin' },
        { move: 'player', path: 'D' },
      ],
    },
  ],
  spawns: [
    { species: 'riggle', habitat: ['shallows'], levels: [9, 12], weight: 14, time: ['night'], region: { x: 3, y: 25, w: 12, h: 2 }, visitor: true, cond: { flag: 'chapter1' } },
    { species: 'snailor', habitat: ['shore', 'dock'], levels: [3, 5], weight: 30, pair: 0.2, cond: { flag: 'got_starter' } },
    { species: 'mimicrate', habitat: ['sand'], levels: [4, 5], weight: 16, cond: { flag: 'got_starter' } },
    { species: 'snailor', habitat: ['shore', 'sand'], levels: [3, 5], weight: 20, time: ['morning'], pair: 0.5, cond: { flag: 'got_starter' } },
    { species: 'kitefinch', habitat: ['sand'], levels: [3, 5], weight: 18, time: ['morning', 'day'], pair: 0.3, cond: { flag: 'got_starter' } },
    { species: 'scarfox', habitat: ['garden', 'grass'], levels: [3, 5], weight: 26, time: ['evening'], pair: 0.3, cond: { flag: 'got_starter' } },
    { species: 'filamite', habitat: ['garden', 'grass'], levels: [3, 5], weight: 26, time: ['night'], pair: 0.2, cond: { flag: 'got_starter' } },
    { species: 'scarfox', habitat: ['garden', 'grass'], levels: [3, 5], weight: 22, cond: { flag: 'got_starter' } },
  ],
  maxWild: 6,
};
