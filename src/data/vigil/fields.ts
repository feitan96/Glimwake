import type { VigilField } from './schema';

// Legend as in cindermouth.ts: . basalt  : cobbles  ~ lava  T crag (2x2)  r rock  l lamp  a coal  v vent
const EAST = [{ x: 29, y: 6 }, { x: 29, y: 7 }];
const FIRE = [{ x: 6, y: 6 }, { x: 6, y: 7 }];
const MORNING: VigilField['morning'] = { map: 'cinder_smithy', x: 6, y: 4, facing: 'up' };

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
    morning: MORNING,
    fire: FIRE,
    gates: { east: EAST },
  },
  // The same place later: the lava in the south has cooled, and there is a second way in.
  cindermouth_two_roads: {
    map: {
      id: 'vigil_cindermouth_two_roads',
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
        'TT....:::.......::.~~~......TT',
        'TT..l.....r.....::..........TT',
        'TT,......~~~~...::.....r....TT',
        'TT.a.....~~~~~~.::..........TT',
        '~~~~~~~~~~~~~~~~::~~~~~~~~~~~~',
      ],
      objects: [{ x: 4, y: 6, tile: 'anvil' }],
    },
    town: 'cindermouth',
    morning: MORNING,
    fire: FIRE,
    gates: { east: EAST, south: [{ x: 16, y: 12 }, { x: 17, y: 12 }] },
  },
};
