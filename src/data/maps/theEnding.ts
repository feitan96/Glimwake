import type { Cmd, Cond, EndingId, MapData, NpcDef } from '../mapSchema';

/** The end of the story: the choice at the lamp, what it brings, and what people say about it afterwards. */
const NEVER: Cond = { flag: '__never__' }; // these people only appear while an epilogue plays
export const ENDED: Cond = { flag: 'chapter6' };
/** How much more XP the grown wild Glims give: there is nothing else left to train on. */
export const GROWN_XP = 2;
const say = (text: string | string[], who?: string): Cmd => ({ say: text, who });
const ORLO = 'Keeper Orlo';
const EDDA = 'Warden Edda';
const TAMSIN = 'Tamsin';
const ROWAN = 'Rowan';

/** What somebody says after the story, for each of the two endings. */
export const afterwards = (who: string, relit: string[], chosen: string[]): Cmd[] => [{ if: { flag: 'ending_relit' }, then: [say(relit, who)], else: [say(chosen, who)] }];

export const ENDINGS: Record<EndingId, { title: string; sub: string }> = {
  relit: { title: 'The Light Came Home', sub: 'Every memory, for everyone.' },
  chosen: { title: 'The Light You Keep', sub: 'As much as you can carry, and nobody carries it alone.' },
};

// ── The epilogues ─────────────────────────────────────────────

/** One place the view travels to. The player is not there; the view is centered on x and y. */
export interface EpilogueScene { map: string; x: number; y: number; hour: number; script: Cmd[] }

const theBigLight: EpilogueScene = {
  map: 'causeway', x: 22, y: 44, hour: 22,
  script: [{ wait: 1400 }, say('For the first time in a hundred years, the big light goes round.'), { wait: 1200 }],
};
const appear = (...ids: string[]): Cmd[] => ids.flatMap((id): Cmd[] => [{ show: id }, { sfx: 'sparkle' }, { wait: 260 }]);

