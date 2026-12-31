import type { BeamDef, Cmd, Cond, Facing, MapData } from '../mapSchema';

/** The Unlit Lighthouse: three floors, each one a room that Orlo tried to forget. */
const NEVER: Cond = { flag: '__never__' }; // echoes only appear while their memory plays
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });
const LISE = 'Lise';
const ORLO = 'Young Orlo';
const AGENT = 'Hush Agent';
const not = (flag: string): Cond => ({ not: { flag } });
const tag = (x: number, y: number, text: string | string[]): { x: number; y: number; script: Cmd[] } => ({ x, y, script: [say(text)] });

/** The steps along straight lines from point to point. */
export const trail = (...points: Array<[number, number]>): string => points.slice(1).map(([x, y], i) => {
  const [px, py] = points[i];
  return (x > px ? 'R' : 'L').repeat(Math.abs(x - px)) + (y > py ? 'D' : 'U').repeat(Math.abs(y - py));
}).join('');

/** What a floor needs before the stairs clear: its puzzle, the agent by the hook, and the grey lantern on it. */
const guarded = (floor: number, puzzle: string, waiting: string, battle: Cmd, agents: string[], memory: Cmd[]): Cmd[] => [{
  if: { flag: `lh${floor}_free` },
  then: [say('An empty hook. The room feels lived in again.')],
  else: [{
    if: { flag: puzzle },
    then: [
      battle,
      ...agents.map((id): Cmd => ({ hide: id })), { sfx: 'relight' }, { flash: true },
      ...memory,
      { set: `lh${floor}_free` }, { sfx: 'wind' }, say('The grey lantern goes out with a small click. The mist on the stairs thins, like steam from a cup.'), { autosave: true },
    ],
    else: [say(waiting, AGENT)],
  }],
}];
const hook = (floor: number, x: number, y: number) => [
  { x, y, tile: 'greylantern', small: true, cond: not(`lh${floor}_free`) }, { x, y, tile: 'emptyhook', small: true, cond: { flag: `lh${floor}_free` } },
];
const mist = (floor: number, x: number) => ({ x, y: 1, tile: 'mist', cond: not(`lh${floor}_free`) });
const misty = (floor: number, x: number, w: number) => Array.from({ length: w }, (_, i) => ({
  x: x + i, y: 2, script: [{ if: not(`lh${floor}_free`), then: [say('Grey mist hangs over the stairs. It comes from the lantern on the hook. When you step in, you forget why you were going up.')] }] as Cmd[],
}));
const hearth = (x: number, y: number) => ({ x, y, script: [say('A warm stove. Your Glims crowd round it and are soon rested.'), { heal: true }, { sfx: 'heal' }] as Cmd[] });
const below = (y: number, xs: number[], to: string, tx: number, ty: number, sfx: 'door' | 'step') => xs.map((x, i) => ({ x, y, to, tx: tx + i, ty, facing: 'down' as Facing, sfx }));

// ── 1. The Summer Kitchen ─────────────────────────────────────

/** The rugs, and the only way over them. A test walks it. */
export const RUGS = { x: 6, y: 5, w: 12, h: 6 };
export const RUG_START: [number, number] = [9, 11];
export const RUG_WAY = 'URRUULLLLUURRRRRDRRRUUU';

