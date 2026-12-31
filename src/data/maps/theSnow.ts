import type { Cmd, Cond, MapData } from '../mapSchema';
import { tamsinHears } from './theLight';
import { afterwards, ENDED } from './theEnding';

/** Act 5: Warden Edda, who is forgetting, the Hush she wrote to, and what is behind the last door. */
const NEVER: Cond = { flag: '__never__' }; // people who only appear during a scene
const at = (stage: number): Cond => ({ quest: 'snow', stage, done: false });
/** The meeting has not happened yet. Also true for players who never read the Almanac. */
const waiting: Cond = { any: [at(0), at(1)] };

const EDDA = 'Warden Edda';
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });

const hushScene: Cmd[] = [
  { music: 'hush' }, { show: 'hushI' }, { show: 'hushJ' },
  { move: 'hushI', path: 'U', speed: 4 }, { move: 'hushJ', path: 'U', speed: 4 }, { face: 'edda', dir: 'left' },
  say('You wrote to us, Warden, and we came. You lose a little every day, and every day it hurts. Let us take the rest, all at once. Then it will be quiet.', 'Hush Agent'),
  say("It's the edges that hurt, dear. Knowing something used to be there. I did write to you, didn't I? I think I meant it. Ask me again, slowly.", EDDA),
  { show: 'tamsinIce' }, { sfx: 'slide' }, { move: 'tamsinIce', path: 'RRRRRR', speed: 10 }, { move: 'tamsinIce', path: 'UUU', speed: 10 },
  { emote: 'hushI', icon: 'alert' }, { face: 'hushI', dir: 'down' }, { face: 'hushJ', dir: 'down' },
  say("NO! Nobody ask ANYBODY! I've walked for three days and I've had ONE sandwich! {player}, you take the left one!", 'Tamsin'),
  { battle: 'hush_g', with: 'hush_h', ally: 'tamsin_ally_2', lose: 'continue' },
  { heal: true }, { music: 'echo_rooms' },
  { show: 'rowan' }, { move: 'rowan', path: 'U', speed: 4 }, { face: 'rowan', dir: 'up' },
  say('That is enough, both of you. She only thinks she meant it. That is not a yes. Go home, and sleep.', 'Rowan'),
  { sfx: 'wind' }, { hide: 'hushI' }, { hide: 'hushJ' },
  { face: 'tamsinIce', dir: 'right' }, { emote: 'tamsinIce', icon: 'alert' }, { wait: 500 }, { face: 'rowan', dir: 'left' },
  say("Rowan. ROWAN! It's me! I've been to four towns! I jumped off a CLIFF!", 'Tamsin'),
  say("I'm sorry. You have come such a long way for him. I hope you find him.", 'Rowan'),
  { choice: ['She is your sister', 'Show him the scarf'], into: 'rowan_choice' },
  {
    if: { var: 'rowan_choice', eq: 0 },
    then: [say('A sister. (He turns back his sleeve, and reads the note there twice.) It only says not to ask.', 'Rowan')],
    else: [say("Somebody dropped a stitch, just there. It's the best bit. ...I don't know why I said that.", 'Rowan')],
  },
  { unset: 'rowan_choice' },
  say('Tamsin does not shout. She starts to hum the goose song instead, badly, and her voice shakes.'),
  { emote: 'tamsinIce', icon: 'note' }, { wait: 700 }, { emote: 'rowan', icon: 'note' }, { wait: 700 },
  say("Rowan hums the next line. Then he looks at his hands, as if they were somebody else's, and walks away over the ice."),
  { move: 'rowan', path: 'DDDDD', speed: 4 }, { hide: 'rowan' }, { set: 'rowan_met' },
  { move: 'tamsinIce', path: 'UL', speed: 4 }, { hide: 'tamsinIce' },
  { quest: 'snow', stage: 2 }, { show: 'tamsin' }, { autosave: true },
];

const eddaOpens: Cmd[] = [
  say([
    'He came all this way to tell me to wait. What a strange agent. What a nice boy.',
    'I was so sure, this morning. But I want to hear how that tune ends before anybody takes it. This ice knows me. I was Warden here when it was a puddle.',
  ], EDDA),
  { sfx: 'waylamp' }, { wait: 500 }, { shake: 400 }, { sfx: 'break' }, { flash: true }, { set: 'last_door_open' }, { quest: 'snow', stage: 3 }, { autosave: true },
];

