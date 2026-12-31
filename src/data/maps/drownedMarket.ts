import type { Cmd, MapData } from '../mapSchema';
import { waylamp } from './waylamp';
import { afterwards, ENDED } from './theEnding';
import { corvinHearsIt } from './lowWell';

const ysoldeTalk: Cmd[] = [{
  if: { all: [{ flag: 'chapter3' }, { not: { night: true } }] },
  then: [{ say: ['North, he said. One way. The sea stops at the cliffs, so he went up. My sky-lift runs to Galehook, and Wim has my word that you ride free.', 'Behind the Counting House. Do take a coat. And no, still no discounts.'], who: 'Warden Ysolde' }],
  else: [{
  if: { night: true },
  then: [{ say: ['I like the square best with the stalls shut. You can hear the old city knocking about underneath.', 'My shop was down there. Third door past the clock. I still pay rent on it. A promise is a promise.'], who: 'Warden Ysolde' }],
  else: [{ say: 'Lamplighter! Lovely lantern. I would offer you forty for it. No? Good. Never take the first price.', who: 'Warden Ysolde' }],
  }],
}];

/** Act 3: what Ysolde knows, what it costs, and what she does about it. */
const ysoldeBattle: Cmd[] = [
  {
    if: { flag: 'ysolde_told' },
    then: [{ say: 'Back to haggle? Good. I do hate it when people take the first answer.', who: 'Warden Ysolde' }],
    else: [
      { say: ['The scarf boy. Yes, I know him. And I rented those grey people my hall. They said they helped folk who cannot sleep.', 'I cannot sleep either, love. So I did not ask questions, and I always ask questions.', 'What I know about Rowan has a price: show me you can carry it.'], who: 'Warden Ysolde' },
      { set: 'ysolde_told' },
    ],
  },
  { battle: 'ysolde' },
  { sfx: 'relight' }, { flash: true },
  { say: "Ysolde tears the Hush's page out of her ledger. All over the Market, one after another, the lamps are turned up." },
  { say: ['Rowan sailed north, one way. I asked what name to write down. He had to look at a note in his sleeve.', "The fare was paid from Wickham. Old silver, with a keeper's lamp stamped on it. You did not hear that from me."], who: 'Warden Ysolde' },
  { heal: true }, { give: 'silver_lantern', n: 5 },
  { set: 'chapter3' }, { quest: 'low_tide', done: true }, { chapter: 'Chapter 3 complete', sub: 'The Market keeps its lamps lit' }, { autosave: true },
];