const wayTiles = (): Set<string> => {
  let [x, y] = RUG_START;
  return new Set([...RUG_WAY].map((c) => { x += c === 'R' ? 1 : c === 'L' ? -1 : 0; y += c === 'D' ? 1 : c === 'U' ? -1 : 0; return `${x},${y}`; }));
};
const snap: Cmd[] = [
  { sfx: 'bump' }, { shake: 200 }, { emote: 'player', icon: 'alert' },
  { if: not('lh1_snapped'), then: [{ set: 'lh1_snapped' }, say(['SNAP! That rug was a crocodile.', 'Back to the shore. The chalk footprints by the wall show how Lise went.'])] },
  { warp: 'lighthouse_1', x: RUG_START[0] + 1, y: RUG_START[1], facing: 'up' },
];
const crocodiles = (): NonNullable<MapData['triggers']> => {
  const safe = wayTiles();
  return Array.from({ length: RUGS.w * RUGS.h }, (_, i) => ({ x: RUGS.x + (i % RUGS.w), y: RUGS.y + Math.floor(i / RUGS.w) }))
    .filter(({ x, y }) => !safe.has(`${x},${y}`)).map((t) => ({ ...t, cond: not('lh1_crossed'), script: snap }));
};
const rugRow = (y: number) => Array.from({ length: RUGS.w }, (_, x) => 1 + ((x * 7 + y * 5 + ((x * y) % 3)) % 4)).join('');

const rugMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'lise' }, { show: 'papa' }, { camera: 'lise' }, { wait: 400 },
  say('The floor is the sea, Papa! And some of the rugs are crocodiles. I know which ones. Watch my feet!', LISE),
  { move: 'lise', path: RUG_WAY, speed: 4 }, { emote: 'lise', icon: 'heart' }, { wait: 300 },
  say('All the way across, and not one toe bitten! Well done, Captain Lise.', ORLO),
  { camera: 'player' }, { hide: 'lise' }, { hide: 'papa' }, { sfx: 'echo' },
];
const halfMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'papa' }, { show: 'liseTable' }, { camera: 'liseTable' }, { wait: 400 }, { emote: 'liseTable', icon: 'alert' },
  say('I am not six, Papa. I am six and a HALF. You always forget the half!', LISE), { emote: 'papa', icon: 'heart' },
  say('Never again. Tomorrow I will cut it into the gatepost, and underline it twice.', ORLO),
  { wait: 400 }, { camera: 'player' }, { hide: 'papa' }, { hide: 'liseTable' }, { sfx: 'echo' },
];
const agentOne = guarded(1, 'lh1_crossed', '...', { battle: 'hush_i' }, ['hushOne'], halfMemory);

// Legend: 1-4 rugs  U stairs up  V stairs down  m mat  F f stove  C O cooker  t T table  c chair  H P K w W walls
export const lighthouse1: MapData = {
  id: 'lighthouse_1', name: 'The Summer Kitchen', area: 'lighthouse', tileset: 'tower', music: 'lighthouse', battleBg: 'tower', indoor: true,
  rows: [
    '########################',
    '#WwWHHWWwWWPWWKWWwWUUWW#',
    '#CCOR..................#',
    '#.......tTc............#',
    '#......................#',
    ...[0, 1, 2, 3, 4, 5].map((y) => `######${rugRow(y)}######`),
    '#WWFWW............WPWWW#',
    '#..f...................#',
    '#......................#',
    '#p....................p#',
    '###########mm###########',
  ],
  objects: [mist(1, 19), ...hook(1, 16, 2), { x: 7, y: 12, tile: 'chalk', small: true }],
  warps: below(15, [11, 12], 'causeway', 22, 51, 'door'),
  interacts: [
    { x: 16, y: 2, script: agentOne }, ...misty(1, 19, 2), hearth(3, 12),
    { x: 7, y: 12, script: [say('Small footprints in chalk, and "THIS WAY PAPA".'), { if: not('lh1_crossed'), then: rugMemory }] },
    ...[8, 9].map((x) => tag(x, 3, 'Two cups. One is full of tea that smells burnt. The other is very small, and has a goose on it.')),
    tag(11, 1, 'A picture of the lighthouse, with light coming out of it in every color there is. The sun is wearing a hat.'),
    tag(14, 1, 'The clock has stopped. Somebody has written "BEDTIME" at seven and "REAL BEDTIME" at nine.'),
    tag(19, 11, ['A drawing of a crocodile, in crayon. Somebody has signed it "BY A CROCODILE".']),
  ],
  triggers: [
    ...crocodiles(),
    { x: 11, y: 13, w: 2, cond: not('lh1_crossed'), once: 'lh1_seen', script: [{ wait: 300 }, ...rugMemory] },
    { x: 6, y: 4, w: 12, cond: not('lh1_crossed'), script: [{ set: 'lh1_crossed' }, { sfx: 'sparkle' }, say('Not one toe bitten. Behind you the rugs are only rugs again.'), { autosave: true }] },
    { x: 19, y: 1, w: 2, cond: { flag: 'lh1_free' }, script: [{ sfx: 'step' }, { warp: 'lighthouse_2', x: 10, y: 12, facing: 'up' }] },
  ],
  items: [{ id: 'lh1_starglass', x: 17, y: 9, item: 'starglass_lantern', shines: true }, { id: 'lh1_salve', x: 22, y: 13, item: 'summit_salve', n: 2 }],
  npcs: [
    { id: 'hushOne', sprite: 'hush', name: AGENT, x: 17, y: 2, facing: 'down', cond: not('lh1_free'), script: agentOne },
    { id: 'lise', sprite: 'lise', name: LISE, x: RUG_START[0], y: RUG_START[1], facing: 'up', echo: true, cond: NEVER },
    { id: 'papa', sprite: 'keeper_young', name: ORLO, x: 13, y: 3, facing: 'down', echo: true, cond: NEVER },
    { id: 'liseTable', sprite: 'lise', name: LISE, x: 11, y: 3, facing: 'right', echo: true, cond: NEVER },
  ],
};