const eddaWaits: Cmd[] = [{
  if: at(3),
  then: [say("After you, dear. I'll be along. There's a tag on the floor to tell me where I am.", EDDA)],
  else: [{
    if: at(2),
    then: eddaOpens,
    else: [{
      if: { quest: 'fourth_note', done: true },
      then: hushScene,
      else: [say(["Are you the quiet people? No, you're dressed all wrong. Never mind. I'm waiting for them. I wrote it down.", "This door won't clear while the other echoes go round and round. I wrote that down too, but I can't think where."], EDDA)],
    }],
  }],
}];

/** What the last door of the echo-rooms does during Act 5. Otherwise it does what it always did. */
export const lastDoorNow = (before: Cmd[]): Cmd[] => [{
  if: { flag: 'last_door_open' },
  then: [say('The door stands open. It is warmer in there than out here.')],
  else: [{
    if: { all: [waiting, { quest: 'fourth_note', done: true }] },
    then: hushScene,
    else: [{ if: at(2), then: [say('The ice is still shut. Warden Edda is looking at it as if it owed her something.')], else: before }],
  }],
}];

export const atLastDoor: Required<Pick<MapData, 'objects' | 'npcs' | 'triggers'>> = {
  objects: [
    { x: 19, y: 2, tile: 'icedoor', cond: { not: { flag: 'last_door_open' } } },
    { x: 19, y: 2, tile: 'icedoor_open', walk: true, cond: { flag: 'last_door_open' } },
  ],
  npcs: [
    { id: 'edda', sprite: 'edda', name: EDDA, x: 21, y: 5, facing: 'up', cond: { any: [at(0), at(1), at(2), at(3)] }, script: eddaWaits },
    {
      id: 'tamsin', sprite: 'tamsin', name: 'Tamsin', x: 18, y: 6, facing: 'down', cond: { any: [at(2), at(3)] },
      script: [say(["He hummed it. He HUMMED it! He's in there! I'm not crying. It's very cold. In my eyes.", "You stay with Edda. I'm going to sit here for a minute. Then I'm going to get my brother back."], 'Tamsin')],
    },
    { id: 'hushI', sprite: 'hush', name: 'Hush Agent', x: 19, y: 7, facing: 'up', cond: NEVER },
    { id: 'hushJ', sprite: 'hush2', name: 'Hush Agent', x: 20, y: 7, facing: 'up', cond: NEVER },
    { id: 'tamsinIce', sprite: 'tamsin', name: 'Tamsin', x: 13, y: 10, facing: 'right', cond: NEVER },
    { id: 'rowan', sprite: 'rowan', name: 'Rowan', x: 20, y: 8, facing: 'up', cond: NEVER },
  ],
  triggers: [{ x: 19, y: 3, w: 2, cond: { flag: 'last_door_open' }, script: [{ sfx: 'step' }, { warp: 'last_echo', x: 14, y: 12, facing: 'up' }] }],
};

const lastMemory: Cmd[] = [
  { sfx: 'echo' }, { show: 'echo_keeper' }, { camera: 'echo_keeper' }, { wait: 700 },
  say("...and the boats are in, and the kettle's on, and the big light goes round and round.", 'Young Man'),
  { move: 'echo_keeper', path: 'UL', speed: 3 }, { face: 'echo_keeper', dir: 'up' }, { sfx: 'sparkle' }, { set: 'small_light' }, { wait: 500 },
  say('There. Now the big light knows where to find you. Goodnight, little one.', 'Young Man'),
  { emote: 'echo_keeper', icon: 'heart' }, { wait: 500 }, { camera: 'player' }, { hide: 'echo_keeper' }, { sfx: 'echo' },
  say('He goes, on tiptoe. The small lantern stays where he put it, and goes on burning. A paper tag hangs from the handle.'),
];

const smallLantern: Cmd[] = [{
  if: at(3),
  then: [
    say('The tag is very old. In blue ink, in careful letters, it says "Lise".'),
    { sfx: 'step' }, { show: 'edda' }, { move: 'edda', path: 'UUU', speed: 4 }, { emote: 'edda', icon: 'note' },
    say(["So that's how it goes. I've had three notes of that stuck in my head since the autumn.", "Every night, he sang that. He didn't want to miss one. And here I was, giving mine away. ...Meet me by the statue in town, dear. I want a battle."], EDDA),
    { quest: 'snow', stage: 4 }, { move: 'edda', path: 'DDD', speed: 5 }, { hide: 'edda' }, { autosave: true },
  ],
  else: [say('A very small lantern, made for somebody very small. The tag says "Lise". You have read that name somewhere before.')],
}];