/** Warden Ysolde keeps the Counting House by day and walks the square after dark. */
const ysoldeScript: Cmd[] = [{
  if: { not: { flag: 'met_ysolde' } },
  then: [
    { say: ["A Lamplighter, and with Brannoc's own ticket! He charged me triple for that ferry's engine. I admire the man.", 'Ysolde, Warden here. Now, business. People in grey are talking to our sailors\' families, down in the old market hall. They come back smiling at nothing.', 'Lantern Street, then east. I sell everything, love, but I will not sell that. Go and look.'], who: 'Warden Ysolde' },
    { set: 'met_ysolde' }, { quest: 'low_tide', stage: 1 },
  ],
  else: [{
    if: { item: 'lost_ledger' },
    then: [
      { say: ["That's it. 'Forty planks, Ama. Will pay when the nets sell.' 'Two hundred, the school.' They all think they still owe me. Watch this."], who: 'Warden Ysolde' },
      { take: 'lost_ledger' }, { sfx: 'confirm' }, { wait: 500 },
      { say: "Ysolde draws one long line through every page. 'Paid,' she says each time. Nobody had." },
      { say: 'Not a word to anyone. I have a reputation. Take this compass. A sailor paid me with it, and it has never once pointed at me.', who: 'Warden Ysolde' },
      { give: 'old_compass' }, { quest: 'lost_ledger', done: true }, { sfx: 'jingle' },
    ],
    else: [{
      if: { quest: 'low_tide', stage: 0 },
      then: [
        { say: ["Good, it's you. People in grey are talking to our sailors' families, down in the old market hall. They come back smiling at nothing.", 'Lantern Street, then east. I sell everything, love, but I will not sell that. Go and look.'], who: 'Warden Ysolde' },
        { quest: 'low_tide', stage: 1 },
      ],
      else: [{
      if: { quest: 'low_tide', stage: 3, done: false },
      then: ysoldeBattle,
      else: [{
      if: { quest: 'lost_ledger', done: false },
      then: [{ say: 'Low Street, below the gardens. The sea only lets go of it at night. If the way is wet, sit by the fire down there until dark.', who: 'Warden Ysolde' }],
      else: [{
        if: { quest: 'lost_ledger' },
        then: [{
          if: { quest: 'low_tide', done: false },
          then: [{ say: 'The grey ones were in the old market hall, east of Lantern Street. If they have moved on, they went by water. Try the wreck.', who: 'Warden Ysolde' }],
          else: [{
            if: { bonded: 'mournwell' },
            then: [{ say: ['So that is where it all went. I always wondered how we got up those hills with so little crying.', 'It carried mine too, then. All these years, and never sent a bill. I hope you feed it well, love.'], who: 'Warden Ysolde' }],
            else: [{
            if: ENDED,
            then: afterwards('Warden Ysolde',
              ['Everybody remembers what they owe me. It is dreadful for business. They keep trying to PAY.', 'I found the man who sold me my first boat. He is ninety. I bought it from him again, love. Full price.'],
              ['I still wake at the hour the water came. But it is quiet now. I put the sound of it down, and only the sound.', 'Somebody asked what it cost me. Imagine! For once in my life, love, I did not know.']),
            else: [{
            if: { flag: 'rowan_remembers' },
            then: [{ say: ['The scarf boy has his name back? Good. I wrote him down as "passenger, one way". I do not like to be wrong in a ledger.', 'I have crossed out "one way". No charge, love. Do not tell anyone about that either.'], who: 'Warden Ysolde' }],
            else: ysoldeTalk,
            }],
            }],
          }],
        }],
        else: [
          { say: ['Now, that job. My first ledger is still at my old shop on Low Street. Every plank I ever lent is in it.', 'The street is dry only at low tide, after dark. South of the old gardens, in the Sunken Streets. I would go, but these boots are silk.'], who: 'Warden Ysolde' },
          { quest: 'lost_ledger', stage: 0 },
        ],
      }],
      }],
      }],
    }],
  }],
}];

/** The haggling lesson: whoever says yes to the first offer has to try again. */
const haggle = (who: string, offer: string[], first: string, tooSoon: string, better: string[], deal: Cmd[]): Cmd[] => [
  { say: offer, who },
  { choice: [first, 'Raise an eyebrow'], into: 'haggle_choice' },
  {
    if: { var: 'haggle_choice', eq: 0 },
    then: [{ unset: 'haggle_choice' }, { say: tooSoon, who }],
    else: [{ unset: 'haggle_choice' }, { say: better, who }, ...deal],
  },
];

const corvinTalk: Cmd[] = [{
  if: { night: true },
  then: [{ say: ['Never dive after dark. Not because of anything down there. Because Posy stops serving pie at nine.', 'I found my old front door today. Knocked. Force of habit.'], who: 'Diver Corvin' }],
  else: [{ say: ["I bring up what people left behind. Kettles, mostly. You'd be amazed how many kettles.", 'Those stairs go down to Lantern Street. Most of it is only knee-deep now. I learned to ride a bicycle there.'], who: 'Diver Corvin' }],
}];

/** Corvin dives by day and dries off at the inn after dark. */
const corvinScript: Cmd[] = corvinHearsIt([{
  if: { item: 'mended_net' },
  then: haggle(
    'Diver Corvin',
    ["That's one of Ama's nets! I've wanted one for years.", 'I will give you this boot for it. It is a very good boot. There is only the one.'],
    'Take the boot',
    "Ha! No, no. Keep the net. Bibi sent you, didn't she? If I took it for a boot, she'd tell the whole Market. Try me again.",
    ['...All right. Put the eyebrow down. Two boots? No?', 'Then this. I found it in the old bakery, singing to itself. It ought to go to somebody who listens.'],
    [{ take: 'mended_net' }, { give: 'song_shell' }, { quest: 'haggling', stage: 2 }, { sfx: 'coin' }],
  ),
  else: corvinTalk,
}]);

