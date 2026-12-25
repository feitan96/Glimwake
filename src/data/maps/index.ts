import type { MapData } from '../mapSchema';
import { wickham } from './wickham';
import { mossback } from './mossback';
import { breeHouse, lampHouse, dunnShack } from './interiors';

export const MAPS: Record<string, MapData> = Object.fromEntries([wickham, mossback, breeHouse, lampHouse, dunnShack].map((m) => [m.id, m]));