// Legend: E ice wall  q stone floor  g ice crystal
export const lastEcho: MapData = {
  id: 'last_echo', name: 'The Last Echo', area: 'palefrost', tileset: 'palefrost', music: 'lullaby', battleBg: 'palefrost', indoor: true,
  rows: [
    ...Array<string>(6).fill('E'.repeat(30)),
    'EEEEEEEEEEgqqqqqqqqgEEEEEEEEEE',
    'EEEEEEEEEEqqqqqqqqqqEEEEEEEEEE',
    'EEEEEEEEEEqqqqqqqqqqEEEEEEEEEE',
    'EEEEEEEEEEqqqqqqqqqqEEEEEEEEEE',
    'EEEEEEEEEEgqqqqqqqqgEEEEEEEEEE',
    'EEEEEEEEEEEEEEqqEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEqqEEEEEEEEEEEEEE',
    'EEEEEEEEEEEEEEqqEEEEEEEEEEEEEE',
    ...Array<string>(6).fill('E'.repeat(30)),
  ],
  objects: [
    { x: 12, y: 6, tile: 'smallbed' },
    { x: 14, y: 6, tile: 'smalllantern', small: true, cond: { not: { flag: 'small_light' } } },
    { x: 14, y: 6, tile: 'smalllantern_lit', small: true, cond: { flag: 'small_light' } },
  ],
  warps: [14, 15].map((x) => ({ x, y: 13, to: 'echo_rooms', tx: x + 5, ty: 4, facing: 'down' as const, sfx: 'step' as const })),
  interacts: [
    { x: 14, y: 6, script: smallLantern },
    ...[12, 13].flatMap((x) => [6, 7].map((y) => ({ x, y, script: [say('A small bed, made of nothing but frost. The blanket is tucked in on both sides.')] }))),
  ],
  triggers: [{ x: 14, y: 11, w: 2, cond: at(3), once: 'last_echo_seen', script: lastMemory }],
  npcs: [
    { id: 'echo_keeper', sprite: 'keeper_young', x: 15, y: 8, facing: 'left', echo: true, cond: NEVER },
    { id: 'edda', sprite: 'edda', name: EDDA, x: 15, y: 11, facing: 'up', cond: NEVER },
  ],
};

const eddaBattle: Cmd[] = [
  {
    if: { flag: 'edda_told' },
    then: [say("There you are! I wrote down how that went. It says NEARLY. Shall we try again?", EDDA)],
    else: [
      say(["I've written BE BRAVE on my hand. And on the other one, NO, REALLY.", "I'll forget more, before I'm done. But it's mine to lose, dear, and nobody else's to take. So give me a battle I'd have to WORK at forgetting!"], EDDA),
      { set: 'edda_told' },
    ],
  },
  { battle: 'edda' },
  { sfx: 'relight' }, { flash: true }, { emote: 'edda', icon: 'alert' },
  say([
    "Oh, that was lovely. That was... wait. I remember something. I don't even need the book!",
    'The first one who ever asked me how to forget. Long before the grey coats. He was a lighthouse keeper, and he had a very small lantern with him.',
    'I told him it could not be done, and sent him home. I should have asked him in for soup.',
  ], EDDA),
  { heal: true }, { give: 'rekindle', n: 5 },
  { set: 'chapter5' }, { quest: 'snow', done: true }, { chapter: 'Chapter 5 complete', sub: 'Somebody in Palefrost remembers' }, { autosave: true },
];

/** Edda and Tamsin in the streets of Palefrost. */
export const snowInTown: MapData['npcs'] = [
  {
    id: 'tamsin', sprite: 'tamsin', name: 'Tamsin', x: 30, y: 12, facing: 'left', cond: at(0),
    script: [say(["There you are! I've asked everybody about Rowan. They all say 'what a nice name'. One of them asked me mine. TWICE.", "Kestra says to ask Edda. But she's out, and her door isn't locked. I'm not snooping. YOU snoop. I'll go and shout at the lake."], 'Tamsin')],
  },
  { id: 'edda', sprite: 'edda', name: EDDA, x: 20, y: 13, facing: 'right', cond: at(4), script: eddaBattle },
  {
    id: 'tamsinWatch', sprite: 'tamsin', name: 'Tamsin', x: 20, y: 15, facing: 'up', cond: at(4),
    script: [say("I lost him on the ice. He walks fast, for somebody who doesn't know where he's going. Go on, battle her! I need something to cheer at.", 'Tamsin')],
  },
  {
    id: 'eddaHome', sprite: 'edda', name: EDDA, x: 20, y: 13, facing: 'down', cond: { flag: 'chapter5' }, night: 'home',
    script: [{
      if: ENDED,
      then: afterwards(EDDA,
        ['I still write things down, dear. But only because I like my handwriting.', 'Orlo came over the ice to say sorry. I told him he had very cold hands, and he laughed, and then neither of us could stop crying. It was a lovely afternoon.'],
        ['I have a lantern for every one of you. Yours is that one. It leans a bit.', 'Orlo came over the ice to ask what I would like to forget. "Nothing," I said, "but do come in." He stayed for soup.']),
      else: [{
      if: { flag: 'rowan_remembers' },
      then: [say(['The boy who hummed! He has his own name back? Then it CAN be done, from the far side. I did wonder.', 'I have written it on the first page, dear, where I will see it every morning. "Rowan did it."'], EDDA)],
      else: [say(["Good morning, {player}! And I never looked at your tag. Well. I looked, but only afterwards.", "If you see an old lighthouse keeper on your travels, tell him I owe him some soup."], EDDA)],
    }] }],
  },
];

