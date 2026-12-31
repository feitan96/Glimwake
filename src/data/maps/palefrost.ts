import type { Cmd, MapData } from '../mapSchema';
import { birkOpens, birkWaits, seaRoad } from './theLight';
import { almanacNote, snowInTown, tamsinAtInn } from './theSnow';
import { waylamp } from './waylamp';
import { endingInPalefrost, keptLanterns } from './theEnding';

const BIRK = 'Birk';

const andersAsks: Cmd[] = [
  { say: ['You have been out past the ropes? There is a bench by the lake, on the far shore. I used to skate there. We used to... I used to skate there.', 'I carved something on it once. My legs will not cross that ice now. Would you read it for me?'], who: 'Anders' },
  { choice: ["I'll find it", 'Maybe later'], into: 'anders_choice' },
  {
    if: { var: 'anders_choice', eq: 0 },
    then: [{ say: "Thank you. Look at all of it, please. Even if it's only my own name.", who: 'Anders' }, { quest: 'snowman', stage: 0 }],
    else: [{ say: 'Of course. She will still be here tomorrow. I will see to that.', who: 'Anders' }],
  },
  { unset: 'anders_choice' },
];

const andersHears: Cmd[] = [
  { say: ['You found the bench? Then there was a name. I can see it in your face.', 'Say it slowly.'], who: 'Anders' },
  { choice: ['Sigrid', 'Solveig', 'Sunniva'], into: 'anders_choice' },
  {
    if: { var: 'anders_choice', eq: 1 },
    then: [
      { unset: 'anders_choice' }, { sfx: 'heal' },
      { say: ['Solveig. ...Solveig! She laughed at my skating. For forty years! She had a purple hat, and she was NEVER late.', 'It hurts. Oh, there it is. Good. That is how I know it is really her.'], who: 'Anders' },
      { set: 'snowman_named' },
      { give: 'hot_cocoa', n: 3 }, { quest: 'snowman', done: true }, { autosave: true },
    ],
    else: [{ unset: 'anders_choice' }, { say: 'No... no, that is somebody else. A nice name. Not hers. Was that all of it? Think again, please.', who: 'Anders' }],
  },
];

/** Anders says the same by the snowman and at home, apart from what is on his mind there. */
const andersScript = (chat: string[], after: string[]): Cmd[] => [{
  if: { quest: 'snowman', done: true }, then: [{ say: after, who: 'Anders' }],
  else: [{
    if: { quest: 'snowman', stage: 1, done: false }, then: andersHears,
    else: [{
      if: { quest: 'snowman' }, then: [{ say: 'The bench is on the north shore of the lake. If you slide past it, that is how you know you are skating.', who: 'Anders' }],
      else: [{ if: { all: [{ flag: 'snow_ropes' }, { flag: 'anders_met' }] }, then: andersAsks, else: [{ say: chat, who: 'Anders' }, { set: 'anders_met' }] }],
    }],
  }],
}];

const signeAsks: Cmd[] = [
  { say: ['The ropes are up! Then somebody can go. Old Emil was our postman. He went out over the lake with one last letter, and he did not come home.', 'That was years ago. But a letter is a letter. It is still on its way.'], who: 'Signe' },
  { choice: ["I'll find it", 'Maybe later'], into: 'signe_choice' },
  {
    if: { var: 'signe_choice', eq: 0 },
    then: [{ say: 'There is a little island on the east side of the lake. He always rested there. If it says who it is for, take it to them. Please.', who: 'Signe' }, { quest: 'last_letter', stage: 0 }],
    else: [{ say: "It has waited this long. It's very patient, for paper.", who: 'Signe' }],
  },
  { unset: 'signe_choice' },
];

const gretaReads: Cmd[] = [
  { say: ["For me? I don't know any Emil. ...That's odd. My hands do.", "'Dear Greta. If the ice takes me, be as sad as you like, and then go skating. I was never sorry to be your brother.'"], who: 'Greta' },
  { take: 'last_letter' }, { wait: 500 }, { emote: 'greta', icon: 'heart' },
  { say: 'Emil. He was my little brother. I come here because he taught me to skate here. Oh, look at me. I am crying. I am so glad.', who: 'Greta' },
  { wait: 400 },
  { quest: 'last_letter', done: true }, { give: 'rekindle', n: 3 }, { autosave: true },
];

