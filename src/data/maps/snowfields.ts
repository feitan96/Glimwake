import type { Cmd, MapData } from '../mapSchema';

/** The bench where Anders used to skate. The names on it only matter once somebody is looking for them. */
const bench: Cmd[] = [{
  if: { quest: 'snowman', stage: 0, done: false },
  then: [
    { say: ['Letters are carved into the bench, packed hard with ice. You hold your lantern close until it melts.', '"ANDERS + SOLVEIG. Forty winters. She is still better at it."'] },
    { quest: 'snowman', stage: 1 },
  ],
  else: [{
    if: { quest: 'snowman' },
    then: [{ say: '"ANDERS + SOLVEIG. Forty winters. She is still better at it."' }],
    else: [{ say: 'A bench for two, looking out over the ice. Something is carved into the wood, but it is packed with snow.' }],
  }],
}];

/** The humming door: it wants the fourth note, and only somebody who hums all day knows it. */
const hummingDoor: Cmd[] = [{
  if: { flag: 'echo_open' },
  then: [{ say: 'The door stands open. Cold air comes out, and somebody humming.' }],
  else: [{
    if: { quest: 'fourth_note', stage: 1 },
    then: [
      { say: 'Three notes, and a pause. Somebody is waiting for you.' },
      { choice: ['Hum a high note', 'Hum the same note', 'Hum a low note'], into: 'hum_choice' },
      {
        if: { var: 'hum_choice', eq: 2 },
        then: [
          { sfx: 'echo' }, { wait: 500 }, { shake: 400 }, { sfx: 'break' }, { set: 'echo_open' }, { quest: 'fourth_note', stage: 2 },
          { say: 'Down, like sitting in a good chair. The ice cracks from top to bottom, slides off the stone, and the way is open.' }, { autosave: true },
        ],
        else: [{ sfx: 'deny' }, { say: 'The humming stops. Then it starts again from the beginning, very patiently.' }],
      },
      { unset: 'hum_choice' },
    ],
    else: [
      { say: ['A stone doorway, frozen shut. The ice is as thick as your arm is long.', 'Somebody is humming on the other side. Three notes, then a pause, as if you ought to know the fourth.'] },
      { if: { not: { quest: 'fourth_note' } }, then: [{ quest: 'fourth_note', stage: 0 }] },
    ],
  }],
}];

const tag = (x: number, y: number, text: string | string[]): { x: number; y: number; script: Cmd[] } => ({ x, y, script: [{ say: text }] });

