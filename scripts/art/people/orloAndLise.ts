// The keeper and his daughter, a hundred years ago. They only appear as echoes.
import { col } from '../canvas';
import { blob, streaks, tones } from '../detail';
import { blush, bust, portraitNose, TAN_SKIN } from './face';
import { brows, collar, eyes, face, lapels, mouth, person, scarf, toothGap } from './portraitKit';

const HAIR = tones('brown', 0, 1, 2, 3);
const LISE_HAIR = tones('brown', 1, 2, 3, 4);
const COAT = tones('blue', 0, 0, 1, 2);
const RAINCOAT = tones('gold', 0, 0, 1, 2);
const EYES: [number, number] = [col('blue', 1), col('blue', 3)];

export const keeper_young = person((c) => {
  bust(c, COAT); lapels(c, COAT); for (const y of [58, 62]) c.fillRect(31, y, 2, 2, col('gold', 2)); face(c, TAN_SKIN, 'slim');
  eyes(c, TAN_SKIN, EYES); brows(c, 'soft', col('brown', 0), 2); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'smile', TAN_SKIN[2]);
  c.paint(blob(c, [[12, 30], [12, 14], [22, 4], [38, 3], [50, 11], [52, 29], [48, 24], [45, 17], [34, 19], [22, 15], [17, 21]]), HAIR, { round: 6, tex: streaks(0.7, 7, 0.24, 4) });
  collar(c, tones('frost', 0, 0, 1));
});

// Six and a half. Do not forget the half.
export const lise = person((c) => {
  c.paint(blob(c, [[48, 14], [60, 18], [61, 38], [54, 46], [49, 34]]), LISE_HAIR, { round: 5, tex: streaks(1.4, 6, 0.3, 3) });
  bust(c, RAINCOAT); face(c, TAN_SKIN, 'child');
  eyes(c, TAN_SKIN, EYES); brows(c, 'raised', col('brown', 1)); portraitNose(c, 31, 36, TAN_SKIN); mouth(c, 'laugh', TAN_SKIN[2]); toothGap(c); blush(c, 17, 35, 5); blush(c, 43, 35, 5);
  c.paint(blob(c, [[12, 30], [12, 14], [23, 4], [40, 4], [51, 13], [52, 30], [47, 21], [38, 16], [32, 20], [25, 16], [18, 22]]), LISE_HAIR, { round: 6, tex: streaks(1.1, 7, 0.26, 4) });
  c.paint(c.rect(47, 13, 7, 5), tones('red', 1, 2, 3), { round: 2 }); scarf(c, tones('blue', 2, 3, 4));
});
