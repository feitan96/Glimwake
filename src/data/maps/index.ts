import type { MapData } from '../mapSchema';
import { wickham } from './wickham';
import { mossback } from './mossback';
import { cinderDepths } from './cinderDepths';
import { ashHouse, cinderInn, cindermouth, cinderShop, cinderSmithy } from './cindermouth';
import { amaHouse, countingHouse, drownedMarket, lanternShop, marketInn } from './drownedMarket';
import { breeHouse, lampHouse, dunnShack } from './interiors';

export const MAPS: Record<string, MapData> = Object.fromEntries([
  wickham, mossback, breeHouse, lampHouse, dunnShack,
  cindermouth, cinderInn, cinderSmithy, cinderShop, ashHouse, cinderDepths,
  drownedMarket, marketInn, lanternShop, countingHouse, amaHouse,
].map((m) => [m.id, m]));