/** Tamsin by the fire at the inn, once Act 5 is over. */
export const tamsinAtInn: MapData['npcs'][number] = {
  id: 'tamsin', sprite: 'tamsin', name: 'Tamsin', x: 7, y: 3, facing: 'left', cond: { all: [{ flag: 'chapter5' }, { not: { flag: 'tamsin_at_door' } }] },
  script: [{ if: { quest: 'light', stage: 3, done: false }, then: tamsinHears, else: [say(["A lighthouse keeper? But there's only the one lighthouse, and it's been dark for a hundred years. He'd be ANCIENT.", "Anyway. I'm practising the goose song. Next time I find Rowan, he's getting ALL the verses."], 'Tamsin')] }],
};

/** The note on the Almanac House. */
export const almanacNote: Cmd[] = [{
  if: { flag: 'chapter5' },
  then: [say("THE ALMANAC HOUSE. Warden Edda. The note on the wall says: 'IN. Or nearly in. Try the statue.'")],
  else: [say(["THE ALMANAC HOUSE. Warden Edda. A note is pinned to the wall: 'GONE FOR A WALK. It is open.'", "Under it, in the same careful hand: 'If you are Edda: your scarf is on the hook, and you are doing fine.'"])],
}];

const almanac: Cmd[] = [{
  if: { flag: 'chapter5' },
  then: [say(['THE ALMANAC OF WARDEN EDDA, book 62. "Tuesday. A Lamplighter beat me by the statue. I have not written down how, because I do not need to."', 'The rest of the page is a recipe for soup.'])],
  else: [
    say(['THE ALMANAC OF WARDEN EDDA, book 61. "Monday. Could not find the word for the thing you sweep with. Tuesday. Could not find Tuesday."', '"Today. The quiet people have answered my letter. I am to meet them at the last door, where the humming is. I said yes. I think I said yes."']),
    { if: at(0), then: [{ quest: 'snow', stage: 1 }, { autosave: true }] },
  ],
}];

export const almanacHouse: MapData = {
  id: 'almanac_house', name: 'The Almanac House', area: 'palefrost', tileset: 'interior', music: 'home', battleBg: 'palefrost', indoor: true,
  rows: [
    '############',
    '#HHWwFwWKHH#',
    '#....f.....#',
    '#.tT.rr..B.#',
    '#.c......b.#',
    '#x.........#',
    '#xx.....kHH#',
    '#####m######',
  ],
  warps: [{ x: 5, y: 7, to: 'palefrost', tx: 29, ty: 11, facing: 'down', sfx: 'door' }],
  npcs: [{
    id: 'edda', sprite: 'edda', name: EDDA, x: 6, y: 4, facing: 'down', cond: { all: [{ flag: 'chapter5' }, { night: true }] },
    script: [say(["I still lose things. This morning it was the word for 'spoon'. But nobody took it. I put it down somewhere, and it may turn up.", 'It hurts a bit. Then I have some soup, and it hurts a bit less. That is all there is to it, dear.'], EDDA)],
  }],
  interacts: [
    ...[2, 3].map((x) => ({ x, y: 3, script: almanac })),
    ...[1, 2].map((x) => ({ x, y: 1, script: [say('Sixty books, one for every winter as Warden. The early ones are thin. "Snow." "Snow." "More snow." "Taught Kestra to land. She did not enjoy it."')] })),
    ...[9, 10].map((x) => ({ x, y: 1, script: [say('A shelf of letters from other Wardens. Brannoc writes in capitals. Ysolde has put a price on hers.')] })),
    { x: 8, y: 1, script: [say('A clock with a tag: "It is later than this."')] },
    { x: 9, y: 3, script: [say('The bed has a tag on it: "YOURS." It has been made very neatly.')] },
  ],
  items: [{ id: 'almanac_tea', x: 10, y: 5, item: 'clear_tea', n: 2, hidden: true }],
};
