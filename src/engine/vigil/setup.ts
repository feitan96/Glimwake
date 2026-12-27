import { VIGIL_FIELDS } from '../../data/vigil/fields';
import type { MapData } from '../../data/mapSchema';
import { VIGIL_NIGHTS } from '../../data/vigil/nights';
import type { Boons } from '../../data/vigil/upgrades';
import type { Difficulty } from '../battle';
import type { GlimInstance } from '../glim';
import { buildMap, type BuiltMap } from '../mapgrid';
import { bestStance, type Stance } from './moves';
import { Vigil } from './vigil';

/** The field of a Vigil as a map without doors or people. `names` are the tile numbers of its tileset. */
export function builtField(id: string, names: Record<string, number>): BuiltMap {
  const map: MapData = { area: id, music: '', battleBg: '', warps: [], npcs: [], ...VIGIL_FIELDS[id].map };
  return buildMap(map, names);
}

export function startVigil(nightId: string, names: Record<string, number>, glims: GlimInstance[], o: { difficulty?: Difficulty; seed?: number; boons?: Boons; stances?: Array<Stance | undefined> } = {}): Vigil {
  const night = VIGIL_NIGHTS[nightId];
  return new Vigil({
    night, field: VIGIL_FIELDS[night.field], grid: builtField(night.field, names), difficulty: o.difficulty, seed: o.seed, boons: o.boons,
    glims: glims.map((glim, i) => ({ glim, stance: o.stances?.[i] ?? bestStance(glim) })),
  });
}
