import type { PersonArt } from './types';
import { brannoc } from './brannoc';
import { hush, hush2 } from './hush';
import { pip } from './pip';
import { tamsin } from './tamsin';
import { ysolde } from './ysolde';

/** Detailed art by character id. Anyone not listed uses the small walking sprite in battle and has no portrait. */
export const PEOPLE_ART: Record<string, PersonArt> = { brannoc, hush, hush2, pip, tamsin, ysolde };
