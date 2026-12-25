import type { PersonArt } from './types';
import { brannoc } from './brannoc';

/** Detailed art by character id. Anyone not listed uses the small walking sprite in battle and has no portrait. */
export const PEOPLE_ART: Record<string, PersonArt> = { brannoc };
