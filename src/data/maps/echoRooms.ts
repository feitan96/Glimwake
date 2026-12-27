import type { Cmd, Cond, MapData } from '../mapSchema';
import { atLastDoor, lastDoorNow } from './theSnow';

const NEVER: Cond = { flag: '__never__' }; // echoes only appear while their memory plays
const SOLVED = ['echo_lamps', 'echo_skates', 'echo_biscuit'];

const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });

/** Unhooks the grey lantern that held an echo, and moves the quest on after the third. */
const free = (flag: string, text: string | string[]): Cmd[] => [
  { sfx: 'relight' }, { set: flag }, say(text),
  { if: { all: SOLVED.map((f) => ({ flag: f })) }, then: [{ quest: 'fourth_note', stage: 3 }] },
  { autosave: true },
];

/** A grey lantern: touch it to see its echo again, until the echo is free. */
const greyLantern = (solved: string, memory: Cmd[]): Cmd[] => [{
  if: { flag: solved },
  then: [say('An empty hook. It is warmer here now.')],
  else: memory,
}];

const WARDEN = 'Young Warden';
const lampsMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'echo_edda' }, { show: 'echo_kestra' }, { camera: 'echo_kestra' }, { wait: 500 },
  { move: 'echo_kestra', path: 'RUUU', speed: 6 }, { sfx: 'sparkle' }, say('Red first, so I know you have left.', WARDEN),
  { move: 'echo_kestra', path: 'LLLLL', speed: 6 }, { face: 'echo_kestra', dir: 'up' }, { sfx: 'sparkle' }, say('White, so I know you have turned round.', WARDEN),
  { move: 'echo_kestra', path: 'DDDDRR', speed: 6 }, { face: 'echo_kestra', dir: 'down' }, { sfx: 'sparkle' }, say('And blue, so I can put the kettle on.', WARDEN),
  { wait: 300 }, { face: 'echo_kestra', dir: 'up' }, { emote: 'echo_kestra', icon: 'heart' }, { camera: 'player' },
  { hide: 'echo_edda' }, { hide: 'echo_kestra' }, { sfx: 'echo' },
];

const LAMPS = ['red', 'white', 'blue'] as const;
/** One lamp of the landing lights. They only stay lit in the order the echo showed. */
const lamp = (k: number): Cmd[] => {
  const name = LAMPS[k];
  const before: Cond = k ? { flag: `echo_lamp_${LAMPS[k - 1]}` } : { not: { flag: '__never__' } };
  return [{
    if: { any: [{ flag: `echo_lamp_${name}` }, { flag: 'echo_lamps' }] },
    then: [say(`The ${name} lamp is burning.`)],
    else: [{
      if: before,
      then: [
        { set: `echo_lamp_${name}` }, { sfx: 'waylamp' },
        ...(k < 2 ? [say(`You light the ${name} lamp.`)] : free('echo_lamps', ['Red, white, blue. The grey lantern goes out with a small click, like somebody putting down a cup.', '"What if I forget the order?" asks a girl\'s voice. "Then I will remember it for both of us," says somebody, and is very sure of it.'])),
      ],
      else: [{ sfx: 'deny' }, ...LAMPS.map((l): Cmd => ({ unset: `echo_lamp_${l}` })), say(`The ${name} lamp flares up and goes out. So do the others. That was not the order.`)],
    }],
  }];
};

/** The way over the ice, from the south bank to the north one. A test checks that it works. */
export const SKATED = 'UUUUUUUUURRRRRDDDDDDDDLLLUUUUUUUUULU';
const SKATER = 'Woman in a Purple Hat';
const skatesMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'echo_solveig' }, { show: 'echo_anders' }, { wait: 400 },
  say("Never mind the far side. Look at the next stone. Then the next one. Watch me!", SKATER),
  { camera: 'echo_solveig' }, { sfx: 'slide' }, { move: 'echo_solveig', path: SKATED, speed: 10 }, { wait: 300 }, { face: 'echo_solveig', dir: 'down' },
  say('Seven turns! And I only laughed at you twice!', SKATER),
  { camera: 'player' }, { emote: 'echo_anders', icon: 'dots' }, say("I'm coming. Slowly. In a dignified way.", 'Young Man'),
  { hide: 'echo_solveig' }, { hide: 'echo_anders' }, { sfx: 'echo' },
];

const biscuitMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'echo_greta' }, { show: 'echo_emil' }, { camera: 'echo_emil' }, { wait: 400 },
  say("Eighteen, nineteen... I'm NOT looking... twenty-one...", 'Small Girl'),
  { move: 'echo_emil', path: 'RRUUU', speed: 6 }, { emote: 'echo_emil', icon: 'dots' }, say("No. That's the first place she'd look.", 'Small Boy'),
  { move: 'echo_emil', path: 'DDDLLLLDD', speed: 6 }, { face: 'echo_emil', dir: 'left' }, { sfx: 'rustle' }, { wait: 500 }, say("There. She'll never find the last biscuit.", 'Small Boy'),
  { move: 'echo_emil', path: 'UU', speed: 7 }, { camera: 'player' }, { hide: 'echo_emil' }, { hide: 'echo_greta' }, { sfx: 'echo' },
];

const PILES: Array<[number, number]> = [[31, 21], [36, 21], [34, 23], [31, 27], [36, 27]];
const BISCUIT = PILES[3];
const pile = (x: number, y: number): Cmd[] => [{
  if: { flag: 'echo_biscuit' },
  then: [say('A heap of snow. Somebody small has patted it flat on top.')],
  else: [
    { sfx: 'rustle' },
    ...(x === BISCUIT[0] && y === BISCUIT[1]
      ? free('echo_biscuit', ['Under the snow is one biscuit, frozen as hard as a roof tile. The grey lantern goes out.', '"You FOUND it!" shouts a small voice. Two people laugh until they have to sit down. You leave them the biscuit.'])
      : [say('You dig. Snow, and under the snow, more snow.')]),
  ],
}];

const lastDoor: Cmd[] = [{
  if: { quest: 'fourth_note', done: true },
  then: [say(['The young man hums on behind the ice, with his back to you. The lantern in his hand is very small. It is made for somebody very small.', 'This ice is older than the rest. You can see through it, but it will not let you in.'])],
  else: [{
    if: { quest: 'fourth_note', stage: 3 },
    then: [
      { sfx: 'waylamp' }, say(['The frost clears from the ice like breath from a window. Behind it a young man stands with his back to you, humming.', 'Three notes, the fourth, and then all the rest. It is a song for getting somebody to sleep. In his hand is a very small lantern.']),
      { wait: 500 }, { quest: 'fourth_note', done: true }, { give: 'silver_lantern', n: 3 }, { autosave: true },
    ],
    else: [say(['One more door, white with frost. The humming comes from behind it.', 'It is hard to hear. The other echoes are caught, and going round and round.'])],
  }],
}];

const tag = (x: number, y: number, text: string[]) => ({ x, y, script: [say(text)] });
const caught = (flag: string): Cond => ({ not: { flag } });
const once = (solved: string, x: number, y: number, w: number, h: number, script: Cmd[]) => ({ x, y, w, h, cond: caught(solved), once: `${solved}_seen`, script });