// Legend: . snow  , winter flowers  : cobbles  I ice  T pine (2x2)  b bush  h bush you can walk through  r rock
// l lamp  S sign  Y paper tag on a stake  M postbox  X firewood
export const palefrost: MapData = {
  id: 'palefrost',
  name: 'Palefrost',
  area: 'palefrost',
  tileset: 'palefrost',
  music: 'palefrost',
  nightMusic: 'palefrost_night',
  battleBg: 'palefrost',
  snowing: true,
  onEnter: [{ if: { all: [{ quest: 'snow', done: false }, { not: { flag: 'chapter5_card' } }] }, then: [{ set: 'chapter5_card' }, { chapter: 'Chapter 5', sub: 'The Snow' }] }],
  rows: [
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTb::bTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTb::bTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTT..TT......TT.::.TT..TT..TT..TTTTTTTT',
    'TTTTTTTT..TT......TT.::.TT..TT..TT..TTTTTTTT',
    'TTTTTT...............::..BBBBBBBBB....TTTTTT',
    'TTTTTT....BBBBBB.b...::..BBBBBBBBB....TTTTTT',
    'TTTTTT....BBBBBB.....::..BBBBBBBBB.b..TTTTTT',
    'TTTTTT....BBBBBB..r..::..BBBBBBBBB....TTTTTT',
    'TTTT......BBBBBBX....::.SBBBBBBBBBX.....TTTT',
    'TTTT.....b..::::::::::::::::::..........TTTT',
    'TTTT..TT.............::.........b.......TTTT',
    'TTTT..TT.............::l..,,,.......,,Y.TTTT',
    'TTTT.........,,......::.TT..........TT..b.TT',
    'TTTT.................::.TT....r.....TT..b.TT',
    'TTTT..TTr...TT.......::...........TT....h.TT',
    'TTTT..TT....TT.......::....b......TT....b.TT',
    'TTTT.................::.................TTTT',
    'TTTT.BBBBBBBBb.l:::::::::::::l...BBBBBB.TTTT',
    'TTTT.BBBBBBBB..:::::::::::::::...BBBBBB.TTTT',
    'TTTT.BBBBBBBB..:::::::::::::::...BBBBBB.TTTT',
    'TTTT.BBBBBBBB..:::::::::::::::...BBBBBB.TTTT',
    'TTTTXBBBBBBBB..:::::::::::::::::::::....TTTT',
    'TTTT....::::::::::::::::::::::.S....Y...TTTT',
    'TTTT.b.....l.S.:::::::::::::::..,,......TTTT',
    'TTTT.....,,....:::::::::::::::.......r..TTTT',
    'TTTT...........l:::::::::::::l..........TTTT',
    'TTTT.................::.......BBBBBB....TTTT',
    'TTTT.....IIIII.......::.......BBBBBB....TTTT',
    'TTTT...IIIIIIIII.Y...::.......BBBBBB....TTTT',
    'TTTT..IIIIIIIIIII....::......bBBBBBB....TTTT',
    'TTTT..IIIII..IIII....:::::::::::::..M...TTTT',
    'TTTT..IIIII.rIIII....::.................TTTT',
    'TTTTTTIIIIIIIIIITT,,l::..Y......TT..TTTTTTTT',
    'TTTTTT.IIIIIIIIITT...::...,,....TT..TTTTTTTT',
    'TTTTTTTTTTIIII..b....:::::::::::..TTTTTTTTTT',
    'TTTTTTTTTT...........::.S...r.::..TTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTT::TTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTT::TTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTT::TTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTT::TTTTTTTTTTTT',
  ],
  buildings: [
    { x: 25, y: 6, w: 9, h: 5, roof: 'B', door: 4, sign: 2, chimney: 7 },
    { x: 10, y: 7, w: 6, h: 4, roof: 'T', door: 2, chimney: 4 },
    { x: 5, y: 19, w: 8, h: 5, roof: 'R', door: 3, sign: 1, chimney: 6 },
    { x: 33, y: 19, w: 6, h: 4, roof: 'T', door: 2, sign: 4 },
    { x: 30, y: 28, w: 6, h: 4, roof: 'B', door: 2, sign: 4 },
  ],
  objects: [
    ...keptLanterns,
    ...waylamp('palefrost').objects, ...seaRoad.objects,
    { x: 21, y: 2, tile: 'snowgate', cond: { not: { flag: 'snow_ropes' } } },
    { x: 25, y: 22, tile: 'snowman', cond: { not: { flag: 'snowman_named' } } }, { x: 25, y: 22, tile: 'snowman_named', cond: { flag: 'snowman_named' } },
    { x: 17, y: 13, tile: 'statue' }, { x: 13, y: 21, tile: 'sled' },
  ],
  warps: [
    ...seaRoad.warps,
    { x: 21, y: 41, to: 'galehook_cliffs', tx: 29, ty: 1, facing: 'down', sfx: 'step' },
    { x: 22, y: 41, to: 'galehook_cliffs', tx: 30, ty: 1, facing: 'down', sfx: 'step' },
    { x: 21, y: 0, to: 'snowfields', tx: 23, ty: 44, facing: 'up', sfx: 'step' },
    { x: 22, y: 0, to: 'snowfields', tx: 24, ty: 44, facing: 'up', sfx: 'step' },
    { x: 8, y: 23, to: 'palefrost_inn', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 35, y: 22, to: 'mikkel_shop', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 32, y: 31, to: 'post_office', tx: 5, ty: 6, facing: 'up', sfx: 'door' },
    { x: 29, y: 10, to: 'almanac_house', tx: 5, ty: 6, facing: 'up', sfx: 'door' },
    { x: 12, y: 10, to: 'anders_house', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
  ],
  signs: [
    { x: 24, y: 37, text: ['PALEFROST. Population: 61. Please check that you are one of them.', 'North: the square. South: the pass to Galehook. East: down to the sea.'] },
    { x: 24, y: 10, text: ['West: ANDERS. East: WARDEN EDDA. North: the snowfields.', 'Somebody has added: "This is a sign. You have read it."'] },
    { x: 31, y: 24, text: ["MIKKEL'S. You have been in here before. You liked it."] },
    { x: 13, y: 25, text: ['THE SECOND BLANKET. Inn. If you already have a room, your name is on the door.'] },
  ],
  interacts: [
    ...waylamp('palefrost').interacts, ...seaRoad.interacts,
    { x: 17, y: 30, script: [{ say: ['A paper tag: "POND. Frozen. You like skating."', 'Smaller, underneath: "You are bad at it. Go anyway."'] }] },
    { x: 36, y: 24, script: [{ say: 'A paper tag: "SNOW. It is not your fault."' }] },
    { x: 25, y: 34, script: [{ say: 'A paper tag: "TREE. It was here first. Say hello."' }] },
    { x: 38, y: 13, script: [{ say: 'A paper tag: "BUSH. Not Henrik." And in other writing: "Sorry, Henrik."' }] },
    { x: 36, y: 32, script: [{ say: 'The postbox is full. Every letter in it says who it is from. None of them say who it is for.' }] },
    ...[21, 22].map((x) => ({ x, y: 3, script: [{ if: { not: { flag: 'snow_ropes' } }, then: [{ say: 'A rope hangs across the road north, with a tag: "ROPED OFF. Please do not go and look for the people who went to look. BIRK"' }] }] })),
    ...[25, 26].flatMap((x) => [22, 23].map((y) => ({ x, y, script: [{
      if: { flag: 'snowman_named' },
      then: [{ say: ['The snowman wears a paper tag: "SOLVEIG. Skater. Never late."', 'Underneath, in big careful letters: "(this is a snowman) (the real one was better)"'] }],
      else: [{ say: ['A snowman in a purple hat and scarf. They are very old, and somebody has mended them many times.', 'Everything in Palefrost wears a name tag. The snowman does not.'] }],
    }] }))),
    ...[17, 18].flatMap((x) => [13, 14].map((y) => ({ x, y, script: [{ say: ['A statue of somebody holding up a lantern. The name is worn off the stone.', 'A tag hangs on its wrist: "WHO IS THIS?" And under that, in another hand: "Somebody kind, I think."'] }] }))),
    ...[13, 14].map((x) => ({ x, y: 22, script: [{ say: 'A sled with a parcel and a sack on it. The tag says: "SLED. You were on your way somewhere."' }] })),
    { x: 27, y: 10, script: almanacNote },
  ],
  items: [
    { id: 'pf_alley', x: 41, y: 14, item: 'rekindle', n: 2 },
    { id: 'pf_pond', x: 11, y: 32, item: 'silver_lantern', n: 2 },
    { id: 'pf_wood', x: 16, y: 10, item: 'hot_cocoa', hidden: true },
  ],
  npcs: [
    ...snowInTown,
    ...endingInPalefrost,
    {
      id: 'birk', sprite: 'birk', name: BIRK, x: 23, y: 5, facing: 'down', night: { x: 19, y: 25, facing: 'down' },
      script: [{
        if: { not: { flag: 'snow_ropes' } },
        then: [
          { say: ["Hello! I'm the watchman. My name is... (He looks down at his tag.) ...Birk! Good name. I should remember that one.", "Two people went out to the snowfields for firewood and forgot the way home. So I've tied guide ropes, post by post, and counted them twice."], who: BIRK },
          { set: 'snow_ropes' }, { sfx: 'door' },
          { say: "Same number both times! That means it's open. Follow the posts, and if you meet two people with a lot of firewood, send them home.", who: BIRK },
        ],
        else: [{
          if: { quest: 'light', stage: 1, done: false }, then: birkOpens,
          else: [{
          if: { flag: 'causeway_open' }, then: birkWaits,
          else: [{
          if: { flag: 'chapter5' },
          then: [{ say: ['People are putting their little grey lanterns out by the road. Warden Edda goes round with a sled and collects them.', 'She called me Birk this morning, before she read the tag! I had to go and stand behind the post office for a bit.'], who: BIRK }],
          else: [{
          if: { night: true },
          then: [{ say: ["All's well! I think. I wrote down what 'well' looks like, so I can check.", "Half the town keeps a little grey lantern by the bed now. They say it helps them sleep. They sleep all right. It's the mornings I don't like."], who: BIRK }],
          else: [{
            if: { flag: 'beat_firewood_crew' },
            then: [{ say: ["Nils came by and asked me which way home was. Then he read his own hat and ran off, shouting 'BLUE DOOR!'", 'Best thing I have seen all winter. I wrote it down.'], who: BIRK }],
            else: [{ say: ['The ropes are up! Follow the posts north. If a post says it is a post, that is one of mine.', 'The lake is all smooth ice. Slide from stone to stone, and look before you leap. Well. Before you slide.'], who: BIRK }],
          }],
          }],
          }],
          }],
        }],
      }],
    },
    {
      id: 'anders', sprite: 'anders', name: 'Anders', x: 24, y: 23, facing: 'right', night: 'home',
      script: andersScript(
        ['I build her every morning. I know just how she goes. The hat, the scarf, the head a bit to one side, as if she is about to laugh.', 'Pia asked me what to write on the tag. And I had it. I had it right here.'],
        ['Good morning, Solveig. There. I say it every day now, first thing, out loud.', "Tomorrow I'm going skating. Badly. She would insist."],
      ),
    },
    {
      id: 'pia', sprite: 'pia', name: 'Pia', x: 27, y: 26, facing: 'left', wander: 1, night: 'home',
      script: [{
        if: { flag: 'pia_tag' },
        then: [{ if: { flag: 'snowman_named' }, then: [{ say: ['I got to write the tag! S-O-L-V-E-I-G. Anders spelled it for me. He only had to stop once.', "That's four hundred and one. It's my best one."], who: 'Pia' }], else: [{ say: ["The grown-ups keep losing words. So I write them down and tie them on. Red string, because you can see it in the snow.", "There's a secret behind Mikkel's shop, where the bushes are. I put a tag on it that said SECRET. Then I took it off again."], who: 'Pia' }] }],
        else: [
          { say: ["Stop! You don't have a tag! What if you forget who you are, halfway down the road? Hold still.", "There. {player}. I did the big letters. I've written four hundred of these, and I'm nine."], who: 'Pia' },
          { give: 'name_tag' }, { set: 'pia_tag' }, { autosave: true },
        ],
      }],
    },
    {
      id: 'greta', sprite: 'greta', name: 'Greta', x: 18, y: 31, facing: 'left', night: 'home',
      script: [{
        if: { quest: 'last_letter', done: true },
        then: [{ say: ['I gave that grey lantern to Signe, to hold the door open. It is good at being heavy.', 'His name was Emil. He laughed at everything. Sit with me a minute? I have years of him to catch up on.'], who: 'Greta' }],
        else: [{ if: { item: 'last_letter' }, then: gretaReads, else: [{ say: ["I used to cry when I came here. Every winter. They tell me it was about my brother.", "Then somebody with a very soft voice gave me a little grey lantern. Now I just look at the ice. Isn't it lovely? It's only ice."], who: 'Greta' }] }],
      }],
    },
  ],
};

export const palefrostInn: MapData = {
  id: 'palefrost_inn', name: 'The Second Blanket', area: 'palefrost', tileset: 'interior', music: 'home', battleBg: 'palefrost', indoor: true,
  rows: [
    '##############',
    '#HWwFWPWKWwWH#',
    '#...f....B.B.#',
    '#..rrrr..b.b.#',
    '#CCC.........#',
    '#......tT..D.#',
    '#p.....c....p#',
    '#kk........xx#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 8, to: 'palefrost', tx: 8, ty: 24, facing: 'down', sfx: 'door' }],
  npcs: [
    tamsinAtInn,
    {
      id: 'runa', sprite: 'runa', name: 'Runa', x: 3, y: 3, facing: 'down',
      script: [
        {
          if: { quest: 'fourth_note', stage: 0 },
          then: [
            { say: ["How does it end? How does WHAT end? ...Oh! Was I humming? I'm always humming. I thought everybody had that one.", 'Hmm, hmm, hmm... and then down. A low one, like sitting in a good chair. My mother got it from a lighthouse, she said.'], who: 'Runa' },
            { quest: 'fourth_note', stage: 1 },
          ],
          else: [{
            if: { quest: 'fourth_note', done: true },
            then: [{ say: ['It has WORDS now. Did you do that? I woke up and it had words. There is a harbor in it, and a kettle.', "Somebody small was meant to fall asleep to it. I'll keep humming, in case she's still up."], who: 'Runa' }],
            else: [{
              if: { night: true },
              then: [{ say: "Everybody in bed? One, two, seven... Let's say yes. There's soup on the stove, and your blankets are warm. Both of them.", who: 'Runa' }],
              else: [{ say: ["Welcome to the Second Blanket! Or welcome back! I've stopped guessing. Sit by the fire, it's free for Lamplighters.", "The desk in the corner reaches Orlo's Vault. Such a kind man. He always writes to ask how everybody is sleeping."], who: 'Runa' }],
            }],
          }],
        },
        { heal: true }, { sfx: 'heal' },
      ],
    },
  ],
  interacts: [
    { x: 9, y: 3, script: [{ rest: true }] },
    { x: 11, y: 3, script: [{ rest: true }] },
    { x: 11, y: 5, script: [{ say: "A lantern desk with a tag: 'ORLO'S. Do not dust.' The flame leans south, and the Vault answers." }, { vault: true }] },
    { x: 1, y: 1, script: [{ say: "Guest book. The same guest has written 'Lovely! My first time here!' on nine different days." }] },
    { x: 8, y: 1, script: [{ say: "The clock wears a tag: 'CLOCK. Soup at six.' It is always nearly six." }] },
    { x: 6, y: 1, script: [{ say: "A painting of the whole town on skates. Small tags name everybody. Three of the tags just say 'us'." }] },
  ],
};

export const mikkelShop: MapData = {
  id: 'mikkel_shop', name: "Mikkel's", area: 'palefrost', tileset: 'interior', music: 'home', battleBg: 'palefrost', indoor: true,
  rows: [
    '##########',
    '#HWwWPWHW#',
    '#S.S..S.S#',
    '#s.s..s.s#',
    '#....CCC.#',
    '#x.......#',
    '#xk.....p#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'palefrost', tx: 35, ty: 23, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'mikkel', sprite: 'mikkel', name: 'Mikkel', x: 5, y: 3, facing: 'down',
      script: [
        {
          if: { night: true },
          then: [{ say: "Open late! It says CLOSED on the other side of the sign, but I can't find the other side.", who: 'Mikkel' }],
          else: [{ say: ["This is a shop. That's what it says on the door, and the door has never been wrong.", 'Try the cocoa. It is the one thing in town nobody has ever forgotten how to make.'], who: 'Mikkel' }],
        },
        { shop: 'mikkel' },
      ],
    },
  ],
  interacts: [
    { x: 1, y: 3, script: [{ say: "The shelf is labelled 'THINGS'." }] },
    { x: 3, y: 3, script: [{ say: "The shelf is labelled 'OTHER THINGS'." }] },
    { x: 8, y: 3, script: [{ say: "The shelf is labelled 'NOT SOUP'. It has been underlined twice." }] },
    { x: 5, y: 1, script: [{ say: "A mirror, once. The glass is covered in tags: 'MIKKEL. SHOPKEEPER. TALLER THAN HE LOOKS.'" }] },
  ],
};

export const postOffice: MapData = {
  id: 'post_office', name: 'The Post Office', area: 'palefrost', tileset: 'interior', music: 'home', battleBg: 'palefrost', indoor: true,
  rows: [
    '############',
    '#HHHHWwWKWP#',
    '#SSSS....D.#',
    '#ssss......#',
    '#....CCCC..#',
    '#x.........#',
    '#xx......kp#',
    '#####m######',
  ],
  warps: [{ x: 5, y: 7, to: 'palefrost', tx: 32, ty: 32, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'signe', sprite: 'signe', name: 'Signe', x: 6, y: 3, facing: 'down',
      script: [{
        if: { quest: 'last_letter', done: true },
        then: [{ say: ["You delivered it. After all these years! I stamped the ledger and everything. 'Arrived.'", "Greta has written back, you know. I've put it in the wall with the others. But that one has a name on it."], who: 'Signe' }],
        else: [{
          if: { quest: 'last_letter' },
          then: [{ say: 'The little island, on the east side of the lake. And if there is a name on the envelope, go to them, not to me.', who: 'Signe' }],
          else: [{
            if: { all: [{ flag: 'snow_ropes' }, { flag: 'signe_met' }] },
            then: signeAsks,
            else: [
              { set: 'signe_met' },
              {
                if: { night: true },
                then: [{ say: ["I read them at night. I shouldn't. But if I don't know who they're for, somebody ought to hear them.", "They're mostly about small things. 'Remember to eat.' 'I saw your bird again.'"], who: 'Signe' }],
                else: [{ say: ["Post! Is there anything for... no. You're new. Welcome. Sorry. It has been a long month.", "People here still write letters. They just can't think who to. I have a whole wall of them, for nobody."], who: 'Signe' }],
              },
            ],
          }],
        }],
      }],
    },
  ],
  interacts: [
    ...[1, 2, 3, 4].map((x) => ({ x, y: 3, script: [{ say: ['Pigeonholes, full to the top with letters that have no name on them.', "One is open: 'My dear. I have been meaning to tell you this for years, and I must do it today, because'"] }] })),
    { x: 9, y: 2, script: [{ say: "A lost property form. Under ITEM, somebody has written 'the word for it'." }] },
    { x: 10, y: 1, script: [{ say: 'A map of the Isles with a pin in every town. The biggest pin is in the lighthouse. Nobody has moved it in years.' }] },
  ],
};

export const andersHouse: MapData = {
  id: 'anders_house', name: "Anders' House", area: 'palefrost', tileset: 'interior', music: 'home', battleBg: 'palefrost', indoor: true,
  rows: [
    '##########',
    '#WWPFWwWH#',
    '#BO.f...S#',
    '#b......s#',
    '#...tT...#',
    '#...cc..p#',
    '#k.......#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'palefrost', tx: 12, ty: 11, facing: 'down', sfx: 'door' }],
  npcs: [{
    id: 'anders', sprite: 'anders', name: 'Anders', x: 6, y: 3, facing: 'down', cond: { night: true },
    script: andersScript(
      ['I set the table for two. I always do. Then I sit down and wonder who is late.', 'It is not a sad feeling, you know. It is like hearing somebody on the stairs.'],
      ['I still set the table for two. But now I know who I am talking to.', 'She says you should eat something. She says that to everybody.'],
    ),
  }],
  interacts: [
    { x: 3, y: 1, script: [{ say: 'A wedding photograph, in the snow. He is laughing. The face beside him has faded to white, under a purple hat.' }] },
    ...[4, 5].map((x) => ({ x, y: 4, script: [{ say: 'Two plates, two cups. One of the cups has never been used, and has been washed every day.' }] })),
    { x: 8, y: 3, script: [{ say: "Two coat hooks. One tag says 'MINE'. The other says 'HERS'. He has left the hook empty, in case." }] },
  ],
};
