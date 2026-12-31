import type { Cmd, Cond, MapData } from '../mapSchema';
import { tamsinComesUp } from './theStairs';

/** Act 6: Orlo has gone back to the lighthouse, and the way there is a sea that freezes at night. */
const at = (stage: number): Cond => ({ quest: 'light', stage, done: false });
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });

/** Nobody answers at the Lamp House any more. */
export const emptyLampHouse: Cmd[] = [{
  if: { all: [at(0), { not: { flag: 'orlo_gone_seen' } }] },
  then: [
    { set: 'orlo_gone_seen' }, { wait: 300 },
    say('The hearth is burning, but nobody says hello. The kettle is cold. A letter lies on the desk, with your name on it.'),
  ],
}];

/** Orlo's desk: his letter first, and the Vault as always. */
export const orloDesk: Cmd[] = [{
  if: at(0),
  then: [
    say([
      '"{player}. By now Edda has remembered a foolish young man with a small lantern. The rest should come from me, but I am not brave enough to say it here."',
      '"I am going back to the lighthouse, to put something right. The hearth will mind your Glims, and the Vault knows you. Please do not follow. The ice is no place for tired people."',
      'The photo of the girl stands upright now. On the back, in blue ink: "Lise, six and a half. Do not forget the half."',
    ]),
    { quest: 'light', stage: 1 }, { autosave: true },
  ],
  else: [{
    if: { quest: 'light' },
    then: [say("Orlo's desk, and the lantern Vault beneath it. The photo of Lise stands where everybody can see it. She is laughing at whoever held the camera."), { vault: true }],
    else: [say("Orlo's desk, and the lantern Vault beneath it. Glims you store rest easy here. A photo of a girl is turned face-down."), { vault: true }],
  }],
}];

export const breeWorries: Cmd[] = [
  say(['Orlo walked past at dawn, in his good coat. He did not stop for bread. He ALWAYS stops for bread.', 'If you find him, tell him his tea is terrible and I want him home. Now hold still, I am fussing.'], 'Aunt Bree'),
];

const BIRK = 'Birk';

/** Birk lets the player out onto the sea, or says how it is out there. */
export const birkOpens: Cmd[] = [
  say(["An old keeper? He came through two nights ago, with a very small lantern. He said 'please', so I let him over the sea road.", 'The sea freezes here at night, hard as a plate. By morning it is water again. But it never breaks under anybody. It waits till you are ashore.'], BIRK),
  { set: 'causeway_open' }, { sfx: 'door' }, { quest: 'light', stage: 2 },
  say('There. The south-east rope is down. Go after dark, and bring him back? He looked like somebody who had not written down the way home.', BIRK),
  { autosave: true },
];
export const birkWaits: Cmd[] = [{
  if: { night: true },
  then: [say('The sea is hard tonight. I went and stamped on it. South-east corner, past the sign. Mind the smooth bit in the middle!', BIRK)],
  else: [say(['Too early! It is all water out there till dark. There is a bed at the Second Blanket, if you want to sleep until then.', 'Warden Edda still goes round with her sled. She called me Birk again today. That is six days in a row.'], BIRK)],
}];

/** The rope across the sea road in Palefrost, and what to say about it. */
export const seaRoad: Required<Pick<MapData, 'objects' | 'interacts' | 'warps'>> = {
  objects: [{ x: 30, y: 38, tile: 'snowgate', cond: { not: { flag: 'causeway_open' } } }],
  interacts: [30, 31].map((x) => ({
    x, y: 38, script: [{ if: { not: { flag: 'causeway_open' } }, then: [say('A rope hangs across the way down to the sea, with a tag: "SEA. It comes and goes. Ask me first. BIRK"')] }],
  })),
  warps: [30, 31].map((x) => ({ x, y: 41, to: 'causeway', tx: x - 9, ty: 1, facing: 'down' as const, sfx: 'step' as const })),
};

