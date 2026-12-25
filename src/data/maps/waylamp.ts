import type { Cmd, MapData } from '../mapSchema';
import { lampFlag, PLACES } from '../places';

/** The Waylamp of a town: dark until somebody touches it, then lit for good. */
export function waylamp(map: string): Required<Pick<MapData, 'objects' | 'interacts'>> {
  const { x, y } = PLACES[map].lamp!;
  const flag = lampFlag(map);
  const script: Cmd[] = [{
    if: { flag },
    then: [{ travel: true }],
    else: [
      { say: 'A tall old lamp, cold and dark. There is a handprint worn into the brass.' },
      { set: flag }, { sfx: 'waylamp' }, { flash: true }, { wait: 700 },
      { say: 'The Waylamp wakes up! You can travel back here from the Map, whenever you are outdoors.' },
    ],
  }];
  return {
    objects: [{ x, y, tile: 'waylamp', cond: { not: { flag } } }, { x, y, tile: 'waylamplit', cond: { flag } }],
    interacts: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => ({ x: x + dx, y: y + dy, script })),
  };
}
