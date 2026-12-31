/** Thank-you gifts for bonding with every wild Glim of an area. */
export interface AreaData {
  map: string; // map id; its spawns decide which Glims count
  reward: { item: string; n: number };
}

export const AREA_LIST: AreaData[] = [
  { map: 'wickham', reward: { item: 'brass_lantern', n: 2 } },
  { map: 'mossback', reward: { item: 'rekindle', n: 2 } },
  { map: 'cinder_depths', reward: { item: 'hearth_coal', n: 1 } },
  { map: 'sunken_streets', reward: { item: 'silver_lantern', n: 3 } },
  { map: 'galehook_cliffs', reward: { item: 'rekindle', n: 3 } },
  { map: 'snowfields', reward: { item: 'hot_cocoa', n: 3 } },
  { map: 'causeway', reward: { item: 'rekindle', n: 5 } },
];
