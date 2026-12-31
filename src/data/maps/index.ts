import type { MapData } from '../mapSchema';
import { wickham } from './wickham';
import { mossback } from './mossback';
import { cinderDepths } from './cinderDepths';
import { ashHouse, cinderInn, cindermouth, cinderShop, cinderSmithy } from './cindermouth';
import { amaHouse, countingHouse, drownedMarket, lanternShop, marketInn } from './drownedMarket';
import { sunkenStreets } from './sunkenStreets';
import { lowWell } from './lowWell';
import { galehook, galeInn, kiteShop, osricHouse } from './galehook';
import { galehookCliffs } from './galehookCliffs';
import { andersHouse, mikkelShop, palefrost, palefrostInn, postOffice } from './palefrost';
import { lighthouse1, lighthouse2, lighthouse3 } from './lighthouse';
import { lighthouseCrown } from './theCrown';
import { causeway } from './causeway';
import { echoRooms } from './echoRooms';
import { snowfields } from './snowfields';
import { almanacHouse, lastEcho } from './theSnow';
import { breeHouse, lampHouse, dunnShack } from './interiors';

export const MAPS: Record<string, MapData> = Object.fromEntries([
  wickham, mossback, breeHouse, lampHouse, dunnShack,
  cindermouth, cinderInn, cinderSmithy, cinderShop, ashHouse, cinderDepths,
  drownedMarket, marketInn, lanternShop, countingHouse, amaHouse, sunkenStreets, lowWell,
  galehook, galeInn, kiteShop, osricHouse, galehookCliffs,
  palefrost, palefrostInn, mikkelShop, postOffice, andersHouse, snowfields, echoRooms, lastEcho, almanacHouse,
  causeway, lighthouse1, lighthouse2, lighthouse3, lighthouseCrown,
].map((m) => [m.id, m]));
