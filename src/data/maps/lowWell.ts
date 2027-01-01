import type { Cmd, Cond, MapData } from '../mapSchema';
import { meet } from './legends';
import { GROWN_XP } from './theEnding';

/** The oldest square of the drowned city, and the quest that leads down to it. */
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });
const CORVIN = 'Diver Corvin';
const DEEP = 'deep_tide';
const HOME: Cond = { bonded: 'mournwell' };
const flag = (f: string): Cond => ({ flag: f });
const CALLED = flag('well_called');

/** Where Corvin sends the player. `else` is what he says otherwise. */
export const corvinHearsIt = (otherwise: Cmd[]): Cmd[] => [{
  if: { quest: DEEP, stage: 0, done: false },
  then: [
    say(["You're the one who lit the light? Then maybe it's your fault. Something woke up. Under Low Street.", "It cries. Not loud. Like somebody trying not to be heard through a wall."], CORVIN),
    say("There's a stair by the old shop, left of the door. I never found the bottom. Low tide only, after dark. I'd come, but I know whose house is down there. It's mine.", CORVIN),
    { quest: DEEP, stage: 1 },
  ],
  else: [{
    if: { all: [{ quest: DEEP, done: true }, { not: flag('corvin_key') }] },
    then: [
      say(["That's my door key. That is MY door key! I threw it back in when the water came up to my knees. I thought, well, that's that.", "...It wasn't crying to scare us, was it? It was looking after our things."], CORVIN),
      { set: 'corvin_key' },
    ],
    else: otherwise,
  }],
}];

/** The way down from Low Street. Only there after the story, and only reachable at low tide. */
export const wellStairs = {
  object: { x: 4, y: 30, tile: 'stairsdown', walk: true, cond: { quest: DEEP } } as NonNullable<MapData['objects']>[number],
  trigger: {
    x: 4, y: 31, w: 2, cond: { quest: DEEP },
    script: [
      { sfx: 'step' }, { if: { any: [{ quest: DEEP, stage: 0, done: false }, { quest: DEEP, stage: 1, done: false }] }, then: [{ quest: DEEP, stage: 2 }] },
      { warp: 'low_well', x: 14, y: 18, facing: 'up' },
    ],
  } as NonNullable<MapData['triggers']>[number],
};

/** What people lost when the water came, and what each thing remembers. */
const KEPT = [
  { id: 'well_key', x: 3, y: 8, tile: 'kept_key', text: ['A door key on a cork float. "C., second floor."', 'For a moment you hear water on a stair, and a young man laughing because he does not know what else to do.'] },
  { id: 'well_bell', x: 26, y: 8, tile: 'kept_bell', text: ['A school bell with a rope handle.', 'For a moment you hear it ring, much too early. A teacher counts. "Eleven. All eleven. Good. Up the hill, and do not look back."'] },
  { id: 'well_tin', x: 8, y: 18, tile: 'kept_tin', text: ['A pie tin, polished thin. "POSY" is scratched into the bottom, in a small child\'s writing.', 'For a moment you smell plums. "Take the good spoon," somebody says. "I will bring the tin."'] },
] as const;
const all: Cond = { all: KEPT.map((k) => flag(k.id)) };

const theMeeting: Cmd[] = meet({
  species: 'mournwell', level: 52,
  bonded: [
    { hide: 'mournwell' }, { quest: DEEP, done: true },
    say(['The water in the well goes still. It is only water now, and you can see the bottom.', 'Someone ought to bring these things home. Mournwell seems to think so too. It has already packed the pie tin.']),
  ],
  beaten: [say('Mournwell sinks back into the well, slowly, like somebody going back to bed. It is still there. It is waiting to see if you are, too.')],
  lost: [say('The water rises, and holds your Glims up, and sets them down again quite gently. It did not want to win. It wanted company.')],
  left: [say('Mournwell folds its wings over the well and hums. It does not seem to mind waiting.')],
});
const ask: Cmd[] = [
  { choice: ['Stay with it', 'Not yet'], into: 'legend_result' },
  { if: { var: 'legend_result', eq: 0 }, then: theMeeting, else: [{ unset: 'legend_result' }] },
];

