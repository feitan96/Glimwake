import type { PersonArt } from './types';
import { brannoc } from './brannoc';
import { dell, torv, vera } from './delvers';
import { bo, isolde, tansy } from './foundry';
import { hush, hush2 } from './hush';
import { clem, ines, odo, perla, sedge, tull } from './market';
import { pip } from './pip';
import { jory, kay, kit, lyle, sel } from './ramblers';
import { tamsin } from './tamsin';
import { ysolde } from './ysolde';

/** Detailed art by character id. Anyone not listed uses the small walking sprite in battle and has no portrait. */
export const PEOPLE_ART: Record<string, PersonArt> = {
  bo, brannoc, clem, dell, hush, hush2, ines, isolde, jory, kay, kit, lyle, odo, perla, pip, sedge, sel, tamsin, tansy, torv, tull, vera, ysolde,
};
