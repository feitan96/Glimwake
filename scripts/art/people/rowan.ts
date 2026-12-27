import { col, INK } from '../canvas';
import { blob, streaks, stroke, tones } from '../detail';
import { bust, FAIR_SKIN, portraitNose } from './face';
import { brows, eyes, face, lapels, mouth, person } from './portraitKit';

const SKIN = FAIR_SKIN;
const HAIR = tones('red', 0, 1, 2, 3); // the same red as his sister's, not brushed for a while
const GREY = tones('slate', 0, 1, 1, 2, 3);

// Rowan: Tamsin's brother, in the grey coat with no lining. He sleeps badly.
export const rowan = person((c) => {
  c.paint(blob(c, [[6, 52], [9, 36], [20, 27], [44, 27], [55, 36], [58, 52], [32, 60]]), tones('slate', 0, 0, 1), { round: 7 }); // the hood, down
  bust(c, GREY); lapels(c, GREY);
  face(c, SKIN, 'slim');
  eyes(c, SKIN, [col('green', 1), col('green', 3)], true); brows(c, 'worried', HAIR[0], 2); portraitNose(c, 31, 35, SKIN); mouth(c, 'flat', SKIN[2]);
  for (const x of [22, 37]) c.line(x, 32, x + 4, 32, SKIN[1]);
  for (const [x, y] of [[22, 35], [25, 36], [40, 35], [43, 36]] as const) c.set(x, y, SKIN[1]); // freckles
  c.paint(blob(c, [[13, 28], [12, 14], [20, 4], [36, 1], [49, 9], [52, 26], [47, 20], [42, 13], [36, 19], [31, 13], [25, 21], [21, 16], [17, 22]]), HAIR, { round: 6, tex: streaks(0.6, 7, 0.3, 5) });
  for (const [x, y] of [[18, 0], [30, -3], [43, 1]] as const) c.paint(blob(c, [[x - 3, 10], [x, y], [x + 7, 8]]), HAIR, { round: 3 });
  c.fillRect(30, 57, 5, 4, INK(3)); c.fillRect(31, 58, 3, 2, INK(4)); stroke(c, [[27, 52], [32, 57], [38, 52]], INK(1)); // the Hush's clasp
});
