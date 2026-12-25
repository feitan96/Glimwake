import type { PersonArt } from './types';
import { brannoc } from './brannoc';
import { dell, torv, vera } from './delvers';
import { hush, hush2 } from './hush';
import { pip } from './pip';
import { jory, kay, kit, lyle, sel } from './ramblers';
import { tamsin } from './tamsin';
import { ysolde } from './ysolde';

/** Detailed art by character id. Anyone not listed uses the small walking sprite in battle and has no portrait. */
export const PEOPLE_ART: Record<string, PersonArt> = {
  brannoc, dell, hush, hush2, jory, kay, kit, lyle, pip, sel, tamsin, torv, vera, ysolde,
};