const atTheWell: Cmd[] = [{
  if: HOME,
  then: [say('The old well. The water is quiet and clear. Somebody has left a plum on the rim.')],
  else: [{
    if: CALLED,
    then: [say('The things lie on the rim, side by side. Mournwell has one wing round them.'), ...ask],
    else: [{
      if: all,
      then: [
        say('You lay the three things on the rim: the key, the bell, the pie tin. The crying stops.'),
        { wait: 700 }, { shake: 500 }, { sfx: 'splash' }, { set: 'well_called' }, { quest: DEEP, stage: 3 }, { show: 'mournwell' }, { wait: 500 }, { emote: 'mournwell', icon: 'dots' },
        say(['A great dark shape comes up out of the well and looks at each thing for a long time.', 'It has kept all of this for years, so that nobody would have to. Nobody ever asked it to stop.']),
        ...ask,
      ],
      else: [say(['The oldest well in the city. Something is crying at the bottom, very quietly.', 'Three clean circles are worn into the rim, as if things used to lie there: a small one, a round one and a wide one.'])],
    }],
  }],
}];

// Legend as in sunkenStreets.ts.
export const lowWell: MapData = {
  id: 'low_well',
  name: 'The Low Well',
  area: 'drowned_market',
  tileset: 'market',
  music: 'low_well',
  battleBg: 'market',
  indoor: true,
  dark: true,
  rows: [
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~HHHHHH~~~~~wwww~~~~~HHHHHH~~',
    '~~HHHHHH~~~ww::::ww~~~HHHHHH~~',
    '~~HHHHHH~~wl::::::lw~~HHHHHH~~',
    '~~HHHHHH~ww::::::::ww~HHHHHH~~',
    '~~wwwwwwwww::::::::wwwwwwwww~~',
    '~~w____wwww::::::::wwww____w~~',
    '~~w__r_w~ww::::::::ww~w_r__w~~',
    '~~w____w~~wl::::::lw~~w____w~~',
    '~~wwwwww~~~ww::::ww~~~wwwwww~~',
    '~~~~~~w~~~~~w::::w~~~~~w~~~~~~',
    '~~~~~~w~~~~~~::::~~~~~~w~~~~~~',
    '~~~~~~wwwwwww::::wwwwwww~~~~~~',
    '~~~~~~~~~~~~w::::w~~~~~~~~~~~~',
    '~~~~~~~~~~~~l::::l~~~~~~~~~~~~',
    '~~~~~~bbb~~ww::::ww~~bbbb~~~~~',
    '~~~~~~bmm_www::::www__mmb~~~~~',
    '~~~~~~b___www::::www_r__b~~~~~',
    '~~~~~~bbmbwww::::www___mb~~~~~',
    '~~~~~~~~~~~~~::::~~~~~~~~~~~~~',
  ],
  buildings: [{ x: 2, y: 2, w: 6, h: 4, roof: 'B', sign: 1 }, { x: 22, y: 2, w: 6, h: 4, roof: 'T', sign: 4 }],
  objects: [
    { x: 14, y: 6, tile: 'oldwell' },
    ...KEPT.map((k) => ({ x: k.x, y: k.y, tile: k.tile, small: true, cond: { not: flag(k.id) } })),
  ],
  warps: [13, 14, 15, 16].map((x) => ({ x, y: 20, to: 'sunken_streets', tx: 4, ty: 32, facing: 'down', sfx: 'step' })),
  interacts: [
    ...KEPT.map((k) => ({ x: k.x, y: k.y, script: [{ if: { not: flag(k.id) }, then: [say([...k.text]), { set: k.id }, { sfx: 'item' }, say('You take it with you.')] }] as Cmd[] })),
    ...[14, 15].flatMap((x) => [6, 7].map((y) => ({ x, y, script: atTheWell }))),
  ],
  items: [
    { id: 'lw_garden', x: 23, y: 18, item: 'silver_lantern', n: 2 },
    { id: 'lw_steps', x: 6, y: 9, item: 'rekindle', n: 2 },
  ],
  npcs: [{ id: 'mournwell', glim: 'mournwell', name: 'Mournwell', x: 14, y: 5, facing: 'down', cond: { all: [CALLED, { not: HOME }] }, script: atTheWell }],
  spawns: [
    { species: 'shroudsail', habitat: ['floor', 'shallows'], levels: [47, 50], weight: 14, visitor: true, quiet: true, cond: flag('chapter6'), xp: GROWN_XP },
    { species: 'lampret', habitat: ['shallows'], levels: [47, 50], weight: 12, visitor: true, quiet: true, cond: flag('chapter6'), xp: GROWN_XP },
    { species: 'conchord', habitat: ['shallows'], levels: [48, 51], weight: 12, visitor: true, quiet: true, cond: flag('chapter6'), xp: GROWN_XP },
    { species: 'figurehaunt', habitat: ['floor', 'shallows'], levels: [50, 53], weight: 6, visitor: true, quiet: true, cond: flag('chapter6'), xp: GROWN_XP },
  ],
  maxWild: 4,
};