// ── 2. The Long Winter ────────────────────────────────────────

const STAR = { x: 17, y: 9 };
/** Sun from the west window, and the mirrors that can carry it to the glass star. A test finds the way. */
export const winterSun: BeamDef = {
  x: 4, y: 1, dir: 'down', goal: STAR,
  mirrors: [[13, 3], [13, 9], [14, 11], [2, 9], [4, 11], [17, 3], [3, 10], [2, 11]].map(([x, y], i) => ({ x, y, flag: `lh2_mirror_${i}` })),
};

const starMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'lise' }, { camera: 'lise' }, { emote: 'lise', icon: 'heart' }, { wait: 400 },
  say('Papa, LOOK! They are all over the ceiling! There are more in here than in the whole sky!', LISE),
  { show: 'papaBed' }, { wait: 300 }, say('Then you had better count them. And if you fall asleep, start again tomorrow.', ORLO),
  { wait: 400 }, { camera: 'player' }, { hide: 'lise' }, { hide: 'papaBed' }, { sfx: 'echo' }, { autosave: true },
];
const mirror = (flag: string): Cmd[] => [{
  if: { flag: 'lh2_star' },
  then: [say('The mirror stands just right. You leave it alone.')],
  else: [
    { sfx: 'select' }, { if: { flag }, then: [{ unset: flag }], else: [{ set: flag }] },
    { beam: [{ set: 'lh2_star' }, { sfx: 'relight' }, { flash: true }, { wait: 500 }, ...starMemory] },
  ],
}];
const winterMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'papa' }, { camera: 'papa' }, { wait: 400 },
  say('It is always dark at my end, Papa. The sun only comes in over there.', LISE),
  { move: 'papa', path: 'LL', speed: 4 }, { face: 'papa', dir: 'up' }, { wait: 300 },
  say('Then we will bring it to you. This house is full of mirrors. I will take it round the corners, one at a time.', ORLO),
  { show: 'lise' }, { camera: 'lise' }, { emote: 'lise', icon: 'dots' }, { wait: 300 },
  say('(She coughs for a while.) All the way to my star?', LISE),
  { camera: 'player' }, { hide: 'papa' }, { hide: 'lise' }, { sfx: 'echo' },
];
const bedMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'papaBed' }, { camera: 'papaBed' }, { wait: 500 },
  say('A young man sits beside the bed. It is made, with the blanket tucked in on both sides. Nobody is in it.'),
  { wait: 500 }, say('...and the big light goes round and round. Goodnight, little one.', ORLO),
  { wait: 700 }, { camera: 'player' }, { hide: 'papaBed' }, { sfx: 'echo' },
];
const agentTwo = guarded(2, 'lh2_star', 'Shh. It is always winter in here. Please do not touch the mirrors. She used to look at them.', { battle: 'hush_j' }, ['hushTwo'], bedMemory);

