import type { MapData } from '../mapSchema';
import { waylamp } from './waylamp';

const BIRK = 'Birk';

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
    'TTTTTTTTTTIIII..b....::...........TTTTTTTTTT',
    'TTTTTTTTTT...........::.S...r.....TTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
  ],
  buildings: [
    { x: 25, y: 6, w: 9, h: 5, roof: 'B', door: 4, sign: 2, chimney: 7 },
    { x: 10, y: 7, w: 6, h: 4, roof: 'T', door: 2, chimney: 4 },
    { x: 5, y: 19, w: 8, h: 5, roof: 'R', door: 3, sign: 1, chimney: 6 },
    { x: 33, y: 19, w: 6, h: 4, roof: 'T', door: 2, sign: 4 },
    { x: 30, y: 28, w: 6, h: 4, roof: 'B', door: 2, sign: 4 },
  ],
  objects: [
    ...waylamp('palefrost').objects,
    { x: 21, y: 2, tile: 'snowgate' }, { x: 25, y: 22, tile: 'snowman' }, { x: 17, y: 13, tile: 'statue' }, { x: 13, y: 21, tile: 'sled' },
  ],
  warps: [
    { x: 21, y: 41, to: 'galehook_cliffs', tx: 29, ty: 1, facing: 'down', sfx: 'step' },
    { x: 22, y: 41, to: 'galehook_cliffs', tx: 30, ty: 1, facing: 'down', sfx: 'step' },
    { x: 8, y: 23, to: 'palefrost_inn', tx: 6, ty: 7, facing: 'up', sfx: 'door' },
    { x: 35, y: 22, to: 'mikkel_shop', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
    { x: 32, y: 31, to: 'post_office', tx: 5, ty: 6, facing: 'up', sfx: 'door' },
    { x: 12, y: 10, to: 'anders_house', tx: 4, ty: 6, facing: 'up', sfx: 'door' },
  ],
  signs: [
    { x: 24, y: 37, text: ['PALEFROST. Population: 61. Please check that you are one of them.', 'North: the square. South: the pass to Galehook.'] },
    { x: 24, y: 10, text: ['West: ANDERS. East: WARDEN EDDA. North: the snowfields.', 'Somebody has added: "This is a sign. You have read it."'] },
    { x: 31, y: 24, text: ["MIKKEL'S. You have been in here before. You liked it."] },
    { x: 13, y: 25, text: ['THE SECOND BLANKET. Inn. If you already have a room, your name is on the door.'] },
  ],
  interacts: [
    ...waylamp('palefrost').interacts,
    { x: 17, y: 30, script: [{ say: ['A paper tag: "POND. Frozen. You like skating."', 'Smaller, underneath: "You are bad at it. Go anyway."'] }] },
    { x: 36, y: 24, script: [{ say: 'A paper tag: "SNOW. It is not your fault."' }] },
    { x: 25, y: 34, script: [{ say: 'A paper tag: "TREE. It was here first. Say hello."' }] },
    { x: 38, y: 13, script: [{ say: 'A paper tag: "BUSH. Not Henrik." And in other writing: "Sorry, Henrik."' }] },
    { x: 36, y: 32, script: [{ say: 'The postbox is full. Every letter in it says who it is from. None of them say who it is for.' }] },
    ...[21, 22].map((x) => ({ x, y: 3, script: [{ say: 'A rope hangs across the road north, with a tag: "ROPED OFF. Please do not go and look for the people who went to look. BIRK"' }] })),
    ...[25, 26].flatMap((x) => [22, 23].map((y) => ({ x, y, script: [{ say: ['A snowman in a purple hat and scarf. They are very old, and somebody has mended them many times.', 'Everything in Palefrost wears a name tag. The snowman does not.'] }] }))),
    ...[17, 18].flatMap((x) => [13, 14].map((y) => ({ x, y, script: [{ say: ['A statue of somebody holding up a lantern. The name is worn off the stone.', 'A tag hangs on its wrist: "WHO IS THIS?" And under that, in another hand: "Somebody kind, I think."'] }] }))),
    ...[13, 14].map((x) => ({ x, y: 22, script: [{ say: 'A sled with a parcel and a sack on it. The tag says: "SLED. You were on your way somewhere."' }] })),
    { x: 29, y: 10, script: [{ say: ["THE ALMANAC HOUSE. Warden Edda. A note is pinned to the door: 'GONE FOR A WALK.'", "Under it, in the same careful hand: 'If you are Edda: your scarf is on the hook, and you are doing fine.'"] }] },
  ],
  items: [
    { id: 'pf_alley', x: 41, y: 14, item: 'rekindle', n: 2 },
    { id: 'pf_pond', x: 11, y: 32, item: 'silver_lantern', n: 2 },
    { id: 'pf_wood', x: 16, y: 10, item: 'hot_cocoa', hidden: true },
  ],
  npcs: [
    {
      id: 'birk', sprite: 'birk', name: BIRK, x: 23, y: 5, facing: 'down', night: { x: 19, y: 25, facing: 'down' },
      script: [{
        if: { night: true },
        then: [{ say: ["All's well! I think. I wrote down what 'well' looks like, so I can check.", "Half the town keeps a little grey lantern by the bed now. They say it helps them sleep. They sleep all right. It's the mornings I don't like."], who: BIRK }],
        else: [{ say: ["Hello! I'm the watchman. My name is... (He looks down at his tag.) ...Birk! Good name. I should remember that one.", 'The snowfields are roped off. Two people went out for firewood and forgot which way home was.', "So I'm tying new guide ropes, post by post. It's slow. I keep losing count of the posts."], who: BIRK }],
      }],
    },
    {
      id: 'anders', sprite: 'anders', name: 'Anders', x: 24, y: 23, facing: 'right', night: 'home',
      script: [{ say: ['I build her every morning. I know just how she goes. The hat, the scarf, the head a bit to one side, as if she is about to laugh.', 'Pia asked me what to write on the tag. And I had it. I had it right here.'], who: 'Anders' }],
    },
    {
      id: 'pia', sprite: 'pia', name: 'Pia', x: 27, y: 26, facing: 'left', wander: 1, night: 'home',
      script: [{
        if: { flag: 'pia_tag' },
        then: [{ say: ["The grown-ups keep losing words. So I write them down and tie them on. Red string, because you can see it in the snow.", "There's a secret behind Mikkel's shop, where the bushes are. I put a tag on it that said SECRET. Then I took it off again."], who: 'Pia' }],
        else: [
          { say: ["Stop! You don't have a tag! What if you forget who you are, halfway down the road? Hold still.", "There. {player}. I did the big letters. I've written four hundred of these, and I'm nine."], who: 'Pia' },
          { give: 'name_tag' }, { set: 'pia_tag' }, { autosave: true },
        ],
      }],
    },
    {
      id: 'greta', sprite: 'greta', name: 'Greta', x: 18, y: 31, facing: 'left', night: 'home',
      script: [{ say: ["I used to cry when I came here. Every winter. They tell me it was about my brother.", "Then somebody with a very soft voice gave me a little grey lantern. Now I just look at the ice. Isn't it lovely? It's only ice."], who: 'Greta' }],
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
    {
      id: 'runa', sprite: 'runa', name: 'Runa', x: 3, y: 3, facing: 'down',
      script: [
        {
          if: { night: true },
          then: [{ say: "Everybody in bed? One, two, seven... Let's say yes. There's soup on the stove, and your blankets are warm. Both of them.", who: 'Runa' }],
          else: [{ say: ["Welcome to the Second Blanket! Or welcome back! I've stopped guessing. Sit by the fire, it's free for Lamplighters.", "The desk in the corner reaches Orlo's Vault. Such a kind man. He always writes to ask how everybody is sleeping."], who: 'Runa' }],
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
        if: { night: true },
        then: [{ say: ["I read them at night. I shouldn't. But if I don't know who they're for, somebody ought to hear them.", "They're mostly about small things. 'Remember to eat.' 'I saw your bird again.'"], who: 'Signe' }],
        else: [{ say: ["Post! Is there anything for... no. You're new. Welcome. Sorry. It has been a long month.", "People here still write letters. They just can't think who to. I have a whole wall of them, for nobody."], who: 'Signe' }],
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
    script: [{ say: ['I set the table for two. I always do. Then I sit down and wonder who is late.', 'It is not a sad feeling, you know. It is like hearing somebody on the stairs.'], who: 'Anders' }],
  }],
  interacts: [
    { x: 3, y: 1, script: [{ say: 'A wedding photograph, in the snow. He is laughing. The face beside him has faded to white, under a purple hat.' }] },
    ...[4, 5].map((x) => ({ x, y: 4, script: [{ say: 'Two plates, two cups. One of the cups has never been used, and has been washed every day.' }] })),
    { x: 8, y: 3, script: [{ say: "Two coat hooks. One tag says 'MINE'. The other says 'HERS'. He has left the hook empty, in case." }] },
  ],
};
