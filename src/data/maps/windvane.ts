import type { Cond, MapData, WindDef } from '../mapSchema';
import type { Facing } from '../../engine/state';

type Lane = Pick<WindDef, 'x' | 'y' | 'len'>;

/** A brass vane, two tiles wide and tall, that points where its wind blows. Each one here moves the same wind. */
export function windvanes(flag: string, [off, on]: [Facing, Facing], at: Array<[number, number]>): Required<Pick<MapData, 'objects' | 'interacts'>> {
  const turned: Cond = { flag };
  const script = [{ sfx: 'vane' }, { if: turned, then: [{ unset: flag }], else: [{ set: flag }] }, { wait: 250 }];
  return {
    objects: at.flatMap(([x, y]) => [{ x, y, tile: `vane_${off}`, cond: { not: turned } }, { x, y, tile: `vane_${on}`, cond: turned }]),
    interacts: at.flatMap(([x, y]) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => ({ x: x + dx, y: y + dy, script }))),
  };
}

/** One lane that blows down or up, or right or left, depending on a vane. `x, y` is its top or left end. */
export function turningWind(flag: string, across: boolean, { x, y, len }: Lane): WindDef[] {
  const [first, second]: [Facing, Facing] = across ? ['right', 'left'] : ['down', 'up'];
  return [
    { x, y, dir: first, len, cond: { not: { flag } } },
    { x: across ? x + len - 1 : x, y: across ? y : y + len - 1, dir: second, len, cond: { flag } },
  ];
}
