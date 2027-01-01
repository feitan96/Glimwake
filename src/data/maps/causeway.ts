import type { Cmd, Cond, MapData } from '../mapSchema';
import { atTheDoor, doorAfter, doorScene } from './theLight';
import { ENDED, GROWN_XP } from './theEnding';

const tag = (x: number, y: number, text: string | string[]): { x: number; y: number; script: Cmd[] } => ({ x, y, script: [{ say: text }] });

/** The old marker lamps on the ice: flag, and where each one stands. */
const WAY_LAMPS = [['waylight_wreck', 34, 12], ['waylight_east', 30, 20], ['waylight_west', 13, 23]] as const;
const allLit: Cond = { all: WAY_LAMPS.map(([flag]) => ({ flag })) };

const lamp = (flag: string): Cmd[] => [{
  if: { flag },
  then: [{ say: 'The marker lamp burns, small and steady. You can see it from a long way off.' }],
  else: [{
    if: { quest: 'way_lights', stage: 0, done: false },
    then: [
      { set: flag }, { sfx: 'waylamp' }, { wait: 400 },
      { say: 'You hold your lantern to the old wick. It spits, and thinks about it, and catches.' },
      { if: allLit, then: [{ say: 'That was the last of them. Three lights, all in a line, from the shore to the island.' }, { quest: 'way_lights', stage: 1 }] },
      { autosave: true },
    ],
    else: [{ say: 'An iron lamp on three legs, frozen to the rock. It has been cold for a very long time.' }],
  }],
}];

const jonasAsks: Cmd[] = [
  { say: ['There used to be lamps on the ice, you know. Three of them, to show people the way. My gran lit them, and her gran before that.', "We're too old to slide about out there. You're not. Would you?"], who: 'Jonas' },
  { choice: ["I'll light them", 'Maybe later'], into: 'jonas_choice' },
  {
    if: { var: 'jonas_choice', eq: 0 },
    then: [{ say: 'One is by the wreck. The other two are out on the smooth ice, on the two little rocks. They only want a flame.', who: 'Jonas' }, { quest: 'way_lights', stage: 0 }],
    else: [{ say: "No hurry. They've been dark for a hundred years. They're good at it.", who: 'Jonas' }],
  },
  { unset: 'jonas_choice' },
];

const jonasThanks: Cmd[] = [
  { say: ['Marit! Marit, look! All three!', "MARIT: I am looking, you old goat. I'm looking.", 'Here. We packed far too much, as usual. Take it, and get home safe. You can see the way now.'], who: 'Jonas' },
  { emote: 'jonas', icon: 'heart' }, { emote: 'marit', icon: 'heart' }, { wait: 500 },
  { quest: 'way_lights', done: true }, { give: 'hot_cocoa', n: 5 }, { autosave: true },
];

const jonas: Cmd[] = [{
  if: { quest: 'way_lights', done: true },
  then: [{ say: ['Three lights on the ice. We count them every night before bed. One, two, three.', "Then Marit says 'still there', and I say 'still there', and we go to sleep."], who: 'Jonas' }],
  else: [{
    if: { quest: 'way_lights', stage: 1 }, then: jonasThanks,
    else: [{
      if: { quest: 'way_lights' },
      then: [{ say: 'Three lamps: one by the wreck, and two on the little rocks in the smooth ice. Watch where you slide!', who: 'Jonas' }],
      else: [{
        if: { flag: 'beat_lamp_walkers' }, then: jonasAsks,
        else: [{ say: "Sixty-one winters we've walked out here, Marit and I. She wants to battle you first. She always goes first.", who: 'Jonas' }],
      }],
    }],
  }],
}];

/** Wild levels on the Sea Road: once the light is back, stronger Glims come to see it. */
const sea = (from: number, to: number) => ({ levels: [from, to] as [number, number], later: { cond: ENDED, levels: [from + GROWTH, to + TOP_GROWTH] as [number, number], xp: GROWN_XP } });
const GROWTH = 9;
const TOP_GROWTH = 14; // no wild Glim is ever more than a level above the player's best, so a team at 45 does not meet these yet

const TOWER_AT = { x: 20, y: 40 };

