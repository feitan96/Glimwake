import type { Cmd, Cond } from '../mapSchema';

/** The two Glims of which there is only one. They can be asked again and again, until they come along. */
interface Meeting {
  species: string;
  level: number;
  bonded: Cmd[];
  beaten: Cmd[];
  lost: Cmd[];
  left: Cmd[];
}

const RESULT = 'legend_result';
const is = (eq: number): Cond => ({ var: RESULT, eq });

/** A battle against one of them, and what happens for each way it can end. Losing costs nothing. */
export const meet = ({ species, level, bonded, beaten, lost, left }: Meeting): Cmd[] => [
  { legend: species, level, into: RESULT },
  {
    if: is(0), then: bonded,
    else: [{ if: is(1), then: beaten, else: [{ if: is(2), then: [{ heal: true }, { sfx: 'heal' }, ...lost], else: left }] }],
  },
  { unset: RESULT }, { autosave: true },
];