// Legend: . snow  , winter flowers  " frosted ferns  : packed path  z slick ice  T pine (2x2)  b bush  h bush you can walk through
// r rock  l lamp  S sign  Y paper tag on a rope post  X firewood  C campfire
export const snowfields: MapData = {
  id: 'snowfields',
  name: 'The Snowfields',
  area: 'palefrost',
  tileset: 'palefrost',
  music: 'snowfields',
  battleBg: 'palefrost',
  snowing: true,
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTT..........TT........TT......TT....TTTTTT',
    'TTTTTTTT""""""....TT........TT""""".TT....TTTTTT',
    'TTTTTT..""""""..TT.....::..r..""""".b...TTTTTTTT',
    'TTTTTT..""""""..TT....r::.....""""".....TTTTTTTT',
    'TTTTTT..""""""r..""""..::...........""""..TTTTTT',
    'TTTTTT..""""""...""""..:::::::::::..""""..TTTTTT',
    'TTTTTT...............YS::...........""""TTTTTTTT',
    'TTTTTT......:::::::::::::......r....""""TTTTTTTT',
    'TTTTTT........TT.......::.,.TT....TT""""..TTTTTT',
    'TTTTTT....,,..TT.....b.::.,.TT....TT......TTTTTT',
    'TTTTTT.....,...r.......::........,.r..TT..TTTTTT',
    'TTTTTThhbb.............::.............TT..TTTTTT',
    'TTTTTT..TTTTbbbzzzzzzzzzzzzzzzzzzbbbTTTTTTTTTTTT',
    'TTTTTT..TTTTbzzzzzzzzrrzzzzzzzrzzzzbTTTTTTTTTTTT',
    'TTTTTT..TTbzzzzzzzzzzzzzzzzzzzzrzzzzzbTTTTTTTTTT',
    'TTTTTT..TTbzzzzzzzzrzzzzrzrzzrzzzzzzzbTTTTTTTTTT',
    'TTTTTT..TTzzzzzzzzzzzzzzzzzzzzzzzzzzzzTTTTTTTTTT',
    'TTTTTT..TTzzzzzzzzzzzzzzzzzzzzzzrzzzzzTTTTTTTTTT',
    'TTTTTT..TTzzzz...zzzzzzzzzzzzzzz...zzzTTTTTTTTTT',
    'TTTTTT..TTzzzz...rzzzzzzzzzzzzzz...zzzTTTTTTTTTT',
    'TTTTTT..TTbzzzzzzzzzzzzzzrzrrzzzrzzzzbTTTTTTTTTT',
    'TTTTTT..TTbzzzzrrzrzrzzrzzzzzzzzzzzzzbTTTTTTTTTT',
    'TTTTTT..TTTTbzzzzzzzzzzzzzzzzzzzzzzbTTTTTTTTTTTT',
    'TTTTTT..TTTTbbbzzzzzzzzzzrzzzzzzzbbbTTTTTTTTTTTT',
    'TTTTbbhhbb................................TTTTTT',
    'TTTT..................l::S..b.............TTTTTT',
    'TTTTTTXXX.b...TT.......::.....TT....TT......TTTT',
    'TTTTTT........T""""""..::.,,..TT....TT...r..TTTT',
    'TTTTTT.........""""""..::..,....""""..TT....TTTT',
    'TTTTTT......r.."""""".Y::.......""""..TT....TTTT',
    'TTTT...r.....Y.........::.......""""......TTTTTT',
    'TTTT......:::::::::::::::...r...""""......TTTTTT',
    'TTTT....""""...........::Y............""""..TTTT',
    'TTTT...."""".........r.::.............""""..TTTT',
    'TTTT..TT""""TT....TT...::::::::::.C...""""..TTTT',
    'TTTT..TT""""TT....TT...::.............""""..TTTT',
    'TTTTTT..""""....TT..,,Y::...TT..........TT..TTTT',
    'TTTTTT........b.TT.....::S.rTT.......b..TT..TTTT',
    'TTTTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTT.::.TTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects: [
    { x: 23, y: 4, tile: 'icedoor', cond: { not: { flag: 'echo_open' } } }, { x: 23, y: 4, tile: 'icedoor_open', walk: true, cond: { flag: 'echo_open' } }, { x: 31, y: 13, tile: 'bench' }, { x: 36, y: 37, tile: 'tent' },
  ],
  warps: [
    { x: 23, y: 45, to: 'palefrost', tx: 21, ty: 1, facing: 'down', sfx: 'step' },
    { x: 24, y: 45, to: 'palefrost', tx: 22, ty: 1, facing: 'down', sfx: 'step' },
  ],
  signs: [
    { x: 25, y: 41, text: ['THE SNOWFIELDS. Follow the posts. Birk has counted them, twice.', 'West: firewood. East: the camp. North: the lake.'] },
    { x: 25, y: 29, text: ['THE LONG LAKE. Smooth ice. Once you slide, you slide until something stops you.', 'Stones are your friends. Plan from one to the next.'] },
    { x: 22, y: 10, text: ['West: open snow. East: the painter. Please admire something.', 'North: the old door. Nobody remembers what it was for.'] },
  ],
  interacts: [
    tag(22, 40, 'A tag on the guide rope: "POST 1. You have only just left. Is your scarf on?"'),
    tag(25, 36, 'A tag on the guide rope: "POST 9. Camp is to the east. Fire, tent, soup if Ivar has caught any."'),
    tag(22, 33, 'A tag on the guide rope: "POST 14. Or 15. Definitely a post."'),
    tag(13, 34, 'A tag on the guide rope: "FIREWOOD, THIS WAY. Home is the OTHER way. Nils, this means you."'),
    tag(21, 10, ['A tag in small, careful handwriting: "Edda. You like it up here. The lake is behind you, and so is home."', 'Underneath: "Be back before six. If it is after six: be back anyway."']),
    { x: 34, y: 38, script: [{ say: 'A good fire in a ring of stones. Whoever lit it left a second log, for you.' }, { rest: true }] },
    ...[23, 24].map((x) => ({ x, y: 5, script: hummingDoor })),
    ...[31, 32].flatMap((x) => [13, 14].map((y) => ({ x, y, script: bench }))),
  ],
  triggers: [{ x: 23, y: 5, w: 2, cond: { flag: 'echo_open' }, script: [{ sfx: 'step' }, { warp: 'echo_rooms', x: 19, y: 29, facing: 'up' }, { autosave: true }] }],
  items: [
    {
      id: 'sf_letter', x: 32, y: 22, item: 'last_letter', shines: true, cond: { quest: 'last_letter', done: false },
      onPick: [{ say: ['It was in a postman\'s satchel, frozen into the snow. One envelope, still sealed.', '"For GRETA, in the house by the pond. From Emil. Open it when the ice goes out."'] }, { quest: 'last_letter', stage: 1 }],
    },
    { id: 'sf_islet', x: 15, y: 22, item: 'hot_cocoa', n: 2 },
    { id: 'sf_woods', x: 6, y: 22, item: 'silver_lantern', n: 3 },
    { id: 'sf_north', x: 41, y: 14, item: 'rekindle', n: 2 },
    { id: 'sf_ferns', x: 39, y: 37, item: 'summit_salve', n: 2 },
    { id: 'sf_south', x: 9, y: 41, item: 'forge_tonic', n: 2 },
    { id: 'sf_firewood', x: 7, y: 30, item: 'clear_tea', n: 3, hidden: true },
  ],
  npcs: [
    { id: 'ivar', sprite: 'ivar', name: 'Ivar', x: 18, y: 29, facing: 'right', trainer: 'ivar', sight: 3 },
    { id: 'henrik', sprite: 'henrik', name: 'Henrik', x: 31, y: 36, facing: 'left', trainer: 'henrik', sight: 3 },
    { id: 'nils', sprite: 'nils', name: 'Nils', x: 9, y: 31, facing: 'right', trainer: 'firewood_crew', sight: 3 },
    {
      id: 'maja', sprite: 'maja', name: 'Maja', x: 9, y: 32, facing: 'right',
      script: [{
        if: { flag: 'beat_firewood_crew' },
        then: [{ say: ['We know the way home now! Follow the posts, turn left at the snowman. Nils wrote it on his hat.', "We'll go in a minute. It's just that it's so nice, knowing."], who: 'Maja' }],
        else: [{ say: "I have a map! It's a very good map. I think it's of somewhere else.", who: 'Maja' }],
      }],
    },
    { id: 'saga', sprite: 'saga', name: 'Saga', x: 20, y: 11, facing: 'right', trainer: 'saga', sight: 4 },
    { id: 'astrid', sprite: 'astrid', name: 'Astrid', x: 33, y: 9, facing: 'left', trainer: 'astrid', sight: 3 },
  ],
  spawns: [
    { species: 'globbit', habitat: ['fern', 'garden', 'grass'], levels: [30, 32], weight: 26, time: ['morning', 'day'], pair: 0.3 },
    { species: 'globbit', habitat: ['fern', 'garden'], levels: [30, 32], weight: 14, time: ['evening', 'night'] },
    { species: 'driftlop', habitat: ['grass', 'rock'], levels: [31, 34], weight: 16, time: ['morning'], pair: 0.2 },
    { species: 'driftlop', habitat: ['grass', 'rock'], levels: [31, 34], weight: 12, time: ['day', 'evening', 'night'] },
    { species: 'scarfox', habitat: ['fern', 'grass'], levels: [31, 33], weight: 16, time: ['evening'] },
    { species: 'gustrel', habitat: ['grass'], levels: [31, 33], weight: 14, time: ['day'] },
    { species: 'yarnulf', habitat: ['grass', 'fern'], levels: [33, 35], weight: 10, time: ['evening', 'night'] },
    { species: 'cargolem', habitat: ['rock'], levels: [31, 33], weight: 10, time: ['morning', 'day'] },
    { species: 'belfright', habitat: ['rock', 'grass'], levels: [32, 34], weight: 14, time: ['night'] },
  ],
  maxWild: 8,
};