/** They change nothing: no flags, no items, no saving. The same lists play for the ending and for "what if". */
export const EPILOGUES: Record<EndingId, EpilogueScene[]> = {
  relit: [
    theBigLight,
    {
      map: 'palefrost', x: 20, y: 15, hour: 9.5, script: [
        { show: 'birkEnd' }, { show: 'runaEnd' }, { wait: 700 }, { emote: 'birkEnd', icon: 'alert' },
        say("Edda! EDDA! That's you! And I'm Birk, and that's Runa, and I owe her four eggs from last winter!", 'Birk'),
        say('Six eggs, Birk.', 'Runa'),
        { face: 'eddaHome', dir: 'right' }, { emote: 'eddaHome', icon: 'dots' }, { wait: 600 },
        say('Every one of you. All at once. ...Would somebody bring me a chair, dear? And then tell me the whole lot again.', EDDA),
        { emote: 'eddaHome', icon: 'heart' }, { wait: 500 },
      ],
    },
    {
      map: 'cindermouth', x: 20, y: 18, hour: 22, script: [
        { wait: 700 }, { emote: 'brannoc', icon: 'note' }, { wait: 500 },
        say(['My father whistled while he worked. Badly. I had kept his name, and his hands. I had lost the whistle.', 'It burns like anything. ...Good. A burn means you touched something.'], 'Warden Brannoc'),
        { emote: 'brannoc', icon: 'note' }, { wait: 500 },
      ],
    },
    {
      map: 'drowned_market', x: 21, y: 19, hour: 23, script: [
        { wait: 600 }, { face: 'ysolde', dir: 'down' }, { emote: 'ysolde', icon: 'alert' }, { wait: 400 },
        say(['The man who sold me my first boat. I beat him down to half, and I have boasted about it for thirty years.', 'He let me win. I had forgotten his face when he did it. Oh, that is the worst bargain I ever made.'], 'Warden Ysolde'),
        { emote: 'ysolde', icon: 'heart' }, { wait: 500 },
      ],
    },
    {
      map: 'wickham', x: 29, y: 24, hour: 22, script: [
        { wait: 600 }, { emote: 'tamsinDock', icon: 'alert' },
        say("That was MY snail! You told me it ran away! It was a SNAIL! I remember EVERYTHING now, and you are DOOMED!", TAMSIN),
        { emote: 'rowanDock', icon: 'dots' }, { wait: 300 },
        say('It did run away. It took all summer. ...I remember the grey year, too. All of it. I think I would like one day off from it.', ROWAN),
        { wait: 600 },
        say('You can have Sunday. Sunday is dinner. I am NOT eating both plates again.', TAMSIN),
        { emote: 'rowanDock', icon: 'heart' }, { wait: 500 },
      ],
    },
    {
      map: 'wickham', x: 20, y: 21, hour: 6.4, script: [
        { show: 'orloEnd' }, { show: 'breeEnd' }, { show: 'maraEnd' }, { show: 'wennaEnd' }, { show: 'tobinEnd' }, { wait: 900 },
        say(['Her name was Lise. She was my daughter. She had a cough, and a goose, and she was the loudest person on this whole coast.', "I'd like to tell you about her. It may take a while."], ORLO),
        { wait: 400 }, { move: 'breeEnd', path: 'R', speed: 3 }, { emote: 'breeEnd', icon: 'heart' }, { wait: 300 },
        say("We've got all day, you silly old man. And I've brought bread.", 'Aunt Bree'),
        ...appear('endKite', 'endSnail', 'endFox', 'endMite', 'endPuff', 'endKite2'), { wait: 500 },
        say('Nobody went to work that morning. People cried, and ate, and asked questions. The Glims came down to the water in swarms. Then somebody laughed, and it was Orlo.'),
        { emote: 'orloEnd', icon: 'heart' }, { wait: 900 },
      ],
    },
  ],
  chosen: [
    theBigLight,
    {
      map: 'palefrost', x: 20, y: 15, hour: 9.5, script: [
        { show: 'birkEnd' }, { show: 'runaEnd' }, { wait: 700 },
        say("You hang up what you'd like to keep. I've done the stove, and my mum's laugh, and Edda's name. Three times, to be safe.", 'Birk'),
        say('Some folk have put one thing down. Nobody asks what. We bring them soup.', 'Runa'),
        { face: 'eddaHome', dir: 'right' }, { wait: 400 },
        say('I hung up all of mine, dear. The heavy ones too. They are what stops me blowing away.', EDDA),
        { emote: 'eddaHome', icon: 'heart' }, { wait: 500 },
      ],
    },
    {
      map: 'drowned_market', x: 21, y: 19, hour: 23, script: [
        { wait: 600 }, { face: 'ysolde', dir: 'down' }, { emote: 'ysolde', icon: 'dots' }, { wait: 500 },
        say(['I put one down tonight. The sound the water made, the night it came. Only the sound.', 'Not the people, love. Never the people. I wrote every name in the ledger first, in ink.'], 'Warden Ysolde'),
        { wait: 700 }, { emote: 'ysolde', icon: 'sleep' }, { wait: 400 },
        say('I believe I might sleep.', 'Warden Ysolde'),
      ],
    },
    {
      map: 'wickham', x: 29, y: 24, hour: 22, script: [
        { wait: 700 },
        say('They say I could leave the grey year in the light. Look at it once, properly, and put it down.', ROWAN),
        { emote: 'tamsinDock', icon: 'dots' }, { wait: 400 },
        say('...Are you going to?', TAMSIN), { wait: 900 },
        say('No. You are in it. You were shouting my name the whole time. I would like to know how far it carried.', ROWAN),
        { emote: 'tamsinDock', icon: 'heart' }, { wait: 700 },
        say('It carried REALLY far.', TAMSIN), { wait: 500 },
      ],
    },
    {
      map: 'wickham', x: 20, y: 21, hour: 5.7, script: [
        { show: 'orloEnd' }, { show: 'breeEnd' }, { wait: 900 },
        say("You could put it down, Orlo. Only the worst of it. Nobody here would think less of you.", 'Aunt Bree'),
        { emote: 'orloEnd', icon: 'dots' }, { wait: 900 },
        say(["I had a hundred years of that. No, thank you. She comes with me. All of her. The cough, too.", "But do ask me again, now and then? It's nice to be asked."], ORLO),
        { move: 'breeEnd', path: 'R', speed: 3 }, { emote: 'breeEnd', icon: 'heart' }, { wait: 400 },
        ...appear('endMite', 'endKite', 'endPuff'), { wait: 400 },
        say('The big light goes round, slow and low. All along the coast small ones answer it, from windows and doorsteps, and from Glims that have decided to stay.'),
        { wait: 900 },
      ],
    },
  ],
};

