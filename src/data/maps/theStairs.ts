import type { Cmd, Cond, MapData } from '../mapSchema';
import { theHatch } from './theCrown';

/** Rowan, on the last stairs of the lighthouse, and Tamsin, who comes up to fetch him. */
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });
const at = (stage: number): Cond => ({ quest: 'light', stage, done: false });
const ROWAN = 'Rowan';
const TAMSIN = 'Tamsin';
/** Set when Rowan knows who he is. */
const HOME: Cond = { flag: 'rowan_remembers' };
/** From then on they wait by the stove, until the story ends. */
const UPSTAIRS: Cond = { all: [HOME, { not: { flag: 'chapter6' } }] };

const firstTalk: Cmd[] = [
  say(['You came up. I forgot to put the bar back. I forget most things, but I never used to forget that.', 'He asked me to sit on these stairs until he has finished. I said yes. I think I was very tired when I said it.'], ROWAN),
  { choice: ['Tamsin is downstairs', 'Do you know the last line?'], into: 'stairs_choice' },
  {
    if: { var: 'stairs_choice', eq: 0 },
    then: [say("The loud one, at the door. She sang it wrong, and I wanted to tell her so. You only want that with people you know. Don't you?", ROWAN)],
    else: [say("\"And the goose said, how lovely. I'll be back soon.\" It has been going round and round all evening. It hurts. I would like to keep it.", ROWAN)],
  },
  { unset: 'stairs_choice' }, { emote: 'rowan', icon: 'note' }, { wait: 500 },
  say('Let me sit here a little longer. I have to work out which of us is supposed to be sorry.', ROWAN),
  { quest: 'light', stage: 6 }, { autosave: true },
];

const promise: Cmd[] = [
  say(['Not yet, please. I nearly have it. There was a scarf, and a dropped stitch, and somebody was shouting.', 'And I cannot let you by. I promised him. It is the only promise I remember making, so I have to keep that one.'], ROWAN),
  { emote: 'rowan', icon: 'dots' }, { wait: 300 },
  say('Is she still at the door? The loud one? ...It must be cold down there.', ROWAN),
  { quest: 'light', stage: 7 }, { autosave: true },
];

const reunion: Cmd[] = [
  { music: 'lullaby' }, { sfx: 'relight' }, { flash: true }, { emote: 'rowan', icon: 'alert' }, { wait: 400 },
  say("Rowan? Say something. Say anything. Say something RUDE.", TAMSIN),
  { wait: 700 },
  say(['There is a hole in that scarf. Third stripe.', 'You dropped a stitch, and you cried, and I said it was the best bit. So the goose could look out.'], ROWAN),
  { emote: 'tamsin', icon: 'heart' }, { wait: 500 },
  { choice: ['Is it really you?', 'Who was shouting?'], into: 'stairs_choice' },
  {
    if: { var: 'stairs_choice', eq: 0 },
    then: [say('I think so. It is like a coat I left on a hook. It is cold, but it is still my shape.', ROWAN)],
    else: [say('She was. On the pier, the day I left. I could not think what the word was. It was my name.', ROWAN)],
  },
  { unset: 'stairs_choice' },
  say('A whole YEAR! I put a plate out for you every Sunday. EVERY Sunday! And then I had to eat both!', TAMSIN),
  { emote: 'rowan', icon: 'dots' }, { wait: 700 },
  say('I was so tired, Tam. He said I could put down everything heavy. I did not look what was in the pile. You were in it.', ROWAN),
  { wait: 900 }, { move: 'tamsin', path: 'L', speed: 3 }, { face: 'tamsin', dir: 'up' }, { emote: 'tamsin', icon: 'heart' }, { wait: 900 },
  { choice: ['Look at the lamps for a while', 'Ask about Orlo'], into: 'stairs_choice' },
  { if: { var: 'stairs_choice', eq: 0 }, then: [{ wait: 1200 }, say("Okay. OKAY. I'm done. I'm not done. You can turn round.", TAMSIN)] },
  { unset: 'stairs_choice' },
  say(['Orlo has the old lamp open, up there. There is something asleep in it. He talks to it the way you talk to somebody who is ill.', 'When it goes out for good, nobody will remember enough to be sad. He thinks that is kind. I thought so too.'], ROWAN),
];

