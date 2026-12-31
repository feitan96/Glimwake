import type { Cmd, Cond, MapData } from '../mapSchema';
import { afterwards, ENDED } from './theEnding';

/** Act 4 on the summit of the cliffs: the two agents, the bell, Tamsin and Warden Kestra. */
const open: Cond = { quest: 'wind', done: false };
const at = (stage: number): Cond => ({ quest: 'wind', stage, done: false });
/** The agents are there from the start, for players who climb before talking to Linnet. */
const hushHere: Cond = { any: [at(0), at(1)] };

const KESTRA = 'Warden Kestra';

const hushScene: Cmd[] = [
  { music: 'hush' },
  { say: 'You wake up falling, Warden. Every night. We can take the fall away. You would only have to stop looking up.', who: 'Hush Agent' },
  { say: "I'd sleep? The whole night?", who: KESTRA },
  { emote: 'hushG', icon: 'alert' }, { face: 'hushG', dir: 'left' }, { face: 'hushH', dir: 'left' },
  { battle: 'hush_e', with: 'hush_f' },
  { say: 'The bell stays quiet, whoever wins. The letter asked us to be kind, and quiet is kind. Such careful handwriting it was, with a little lamp pressed into the wax.', who: 'Hush Agent' },
  { hide: 'hushG' }, { hide: 'hushH' }, { sfx: 'wind' }, { flash: true },
  { music: 'galehook_cliffs' },
  { face: 'kestra', dir: 'player' }, { emote: 'kestra', icon: 'dots' },
  { say: ["I was going to say yes. Three weeks I've sat up here, waiting to be brave enough to say no.", "They hung something in the bell. It's right there. I'd only have to climb a bit. I can't even climb a bit. ...Would you?"], who: KESTRA },
  { quest: 'wind', stage: 2 }, { autosave: true },
];

const ringBell: Cmd[] = [
  { say: 'You reach up inside the bell. A small grey lantern hangs from the clapper, unlit, drinking the sound. You unhook it, and pull the rope.' },
  { sfx: 'bell' }, { shake: 700 }, { flash: true }, { wait: 1200 },
  { say: 'It rings over the cliffs, over the village, out over the clouds. The wild wind in the pass stops to listen. Then it lies down.' },
  { emote: 'kestra', icon: 'heart' },
  { sfx: 'wind' }, { quest: 'wind', stage: 3 }, { show: 'tamsin' }, { emote: 'tamsin', icon: 'alert' },
  { say: 'WAAAAAH! I am NEVER... oh. Ground. Hi! I heard a bell, so I jumped into the wind!', who: 'Tamsin' },
  { autosave: true },
];

const bellScript: Cmd[] = [{
  if: at(2), then: ringBell,
  else: [{
    if: { any: [at(3), at(4), { quest: 'wind', done: true }] },
    then: [{ say: 'The summit bell hums under your hand. It is still a little warm from being loud.' }],
    else: [{ say: ['The summit bell, taller than you are. It should be ringing. The wind goes right through it without a sound.', 'You knock on the bronze. You feel it in your hand, but you hear nothing at all.'] }],
  }],
}];

const tamsinScript: Cmd[] = [
  { say: ['Hale saw him. Rowan. He went over the pass alone, just before it shut. Alone, in THAT coat. It has no lining!', "So the pass opens, and I go after him. But I have to know I'm good enough this time. Here, team first. Hold still."], who: 'Tamsin' },
  { heal: true }, { sfx: 'heal' },
  { battle: 'tamsin_3', lose: 'continue' },
  { heal: true },
  { say: ["Three weeks ago I'd have cried about that. Now I just want lunch.", 'Lark taught me the goose song, for the walk. If Rowan forgot everything else, he might still know a silly tune. See you over there!'], who: 'Tamsin' },
  { quest: 'wind', stage: 4 },
  { move: 'tamsin', path: 'LLLL', speed: 7 }, { hide: 'tamsin' }, { sfx: 'wind' },
  { emote: 'kestra', icon: 'note' }, { autosave: true },
];

const kestraBattle: Cmd[] = [
  {
    if: { flag: 'kestra_told' },
    then: [{ say: "You came back up! Good. My knees are knocking again. Let's use them.", who: KESTRA }],
    else: [
      { say: ['She jumped into the wind because she heard a bell! No plan! I used to be like that.', "Then my kite tore, and I fell, and somebody caught me, and I never went up again. I don't want to forget it. I want to stop being scared of it.", "So battle me. Properly. Make it loud. If I can stand up to you, I can stand on that edge."], who: KESTRA },
      { set: 'kestra_told' },
    ],
  },
  { battle: 'kestra' },
  { sfx: 'relight' }, { flash: true }, { face: 'kestra', dir: 'down' },
  { say: 'Kestra walks to the edge of the summit, ties an old climbing kite to her belt, and looks down for a long time. Then she starts to laugh.' },
  { say: "That boy Rowan sat with me, the first night. He told the others I was asleep, so they'd let me be. He's not gone. Gone people don't fib that badly. Now stand back!", who: KESTRA },
  { sfx: 'wind' }, { shake: 250 }, { hide: 'kestra' }, { wait: 500 },
  { say: 'She jumps. For one second there is only wind. Then a kite climbs back over the edge, whooping.' },
  { heal: true }, { give: 'summit_salve', n: 5 },
  { set: 'chapter4' }, { quest: 'wind', done: true }, { chapter: 'Chapter 4 complete', sub: 'Somebody is laughing over Galehook' }, { autosave: true },
];