// Legend: . dark turf  , heather  " dune grass gone gold  : old paving  s snowy sand  ~ open water  T tree (2x2)  b bush
// h bush you can walk through  r rock  S sign  f F fence  C campfire. Only there after dark: t sea ice  Z smooth ice  U rock  J heaped ice
export const causeway: MapData = {
  id: 'causeway',
  name: 'The Sea Road',
  area: 'lighthouse',
  tileset: 'lighthouse',
  music: 'sea_road',
  nightMusic: 'sea_road_night',
  battleBg: 'lighthouse',
  beacon: { x: TOWER_AT.x + 3, y: TOWER_AT.y + 2 },
  frozenSea: true,
  onEnter: [{ if: { all: [{ quest: 'light', done: false }, { not: { flag: 'chapter6_card' } }] }, then: [{ set: 'chapter6_card' }, { chapter: 'Chapter 6', sub: 'The Light' }] }],
  rows: [
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTT.....::.....TTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTT..b..::..b..TTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTT.........::.........TTTTTTTTTTTT',
    'TTTTTTTTTTTT...r....S::....r....TTTTTTTTTTTT',
    'TTTTTTTTssssssssssssssssssssssssssssTTTTTTTT',
    'TTTTTTTTsssesssssssssssssssssssessssTTTTTTTT',
    '~~~~ssssssssssssssssssssssssssssssssssss~~~~',
    '~~~~~~sssstttttttttttttttttttttttsss~~~~~~~~',
    '~~~~~~~~tttttttttttttttttttttttttttt~~~~~~~~',
    '~~~~~~~ttttttttttttttttttttttttttttttt~~~~~~',
    '~~~~~~~tttttttUttttttttttttttttssssstt~~~~~~',
    '~~~~~~tttssssttttttttttttttttttssssstt~~~~~~',
    '~~~~~~ttsssssstttttttttttttttttssssttt~~~~~~',
    '~~~~~~tttssssttttttUttttttttttttttttttt~~~~~',
    '~~~~~~~ttttttttttttttttttttttUttttttttt~~~~~',
    '~~~~~~~~tttttttttttttttttttttttttttt~~~~~~~~',
    '~~~~~~~~JJJJZJJJJJJZJZJJJJJJJJJJJZJJ~~~~~~~~',
    '~~~~~~~~JZZZZZZZZZZZZUZZZZZZZZZZUZZJ~~~~~~~~',
    '~~~~~~~~JZUZZZUZUZZZZUZZZZZZZsssUZZJ~~~~~~~~',
    '~~~~~~~~JZZZZZZZZZZZZZZZUZZUZsssZZZJ~~~~~~~~',
    '~~~~~~~~JUUZUZZZZZZZZZZZZUUZZZZZZZZJ~~~~~~~~',
    '~~~~~~~~JZZZsssZZUZZZZZZZZZZZZZZZZZJ~~~~~~~~',
    '~~~~~~~~JUUZsssZZZZZZUZZUZZZZZZZZZZJ~~~~~~~~',
    '~~~~~~~~JZUZZZZZUZZZZZZZZZZZZZZZZZZJ~~~~~~~~',
    '~~~~~~~~JJZJJJZJJJJJJJJJJZJJJZJJJJJJ~~~~~~~~',
    '~~~~~~~~tttttttttttttttttttttttttttt~~~~~~~~',
    '~~~~~~ttttttttttttttUtttttttttttttttt~~~~~~~',
    '~~~~~ttsssstttttttttttttttttttttttttt~~~~~~~',
    '~~~~~tssssssttttttttttttttttUttttttttt~~~~~~',
    '~~~~~ttsssstttttttttttttttttttttssstttt~~~~~',
    '~~~~~~ttttttttttUttttttttttttttsssssttt~~~~~',
    '~~~~~~~tttttttttttttttttttttttttssstttt~~~~~',
    '~~~~~~~~tttttttttttttttttttttttttttttt~~~~~~',
    '~~~~~~~sssstttttttttttttttttttttssss~~~~~~~~',
    '~~~~~ssssssssssssssssssssssssssssssss~~~~~~~',
    '~~~~sssssessssssssssssssssssssssessssr~~~~~~',
    '~~~~sssssssssssS::ssssssssssssssssssss~~~~~~',
    '~~~~..""..b.....::......"""".....bbbbb~~~~~~',
    '~~~~.""""...TT..::..........TT"""b...b~~~~~~',
    '~~~~.""""...TT..::..........TT"""h...b~~~~~~',
    '~~~~..""....r...::............"""bbbbb~~~~~~',
    '~~~~............::..........ffffffffff~~~~~~',
    '~~~~..TT........::..........F,,,,..,,F~~~~~~',
    '~~~~..TT.,,.....::..........F,..,,,.,F~~~~~~',
    '~~~~............::..........F,,......F~~~~~~',
    '~~~~......,.....::...........,,......F~~~~~~',
    '~~~~.r.....C....::..........F,,,..,,,F~~~~~~',
    '~~~~............::..........F,,.,,,.,F~~~~~~',
    '~~~~..b.....""""::..........ffffffffff~~~~~~',
    '~~~~r.......""""::::::::::::..........~~~~~~',
    '~~~~....,,..""""::::::::::::..b.......~~~~~~',
    '~~~~bbhb""""b.........::....""""......~~~~~~',
    '~~~~...b""""..TT......::....""""...r..~~~~~~',
    '~~~~...b""""..TT......::....""""....ss~~~~~~',
    '~~~~bbbb....""""......::......r.....ss~~~~~~',
    '~~~~~ssss...."""......::...........sss~~~~~~',
    '~~~~~~ssssssssssssssss::sssssssssssss~~~~~~~',
    '~~~~~~~ssssssssssssssssssssssssssss~~~~~~~~~',
    '~~~~~~~~~~~~sssssssssssssssssss~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  objects: [
    ...[0, 1, 2, 3, 4].flatMap((by) => [0, 1, 2].map((bx) => ({ x: TOWER_AT.x + bx * 2, y: TOWER_AT.y + by * 2, tile: `tower_${bx}_${by}` }))).filter((o) => o.tile !== 'tower_1_4' && o.y > TOWER_AT.y + 2),
    ...[0, 1].flatMap((by) => [0, 1, 2].flatMap((bx) => {
      const at = { x: TOWER_AT.x + bx * 2, y: TOWER_AT.y + by * 2 };
      return [{ ...at, tile: `tower_${bx}_${by}`, cond: { not: ENDED } }, { ...at, tile: `tower_lit_${bx}_${by}`, cond: ENDED }];
    })),
    { x: TOWER_AT.x + 2, y: TOWER_AT.y + 8, tile: 'tower_1_4', cond: { not: { flag: 'lighthouse_open' } } },
    { x: TOWER_AT.x + 2, y: TOWER_AT.y + 8, tile: 'tower_open', walk: true, cond: { flag: 'lighthouse_open' } },
    ...WAY_LAMPS.flatMap(([flag, x, y]) => [
      { x, y, small: true, tile: 'marklamp', cond: { not: { flag } } }, { x, y, small: true, tile: 'marklamp_lit', cond: { flag } },
    ]),
    { x: 31, y: 12, tile: 'wreck' }, { x: 34, y: 57, tile: 'wreck' }, { x: 8, y: 46, tile: 'tent' }, { x: 32, y: 46, tile: 'swing' },
    ...[17, 20, 25, 28].map((x) => ({ x, y: 56, small: true, tile: 'keeperstone' })),
  ],
  warps: [
    { x: 21, y: 0, to: 'palefrost', tx: 30, ty: 40, facing: 'up', sfx: 'step' },
    { x: 22, y: 0, to: 'palefrost', tx: 31, ty: 40, facing: 'up', sfx: 'step' },
  ],
  signs: [
    { x: 20, y: 5, text: ['THE SEA ROAD. Open from nightfall to dawn. South: the lighthouse.', 'Under it, in white paint: "The ice never breaks under anybody. It waits until you are ashore. Say thank you."'] },
    { x: 15, y: 38, text: ['LIGHTHOUSE ISLAND. Keepers and their families only.', 'Somebody has added, in a child\'s big letters: "AND ANYBODY WHO IS COLD."'] },
  ],
  interacts: [
    ...WAY_LAMPS.map(([flag, x, y]) => ({ x, y, script: lamp(flag) })),
    { x: 11, y: 48, script: [{ say: 'A small, tidy fire. Two mugs stand beside it, and a third one that nobody has used yet.' }, { rest: true }] },
    ...[22, 23].map((x) => ({ x, y: 49, script: doorAfter })),
    ...[31, 32].flatMap((x) => [12, 13].map((y) => tag(x, y, 'A fishing boat, frozen in with its nets still out. The name on the bow is "BACK BY SUPPER".'))),
    ...[34, 35].flatMap((x) => [57, 58].map((y) => tag(x, y, 'The lighthouse supply boat. Its last list is nailed to the mast: "Oil. Tea. Blue ink. Something for a cough."'))),
    ...[32, 33].flatMap((x) => [46, 47].map((y) => tag(x, y, ['A swing, much too low for you. The ropes are a hundred years old.', 'The garden is deep in snow and weeds, but the seat has been brushed clean. This morning, by the look of it.']))),
    tag(28, 46, ['Notches are cut into the gatepost, each a little higher than the last. "Four." "Five." "Six."', 'The highest one says "Six and a half", and is underlined twice.']),
    tag(17, 56, '"ASTA. Keeper for forty winters. She said the light was the easy part."'),
    tag(20, 56, '"BIRGER. Keeper for eleven winters. Mind the third step."'),
    tag(25, 56, '"INGE. Keeper for thirty winters. She painted the stripes, and then painted them again."'),
    tag(28, 56, ['The last stone had a name too. Somebody has rubbed it away, slowly, the way you would wash a cup.', 'A mug of tea stands in front of it, frozen solid. It smells burnt.']),
  ],
  triggers: [{ x: 22, y: 50, w: 2, cond: { quest: 'light', stage: 2, done: false }, script: doorScene }, ...atTheDoor.triggers],
  items: [
    { id: 'cw_wreck', x: 33, y: 14, item: 'silver_lantern', n: 3 },
    { id: 'cw_rock', x: 14, y: 24, item: 'forge_tonic', n: 3 },
    { id: 'cw_east', x: 33, y: 32, item: 'rekindle', n: 3 },
    { id: 'cw_pocket', x: 35, y: 40, item: 'hot_cocoa', n: 3 },
    { id: 'cw_cove', x: 5, y: 55, item: 'silver_lantern', n: 4 },
    { id: 'cw_garden', x: 36, y: 44, item: 'summit_salve', n: 3 },
    { id: 'cw_shells', x: 32, y: 37, item: 'clear_tea', n: 3, hidden: true },
  ],
  npcs: [
    { id: 'sten', sprite: 'sten', name: 'Sten', x: 12, y: 14, facing: 'right', trainer: 'sten', sight: 4 },
    { id: 'liv', sprite: 'liv', name: 'Liv', x: 11, y: 30, facing: 'right', trainer: 'liv', sight: 5 },
    { id: 'marit', sprite: 'marit', name: 'Marit', x: 15, y: 44, facing: 'right', trainer: 'lamp_walkers', sight: 3 },
    { id: 'jonas', sprite: 'jonas', name: 'Jonas', x: 13, y: 47, facing: 'left', script: jonas },
    { id: 'olaug', sprite: 'olaug', name: 'Olaug', x: 19, y: 50, facing: 'down', trainer: 'olaug', sight: 2 },
    { id: 'frode', sprite: 'frode', name: 'Frode', x: 32, y: 58, facing: 'left', trainer: 'frode', sight: 5 },
    ...atTheDoor.npcs,
  ],
  spawns: [
    { species: 'conchord', habitat: ['sand', 'shore'], ...sea(38, 40), weight: 16, time: ['morning', 'day', 'evening'] },
    { species: 'cargolem', habitat: ['rock', 'sand'], ...sea(38, 40), weight: 14, time: ['morning', 'day'] },
    { species: 'driftlop', habitat: ['ice', 'grass'], ...sea(37, 39), weight: 16, time: ['morning', 'day', 'night'], pair: 0.2 },
    { species: 'gustrel', habitat: ['grass', 'ice'], ...sea(37, 40), weight: 16, time: ['day'] },
    { species: 'porchmoth', habitat: ['garden', 'fern', 'grass'], ...sea(37, 39), weight: 18, time: ['evening', 'night'], pair: 0.3 },
    { species: 'toadstoic', habitat: ['fern'], ...sea(37, 39), weight: 12, time: ['evening', 'night'] },
    { species: 'yarnulf', habitat: ['ice', 'grass'], ...sea(38, 41), weight: 10, time: ['evening', 'night'] },
    { species: 'shroudsail', habitat: ['sand', 'rock', 'ice'], ...sea(38, 40), weight: 14, time: ['evening', 'night'] },
    { species: 'belfright', habitat: ['rock', 'grass'], ...sea(38, 40), weight: 12, time: ['night'] },
    { species: 'figurehaunt', habitat: ['sand', 'rock'], ...sea(39, 41), weight: 4, time: ['night'] },
  ],
  maxWild: 9,
};
