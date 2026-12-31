import type { GlimArt } from './types';
import { cindle } from './cindle';
import { wickhound, corkle, dispatter, pressprig, thornquill } from './starters';
import { filamite, cocoil, rivetoad, puffkin, kitefinch, snailor, scarfox, buzzbat, mimicrate } from './wild';
import { toadstoic, bellowtoad, porchmoth, cargolem } from './evolved';
import { teakit, samovarr } from './depths';
import { hollowstag } from './story';
import { hearthorn, moorwhal, verdantome, foundrake, belfright, yarnulf } from './finals';
import { mournwell, phaross } from './legends';
import { bellwether, gustrel } from './cliffs';
import { aurorabbit, driftlop, globbit } from './snowfields';
import { riggle, shroudsail, figurehaunt, lampret, conchord } from './sunken';

export const GLIM_ART: Record<string, GlimArt> = {
  cindle, wickhound, corkle, dispatter, pressprig, thornquill,
  filamite, cocoil, rivetoad, puffkin, kitefinch, snailor, scarfox, buzzbat, mimicrate,
  toadstoic, bellowtoad, porchmoth, cargolem,
  teakit, samovarr,
  hollowstag,
  riggle, shroudsail, figurehaunt, lampret, conchord,
  hearthorn, moorwhal, verdantome, foundrake, belfright, yarnulf,
  gustrel, bellwether,
  globbit, driftlop, aurorabbit,
  phaross, mournwell,
};