const kestraWaits: Cmd[] = [{
  if: at(4), then: kestraBattle,
  else: [{
    if: at(3),
    then: [{ say: "She flew up here on purpose? With no kite? I like her. Go and talk to her before she does it again.", who: KESTRA }],
    else: [{
      if: at(2),
      then: [{ say: "It's just there, inside the bell. I know it's silly. I flew a kite as big as a house once.", who: KESTRA }],
      else: [{ say: "Don't mind me. I'm only sitting.", who: KESTRA }],
    }],
  }],
}];

const passGate: Cmd[] = [{
  if: { flag: 'chapter4' },
  then: [
    { say: 'Three weeks of snow lie right across the pass. The snow is shaking a little. Something behind it is humming.' },
    { sfx: 'bump' }, { shake: 300 }, { wait: 300 }, { sfx: 'break' }, { flash: true }, { set: 'pass_open' }, { show: 'hale' }, { emote: 'hale', icon: 'alert' },
    { say: ['Through! A whole mile! I found two hats, a boot and a very surprised goat.', "Palefrost is just over the rise. Good people. But they've sent me the same letter three times this month, word for word. Go and look in on them."], who: 'Gatekeeper Hale' },
    { autosave: true },
  ],
  else: [{
    if: { any: [at(3), at(4)] },
    then: [{ say: "Past the gate, the wind is quiet at last. The gate is still barred. That is for Galehook's Warden to open." }],
    else: [{ say: 'Past the gate the wind is so strong that the snow falls sideways. Nobody could walk there now.' }],
  }],
}];

export const summit: Required<Pick<MapData, 'objects' | 'interacts' | 'npcs' | 'triggers'>> = {
  objects: [
    { x: 16, y: 4, tile: 'windbell' },
    { x: 29, y: 0, tile: 'windgate', cond: { not: { flag: 'chapter4' } } },
    { x: 29, y: 0, tile: 'snowdrift', cond: { all: [{ flag: 'chapter4' }, { not: { flag: 'pass_open' } }] } },
  ],
  interacts: [
    ...[[16, 4], [17, 4], [16, 5], [17, 5]].map(([x, y]) => ({ x, y, script: bellScript })),
    ...[29, 30].map((x) => ({ x, y: 1, script: passGate })),
    {
      x: 28, y: 2,
      script: [{
        if: { any: [at(3), at(4), { quest: 'wind', done: true }] },
        then: [{ say: ['THE PASS. North to Palefrost. Safe while the bell rings.', 'The chalk under it now says: IT IS RINGING!!!'] }],
        else: [{ say: ['THE PASS. North to Palefrost. Safe while the bell rings.', 'Under it, in fresh chalk: IT IS NOT RINGING.'] }],
      }],
    },
  ],
  npcs: [
    { id: 'hushG', sprite: 'hush', name: 'Hush Agent', x: 14, y: 4, facing: 'right', cond: hushHere, script: [{ say: 'Shh.', who: 'Hush Agent' }] },
    { id: 'hushH', sprite: 'hush2', name: 'Hush Agent', x: 14, y: 6, facing: 'right', cond: hushHere, script: [{ say: '...', who: 'Hush Agent' }] },
    { id: 'kestra', sprite: 'kestra', name: KESTRA, x: 15, y: 5, facing: 'left', cond: open, script: kestraWaits },
    { id: 'tamsin', sprite: 'tamsin', name: 'Tamsin', x: 14, y: 3, facing: 'right', cond: at(3), script: tamsinScript },
    {
      id: 'hale', sprite: 'hale', name: 'Gatekeeper Hale', x: 31, y: 2, facing: 'left', cond: { flag: 'pass_open' },
      script: [{ say: "Straight on, and mind the edges. I'll keep it clear. It's nice to look after a gate that's open for once.", who: 'Gatekeeper Hale' }],
    },
  ],
  // The whole width of the summit, so nobody walks past them.
  triggers: [{ x: 12, y: 1, h: 5, cond: hushHere, script: hushScene }],
};

/** Kestra once she flies again: by the kite pole in the village, or at her door after dark. */
export const kestraHome: MapData['npcs'][number] = {
  id: 'kestra', sprite: 'kestra', name: KESTRA, x: 31, y: 23, facing: 'down', cond: { flag: 'chapter4' }, night: { x: 23, y: 10, facing: 'down' },
  script: [{ if: ENDED, then: afterwards(KESTRA,
    ["You can see the light from UP THERE! It comes right through the clouds! I flew once round it and it WINKED at me!", 'I remember the whole fall now. Every bit. I tell it at parties. Hale does the eggs.'],
    ["You can see the light from UP THERE! It's low and gold, like a window somebody left on for you!", 'I could put the fall down, they say. HA! Then what would I tell at parties?']), else: [{
    if: { all: [{ flag: 'rowan_remembers' }, { not: { night: true } }] },
    then: [{ say: ["Rowan knows his own NAME? HA! I told you! Gone people don't fib that badly!", "He owes me a cup of tea and a proper goodbye. Tell him the tea can be cold. I'm not fussy."], who: KESTRA }],
    else: [{
    if: { night: true },
    then: [{ say: ['I still wake up falling. Then I remember the next bit, where I got caught.', 'You know who caught me? Hale. With a hat full of eggs. Nobody tells that part.'], who: KESTRA }],
    else: [{ say: ["Forty laps since breakfast! I'm terrified! It's WONDERFUL!", "If you go over the pass, look for Warden Edda in Palefrost. She taught me to land. She writes everything down lately. I don't like that."], who: KESTRA }],
  }] }] }],
};
