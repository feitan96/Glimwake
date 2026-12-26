import type { Cmd, MapData } from '../mapSchema';
import { turningWind, windvanes } from './windvane';

const RIDGE = 'wind_ridge';
const GULLY = 'wind_gully';
const FEATHERS = ['gc_feather_a', 'gc_feather_b', 'gc_feather_c'];

/** Picking up a feather. Osric wants to know once all three are found. */
const feather = (flag: string): Cmd[] => [
  { set: flag },
  { if: { all: FEATHERS.map((f) => ({ flag: f })) }, then: [{ say: 'That makes three. It hums a little in your hand, like a wire in the wind.' }, { quest: 'weathervane', stage: 1 }] },
];

const raceStart: Cmd[] = [
  { choice: ['Race!', 'Not now'], into: 'race_choice' },
  {
    if: { var: 'race_choice', eq: 0 },
    then: [{ unset: 'race_choice' }, { say: 'Kite up. Knees bent. Aaand... whoops, that was the wind. NOW go!', who: 'Marshal Rudi' }, { race: 'kite_race' }],
    else: [{ unset: 'race_choice' }],
  },
];

// Legend: ~ open sky  . high meadow  , flowers  " tall grass  : slate path  = rope bridge  r rock  b bush  C campfire
// S sign  V windsock  j pinwheel. The lanes of wind are listed under `winds`.
export const galehookCliffs: MapData = {
  id: 'galehook_cliffs',
  name: 'Galehook Cliffs',
  area: 'galehook',
  tileset: 'galehook',
  music: 'galehook_cliffs',
  battleBg: 'galehook',
  rows: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~..::..~~~~~~~~~~~~~~~',
    '~~~~~~~~r..."""""""..,...,...::...~~~~~~~~~~~~~~',
    '~~~~~~~...,."""""""...V.....S::..r.~~~~~~~~~~~~~',
    '~~~~~~.::::::::::::::::::::::::....~~~~~~~~~~~~~',
    '~~~~~~.:............"""""""""......~~~~~~~~~~~~~',
    '~~~~~~.:.,.........."""""""""..,...~~~~~~~~~~~~~',
    '~~~~~~.:....~~..b...r......r...b.~~~~~.....~~~~~',
    '~~~~~..:...b~~~~~~~~~~~~~~~~~~~~~~~~~..,..r.~~~~',
    '~~~~~..:....~~~~~~~~~~~~~~~~~~~~~~~~~.......~~~~',
    '~~~~~..::::.~~~~~~~~~~~...~~~~~~~~~~~.:::...~~~~',
    '~~~~~~.....~~~~~~~~~~~~~=~~~~~~~~~~~~.r...,.~~~~',
    '~~~~~~~~~~~~~~~.........:........~~~~~...b.~~~~~',
    '~~~~~~~~~~~~~~."""""....:..."""""..~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~."""""....:.S........~~~~~~~....~~',
    '~~~~~~~~~~~~~~..r.TT.r..::::::::::.~~~~~~~..,.r~',
    '~~~~~~~~~~~~~~..,.TT....:....,.....~~~~~~~.....~',
    '~~~~~~~~~~~~~~..."""""..:..r..V,...~~~~~~~.r...~',
    '~~~~~~~~~~~~~~~~....b............~~~~~~~~~...~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~......""""""..b....."""""""b"..~~~~~~~~~~~',
    '~~~~~..:....""""""......:."""""""""....~~~~~~~~~',
    '~~~~~..:....""""""..,...:.""""""""".,..~~~~~~~~~',
    '~~~~~..::::::::::::...,.:.S............~~~~...~~',
    '~~~~~.............:.....:..r..::::::::.~~~~.,..~',
    '~~~~~rrrrr........:.....:.....:........~~~~....~',
    '~~~~~.....r.......:::::::::::::."""""..~~~~....~',
    '~~~~~...r.r...,...:.......""".:."""""..~~~~r..~~',
    '~~~~~.....r...TT.S:.TT,...""".:."""""..~~~~~~~~~',
    '~~~~~.........TT..:.TT....""".:."""""..~~~~~~~~~',
    '~~~~~.....r.......:.......""".:.......~~~~~~~~~~',
    '~~~~~~~...r..b....:..r...b........r..~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~........""""""""".....r...~~~~~~~~~~',
    '~~~~~~~~~~~.....r.:.""""""""".:...r.r..~~~~~~~~~',
    '~~~~~~~~~~..,.r...:.""""""""".:...r....~~~~~~~~~',
    '~~~~~~~~~~.j..C.V.:.V.........:...r....~~~~~~~~~',
    '~~~~~~~~~~...::::::::::::::::::...r....~~~~~~~~~',
    '~~~~~~~~~~..b.....:::::::.TT..TT.......~~~~~~~~~',
    '~~~~~~~~~~...""""""""S.::.TT.,TT..r....~~~~~~~~~',
    '~~~~~~~~~~~..""""""""..::..,...,..r....~~~~~~~~~',
    '~~~~~~~~~~~~.....b.....::.b.......r..~~~~~~~~~~~',
  ],
  winds: [
    { x: 18, y: 37, dir: 'up', len: 4 }, // meadow to terrace
    { x: 30, y: 33, dir: 'down', len: 4 }, // and back
    { x: 38, y: 26, dir: 'right', len: 5 }, { x: 43, y: 28, dir: 'left', len: 5 }, // terrace to its islet and back
    ...turningWind(RIDGE, false, { x: 24, y: 17, len: 6 }),
    { x: 34, y: 14, dir: 'right', len: 8 }, { x: 42, y: 16, dir: 'left', len: 8 }, // ridge to its islet and back
    ...turningWind(GULLY, true, { x: 11, y: 9, len: 27 }),
    { x: 7, y: 10, dir: 'down', len: 12 }, // the long way down from the summit
    // Gusts guard the two nooks. Nothing needed for a story or a quest is behind them.
    ...[11, 12].map((x) => ({ x, y: 33, dir: 'up' as const, len: 6, pulse: { off: 2, on: 1.6 } })),
    ...[32, 33].map((x) => ({ x, y: 44, dir: 'up' as const, len: 6, pulse: { off: 1.7, on: 1.7 } })),
  ],
  races: [{
    id: 'kite_race', seconds: 9, goal: { x: 12, y: 39, w: 5, h: 4 },
    win: [
      { sfx: 'jingle' },
      { say: ['You reach the camp with your kite still flying! Rudi comes puffing down behind you.'] },
      { say: ["That's a win! Nobody has beaten my clock since Kestra. She laughed the whole way down, every time.", 'Then came the fall. She hung up her kite. ...Here. Climbers\' prize. You earned it.'], who: 'Marshal Rudi' },
      { give: 'summit_salve', n: 3 }, { quest: 'kite_race', stage: 0, done: true }, { autosave: true },
    ],
    lose: [
      { say: "Time! Up you come. No shame in it. I've lost to a sandwich bag.", who: 'Marshal Rudi' },
      { warp: 'galehook_cliffs', x: 29, y: 14, facing: 'down' },
    ],
  }],
  objects: [
    ...windvanes(RIDGE, ['down', 'up'], [[22, 23], [25, 15]]).objects,
    ...windvanes(GULLY, ['right', 'left'], [[40, 8]]).objects,
    { x: 16, y: 4, tile: 'windbell' }, { x: 29, y: 0, tile: 'windgate' }, { x: 12, y: 38, tile: 'tent' },
    ...[[2, 3], [16, 7], [28, 7], [44, 2], [40, 20], [1, 14], [9, 13], [12, 18], [29, 19], [1, 33], [41, 34], [22, 34], [5, 40], [42, 42]].map(([x, y]) => ({ x, y, tile: 'cloud' })),
    ...[[38, 2], [19, 7], [36, 12], [1, 24], [3, 18], [18, 19], [34, 20], [45, 21], [26, 35], [41, 31], [3, 36], [6, 44], [43, 38], [2, 9]].map(([x, y]) => ({ x, y, tile: 'cloudb' })),
  ],
  warps: [
    { x: 23, y: 45, to: 'galehook', tx: 28, ty: 1, facing: 'down', sfx: 'step' },
    { x: 24, y: 45, to: 'galehook', tx: 29, ty: 1, facing: 'down', sfx: 'step' },
  ],
  signs: [
    { x: 21, y: 43, text: ['GALEHOOK CLIFFS. The wind will carry you. Step into a lane and let it.', 'It carries you over the gaps too. Please do not look down to check.'] },
    { x: 17, y: 30, text: ['Lanes only go one way. To turn a lane round, turn its vane.', 'West nook: that wind comes in gusts. Watch the grass, then walk.'] },
    { x: 26, y: 25, text: ['UP: the ridge. The brass vane points where the wind blows.'] },
    { x: 26, y: 13, text: ['NORTH: the gully. EAST: a very small island with a very good view.', 'The way to the summit starts at the wrong end. That is not a riddle. Just go and see.'] },
    { x: 28, y: 2, text: ['THE PASS. North to Palefrost. Safe while the bell rings.', 'Under it, in fresh chalk: IT IS NOT RINGING.'] },
  ],
  interacts: [
    ...windvanes(RIDGE, ['down', 'up'], [[22, 23], [25, 15]]).interacts,
    ...windvanes(GULLY, ['right', 'left'], [[40, 8]]).interacts,
    { x: 14, y: 40, script: [{ say: 'A small fire, tucked in behind stones where the wind cannot find it.' }, { rest: true }] },
    ...[[16, 4], [17, 4], [16, 5], [17, 5]].map(([x, y]) => ({ x, y, script: [{ say: ['The summit bell, taller than you are. It should be ringing. The wind goes right through it without a sound.', 'You knock on the bronze. You feel it in your hand, but you hear nothing at all.'] }] })),
    ...[29, 30].map((x) => ({ x, y: 1, script: [{ say: 'Past the gate the wind is so strong that the snow falls sideways. Nobody could walk there now.' }] })),
  ],
  items: [
    ...([[45, 27], [45, 15], [9, 5]] as const).map(([x, y], i) => ({ id: FEATHERS[i], x, y, item: 'storm_feather', shines: true, cond: { quest: 'weathervane', done: false }, onPick: feather(FEATHERS[i]) })),
    { id: 'gc_west_nook', x: 6, y: 30, item: 'silver_lantern', n: 3 },
    { id: 'gc_east_nook', x: 37, y: 40, item: 'rekindle', n: 2 },
    { id: 'gc_pocket', x: 41, y: 7, item: 'summit_salve' },
    { id: 'gc_summit', x: 33, y: 4, item: 'summit_salve', n: 2 },
    { id: 'gc_ridge', x: 15, y: 15, item: 'forge_tonic', n: 2 },
    { id: 'gc_terrace', x: 36, y: 32, item: 'stamina_tonic', n: 2 },
    { id: 'gc_bell', x: 18, y: 5, item: 'clear_tea', n: 3, hidden: true },
  ],
  npcs: [
    { id: 'ansel', sprite: 'ansel', name: 'Ansel', x: 22, y: 27, facing: 'down', trainer: 'ansel', sight: 3 },
    { id: 'petra', sprite: 'petra', name: 'Petra', x: 33, y: 25, facing: 'down', trainer: 'petra', sight: 3 },
    { id: 'cosmo', sprite: 'cosmo', name: 'Cosmo', x: 32, y: 12, facing: 'down', trainer: 'cosmo', sight: 4 },
    { id: 'otis', sprite: 'otis', name: 'Otis', x: 22, y: 12, facing: 'right', trainer: 'rope_team', sight: 4 },
    {
      id: 'faye', sprite: 'faye', name: 'Faye', x: 22, y: 11, facing: 'right',
      script: [{ if: { flag: 'beat_rope_team' }, then: [{ say: "Otis checks every knot twice. I check Otis. That's what the rope is for, really.", who: 'Faye' }], else: [{ say: "Otis does the talking. I'm the one holding the rope.", who: 'Faye' }] }],
    },
    { id: 'nettie', sprite: 'nettie', name: 'Nettie', x: 23, y: 2, facing: 'down', trainer: 'nettie', sight: 3 },
    {
      id: 'rudi', sprite: 'rudi', name: 'Marshal Rudi', x: 29, y: 13, facing: 'down',
      script: [{
        if: { quest: 'kite_race', done: true },
        then: [{ say: "Want to fly it again? No prize this time. It's better without one.", who: 'Marshal Rudi' }, ...raceStart],
        else: [
          { if: { quest: 'kite_race' }, then: [{ say: ['From here to the camp in the south meadow, before my clock runs out. Run like you mean it!', 'And do look at the vane first. Winners make the wind work for them.'], who: 'Marshal Rudi' }],
            else: [{ say: ["I'm the marshal of the Galehook Kite Race! This year's field: nobody. The pass is shut and people are gloomy.", 'You have legs. From here to the camp in the south meadow, nine seconds. Try as often as you like!'], who: 'Marshal Rudi' }, { quest: 'kite_race', stage: 0 }] },
          ...raceStart,
        ],
      }],
    },
  ],
  spawns: [
    { species: 'kitefinch', habitat: ['fern', 'garden'], levels: [26, 28], weight: 24, time: ['morning', 'day'], pair: 0.3 },
    { species: 'gustrel', habitat: ['rock', 'grass'], levels: [28, 31], weight: 14, time: ['morning', 'day'] },
    { species: 'gustrel', habitat: ['rock', 'grass'], levels: [28, 31], weight: 18, time: ['evening'] },
    { species: 'bellowtoad', habitat: ['rock'], levels: [26, 28], weight: 14 },
    { species: 'scarfox', habitat: ['fern', 'grass'], levels: [26, 28], weight: 20, time: ['evening'], pair: 0.2 },
    { species: 'porchmoth', habitat: ['fern', 'garden'], levels: [27, 30], weight: 24, time: ['night'], pair: 0.2 },
    { species: 'belfright', habitat: ['grass', 'rock'], levels: [28, 31], weight: 14, time: ['night'] },
    { species: 'bellwether', habitat: ['grass', 'fern'], levels: [29, 31], weight: 8, region: { x: 6, y: 1, w: 28, h: 5 } },
    { species: 'bellwether', habitat: ['grass', 'fern'], levels: [29, 31], weight: 8, time: ['morning'], region: { x: 6, y: 1, w: 28, h: 5 } },
  ],
  maxWild: 8,
};