// Legend: E ice wall  q stone floor  z slick ice  r rock  . snow  g ice crystal
export const echoRooms: MapData = {
  id: 'echo_rooms',
  name: 'The Echo-Rooms',
  area: 'palefrost',
  tileset: 'palefrost',
  music: 'echo_rooms',
  battleBg: 'palefrost',
  indoor: true,
  // The empty rows below the way out give the camera room to follow the echoes.
  rows: [
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEgqqqqqqqqqEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEqqqqqqqqqqEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEqqqqqqqqqgEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzrzrzzrzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzzzzzzzrzzzrEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzzzzzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzzzzzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzzzzzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzz.zzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzzzzzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzzzzzzzzzzzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzzrzzrzzzzzzzzzzzzzEEEEEEEEEE',
    'EEEEEEEEEEzzrzzzzzzzrzzzzrrzzzEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEgqqqqqqqEEggqqqqqqqqqqqqqgEEgqqqqqqqEE',
    'EEqqqqqqqqEEqqqqqqqqqqqqqqqqEEqqqqqqqqEE',
    'EEqqqqqqqqEEqqqqqqqqqqqqqqqqEEqqqqqqqqEE',
    'EEqqqqqqqqEEqqqqgqqqqqqgqqqqEEqqqqqqqqEE',
    'EEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqEE',
    'EEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqEE',
    'EEqqqqqqqqEEqqqqqqqqqqqqqqqqEEqqqqqqqqEE',
    'EEqqqqqqqqEEqqqqqqqqqqqqqqqqEEqqqqqqqqEE',
    'EEgqqqqqqgEEgqqqqqqqqqqqqqggEEqqqqqqqgEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEqqEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',
  ],
  objects: [
    ...atLastDoor.objects,
    { x: 17, y: 27, tile: 'tagpost', small: true }, { x: 17, y: 4, tile: 'tagpost', small: true },
    ...([['echo_lamps', 5, 20], ['echo_skates', 22, 4], ['echo_biscuit', 33, 20]] as const).flatMap(([flag, x, y]) => [
      { x, y, tile: 'greylantern', small: true, cond: caught(flag) }, { x, y, tile: 'emptyhook', small: true, cond: { flag } },
    ]),
    ...([['white', 3, 21], ['red', 8, 21], ['blue', 5, 27]] as const).flatMap(([name, x, y]) => [
      { x, y, tile: `echolamp_${name}`, small: true, cond: { not: { flag: `echo_lamp_${name}` } } },
      { x, y, tile: `echolamp_${name}_lit`, small: true, cond: { flag: `echo_lamp_${name}` } },
    ]),
    ...PILES.map(([x, y]) => ({ x, y, tile: 'snowpile', small: true })),
  ],
  warps: [
    { x: 19, y: 31, to: 'snowfields', tx: 23, ty: 6, facing: 'down', sfx: 'step' },
    { x: 20, y: 31, to: 'snowfields', tx: 24, ty: 6, facing: 'down', sfx: 'step' },
  ],
  interacts: [
    tag(17, 27, ['A tag in small, careful handwriting: "Edda. These are echoes. The cold kept them. They are not ghosts, so do not offer them tea."', 'Underneath: "The grey lanterns are NOT yours. Find out whose."']),
    tag(17, 4, ['A tag in small, careful handwriting: "Edda. You have been here before. You cried, and then you felt better."', '"Next time, write down why."']),
    { x: 5, y: 20, script: greyLantern('echo_lamps', lampsMemory) },
    { x: 33, y: 20, script: greyLantern('echo_biscuit', biscuitMemory) },
    {
      x: 22, y: 4,
      script: [{
        if: { flag: 'echo_skates' },
        then: [say('An empty hook. It is warmer here now.')],
        else: free('echo_skates', ['You made it over. When you lift the grey lantern off its hook, it goes out.', 'Behind you skates hiss on the ice. "Dignified!" somebody shouts, and somebody else falls over, laughing.']),
      }],
    },
    { x: 8, y: 21, script: lamp(0) }, { x: 3, y: 21, script: lamp(1) }, { x: 5, y: 27, script: lamp(2) },
    ...PILES.map(([x, y]) => ({ x, y, script: pile(x, y) })),
    ...[19, 20].map((x) => ({ x, y: 3, script: lastDoorNow(lastDoor) })),
  ],
  triggers: [
    once('echo_lamps', 9, 24, 1, 2, lampsMemory),
    once('echo_biscuit', 30, 24, 1, 2, biscuitMemory),
    once('echo_skates', 19, 20, 2, 1, skatesMemory),
    ...atLastDoor.triggers,
  ],
  items: [
    { id: 'er_hall', x: 13, y: 27, item: 'hot_cocoa' },
    { id: 'er_ice', x: 20, y: 13, item: 'rekindle', n: 2 },
    { id: 'er_pile', x: 36, y: 27, item: 'summit_salve', hidden: true },
  ],
  npcs: [
    ...atLastDoor.npcs,
    { id: 'echo_edda', sprite: 'edda_young', x: 6, y: 24, facing: 'down', echo: true, cond: NEVER },
    { id: 'echo_kestra', sprite: 'kestra_small', x: 7, y: 25, facing: 'up', echo: true, cond: NEVER },
    { id: 'echo_solveig', sprite: 'solveig', x: 19, y: 18, facing: 'up', echo: true, cond: NEVER },
    { id: 'echo_anders', sprite: 'anders_young', x: 20, y: 18, facing: 'left', echo: true, cond: NEVER },
    { id: 'echo_greta', sprite: 'greta_small', x: 33, y: 24, facing: 'down', echo: true, cond: NEVER },
    { id: 'echo_emil', sprite: 'emil_small', x: 34, y: 25, facing: 'up', echo: true, cond: NEVER },
  ],
};
