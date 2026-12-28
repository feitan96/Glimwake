import type { VigilField } from './schema';

// Legend as in cindermouth.ts: . basalt  : cobbles  ~ lava  T crag (2x2)  r rock  l lamp  a coal  v vent
export const VIGIL_FIELDS: Record<string, VigilField> = {
  cindermouth: {
    map: {
      id: 'vigil_cindermouth',
      name: 'The Great Anvil',
      tileset: 'cindermouth',
      rows: [
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
        'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
        'TT.,.....~~~~..........,....TT',
        'TT.......~~~~....r..........TT',
        'TT..l.........,.............TT',
        'TT....:::..........~~~...,..TT',
        'TT....:::::::::::::~~~::::::::',
        'TT....:::::::::::::~~~::::::::',
        'TT....:::..........~~~......TT',
        'TT..l.....r.................TT',
        'TT,......~~~~.....,....r....TT',
        'TT.a.....~~~~~~.............TT',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      ],
      objects: [{ x: 4, y: 6, tile: 'anvil' }],
    },
    town: 'cindermouth',
    morning: { map: 'cinder_smithy', x: 6, y: 4, facing: 'up' },
    fire: [{ x: 6, y: 6 }, { x: 6, y: 7 }],
    gates: { east: [{ x: 29, y: 6 }, { x: 29, y: 7 }] },
  },
};