export const lighthouse2: MapData = {
  id: 'lighthouse_2', name: 'The Long Winter', area: 'lighthouse', tileset: 'tower', music: 'lighthouse', battleBg: 'tower', indoor: true,
  rows: [
    '######################',
    '#WWWwWWHHWWFWPWWWWUUW#',
    '#..........f........S#',
    '#...................s#',
    '#.p...x..............#',
    '#....................#',
    '#.......k............#',
    '#....................#',
    '#....x..p............#',
    '#.................Bc.#',
    '#.................bx.#',
    '#....................#',
    '#....................#',
    '##########VV##########',
  ],
  objects: [
    mist(2, 18), ...hook(2, 14, 2),
    { ...STAR, tile: 'glassstar', small: true, cond: not('lh2_star') }, { ...STAR, tile: 'glassstar_lit', small: true, cond: { flag: 'lh2_star' } },
    ...winterSun.mirrors.flatMap(({ x, y, flag }) => [{ x, y, tile: 'mirror_a', small: true, cond: not(flag) }, { x, y, tile: 'mirror_b', small: true, cond: { flag } }]),
  ],
  beam: winterSun,
  warps: below(13, [10, 11], 'lighthouse_1', 19, 3, 'step'),
  interacts: [
    { x: 14, y: 2, script: agentTwo }, ...misty(2, 18, 2), hearth(11, 2),
    { ...STAR, script: [{ if: { flag: 'lh2_star' }, then: [say('The glass star turns slowly. Small lights swim over the ceiling, more than you can count.')], else: winterMemory }] },
    ...winterSun.mirrors.map(({ x, y, flag }) => ({ x, y, script: mirror(flag) })),
    ...[9, 10].map((y) => tag(18, y, 'A small bed under a blue quilt. A very small lantern would just fit on the shelf beside it.')),
    tag(13, 1, 'A drawing of a treasure map. "MY TREASURE IS BEHIND THE BOOKS BY MY BED. DO NOT TELL PAPA."'),
    tag(19, 10, 'A crate of picture books. The same page is folded down in all of them: the one where everybody gets home.'),
  ],
  triggers: [
    { x: 10, y: 11, w: 2, cond: not('lh2_star'), once: 'lh2_seen', script: [{ wait: 300 }, ...winterMemory] },
    { x: 18, y: 1, w: 2, cond: { flag: 'lh2_free' }, script: [{ sfx: 'step' }, { warp: 'lighthouse_3', x: 12, y: 11, facing: 'up' }] },
  ],
  items: [{ id: 'lh2_starglass', x: 20, y: 10, item: 'starglass_lantern', hidden: true }, { id: 'lh2_cocoa', x: 1, y: 12, item: 'hot_cocoa', n: 2 }],
  npcs: [
    { id: 'hushTwo', sprite: 'hush2', name: AGENT, x: 15, y: 2, facing: 'down', cond: not('lh2_free'), script: agentTwo },
    { id: 'papa', sprite: 'keeper_young', name: ORLO, x: 6, y: 3, facing: 'left', echo: true, cond: NEVER },
    { id: 'papaBed', sprite: 'keeper_young', name: ORLO, x: 17, y: 10, facing: 'right', echo: true, cond: NEVER },
    { id: 'lise', sprite: 'lise', name: LISE, x: 18, y: 11, facing: 'up', echo: true, cond: NEVER },
  ],
};