const amaScript: Cmd[] = [{
  if: { item: 'lidless_kettle' },
  then: haggle(
    'Net-mender Ama',
    ['A kettle with no lid? Now that is what I call a flowerpot.', "I'll give you a nice bit of string for it. Hardly used."],
    'Take the string',
    'Oh, child. No. Put the string down. Bibi would never forgive either of us. Ask me again, and look less grateful.',
    ['Hm! That is a proper eyebrow. Fine, fine.', 'One small net, mended by me, for one flowerpot. Corvin has been begging me for one of these since spring.'],
    [{ take: 'lidless_kettle' }, { give: 'mended_net' }, { quest: 'haggling', stage: 1 }, { sfx: 'coin' }],
  ),
  else: [{
    if: { night: true },
    then: [{ say: 'Listen. Under the floor. That is the tide going through my old kitchen. It always did want more pepper.', who: 'Net-mender Ama' }],
    else: [{ say: ['A net is mostly holes. The trick is knowing which holes to keep.', 'People are the same. You remember the good bits and tie them tight.'], who: 'Net-mender Ama' }],
  }],
}];

const bibiScript: Cmd[] = [
  {
    if: { quest: 'haggling', stage: 2, done: false },
    then: [
      { say: ['A SONG SHELL? For my kettle? The one with NO LID?', "Lesson over. I have nothing left to teach you. Keep it, you earned it. A Snailor would sing its heart out with one of those."], who: 'Bibi' },
      { quest: 'haggling', done: true }, { sfx: 'jingle' },
    ],
    else: [{
      if: { not: { quest: 'haggling' } },
      then: [
        { say: ["You paid the ferry full price? It's FREE? ...Good. You have talent. Let me teach you to haggle.", "Here's a kettle with no lid. Swap it for something better, then swap that. One rule: never take the first offer. Start with Ama, west side."], who: 'Bibi' },
        { give: 'lidless_kettle' }, { quest: 'haggling', stage: 0 },
      ],
      else: [{
        if: { quest: 'haggling', done: false },
        then: [{ say: 'Still trading? Remember: eyebrow first, mouth second.', who: 'Bibi' }],
        else: [{
          if: { night: true },
          then: [{ say: 'Night prices are the same as day prices. I just say them more quietly.', who: 'Bibi' }],
          else: [{ say: 'Fresh salves! Dry socks! Slightly damp socks, half price! What do you need, love?', who: 'Bibi' }],
        }],
      }],
    }],
  },
  { shop: 'bibi' },
];