const meeting: Cmd[] = [
  {
    if: { flag: 'rowan_told' },
    then: [say('You came back. I hoped you would, and I do not know why. Shall we try again?', ROWAN)],
    else: [
      { face: 'tamsin', dir: 'left' }, { emote: 'tamsin', icon: 'dots' }, { wait: 500 },
      say("It's me. I brought your scarf. You don't have to come down. See? I came UP.", TAMSIN),
      { emote: 'rowan', icon: 'dots' }, { wait: 500 },
      say(['I do not know what to say to you. I am sorry. I know how to battle. My hands remember that.', 'Not her, please. I do not want to win against her. You. Bring two.'], ROWAN),
      { set: 'rowan_told' }, { autosave: true },
    ],
  },
  { choice: ['I am ready', 'Let me rest first'], into: 'stairs_choice' },
  {
    if: { var: 'stairs_choice', eq: 0 },
    then: [
      { unset: 'stairs_choice' }, { battle: 'rowan' }, ...reunion,
      { heal: true }, { give: 'rekindle', n: 5 }, { give: 'hot_cocoa', n: 3 },
      { set: 'rowan_remembers' }, { quest: 'light', stage: 9 },
      { warp: 'lighthouse_3', x: 20, y: 3, facing: 'left' }, { autosave: true },
    ],
    else: [{ unset: 'stairs_choice' }, say('There is a stove, at the other end. Take your time. I am not going anywhere. I promised.', ROWAN)],
  },
];

const rowanSits: Cmd[] = [{
  if: at(8), then: meeting,
  else: [{
    if: at(5), then: firstTalk,
    else: [{ if: at(6), then: promise, else: [say('Is she still at the door? I would go and look. But I promised.', ROWAN)] }],
  }],
}];

/** The top of the lighthouse stairs, for the third floor's map. */
export const onTheStairs: Required<Pick<MapData, 'npcs' | 'triggers'>> = {
  npcs: [
    { id: 'rowan', sprite: 'rowan', name: ROWAN, x: 20, y: 2, facing: 'down', cond: { all: [{ flag: 'lh3_free' }, { not: HOME }] }, script: rowanSits },
    {
      id: 'tamsin', sprite: 'tamsin', name: TAMSIN, x: 21, y: 3, facing: 'left', cond: { all: [at(8), { not: HOME }] },
      script: [{
        if: { flag: 'rowan_told' },
        then: [say("He's good, isn't he? He taught me. Watch his trick: any Echo you leave lying about, he'll use it. So don't leave him one he likes!", TAMSIN)],
        else: [say("There were pictures of a little girl on the way up. I didn't look at them long. ...You talk first. No, me. No. You.", TAMSIN)],
      }],
    },
    {
      id: 'rowanHome', sprite: 'rowan', name: ROWAN, x: 3, y: 3, facing: 'left', cond: UPSTAIRS,
      script: [{
        if: at(11), then: [say(['The whole tower is warmer. Did you do that? Did he?', 'I will go up and sit with him in a little while. I will bring tea. He forgets to drink it, but he likes to hold it.'], ROWAN)],
        else: [say(['I keep finding things. The smell of the ferry. A tooth I lost. It is like going through pockets.', 'Go up to him, please. He sat with me when I could not sleep. Somebody should sit with him.'], ROWAN)],
      }],
    },
    {
      id: 'tamsinHome', sprite: 'tamsin', name: TAMSIN, x: 1, y: 3, facing: 'right', cond: UPSTAIRS,
      script: [{
        if: at(11), then: [say(["We heard it from down here! The whole ceiling lit up, and all my Glims cheered!", "Is he okay? Orlo? He gave me my first lantern. I'm furious with him. ...Tell him I said hi."], TAMSIN)],
        else: [say(["He's wearing it! He says it itches. He ALWAYS said it itches!", "We'll be right here. I'm teaching him the names of all my Glims. He got two wrong on purpose. I can tell."], TAMSIN)],
      }],
    },
  ],
  triggers: [
    { x: 20, y: 1, cond: at(9), script: theHatch },
    { x: 20, y: 1, cond: { all: [HOME, { not: at(9) }] }, script: [{ sfx: 'step' }, { warp: 'lighthouse_crown', x: 8, y: 10, facing: 'up' }] },
  ],
};

/** At the lighthouse door: Tamsin hears that he asked for her. */
export const tamsinComesUp: Cmd[] = [
  { emote: 'tamsin', icon: 'alert' },
  say(["He asked if I was COLD? He never asks! That's him! That's the most him thing he's done all year!", "But he won't come down. Right. Then I'm going up. I said I'd stay at this door, but I also said I'd get my brother."], TAMSIN),
  { quest: 'light', stage: 8 },
  { choice: ['Go up together', 'You go ahead'], into: 'stairs_choice' },
  {
    if: { var: 'stairs_choice', eq: 0 },
    then: [{ unset: 'stairs_choice' }, { sfx: 'door' }, { warp: 'lighthouse_3', x: 17, y: 4, facing: 'up' }],
    else: [{ unset: 'stairs_choice' }, say("Two steps at a time! Don't be long!", TAMSIN), { sfx: 'door' }, { hide: 'tamsin' }],
  },
  { autosave: true },
];
