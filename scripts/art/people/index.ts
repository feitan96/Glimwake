import type { PersonArt } from './types';
import { brannoc } from './brannoc';
import { brisa, fenna, hale, linnet, osric, tuck, wim } from './cliffFolk';
import { ansel, cosmo, faye, nettie, otis, petra, rudi } from './climbers';
import { ash, bram, cole, flint, guildhand, hettie, marl, odda } from './cindermouth';
import { dell, torv, vera } from './delvers';
import { bo, isolde, tansy } from './foundry';
import { hush, hush2 } from './hush';
import { clem, ines, odo, perla, sedge, tull } from './market';
import { ama, bibi, corvin, juno, lark, lenna, maren, nim, posy, stig, tove } from './marketFolk';
import { edda } from './edda';
import { pip } from './pip';
import { jory, kay, kit, lyle, sel } from './ramblers';
import { rowan } from './rowan';
import { tamsin } from './tamsin';
import { bree, camper, dunn, gil, hob, ivo, mara, nell, orlo, tobin, wenna } from './wickham';
import { kestra } from './kestra';
import { anders, birk, greta, mikkel, pia, runa, signe } from './snowFolk';
import { frode, jonas, liv, marit, olaug, sten } from './seaRoad';
import { keeper_young, lise } from './orloAndLise';
import { astrid, henrik, ivar, maja, nils, saga } from './snowTravellers';
import { ysolde } from './ysolde';

/** Detailed art by character id. Anyone not listed uses the small walking sprite in battle and has no portrait. */
export const PEOPLE_ART: Record<string, PersonArt> = {
  edda, kestra, bo, brannoc, clem, dell, hush, hush2, ines, isolde, jory, kay, kit, lyle, odo, perla, pip, sedge, sel, tamsin, tansy, torv, tull, vera, ysolde,
  // townspeople: portrait only
  ash, bram, bree, camper, cole, dunn, flint, gil, guildhand, hettie, hob, ivo, mara, marl, nell, odda, orlo, tobin, wenna,
  ama, bibi, corvin, juno, lark, lenna, maren, nim, posy, stig, tove,
  brisa, fenna, hale, linnet, osric, tuck, wim,
  anders, birk, greta, mikkel, pia, rowan, runa, signe,
  ansel, cosmo, faye, nettie, otis, petra, rudi,
  astrid, henrik, ivar, maja, nils, saga,
  frode, jonas, liv, marit, olaug, sten,
  keeper_young, lise,
};