// Legend: d boardwalk  D its edge over the water  P loose plank  : old stone square  ~ water  O stepping stone  . grass
// , flowers  T tree (2x2)  b bush  H building on stilts  L lamp  S sign  W crate  K barrel  N nets  u planter
export const drownedMarket: MapData = {
  id: 'drowned_market',
  name: 'The Drowned Market',
  area: 'drowned_market',
  tileset: 'market',
  music: 'drowned_market',
  nightMusic: 'drowned_market_night',
  battleBg: 'market',
  rows: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~b......~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~..,..TT~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.,.,.TT~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~b.....b~~',
    '~~~~~~~~~~~~~~~ddHHHHHHHHHdd~~~~~~~~~~O~~~~~',
    '~~~~~~~~~~~~~~~ddHHHHHHHHHddddd~~~~~~~O~~~~~',
    '~~~ddHHHHHddN~~ddHHHHHHHHHddddd~~~~~~~O~~~~~',
    '~~~ddHHHHHddu~~ddHHHHHHHHHdddddWHHHHHddKK~~~',
    '~~~ddHHHHHdNd~~ddHHHHHHHHHdddddWHHHHHdddd~~~',
    '~~~ddHHHHHddd~~dudddddddddudddLSHHHHHddNd~~~',
    '~~~ddddddddddddLdddddddddddLddddHHHHHdddd~~~',
    '~~~LuddddddddddddddddddSddddddddddddddddd~~~',
    '~~~ddddddddLdDddddddddddddddddDdddddSdddd~~~',
    '~~~dddddddddW~dLddddddddddddLd~LdddddddLd~~~',
    '~~~DDDDddDDDD~dddddddddddddddd~dddddddddd~~~',
    '~~~~~~~dd~~~~~dddddddddddddddd~DDDDddDDDD~~~',
    '~~~ddddddddd~~ddd::::::::::ddd~~~~~dd~~~~~~~',
    '~~~NdHHHHHHH~~udd::::::::::ddu~~HHHHHHHdd~~~',
    '~~~ddHHHHHHH~~ddd::::::::::ddd~~HHHHHHHdW~~~',
    '~~~duHHHHHHH~~ddd::::::::::ddd~~HHHHHHHdW~~~',
    '~~~ddHHHHHHH~~ddd::::::::::ddd~~HHHHHHHdd~~~',
    '~~~ddHHHHHHHddddd::::::::::dddddduddddddd~~~',
    '~~~ddddddddddddLddddddddddddLdKdddddddddd~~~',
    '~~~dLddddddddLdddddddddddddddddLdSddddddL~~~',
    '~~~DDDdddddddddddddLddddLdddddddddddddDDD~~~',
    '~~~~~~KddddDDDDDddddddddddDDDDDddddddW~~~~~~',
    '~~~~~~KdddddddddddddSdddddddddddddddWW~~~~~~',
    '~~~~~~DDddDDDDDDDDDDDddDDDDDDDDDDddDDD~~~~~~',
    '~~~~~~~~dd~~~~~~~~~~~dd~~~~~~~~~~dd~~~~~~~~~',
    '~~~~~~~~dd~~~~~~~~~~~dd~~~~~~~~~~dd~~~~~~~~~',
    '~~~~~~~~DD~~~~~~~~~~~dd~~~~~~~~~~dP~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~dd~~~~~~~~~~DD~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~dd~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~DD~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  buildings: [
    { x: 17, y: 5, w: 9, h: 5, roof: 'B', door: 4, sign: 2 },
    { x: 5, y: 18, w: 7, h: 5, roof: 'R', door: 3, sign: 1, chimney: 5 },
    { x: 32, y: 18, w: 7, h: 4, roof: 'T', door: 3, sign: 5 },
    { x: 5, y: 7, w: 5, h: 4, roof: 'T', door: 2 },
    { x: 32, y: 8, w: 5, h: 4, roof: 'R', door: 2 },
  ],
  objects: [...waylamp('drowned_market').objects,
    { x: 21, y: 19, tile: 'oldclock' },
    { x: 16, y: 14, tile: 'stall_fish' }, { x: 19, y: 14, tile: 'stall_fruit' },
    { x: 23, y: 14, tile: 'stall_cloth' }, { x: 26, y: 14, tile: 'stall_odds' },
    { x: 23, y: 30, tile: 'ferry_stern' }, { x: 25, y: 30, tile: 'ferry_bow' },
    { x: 28, y: 4, tile: 'gondola' }, { x: 30, y: 4, tile: 'liftpost' },
    { x: 37, y: 12, tile: 'stairsdown' }, // the bottom half leads to the Sunken Streets
    { x: 1, y: 2, tile: 'sunkroof' }, { x: 11, y: 2, tile: 'sunkroofb' }, { x: 29, y: 2, tile: 'sunkroof' },
    { x: 33, y: 5, tile: 'sunkroofb' }, { x: 9, y: 4, tile: 'sunkroof' }, { x: 42, y: 15, tile: 'sunkroof' },
    { x: 14, y: 30, tile: 'sunkroofb' }, { x: 3, y: 29, tile: 'sunkroof' }, { x: 28, y: 33, tile: 'sunkroof' },
    { x: 39, y: 29, tile: 'sunkroofb' }, { x: 0, y: 14, tile: 'sunkroofb' },
  ],
  warps: [
    { x: 21, y: 9, to: 'counting_house', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 8, y: 22, to: 'market_inn', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 35, y: 21, to: 'lantern_shop', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 7, y: 10, to: 'ama_house', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 37, y: 13, to: 'sunken_streets', tx: 24, ty: 1, facing: 'down', sfx: 'step' },
    { x: 38, y: 13, to: 'sunken_streets', tx: 25, ty: 1, facing: 'down', sfx: 'step' },
  ],
  signs: [
    { x: 20, y: 27, text: ['THE DROWNED MARKET. Ground floor closed until further notice.', 'South: the ferry to Wickham.'] },
    { x: 31, y: 10, text: ['THE SKY-LIFT, up to Galehook. Property of Warden Ysolde. Do not rock it. Do not dare each other to rock it.'] },
    { x: 33, y: 24, text: ["LENNA'S LANTERNS. Silver made here. Fingerprints polished off for free."] },
    { x: 23, y: 12, text: ['THE COUNTING HOUSE. Warden Ysolde. Fair prices, and she decides what is fair.'] },
    { x: 36, y: 13, text: ['LANTERN STREET, and the Sunken Streets below. Wild Glims. Wet feet guaranteed.'] },
  ],
  interacts: [
    ...waylamp('drowned_market').interacts,
    ...[[21, 19], [22, 19], [21, 20], [22, 20]].map(([x, y]) => ({ x, y, script: [{ say: ['The top of the old clock tower. The other six floors are underwater.', 'It stopped at ten past four. Nobody has had the heart to correct it.'] }] })),
    ...[16, 17].map((x) => ({ x, y: 15, script: [{ say: 'Fish, laid out in order of how surprised they look.' }] })),
    ...[19, 20].map((x) => ({ x, y: 15, script: [{ say: 'Fruit from the roof gardens. The apples taste very slightly of the sea.' }] })),
    ...[23, 24].map((x) => ({ x, y: 15, script: [{ say: 'Cloth in every color that does not show a water mark.' }] })),
    ...[26, 27].map((x) => ({ x, y: 15, script: [{ say: "Odds and ends from below. A label says 'KETTLE (NO LID)'. There are eleven of those." }] })),
    { x: 34, y: 11, script: [{ say: "A card on the door: 'Moved upstairs. If upstairs floods, moved again.'" }] },
  ],
  items: [
    { id: 'dm_garden', x: 39, y: 1, item: 'silver_lantern', n: 2 },
    { id: 'dm_plank', x: 34, y: 31, item: 'forge_tonic', hidden: true },
    { id: 'dm_crates', x: 36, y: 26, item: 'big_salve', n: 2 },
  ],
  npcs: [
    {
      id: 'juno', sprite: 'juno', name: 'Skipper Juno', x: 22, y: 31, facing: 'left',
      script: [
        { say: 'Home to Wickham? The kettle is on, and the tide is as willing as it ever gets.', who: 'Skipper Juno' },
        { choice: ['Sail to Wickham', 'Stay here'], into: 'ferry_choice' },
        {
          if: { var: 'ferry_choice', eq: 0 },
          then: [{ unset: 'ferry_choice' }, { sfx: 'horn' }, { wait: 700 }, { warp: 'wickham', x: 19, y: 26, facing: 'up' }],
          else: [{ unset: 'ferry_choice' }, { say: "Take your time. I'm not going anywhere without you.", who: 'Skipper Juno' }],
        },
      ],
    },
    {
      id: 'wim', sprite: 'wim', name: 'Liftkeeper Wim', x: 29, y: 6, facing: 'down',
      script: [{
        if: { flag: 'chapter3' },
        then: [
          { say: "Ysolde says you ride free. She said it out loud, in front of people! Up to Galehook, then?", who: 'Liftkeeper Wim' },
          { choice: ['Ride to Galehook', 'Stay in the Market'], into: 'lift_choice' },
          {
            if: { var: 'lift_choice', eq: 0 },
            then: [{ unset: 'lift_choice' }, { sfx: 'lift' }, { wait: 900 }, { warp: 'galehook', x: 21, y: 33, facing: 'up' }],
            else: [{ unset: 'lift_choice' }, { say: 'Wise. Have lunch after, not before.', who: 'Liftkeeper Wim' }],
          },
        ],
        else: [{ say: ["This is the sky-lift. It goes up to Galehook, if Warden Ysolde says so. She hasn't said so.", 'She does like you, though. Find out what she wants, and then look very helpful.'], who: 'Liftkeeper Wim' }],
      }],
    },
    {
      id: 'bibi', sprite: 'bibi', name: 'Bibi', x: 18, y: 15, facing: 'down',
      script: bibiScript,
    },
    {
      id: 'stig', sprite: 'stig', name: 'Porter Stig', x: 28, y: 20, facing: 'left', wander: 2, night: { x: 30, y: 25, facing: 'down' },
      script: [{ if: { night: true }, then: [{ say: 'I count the planks at night. Four thousand and twelve. If you ever find a loose one, that one is mine to fix.', who: 'Porter Stig' }], else: [{ say: ["Mind the edges. Everybody falls in once. After that you're a local.", 'Stairs, streets, the good bakery, all under us. My gran could walk to the island from here. Imagine that.'], who: 'Porter Stig' }] }],
    },
    {
      id: 'nim', sprite: 'nim', name: 'Nim', x: 19, y: 23, facing: 'down', wander: 2, night: 'home',
      script: [{ say: ['I can hop all the way to the roof garden without getting wet! Behind the red house, over the stones.', 'I left something shiny there. Finders keepers. I already have six.'], who: 'Nim' }],
    },
    {
      id: 'lark', sprite: 'lark', name: 'Lark', x: 25, y: 18, facing: 'down', night: { x: 10, y: 24, facing: 'down' },
      script: [{ if: { flag: 'chapter3' }, then: [{ say: ['Maren knew the words! All of them! There is a verse about a goose.', 'I have been humming over a goose for eleven years.'], who: 'Lark' }], else: [{ if: { night: true }, then: [{ say: 'Slow songs after dark. Posy says the fast ones make the soup slosh.', who: 'Lark' }], else: [{ say: ["This tune's older than the flood. It used to have words.", "If you ever meet somebody who knows them, tell them I've been humming the gap."], who: 'Lark' }] }] }],
    },
    {
      id: 'maren', sprite: 'maren', name: 'Maren', x: 8, y: 30, facing: 'down', night: { x: 9, y: 26, facing: 'down' },
      cond: { not: { quest: 'low_tide', stage: 1, done: false } }, // she is down in the old hall
      script: [{ if: { flag: 'chapter3' }, then: [{ say: ["I told him all of it. The grey coats, and you, and the price of eels.", 'Lark knows a tune he used to whistle. I am teaching Lark the words. It still hurts. I would like to keep it, though.'], who: 'Maren' }], else: [{ if: { night: true }, then: [{ say: 'I leave a lamp in the window. It is silly, I know. He always said our window was the easiest one to find.', who: 'Maren' }], else: [{ say: ["My brother's boat came home without him last spring. I come here to tell him the news.", 'Today it was mostly about the price of fish. He would have had opinions.'], who: 'Maren' }] }] }],
    },
    { id: 'corvin', sprite: 'corvin', name: 'Diver Corvin', x: 35, y: 14, facing: 'right', night: 'home', script: corvinScript },
    { id: 'ysolde', sprite: 'ysolde', name: 'Warden Ysolde', x: 22, y: 18, facing: 'up', cond: { night: true }, script: ysoldeScript },
  ],
  onEnter: [{ if: { all: [{ quest: 'low_tide', done: false }, { not: { flag: 'chapter3_card' } }] }, then: [{ set: 'chapter3_card' }, { chapter: 'Chapter 3', sub: 'Low Tide' }] }],
};

