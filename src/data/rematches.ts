/** A trainer battle that can be fought again from the menu. */
export interface RematchData {
  trainer: string;
  with?: string; // second trainer, as in the first battle
  ally?: string; // trainer who fights beside the player
  map: string; // where it first happened; sets the background
  tab: string;
  /** Not offered before this flag is set, even if it has been won. */
  from?: string;
  /** For story battles that go on after a loss: when the story has moved past them. */
  passed?: { flag: string } | { quest: string; stage: number };
}

export const REMATCH_TABS = ['Wardens', 'Mossback', 'Cindermouth', 'Market', 'Galehook', 'Palefrost', 'Lighthouse'];
const [WARDENS, MOSSBACK, CINDERMOUTH, MARKET, GALEHOOK, PALEFROST, LIGHTHOUSE] = REMATCH_TABS;

export const REMATCH_LIST: RematchData[] = [
  { trainer: 'brannoc', map: 'cindermouth', tab: WARDENS },
  { trainer: 'ysolde', map: 'drowned_market', tab: WARDENS },
  { trainer: 'kestra', map: 'galehook_cliffs', tab: WARDENS },
  { trainer: 'edda', map: 'palefrost', tab: WARDENS },
  { trainer: 'rowan', map: 'lighthouse_3', tab: WARDENS },
  { trainer: 'orlo', ally: 'phaross_ally', map: 'lighthouse_crown', tab: WARDENS, from: 'chapter6' },
  { trainer: 'tamsin_4', map: 'wickham', tab: WARDENS },

  { trainer: 'tamsin_1', map: 'wickham', tab: MOSSBACK, passed: { flag: 'got_starter' } },
  { trainer: 'pip', map: 'mossback', tab: MOSSBACK },
  { trainer: 'lyle', map: 'mossback', tab: MOSSBACK },
  { trainer: 'jory', map: 'mossback', tab: MOSSBACK },
  { trainer: 'sel', map: 'mossback', tab: MOSSBACK },
  { trainer: 'twins', map: 'mossback', tab: MOSSBACK },
  { trainer: 'hush_a', with: 'hush_b', ally: 'tamsin_ally', map: 'mossback', tab: MOSSBACK, passed: { flag: 'shrine_done' } },

  { trainer: 'dell', map: 'cinder_depths', tab: CINDERMOUTH },
  { trainer: 'torv', map: 'cinder_depths', tab: CINDERMOUTH },
  { trainer: 'vera', map: 'cinder_depths', tab: CINDERMOUTH },
  { trainer: 'isolde', map: 'cinder_depths', tab: CINDERMOUTH },
  { trainer: 'haul_crew', map: 'cinder_depths', tab: CINDERMOUTH },
  { trainer: 'hush_c', map: 'cinder_depths', tab: CINDERMOUTH },
  { trainer: 'tamsin_2', map: 'cindermouth', tab: CINDERMOUTH, passed: { quest: 'embers', stage: 3 } },

  { trainer: 'clem', map: 'sunken_streets', tab: MARKET },
  { trainer: 'sedge', map: 'sunken_streets', tab: MARKET },
  { trainer: 'odo', map: 'sunken_streets', tab: MARKET },
  { trainer: 'perla', map: 'sunken_streets', tab: MARKET },
  { trainer: 'lamp_patrol', map: 'sunken_streets', tab: MARKET },
  { trainer: 'hush_d', map: 'sunken_streets', tab: MARKET },

  { trainer: 'ansel', map: 'galehook_cliffs', tab: GALEHOOK },
  { trainer: 'petra', map: 'galehook_cliffs', tab: GALEHOOK },
  { trainer: 'cosmo', map: 'galehook_cliffs', tab: GALEHOOK },
  { trainer: 'rope_team', map: 'galehook_cliffs', tab: GALEHOOK },
  { trainer: 'nettie', map: 'galehook_cliffs', tab: GALEHOOK },
  { trainer: 'hush_e', with: 'hush_f', map: 'galehook_cliffs', tab: GALEHOOK },
  { trainer: 'tamsin_3', map: 'galehook_cliffs', tab: GALEHOOK, passed: { quest: 'wind', stage: 4 } },

  { trainer: 'henrik', map: 'snowfields', tab: PALEFROST },
  { trainer: 'firewood_crew', map: 'snowfields', tab: PALEFROST },
  { trainer: 'ivar', map: 'snowfields', tab: PALEFROST },
  { trainer: 'saga', map: 'snowfields', tab: PALEFROST },
  { trainer: 'astrid', map: 'snowfields', tab: PALEFROST },
  { trainer: 'hush_g', with: 'hush_h', ally: 'tamsin_ally_2', map: 'snowfields', tab: PALEFROST, passed: { flag: 'rowan_met' } },

  { trainer: 'sten', map: 'causeway', tab: LIGHTHOUSE },
  { trainer: 'liv', map: 'causeway', tab: LIGHTHOUSE },
  { trainer: 'lamp_walkers', map: 'causeway', tab: LIGHTHOUSE },
  { trainer: 'olaug', map: 'causeway', tab: LIGHTHOUSE },
  { trainer: 'frode', map: 'causeway', tab: LIGHTHOUSE },
  { trainer: 'hush_i', map: 'lighthouse_1', tab: LIGHTHOUSE },
  { trainer: 'hush_j', map: 'lighthouse_2', tab: LIGHTHOUSE },
  { trainer: 'hush_k', with: 'hush_l', map: 'lighthouse_3', tab: LIGHTHOUSE },
];