const actor = (id: string, sprite: string, name: string, x: number, y: number, facing: NpcDef['facing']): NpcDef => ({ id, sprite, name, x, y, facing, cond: NEVER });
const visitor = (id: string, glim: string, x: number, y: number, facing: NpcDef['facing']): NpcDef => ({ id, glim, x, y, facing, cond: NEVER });

export const endingInPalefrost: NpcDef[] = [actor('birkEnd', 'birk', 'Birk', 22, 13, 'left'), actor('runaEnd', 'runa', 'Runa', 22, 15, 'left')];
/** Lanterns that people hang up, each with something they want to keep. */
export const keptLanterns: NonNullable<MapData['objects']> = [[16, 15], [19, 12], [23, 17], [16, 12], [24, 12]].map(([x, y]) => ({ x, y, small: true, tile: 'smalllantern_lit', cond: { flag: 'ending_chosen' } }));

export const endingInWickham: NpcDef[] = [
  actor('orloEnd', 'orlo', ORLO, 20, 21, 'up'), actor('breeEnd', 'bree', 'Aunt Bree', 18, 21, 'right'),
  actor('maraEnd', 'mara', 'Mara', 19, 19, 'down'), actor('wennaEnd', 'wenna', 'Wenna', 21, 19, 'down'), actor('tobinEnd', 'tobin', 'Tobin', 22, 20, 'left'),
  visitor('endKite', 'kitefinch', 15, 21, 'right'), visitor('endSnail', 'snailor', 24, 22, 'left'), visitor('endFox', 'scarfox', 16, 19, 'right'),
  visitor('endMite', 'filamite', 14, 23, 'right'), visitor('endPuff', 'puffkin', 25, 21, 'left'), visitor('endKite2', 'kitefinch', 23, 23, 'left'),
  {
    id: 'tamsinDock', sprite: 'tamsin', name: TAMSIN, x: 31, y: 25, facing: 'down', cond: ENDED,
    script: [...afterwards(TAMSIN,
      ["He's told me the whole grey year now. It took four evenings. I only shouted twice!", "Next we're going to Galehook, so he can say sorry to Kestra. With tea. HOT tea. I said cold tea was an insult."],
      ["He kept it. The whole grey year. He says it's his, and that I come out of it quite well!", "I kept everything too. Even the porridge. You should have TASTED that porridge."]), {
      if: { flag: 'beat_tamsin_4' },
      then: [],
      else: [
        say("Oh! And you still owe me one. One last proper battle, the two of us, everything we've got. No grey coats. Nobody to rescue. Just because it's FUN.", TAMSIN),
        { choice: ['Right now!', 'Later'], into: 'tamsin_choice' },
        {
          if: { var: 'tamsin_choice', eq: 0 },
          then: [
            { heal: true }, { battle: 'tamsin_4', lose: 'continue' }, { heal: true },
            {
              if: { flag: 'beat_tamsin_4' },
              then: [say("I told Rowan I'd only cry if I lost, and look at me. Let's do it again. Tomorrow. And the day after.", TAMSIN)],
              else: [say("I WON! Rowan, did you see? I WON! ...Best of three? Best of three hundred?", TAMSIN)],
            },
          ],
          else: [say("Fine. But I'm not getting any WEAKER while you think about it.", TAMSIN)],
        },
        { unset: 'tamsin_choice' }, { autosave: true },
      ],
    }],
  },
  {
    id: 'rowanDock', sprite: 'rowan', name: ROWAN, x: 31, y: 26, facing: 'up', cond: ENDED,
    script: afterwards(ROWAN,
      ['I wake up and it is all there, like furniture. I still walk into it sometimes. But I know which room I am in.', 'Some of the others from the Hush have written. They want to know how to say sorry. I said: go there, and bring something to eat.'],
      ['Some of the others from the Hush help at the light now. They sit with people who want to put something down.', 'They always ask, "Are you sure?" And then they wait. That is the part we used to leave out.']),
  },
];

