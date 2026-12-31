import type { MapData } from '../mapSchema';
import { breeWorries, emptyLampHouse, orloDesk } from './theLight';
import { dunnScript } from './wickham';
import { afterwards, ENDED } from './theEnding';

// Legend: # wall top  W wall  w window  P picture  K clock  H wall shelf  . floor  m exit mat  r rug
// B/b bed  t/T table  c chair  S/s bookshelf  F/f hearth  p plant  C counter  k barrel  x crate
// Q pedestal  L lantern rack  O stove  R bread counter  D desk  N nets

export const breeHouse: MapData = {
  id: 'bree_house', name: "Aunt Bree's Cottage", area: 'wickham', tileset: 'interior', music: 'home', battleBg: 'wickham', indoor: true,
  rows: [
    '##########',
    '#WwWKWwWS#',
    '#BOR.p..s#',
    '#b.......#',
    '#...tT...#',
    '#...c....#',
    '#.......p#',
    '####m#####',
  ],
  warps: [{ x: 4, y: 7, to: 'wickham', tx: 5, ty: 13, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'bree', sprite: 'bree', name: 'Aunt Bree', x: 6, y: 3, facing: 'down',
      script: [
        {
          if: { flag: 'got_starter' },
          then: [{ if: { quest: 'light', done: false }, then: [{
            if: { flag: 'rowan_remembers' },
            then: [{ say: ["Rowan's FOUND? Oh, that boy. He used to carry my flour up the hill, and pretend it was a baby.", "I'll put two more plates out. No, three. You bring that silly old man home as well."], who: 'Aunt Bree' }],
            else: breeWorries,
          }], else: [{ if: ENDED, then: afterwards('Aunt Bree',
            ['Orlo comes by for bread every morning, and he STAYS. Two hours, today! I know all about that goose.', "I had a cry, and then I had some cake. You did right, {player}. Now hold still, I'm fussing."],
            ["Your uncle's old hat is on the hook again. I'd put it away so I wouldn't have to look at it. Now I look at it.", "Nobody made me. That's the nice part. Now hold still, I'm fussing."]), else: [{
            if: { night: true },
            then: [{ say: ['Out past dark again! There, let me see to your team.', "Your bed's made. Sleep, or don't. I'm not your mother, I'm worse."], who: 'Aunt Bree' }],
            else: [{ say: ['A real Lamplighter! Come here, let me fuss over you.', '...There. Fussed. Now eat something. You look peaky.'], who: 'Aunt Bree' }],
          }] }] }, { heal: true }, { sfx: 'heal' }],
          else: [{ say: "Orlo's at the Lamp House. Big green roof, smells of burnt tea. Off you go!", who: 'Aunt Bree' }],
        },
      ],
    },
  ],
  interacts: [
    { x: 3, y: 2, script: [{ say: "Fresh bread. Aunt Bree's famous 'mostly not burnt' loaf." }] },
    { x: 8, y: 2, script: [{ say: "Books about the old lighthouse. One is titled 'Why Is It Dark: A Guess'." }] },
    { x: 1, y: 3, script: [{ if: { flag: 'got_starter' }, then: [{ rest: true }], else: [{ say: 'Your bed. Still warm. Tempting.' }] }] },
  ],
  onEnter: [
    {
      if: { not: { flag: 'intro_done' } },
      then: [
        { chapter: 'Chapter 1', sub: 'The New Lamplighter' },
        { face: 'bree', dir: 'player' },
        { say: ["You're up! Orlo has been by twice already.", 'He says today is the day. Lamp House, big green roof. Shoo!'], who: 'Aunt Bree' },
        { set: 'intro_done' }, { quest: 'main', stage: 0 },
      ],
    },
  ],
};

