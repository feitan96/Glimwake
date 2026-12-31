import type { Cmd, Cond, MapData } from '../mapSchema';
import { meet } from './legends';
import { afterwards, ENDED, theChoice, whatIf } from './theEnding';

/** The lamp room at the top of the lighthouse: Orlo, the last flame, and the last battle of the story. */
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });
const at = (stage: number): Cond => ({ quest: 'light', stage, done: false });
const ORLO = 'Keeper Orlo';
/** Set once Orlo has told everything, and Phaross has left the lamp. */
const TOLD: Cond = { flag: 'orlo_told' };
const WON: Cond = { flag: 'beat_orlo' };
const LAMPS: Array<[number, number]> = [[3, 4], [3, 8], [14, 4], [14, 8], [10, 6]];

/** The hatch over the last stairs. Orlo opens it himself. */
export const theHatch: Cmd[] = [
  say('The stairs end at a round hatch, warm to the touch. Behind it Orlo is talking quietly to somebody. "Nearly, old friend. Nearly."'),
  { choice: ['Knock', 'Call his name'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [{ sfx: 'bump' }, { wait: 400 }, say("We're closed. ...Who knocks on a hatch? Boats don't. Agents don't.", ORLO)],
    else: [say("Ah. I know that voice. I gave it a lantern once.", ORLO)],
  },
  { choice: ['Rowan remembers you', 'You left the kettle on'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [say("Does he? ...He'll be sad now. He'll be sad for weeks. Is he warm enough?", ORLO)],
    else: [say("Did I? No. ...No, you're teasing me. She used to do that.", ORLO)],
  },
  { unset: 'crown_choice' }, { wait: 500 },
  say("I was never any good at keeping people out. Mind your head.", ORLO),
  { sfx: 'door' }, { quest: 'light', stage: 10 }, { warp: 'lighthouse_crown', x: 8, y: 10, facing: 'up' }, { autosave: true },
];

const ask: Cmd[] = [
  { choice: ['I am ready', 'Let me rest first'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [
      { unset: 'crown_choice' }, { battle: 'orlo', ally: 'phaross_ally', lose: 'continue', bg: 'crown' },
      {
        if: WON,
        then: [
          { music: 'lullaby' }, { heal: true }, { face: 'orlo', dir: 'down' }, { emote: 'orlo', icon: 'dots' }, { wait: 800 },
          say(['He sets his lantern down on the floor, very carefully, as if it were asleep.']),
          say(["All five. She'd have clapped. She always clapped when they were all lit."], ORLO),
          { choice: ['Can it be lit again?', 'Are you all right?'], into: 'crown_choice' },
          {
            if: { var: 'crown_choice', eq: 0 },
            then: [say("The big light? Oh, yes. The wick is good. I trimmed it every year. I never asked myself why.", ORLO)],
            else: [say("No. ...No, I'm not. How odd. I've been saying yes to that for a hundred years.", ORLO)],
          },
          { unset: 'crown_choice' }, { wait: 500 },
          say(["Give me a little time before anybody lights anything. I put out her lamp that night and went downstairs.", "I never told her goodnight. I would like to do that properly."], ORLO),
          { face: 'orlo', dir: 'up' }, { emote: 'orlo', icon: 'heart' }, { wait: 700 },
          { quest: 'light', stage: 11 }, { warp: 'lighthouse_crown', x: 8, y: 8, facing: 'up' }, { autosave: true },
        ],
        else: [
          { heal: true }, { sfx: 'heal' },
          say(["There. Sit down. Phaross, see to them, would you? ...It still does as I ask. It shouldn't.", "We can stop here, you know. Nobody would think less of you. Rest, or talk to me when you want to go on."], ORLO),
          { set: 'orlo_lost_once' }, { autosave: true },
        ],
      },
    ],
    else: [{ unset: 'crown_choice' }, say("Of course. Take as long as you like. Morning is a good while off.", ORLO)],
  },
];

const confession: Cmd[] = [
  { wait: 400 }, { camera: 'orlo' }, { wait: 500 }, { emote: 'orlo', icon: 'dots' }, { wait: 500 },
  { face: 'orlo', dir: 'down' },
  say(["This is Phaross. Three hundred years it went round and round up here, and brought every boat home.", "People think it was the lamp. The lamp is only where it sleeps."], ORLO),
  { camera: 'player' },
  { choice: ['Who was Lise?', 'You put the light out'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [say(["My daughter. She was seven. She called it her goose. Every night it folded its wings and shone in at her window, until she slept."], ORLO)],
    else: [say(["Yes. My daughter Lise was seven. Every night it shone in at her window, until she slept. Then one winter there was nobody at the window."], ORLO)],
  },
  { wait: 600 },
  say(["It went on shining in there. Every night, on an empty bed. I couldn't make it understand. So I put it out."], ORLO),
  { emote: 'orlo', icon: 'dots' }, { wait: 700 },
  say(["And it stopped hurting. For a whole evening! I thought: why did nobody tell people it was this easy?"], ORLO),
  { choice: ['So you made the Hush', 'And everyone forgot'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [say(["They came to me. Tired people. I only showed them how. I never took a thing from anyone who said no."], ORLO)],
    else: [say(["The light held it all together, you see. Every small thing worth keeping. I didn't know that. I did find out."], ORLO)],
  },
  { unset: 'crown_choice' }, { wait: 500 },
  say(["And then I sat in Wickham, and gave children lanterns. I told myself it was to help. I think I hoped one of you would come up here.", "I only wanted it to stop hurting."], ORLO),
  { choice: ['What happens in the morning?', 'It hurts because you loved her'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [say(["It goes out for good. It's very tired. Then nobody will miss anybody. No more empty chairs. Isn't that kind?"], ORLO)],
    else: [say(["Yes. I know. That's the trouble with it. ...By morning it will go out for good, and then nobody has to know that."], ORLO)],
  },
  { unset: 'crown_choice' },
  { wait: 500 }, { sfx: 'relight' }, { flash: true }, { set: 'orlo_told' }, { show: 'phaross' }, { sfx: 'echo' }, { emote: 'phaross', icon: 'alert' }, { wait: 700 },
  say('The great bird climbs out of its lamp. It is shaking. It walks past Orlo, slowly, and stands beside you.'),
  { emote: 'orlo', icon: 'alert' }, { wait: 500 },
  say(["Oh, not you too. You're nearly asleep, old friend. ...Very well. Then I'll have to put you both to bed."], ORLO),
  { autosave: true },
];

const orloTalks: Cmd[] = [{
  if: { not: TOLD }, then: [...confession, ...ask],
  else: [{ if: { flag: 'orlo_lost_once' }, then: [say("Again? You're as stubborn as she was.", ORLO)], else: [say("You're still here. So am I. Shall we?", ORLO)] }, ...ask],
}];

const WITH_YOU: Cond = { bonded: 'phaross' };
/** After the story Phaross can be asked to come along, as often as it takes. */
const askPhaross: Cmd[] = [
  { choice: ['Ask it to come along', 'Let it shine'], into: 'crown_choice' },
  {
    if: { var: 'crown_choice', eq: 0 },
    then: [
      { unset: 'crown_choice' }, { sfx: 'relight' }, { flash: true },
      say('Phaross steps out of the lamp and shakes the sparks from its wings. It wants to see how strong you have become.'),
      ...meet({
        species: 'phaross', level: 50,
        bonded: [say('Phaross looks back once. In the great lamp a flame still burns, just as bright. A light can be in two places.')],
        beaten: [say('Phaross folds its wings and hops back into the lamp, very pleased with both of you. It would do that again.')],
        lost: [say('Phaross breathes on your Glims until they are warm again, and hops back into the lamp. It would do that again.')],
        left: [say('Phaross tilts its head, and hops back into the lamp. Whenever you like.')],
      }),
    ],
    else: [{ unset: 'crown_choice' }],
  },
];

export const lighthouseCrown: MapData = {
  id: 'lighthouse_crown', name: 'The Lamp Room', area: 'lighthouse', tileset: 'tower', music: 'crown', battleBg: 'crown', indoor: true,
  rows: [
    '  ##############  ',
    '###WWWWWWWWWWWW###',
    '#WWWWWWWWWWWWWWWW#',
    ...Array<string>(6).fill('#................#'),
    '##..............##',
    ' ###..........### ',
    '   #####VV#####   ',
  ],
  objects: [
    ...[3, 6, 10, 13].map((x) => ({ x, y: 1, tile: 'nightwindow' })),
    { x: 8, y: 2, tile: 'greatlamp_asleep', cond: { not: TOLD } }, { x: 8, y: 2, tile: 'greatlamp', cond: { all: [TOLD, { not: ENDED }] } }, { x: 8, y: 2, tile: 'greatlamp_lit', cond: { all: [ENDED, { not: WITH_YOU }] } }, { x: 8, y: 2, tile: 'greatlamp_flame', cond: { all: [ENDED, WITH_YOU] } },
    { x: 8, y: 4, tile: 'greatlamp_foot' },
    ...LAMPS.map(([x, y]) => ({ x, y, tile: 'floorlamp_lit', small: true })),
  ],
  warps: [8, 9].map((x) => ({ x, y: 11, to: 'lighthouse_3', tx: 20, ty: 2, facing: 'down', sfx: 'step' })),
  interacts: [
    ...LAMPS.slice(0, 4).map(([x, y]) => ({ x, y, script: [say('A small lamp, polished every day. There is a boat scratched into its foot.')] })),
    { x: 10, y: 6, script: [say('The smallest lamp, low enough for a child to reach. A goose is scratched into its foot.')] },
    ...[8, 9].map((x) => ({
      x, y: 5, script: [{ if: WITH_YOU, then: [say('The flame burns on by itself, as bright as ever. A light can be in two places. That is what light is for.')], else: [{ if: ENDED, then: [...afterwards('', ['Phaross turns slowly in the great lamp, bright as noon. When it sees you, the beam wobbles for a moment.'], ['Phaross turns slowly in the great lamp, burning low and gold. When it sees you, the beam wobbles for a moment.']), ...askPhaross], else: [say('The great lamp stands open and empty. The glass is still warm.')] }] }],
    })),
    ...[3, 4, 6, 7, 10, 11, 13, 14].map((x) => ({ x, y: 2, script: [say('The frozen sea, and all the stars. Far off there is one small light. That must be Palefrost.')] })),
  ],
  triggers: [{ x: 2, y: 9, w: 14, cond: { all: [at(10), { not: TOLD }] }, script: [{ emote: 'player', icon: 'dots' }, ...confession, ...ask] }],
  npcs: [
    whatIf,
    { id: 'orlo', sprite: 'orlo', name: ORLO, x: 8, y: 6, facing: 'up', cond: { all: [{ not: at(11) }, { not: ENDED }] }, script: orloTalks },
    {
      id: 'orloAfter', sprite: 'orlo', name: ORLO, x: 9, y: 6, facing: 'right', cond: at(11),
      script: theChoice,
    },
    {
      id: 'phaross', glim: 'phaross', name: 'Phaross', x: 9, y: 8, facing: 'left', cond: { all: [TOLD, { not: at(11) }, { not: ENDED }] },
      script: [say('Phaross leans its head on your shoulder. It weighs almost nothing. Your Glims crowd close and are soon rested.'), { heal: true }, { sfx: 'heal' }],
    },
    {
      id: 'pharossAfter', glim: 'phaross', name: 'Phaross', x: 11, y: 6, facing: 'left', cond: at(11),
      script: [say('Phaross is wide awake. It keeps one wing round Orlo and one eye on you. Your Glims are soon rested.'), { heal: true }, { sfx: 'heal' }],
    },
  ],
};