/** Somebody is on the other side of the lighthouse door. */
export const doorScene: Cmd[] = [
  { music: 'echo_rooms' }, { wait: 300 },
  say('The door is as tall as three people. There is light under it, gold and warm, and it moves when somebody walks past.'),
  { sfx: 'bump' }, { wait: 500 },
  say('Please go home. He asked me to keep the door until he has finished. He was very polite about it.', 'Rowan'),
  { choice: ['Is Orlo in there?', 'Tamsin is looking for you'], into: 'door_choice' },
  {
    if: { var: 'door_choice', eq: 0 },
    then: [say('He is up at the top, with the old lamp. He says that when he is done, nobody will ever have to miss anyone again. ...Do you think that is true?', 'Rowan')],
    else: [say('That name again. It is on my sleeve, and somebody has crossed it out. I think it was me. I press on it when I cannot sleep.', 'Rowan')],
  },
  { unset: 'door_choice' }, { sfx: 'door' }, { shake: 250 }, { wait: 500 },
  say(['A heavy bar slides across the inside of the door.', 'Then, very quietly, somebody hums the goose song. Three lines of it. The fourth one does not come.']),
  { quest: 'light', stage: 3 }, { if: { night: true }, then: [{ music: 'sea_road_night' }], else: [{ music: 'sea_road' }] }, { autosave: true },
];

/** The door, for anybody who tries it. */
export const doorAfter: Cmd[] = [
  say('The door is barred from the inside. Rowan is humming on the other side, and stops at the same line every time.'),
];

const TAMSIN = 'Tamsin';

/** At the inn: Tamsin hears where Rowan is. */
export const tamsinHears: Cmd[] = [
  { emote: 'tamsin', icon: 'alert' },
  say(["He's WHERE? Behind a DOOR? And he hums it, and stops? Where does he stop? ...The spoon. He stops after the spoon!", "The last line was always his. I do the first three and he does the last one. He's waiting for his TURN!"], TAMSIN),
  { set: 'tamsin_at_door' }, { quest: 'light', stage: 4 }, { wait: 300 },
  say("I'm going. I'm going NOW. Meet me at that door! And if I'm singing when you get there, you are not allowed to laugh!", TAMSIN),
  { move: 'tamsin', path: 'DD', speed: 7 }, { sfx: 'door' }, { hide: 'tamsin' }, { autosave: true },
];

/** The whole goose song, through a closed door. */
const gooseSong: Cmd[] = [
  { music: 'echo_rooms' }, { face: 'tamsin', dir: 'left' },
  say("There you are! Okay. OKAY. I've sung this a thousand times. My knees are just cold.", TAMSIN),
  { emote: 'tamsin', icon: 'note' }, { wait: 500 },
  say('"The goose went down to the edge of the sea, and said to the tide, have you something for me? The tide gave a shell, and a shoe, and a spoon..."', TAMSIN),
  { wait: 1200 }, { emote: 'tamsin', icon: 'dots' }, { wait: 900 },
  say("\"And the goose said, how lovely. I'll be back soon.\" ...You are flat on 'spoon'. You are always flat on 'spoon'.", 'Rowan'),
  { sfx: 'door' }, { shake: 250 }, { set: 'lighthouse_open' }, { quest: 'light', stage: 5 }, { sfx: 'step' }, { wait: 500 }, { sfx: 'step' }, { wait: 500 }, { emote: 'tamsin', icon: 'heart' },
  { choice: ['He went up the stairs', 'Are you coming?'], into: 'tamsin_choice' }, { unset: 'tamsin_choice' },
  say(["ALWAYS flat. He said ALWAYS! ...You go first. If I run at him now, he'll only run too.", "I'll stay at this door, and nobody gets out without a hug. Shout if you need me!"], TAMSIN),
  { if: { night: true }, then: [{ music: 'sea_road_night' }], else: [{ music: 'sea_road' }] }, { autosave: true },
];

/** Tamsin and the open door, for the island's map. */
export const atTheDoor: Required<Pick<MapData, 'npcs' | 'triggers'>> = {
  npcs: [{
    id: 'tamsin', sprite: 'tamsin', name: TAMSIN, x: 24, y: 50, facing: 'left', cond: { all: [{ flag: 'tamsin_at_door' }, { any: [at(4), at(5), at(6), at(7)] }] },
    script: [{ if: at(4), then: gooseSong, else: [{ if: { any: [at(6), at(7)] }, then: tamsinComesUp, else: [say("Nobody has come out yet. I'm not going anywhere. I've got half a sandwich, and all four lines.", TAMSIN)] }] }],
  }],
  triggers: [
    { x: 22, y: 50, w: 2, cond: at(4), script: gooseSong },
    { x: 22, y: 49, w: 2, cond: { flag: 'lighthouse_open' }, script: [{ sfx: 'door' }, { warp: 'lighthouse_1', x: 11, y: 14, facing: 'up' }] },
  ],
};