export const marketInn: MapData = {
  id: 'market_inn', name: 'The Top Shelf Inn', area: 'drowned_market', tileset: 'interior', music: 'home', battleBg: 'market', indoor: true,
  rows: [
    '##############',
    '#WPwWKFWwWHwW#',
    '#.....f..B.B.#',
    '#CCC.....b.b.#',
    '#............#',
    '#.tT..tT...D.#',
    '#.c....c....p#',
    '#N..rrrr...kk#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 8, to: 'drowned_market', tx: 8, ty: 23, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'posy', sprite: 'posy', name: 'Posy', x: 4, y: 3, facing: 'down',
      script: [
        { if: { night: true }, then: [{ say: 'Soup, bed, dry blanket. In that order. No arguments after sundown.', who: 'Posy' }], else: [{ say: ['Welcome to the Top Shelf! This was the attic. The other three floors make a lovely aquarium.', "Lamplighters stay free. The desk in the corner reaches Orlo's Vault, if it hasn't got damp."], who: 'Posy' }] },
        { heal: true }, { sfx: 'heal' },
      ],
    },
    { id: 'corvin', sprite: 'corvin', name: 'Diver Corvin', x: 5, y: 5, facing: 'left', cond: { night: true }, script: corvinScript },
  ],
  interacts: [
    { x: 9, y: 3, script: [{ rest: true }] },
    { x: 11, y: 3, script: [{ rest: true }] },
    { x: 11, y: 5, script: [{ say: "A lantern desk. Its flame leans toward Wickham, and Orlo's Vault answers." }, { vault: true }] },
    { x: 2, y: 1, script: [{ say: 'A painting of the city before the flood. Somebody has added a tiny boat, just in case.' }] },
  ],
};

