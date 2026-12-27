// What the Vigil's info pages say about Dims and reactions. The rules themselves are in src/engine/vigil/.
import type { Behavior, TypeId } from '../schema';

export interface Trait {
  tag: string; // one word for tight places
  text: string;
}

export const BEHAVIOR_TRAITS: Record<Behavior, Trait> = {
  curious: { tag: '', text: 'Curious: walks straight to the fire.' },
  timid: { tag: 'Shy', text: 'Timid: takes the way with the fewest Glims.' },
  aggressive: { tag: 'Hunts', text: 'Aggressive: goes for Glims that come near.' },
  sleepy: { tag: 'Naps', text: 'Sleepy: stops for a nap now and then. A hit wakes it.' },
  hidden: { tag: 'Hides', text: 'Hidden: only seen near a Glim or your lantern, or after a hit.' },
};

export const TYPE_TRAITS: Partial<Record<TypeId, Trait>> = {
  gale: { tag: 'Flies', text: 'Flies over whatever you build. Front Glims cannot hold it up.' },
  stone: { tag: 'Smashes', text: 'Hits whatever you build twice as hard.' },
};

export const GIANT_TRAIT: Trait = { tag: 'Giant', text: 'Giant: slow, very tough, and puts out three flames.' };

/** Reactions in the words of a Vigil, by id. */
export const VIGIL_REACTIONS: Record<string, string> = {
  surge: 'Damage x1.5, and a quarter of it hits Dims nearby.',
  steam_mist: 'The Dim and those near it miss more often.',
  firewhirl: 'Hits every Dim nearby just as hard, or a lone one x1.3.',
  kindle: 'Damage x1.2, and often a Burn.',
  rime: 'Chills: it walks and acts at half speed.',
  bloom: 'Heals Glims nearby by 12% of their HP.',
  sandblast: 'Damage x1.2, and lowers its Defense.',
  blackout: 'Dazes it, and it stumbles back.',
  mudslide: 'Slows the Dim and all those near it.',
  hollow: 'It cannot attack for 6 seconds. Lowers its Spirit.',
};

/** One line each, the first time something happens. */
export const TIPS = {
  giant: 'A giant! It is slow, but it puts out three flames. Keep everything on it.',
  gale: 'This one flies over everything. Only Back Glims and towers can reach it.',
  stone: 'Stone Dims break whatever you build twice as fast. Meet them early.',
  hidden: 'Something hidden is coming. It shows up near your Glims and your lantern.',
  timid: 'This one is shy, and goes where the fewest Glims stand.',
  aggressive: 'This one goes for your Glims. Let a sturdy one take the hits.',
  sleepy: 'This one naps on the way. Slow, but it takes a lot of hits.',
  echo: 'The dot above a Dim is its Echo. Another type may react with it.',
  reaction: 'A reaction! I shows every pair of types that can do that.',
  faint: 'A fainted Glim rests for 20 seconds. Then you can place it again.',
  broke: 'They broke through! Taking a cracked one down gives some light back.',
  flame: 'One got to the fire. When all ten flames are out, the night is lost.',
} as const;
export type TipId = keyof typeof TIPS;

/** What to try next time, by what put out the most flames. */
export const LOSS_HINTS: Partial<Record<TipId, string>> & { other: string } = {
  gale: 'Flyers did the most harm. Place more Back Glims.',
  hidden: 'Hidden ones slipped by. Keep your lantern on the way they take.',
  timid: 'Shy ones went around your Glims. Keep one near the fire.',
  other: 'Try a Front Glim on the dotted way, to give the others time.',
};