export const lampHouse: MapData = {
  id: 'lamp_house', name: 'The Lamp House', area: 'wickham', tileset: 'interior', music: 'home', battleBg: 'wickham', indoor: true,
  rows: [
    '##############',
    '#WSWwWFWwWWSW#',
    '#.s...f....s.#',
    '#............#',
    '#L...QQQ...D.#',
    '#............#',
    '#p...rrrr...p#',
    '#....rrrr....#',
    '#k..........x#',
    '######m#######',
  ],
  warps: [{ x: 6, y: 9, to: 'wickham', tx: 19, ty: 7, facing: 'down', sfx: 'door' }],
  npcs: [
    {
      id: 'orlo', sprite: 'orlo', name: 'Keeper Orlo', x: 9, y: 3, facing: 'down', cond: { any: [{ not: { flag: 'chapter5' } }, ENDED] }, // gone, once Edda remembers him, until the light burns again
      script: [
        {
          if: ENDED,
          then: afterwards('Keeper Orlo',
            ['I tell a story about her every evening now, right there by the hearth. Half the town comes. Some of them bring stories back.', "It hurts, {player}. Every day. I wouldn't sell you a minute of it. Tea? ...No? Very wise."],
            ['People come and ask what they should keep. I say I have no idea. I say: sit down, tell me about it. Mostly they go home with all of it.', 'I kept Lise. All of her. Tea? ...No? Very wise.']),
          else: [{
          if: { not: { flag: 'got_starter' } },
          then: [
            { face: 'orlo', dir: 'player' },
            { say: ['Ah, {player}! Good timing. The tea is terrible, but the timing is perfect.', 'Every Lamplighter starts with a friend. Three Glims slept by the hearth last night. Choose one.'], who: 'Keeper Orlo' },
            { starter: true },
            { say: '{starter}! A fine match. It already likes you, I can tell.', who: 'Keeper Orlo' },
            { show: 'tamsin' }, { sfx: 'door' }, { move: 'tamsin', path: 'UUU', speed: 6 },
            { emote: 'tamsin', icon: 'alert' },
            { say: ['ORLO! Did I miss it?! ...I missed it. Fine. Then I pick THAT one. The {rival}. Strong against yours. Strategy!'], who: 'Tamsin' },
            { battle: 'tamsin_1', lose: 'continue' },
            { heal: true },
            { say: ["Okay, that was a warm-up. I'm going to find my brother, and I'm going to be the best Lamplighter on the Isles. In that order.", "See you around, {player}!"], who: 'Tamsin' },
            { move: 'tamsin', path: 'DDD', speed: 6 }, { hide: 'tamsin' }, { sfx: 'door' },
            { face: 'orlo', dir: 'player' },
            { say: "The Mossback Shrine's wick has been flickering. Would you look in on it? Take these lanterns. Raise one at a weakened wild Glim to bond with it.", who: 'Keeper Orlo' },
            { give: 'tin_lantern', n: 8 }, { give: 'lamplighter_badge' },
            { set: 'got_starter' }, { quest: 'main', stage: 1 }, { autosave: true },
          ],
          else: [{
            if: { all: [{ flag: 'shrine_done' }, { not: { flag: 'chapter1' } }] },
            then: [
              { face: 'orlo', dir: 'player' },
              { say: ["The Hush? Grey hoods, soft voices...", '...Old stories. Nothing for you to worry about. You did well today, {player}. Truly.'], who: 'Keeper Orlo' },
              { emote: 'orlo', icon: 'dots' },
              { say: 'Word came while you were out: the crews have cleared the Cinder Road. It leads to Cindermouth. Rest first. That is an order from a very old man.', who: 'Keeper Orlo' },
              { give: 'big_salve', n: 2 },
              { set: 'chapter1' }, { quest: 'main', done: true }, { chapter: 'Chapter 1 complete', sub: 'The Cinder Road is open' }, { autosave: true },
            ],
            else: [{
              if: { night: true },
              then: [{ say: ["Can't sleep either? I never do, much. The dark is very loud at my age.", 'Sit by the hearth as long as you like. It is good to have footsteps in here at night.'], who: 'Keeper Orlo' }],
              else: [{
              if: { flag: 'chapter4' },
              then: [{ say: ["So the bell at Galehook is ringing. On a still night you could hear it from the top of the lighthouse. Somebody I knew used to count along.", 'Do people really want to keep such things? The falling, and all of it? ...No, no. Only an old man wondering.'], who: 'Keeper Orlo' }],
              else: [{
              if: { flag: 'chapter3' },
              then: [{ say: ["Old silver, with a lamp on it? ...There was a lot of that about, once. Every keeper had a drawer full.", 'Sit down, {player}. You look tired. Everybody looks so tired lately.'], who: 'Keeper Orlo' }],
              else: [{
              if: { flag: 'chapter2' },
              then: [{
                if: { item: 'ferry_ticket' },
                then: [{ say: ['Brannoc asked after me? Ha. He makes a fine lamp, and he asks too many questions.', 'The fog has lifted at last. Skipper Juno will take you to the Drowned Market from the pier. Mind the edges.'], who: 'Keeper Orlo' }],
                else: [{ say: ['There is a glow over the mountain again. I could see it from my window, all night. I had forgotten how far a forge can shine.', 'A light like that draws things in. Stay by it for now, {player}. Brannoc will need you more than I do.'], who: 'Keeper Orlo' }],
              }],
              else: [{
              if: { flag: 'chapter1' },
              then: [{ say: ['The hearth will patch you up any time. And {player}... thank you for checking on the shrine.', 'The Cinder Road starts past it, at the north end of Mossback. Cindermouth is worth the walk.'], who: 'Keeper Orlo' }],
              else: [{ say: ['The shrine is north, through Mossback Trail. Walk softly near Glims; run, and they hear you.', 'If your team gets hurt, the hearth here will warm them right up.'], who: 'Keeper Orlo' }],
              }],
              }],
              }],
              }],
            }],
          }],
          }],
        },
      ],
    },
    { id: 'tamsin', sprite: 'tamsin', name: 'Tamsin', x: 6, y: 8, facing: 'up', cond: { flag: '__never__' } },
  ],
  interacts: [
    { x: 6, y: 2, script: [{ say: 'The hearth crackles. Your Glims feel warm and rested.' }, { heal: true }, { sfx: 'heal' }] },
    { x: 5, y: 4, script: [{ say: 'An empty pedestal. A little warm still.' }] },
    { x: 6, y: 4, script: [{ say: 'An empty pedestal. A little warm still.' }] },
    { x: 7, y: 4, script: [{ say: 'An empty pedestal. A little warm still.' }] },
    { x: 11, y: 4, script: [{ if: { flag: 'got_starter' }, then: orloDesk, else: [{ say: "Orlo's desk. A photo of a girl with a lantern is turned face-down." }] }] },
    {
      x: 1, y: 4,
      script: [{
        if: { flag: 'last_echo_seen' },
        then: [{ say: 'A rack of old lanterns, each with a name tag. One tag just says "Lise", in blue ink. You have seen that tag before, on a much smaller light.' }],
        else: [{ say: 'A rack of old lanterns, each with a name tag. One tag just says "Lise".' }],
      }],
    },
    { x: 2, y: 2, script: [{ say: "Logbooks of the lighthouse keepers. The last entry is a hundred years old." }] },
    { x: 11, y: 2, script: [{ say: "A book called 'Glims and Where They Come From'. Someone has underlined: memories need a place to land." }] },
  ],
  onEnter: emptyLampHouse,
};

export const dunnShack: MapData = {
  id: 'dunn_shack', name: "Dunn's Shack", area: 'wickham', tileset: 'interior', music: 'home', battleBg: 'wickham', indoor: true,
  rows: [
    '########',
    '#WwWWKW#',
    '#N....k#',
    '#......#',
    '#.tT..x#',
    '#.c....#',
    '###m####',
  ],
  warps: [{ x: 3, y: 6, to: 'wickham', tx: 31, ty: 19, facing: 'down', sfx: 'door' }],
  npcs: [{ id: 'dunn', sprite: 'dunn', name: 'Fisher Dunn', x: 4, y: 3, facing: 'down', cond: { night: true }, script: dunnScript }],
  interacts: [
    { x: 2, y: 4, script: [{ say: 'A photo of Fisher Dunn holding a fish bigger than himself. The fish looks smug.' }] },
    { x: 1, y: 2, script: [{ say: 'Fishing nets, carefully mended. Some knots look like Snailor shells.' }] },
  ],
  items: [{ id: 'dunn_shack_tea', x: 6, y: 4, item: 'clear_tea', hidden: true }],
};