// ── 3. The Last Night ─────────────────────────────────────────

/** The lamps, in the order Orlo put them out. They only come back the other way round. */
export const LAST_LAMPS: Array<{ x: number; y: number; says?: string }> = [
  { x: 13, y: 5, says: 'One for the boats. They can stay in harbor.' },
  { x: 4, y: 4 },
  { x: 8, y: 8 },
  { x: 22, y: 5 },
  { x: 18, y: 8, says: 'And the one she could reach.' },
];
const LAST = LAST_LAMPS.length - 1;
const lit = (k: number) => `lh3_lamp_${k}`;
const glow = (k: number) => `lh3_glow_${k}`; // burning only inside the memory
const each = (f: (k: number) => Cmd): Cmd[] => LAST_LAMPS.map((_, k) => f(k));
const WALKS = [
  trail([13, 10], [13, 6]), trail([13, 6], [13, 7], [4, 7], [4, 5]), trail([4, 5], [4, 9], [8, 9]),
  trail([8, 9], [8, 10], [22, 10], [22, 6]), trail([22, 6], [22, 9], [18, 9]),
];

const nightMemory: Cmd[] = [
  { sfx: 'echo' }, ...each((k) => ({ unset: lit(k) })), ...each((k) => ({ set: glow(k) })),
  { show: 'papa' }, { camera: 'papa' }, { wait: 500 },
  ...LAST_LAMPS.flatMap(({ says }, k): Cmd[] => [
    { move: 'papa', path: WALKS[k], speed: 7 }, { face: 'papa', dir: 'up' }, { wait: 250 }, ...(says ? [say(says, ORLO)] : []), { unset: glow(k) }, { sfx: 'deny' }, { emote: 'papa', icon: 'dots' }, { wait: 300 },
  ]),
  say('There. If nobody can see it, nobody has to miss it.', ORLO),
  { wait: 500 }, { camera: 'player' }, { hide: 'papa' }, { sfx: 'echo' },
];
const lastLamp = (k: number): Cmd[] => [{
  if: { any: [{ flag: lit(k) }, { flag: 'lh3_lamps' }] },
  then: [say('The lamp burns, tall and steady.')],
  else: [{
    if: k === LAST ? not('lh3_lamps') : { flag: lit(k + 1) },
    then: [
      { set: lit(k) }, { sfx: 'waylamp' },
      ...(k ? [] : [{ set: 'lh3_lamps' }, { wait: 300 }, say('That was the first one he put out, and the last one to come back. All five are burning.'), { autosave: true }] as Cmd[]),
    ],
    else: [{ sfx: 'deny' }, ...each((i) => ({ unset: lit(i) })), say('The flame leans over and goes out, and so do the others. This lamp is waiting for the one that went out after it.')],
  }],
}];
const firstMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'papaDoor' }, { camera: 'papaDoor' }, { wait: 500 },
  say('It is quieter now. I can hardly hear her laugh.', ORLO), { wait: 500 }, { emote: 'papaDoor', icon: 'dots' },
  say('...There must be others who cannot sleep. Somebody ought to help them. Somebody ought to go and tell them: hush.', ORLO),
  { wait: 700 }, { camera: 'player' }, { hide: 'papaDoor' }, { sfx: 'echo' },
];
const agentsThree = guarded(3, 'lh3_lamps', 'This is where it began. Five lamps, and one tired man. We put our own out the same way.', { battle: 'hush_k', with: 'hush_l' }, ['hushThree', 'hushFour'], [...firstMemory, { show: 'rowan' }]);