export const lanternShop: MapData = {
  id: 'lantern_shop', name: "Lenna's Lanterns", area: 'drowned_market', tileset: 'interior', music: 'home', battleBg: 'market', indoor: true,
  rows: [
    '##########',
    '#WHWwwWHW#',
    '#L..L...L#',
    '#..CCC...#',
    '#........#',
    '#L......A#',
    '#x......x#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'drowned_market', tx: 35, ty: 22, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'lenna', sprite: 'lenna', name: 'Lenna', x: 6, y: 3, facing: 'down',
      script: [{ if: { night: true }, then: [{ say: "I work best at night. How else would I know if they're any good?", who: 'Lenna' }], else: [{ say: "Silver holds a light more gently than brass. Shy Glims notice. They'll come to it twice as readily as to tin.", who: 'Lenna' }] }, { shop: 'lenna' }],
    },
  ],
  interacts: [
    { x: 8, y: 5, script: [{ say: "A small anvil with the Forge Guild's mark. A tag reads 'PAID IN FULL, FINALLY. B.'" }] },
  ],
};

export const countingHouse: MapData = {
  id: 'counting_house', name: 'The Counting House', area: 'drowned_market', tileset: 'interior', music: 'home', battleBg: 'market', indoor: true,
  rows: [
    '##############',
    '#WHPWwKwWPHHW#',
    '#S..........S#',
    '#s...CCCC...s#',
    '#............#',
    '#x..rrrrrr..x#',
    '#xx.rrrrrr..p#',
    '#k...........#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 8, to: 'drowned_market', tx: 21, ty: 10, facing: 'down', sfx: 'door' }],
  npcs: [{ id: 'ysolde', sprite: 'ysolde', name: 'Warden Ysolde', x: 6, y: 4, facing: 'down', night: 'home', script: ysoldeScript }],
  interacts: [
    { x: 8, y: 3, script: [{ say: "A ledger, open at 'P'. Planks, planks, planks, one parrot, planks. Every line is ticked off." }] },
    { x: 2, y: 6, script: [{ say: "Crates of ferry parts. The label says 'KEEP DRY' and somebody has drawn a sad face under it." }] },
  ],
};

export const amaHouse: MapData = {
  id: 'ama_house', name: "Net-mender Ama's House", area: 'drowned_market', tileset: 'interior', music: 'home', battleBg: 'market', indoor: true,
  rows: [
    '##########',
    '#WwWFWPwW#',
    '#BO.f..N.#',
    '#b.......#',
    '#...tT..N#',
    '#...c....#',
    '#p......k#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'drowned_market', tx: 7, ty: 11, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'ama', sprite: 'ama', name: 'Net-mender Ama', x: 6, y: 3, facing: 'down',
      script: amaScript,
    },
  ],
  interacts: [
    { x: 6, y: 1, script: [{ say: 'A photograph of a dry street. Two girls sit on the steps of a clock tower, squinting at the sun.' }] },
  ],
};
