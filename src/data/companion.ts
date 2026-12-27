import type { Behavior } from './schema';

export type Trust = 'growing' | 'close' | 'devoted';

/** From this much friendship on, highest first. */
export const TRUST_LEVELS: Array<{ trust: Trust; from: number; label: string }> = [
  { trust: 'devoted', from: 200, label: 'Devoted' },
  { trust: 'close', from: 120, label: 'Close' },
  { trust: 'growing', from: 0, label: 'Growing' },
];

/** What a Glim walking behind the player does when spoken to. {glim} is its name. */
export const COMPANION_LINES: Record<Behavior, Record<Trust, string>> = {
  curious: {
    growing: '{glim} sniffs your lantern, then your sleeve, then your lantern again.',
    close: '{glim} has found a pebble. It would like you to look at the pebble.',
    devoted: '{glim} bumps its head against your hand, and forgets what it was looking at.',
  },
  timid: {
    growing: '{glim} hides behind your legs. From you.',
    close: '{glim} peeks out, sees that it is only you, and stays.',
    devoted: '{glim} leans on you. It has stopped checking for ways out.',
  },
  aggressive: {
    growing: '{glim} is glaring at a bush. The bush started it.',
    close: '{glim} stands guard behind you, very seriously.',
    devoted: '{glim} puffs itself up, looks at you, and goes soft all over.',
  },
  sleepy: {
    growing: '{glim} opens one eye. That is all for now.',
    close: '{glim} yawns, and shuffles a little closer.',
    devoted: '{glim} is asleep on its feet. It only does that next to you.',
  },
  hidden: {
    growing: '{glim} is pretending not to be there. You pretend not to see it.',
    close: '{glim} pops out from behind you. It is very pleased with itself.',
    devoted: '{glim} does not hide any more. Not from you.',
  },
};

/** Said instead when it has little HP left. */
export const COMPANION_TIRED = '{glim} is worn out, but it will not let you go on alone.';