const rowanSits: Cmd[] = [
  {
    if: { quest: 'light', stage: 5, done: false },
    then: [
      say(['You came up. I forgot to put the bar back. I forget most things, but I never used to forget that.', 'He asked me to sit on these stairs until he has finished. I said yes. I think I was very tired when I said it.'], 'Rowan'),
      { choice: ['Tamsin is downstairs', 'Do you know the last line?'], into: 'stairs_choice' },
      {
        if: { var: 'stairs_choice', eq: 0 },
        then: [say('The loud one, at the door. She sang it wrong, and I wanted to tell her so. You only want that with people you know. Don\'t you?', 'Rowan')],
        else: [say("\"And the goose said, how lovely. I'll be back soon.\" It has been going round and round all evening. It hurts. I would like to keep it.", 'Rowan')],
      },
      { unset: 'stairs_choice' }, { emote: 'rowan', icon: 'note' }, { wait: 500 },
      say('Let me sit here a little longer. I have to work out which of us is supposed to be sorry.', 'Rowan'),
      { quest: 'light', stage: 6 }, { autosave: true },
    ],
    else: [say('Not yet, please. I nearly have it. There was a scarf, and a dropped stitch, and somebody was shouting.', 'Rowan')],
  },
];

export const lighthouse3: MapData = {
  id: 'lighthouse_3', name: 'The Last Night', area: 'lighthouse', tileset: 'tower', music: 'lighthouse', battleBg: 'tower', indoor: true,
  rows: [
    '##########################',
    '#WFWwWWPwWWWWWwWWWwWUWWwW#',
    '#.f...D......CC.........S#',
    '#.......................s#',
    ...Array<string>(7).fill('#........................#'),
    '#...xk..........x...p....#',
    '############VV############',
  ],
  objects: [
    mist(3, 20), ...hook(3, 11, 2),
    ...LAST_LAMPS.flatMap(({ x, y }, k) => {
      const burning: Cond = { any: [{ flag: lit(k) }, { flag: glow(k) }] };
      return [{ x, y, tile: 'floorlamp', small: true, cond: { not: burning } }, { x, y, tile: 'floorlamp_lit', small: true, cond: burning }];
    }),
  ],
  warps: below(12, [12, 13], 'lighthouse_2', 18, 3, 'step'),
  interacts: [
    { x: 11, y: 2, script: agentsThree }, ...misty(3, 20, 1), hearth(2, 2),
    ...LAST_LAMPS.map(({ x, y }, k) => ({ x, y, script: lastLamp(k) })),
    { x: 7, y: 1, script: [say('A keeper\'s log, open at the last page. "Light out at midnight. Weather clear. Nobody lost at sea." Under it, five small black circles.'), { if: not('lh3_lamps'), then: [{ choice: ['Touch the circles', 'Leave it'], into: 'log_choice' }, { if: { var: 'log_choice', eq: 0 }, then: nightMemory }, { unset: 'log_choice' }] }] },
  ],
  triggers: [{ x: 12, y: 10, w: 2, cond: not('lh3_lamps'), once: 'lh3_seen', script: [{ wait: 300 }, ...nightMemory] }],
  items: [{ id: 'lh3_starglass', x: 24, y: 11, item: 'starglass_lantern', shines: true, cond: { flag: 'lh3_lamps' } }, { id: 'lh3_rekindle', x: 1, y: 11, item: 'rekindle', n: 2 }],
  npcs: [
    { id: 'hushThree', sprite: 'hush', name: AGENT, x: 10, y: 2, facing: 'down', cond: not('lh3_free'), script: agentsThree },
    { id: 'hushFour', sprite: 'hush2', name: AGENT, x: 12, y: 2, facing: 'down', cond: not('lh3_free'), script: agentsThree },
    { id: 'rowan', sprite: 'rowan', name: 'Rowan', x: 20, y: 2, facing: 'down', cond: { flag: 'lh3_free' }, script: rowanSits },
    { id: 'papa', sprite: 'keeper_young', name: ORLO, x: 13, y: 10, facing: 'up', echo: true, cond: NEVER },
    { id: 'papaDoor', sprite: 'keeper_young', name: ORLO, x: 16, y: 3, facing: 'up', echo: true, cond: NEVER },
  ],
};