// ── The choice, and the echo afterwards ───────────────────────

const light = (id: EndingId): Cmd[] => [
  { unset: 'ending_choice' }, { set: `ending_${id}` }, { face: 'orloAfter', dir: 'up' },
  say('You open the glass and hold your lantern to the wick. Phaross looks at you, and at Orlo, and steps into the flame.'),
  { sfx: 'relight' }, { shake: 400 }, { flash: true }, { hide: 'pharossAfter' }, { set: 'chapter6' }, { quest: 'light', done: true },
  { music: 'epilogue' }, { wait: 1200 }, { emote: 'orloAfter', icon: 'heart' },
  say("Oh. ...There you are, old friend. I'd forgotten how warm you were.", ORLO), { wait: 600 },
  { heal: true }, { autosave: true }, { watch: id }, { theEnd: id },
  { chapter: 'Chapter 6 complete', sub: ENDINGS[id].title }, { until: 'morning' },
  { warp: 'wickham', x: 20, y: 22, facing: 'up' }, { heal: true }, { autosave: true },
];
const sure = (id: EndingId, text: string): Cmd[] => [
  say(text, ORLO), { choice: ['Light the lamp', 'Wait'], into: 'ending_choice' },
  { if: { var: 'ending_choice', eq: 0 }, then: light(id), else: [{ unset: 'ending_choice' }, say("Take your time. I took a hundred years.", ORLO)] },
];

/** Orlo, once he has said goodnight. */
export const theChoice: Cmd[] = [
  say(["There. I said it. She'd have been asleep by the second word, but I said it.", "The wick is trimmed. But you should be the one to light it. I've decided enough for other people."], ORLO),
  { choice: ['How should I light it?', 'Not yet'], into: 'ending_choice' },
  {
    if: { var: 'ending_choice', eq: 0 },
    then: [
      say([
        'You can light it fully. Then every memory comes home, to everybody. The good ones, and the ones they were glad to be rid of.',
        'Or light it low, and let people choose. It keeps what they want to keep. If somebody needs to put a thing down, they may. But only they decide.',
        "Neither one is wrong. I've been wrong about most things, so I know what it feels like.",
      ], ORLO),
      { choice: ['Light it fully', 'Let people choose', 'Not yet'], into: 'ending_choice' },
      {
        if: { var: 'ending_choice', eq: 0 }, then: sure('relit', 'Every memory, for everyone. Once it is lit that way, it stays that way. Are you sure?'),
        else: [{
          if: { var: 'ending_choice', eq: 1 }, then: sure('chosen', 'A light that asks first. Once it is lit that way, it stays that way. Are you sure?'),
          else: [{ unset: 'ending_choice' }, say("Take your time. I took a hundred years.", ORLO)],
        }],
      },
    ],
    else: [{ unset: 'ending_choice' }, say("Take your time. I took a hundred years.", ORLO)],
  },
];

const show = (id: EndingId): Cmd[] => [{ unset: 'ending_choice' }, { watch: id }, { warp: 'lighthouse_crown', x: 12, y: 6, facing: 'up' }];
const LISE = 'Lise';
/** An echo at the crown that shows either ending. What the player chose stays as it is. */
export const whatIf: NpcDef = {
  id: 'liseEcho', sprite: 'lise', name: LISE, x: 12, y: 5, facing: 'down', echo: true, cond: ENDED,
  script: [
    say(['A pale girl sits by the window and swings her legs. She is not really there. The light only remembers her.', '"Do you want to see how it could have gone? It\'s just a story. Nothing changes."']),
    { choice: ['The other way', 'The way it went', 'Not now'], into: 'ending_choice' },
    {
      if: { var: 'ending_choice', eq: 0 },
      then: [{ if: { flag: 'ending_relit' }, then: show('chosen'), else: show('relit') }, say("That's a good one too! But this is the one you've got.", LISE)],
      else: [{
        if: { var: 'ending_choice', eq: 1 },
        then: [{ if: { flag: 'ending_relit' }, then: show('relit'), else: show('chosen') }, say('Again? Papa always said "again?" like that. And then he read it again.', LISE)],
        else: [{ unset: 'ending_choice' }, say('"Okay. I\'ll be here. I\'m not even tired."')],
      }],
    },
  ],
};
