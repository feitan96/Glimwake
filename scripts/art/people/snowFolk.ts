// Portraits for the people of Palefrost. Most of them wear a paper tag, so they can look up who they are.
import { col, INK, type Canvas } from '../canvas';
import { blob, BRASS, SNOW, streaks, stroke, tones } from '../detail';
import { blush, BROWN_SKIN, bust, DEEP_SKIN, FAIR_SKIN, portraitGlasses, portraitNose, TAN_SKIN } from './face';
import { apron, beanie, beard, bigNose, brows, collar, curls, eyes, face, happyEyes, lapels, mouth, person, scarf, sideLocks, wrinkles } from './portraitKit';

const PAPER = tones('brown', 3, 4, 5, 5);
const BROWN_EYES: [number, number] = [col('brown', 1), col('brown', 3)];
const BLUE_EYES: [number, number] = [col('blue', 2), col('blue', 4)];
const GREEN_EYES: [number, number] = [col('green', 2), col('green', 4)];
const GREY_HAIR = [INK(1), INK(2), INK(3), INK(4), INK(5)];
const WHITE_HAIR = [col('slate', 1), col('slate', 2), ...tones('frost', 0, 0, 1), INK(5)];

/** The name tag, pinned to the chest. */
function tag(c: Canvas, x: number, y: number): void {
  stroke(c, [[x + 1, y + 1], [x - 2, y - 5], [x + 3, y - 8]], col('red', 2));
  c.paint(c.poly([[x - 1, y + 3], [x + 2, y], [x + 14, y], [x + 14, y + 8], [x + 2, y + 8]]), PAPER, { round: 1.5 });
  c.line(x + 4, y + 3, x + 11, y + 3, INK(1)); c.line(x + 4, y + 5, x + 9, y + 5, INK(1));
}

const RUNA_HAIR = tones('red', 0, 0, 1, 2, 3);

// Runa: counts the guests every morning, and writes the number on her hand.
export const runa = person((c) => {
  c.paint(c.circle(32, 2, 8), RUNA_HAIR, { round: 6, tex: streaks(0.6, 5, 0.3, 2) });
  bust(c, tones('purple', 1, 2, 3, 4)); apron(c, SNOW, col('purple', 2)); face(c, TAN_SKIN, 'round');
  happyEyes(c); brows(c, 'soft', col('red', 0)); portraitNose(c, 31, 35, TAN_SKIN); mouth(c, 'grin', TAN_SKIN[2]); blush(c, 18, 34, 5); blush(c, 42, 34, 5);
  c.paint(blob(c, [[13, 28], [14, 14], [24, 6], [40, 6], [50, 14], [51, 28], [47, 21], [38, 14], [32, 17], [26, 14], [17, 21]]), RUNA_HAIR, { round: 6, tex: streaks(0.9, 7, 0.26, 4) });
  tag(c, 25, 58);
});

const MIKKEL_HAIR = [col('brown', 1), ...tones('gold', 0, 0, 1, 2)];

// Mikkel: has labelled the shelf, the shelf's label, and himself.
export const mikkel = person((c) => {
  bust(c, tones('green', 0, 1, 2, 3)); apron(c, tones('brown', 2, 3, 4, 5), col('gold', 2)); face(c, FAIR_SKIN, 'broad');
  eyes(c, FAIR_SKIN, GREEN_EYES); brows(c, 'raised', col('gold', 0)); portraitGlasses(c, 29, col('gold', 1)); beard(c, MIKKEL_HAIR, 'short'); portraitNose(c, 31, 35, FAIR_SKIN);
  curls(c, MIKKEL_HAIR, [[15, 21, 4.6], [17, 13, 5.4], [25, 7, 6], [34, 5, 6], [42, 8, 6], [48, 14, 5.4], [49, 22, 4.6]]);
  // a pencil behind the ear, with its own small tag
  c.paint(c.capsule(48, 30, 57, 18, 1.5), tones('gold', 0, 1, 2), { round: 1 }); stroke(c, [[55, 21], [58, 25]], col('red', 2)); c.paint(c.rect(55, 25, 7, 5), PAPER, { round: 1 });
  tag(c, 25, 59);
});

const DARK_HAIR = [INK(0), INK(0), INK(1), INK(1), INK(2)];

// Signe: a room full of letters, and nobody sure who they are for.
export const signe = person((c) => {
  c.paint(blob(c, [[12, 20], [32, 8], [52, 20], [55, 36], [50, 45], [14, 45], [9, 36]]), DARK_HAIR, { round: 7, tex: streaks(1.5, 8, 0.24, 3) });
  bust(c, tones('blue', 0, 1, 1, 2)); lapels(c, tones('blue', 1, 2, 3)); face(c, DEEP_SKIN, 'slim');
  eyes(c, DEEP_SKIN, BROWN_EYES); brows(c, 'worried', INK(0)); portraitNose(c, 31, 35, DEEP_SKIN); mouth(c, 'wry', DEEP_SKIN[2]);
  sideLocks(c, DARK_HAIR, 44);
  // post cap with a brass horn
  c.paint(blob(c, [[12, 15], [14, 4], [32, 0], [50, 4], [52, 15], [32, 12]]), tones('blue', 1, 2, 2, 3), { round: 6 });
  c.paint(blob(c, [[11, 14], [32, 11], [53, 14], [53, 20], [32, 17], [11, 20]]), tones('blue', 0, 0, 1), { round: 2 }); c.paint(c.circle(32, 9, 3.4), BRASS, { round: 2 });
  collar(c, SNOW); c.paint(c.poly([[4, 58], [10, 53], [36, 68], [26, 68]]), tones('brown', 1, 2, 3), { round: 2 });
  c.paint(c.rect(44, 57, 14, 9), SNOW, { round: 1 }); c.line(44, 57, 51, 62, INK(3)); c.line(57, 57, 51, 62, INK(3));
});

// Anders: builds the same snowman every morning. He cannot say why it needs that hat.
export const anders = person((c) => {
  bust(c, tones('slate', 0, 0, 1, 2)); face(c, FAIR_SKIN, 'broad'); wrinkles(c, FAIR_SKIN);
  eyes(c, FAIR_SKIN, BLUE_EYES, true); brows(c, 'worried', INK(4), 2); bigNose(c, FAIR_SKIN); beard(c, GREY_HAIR, 'full', false);
  c.paint(blob(c, [[13, 29], [13, 15], [22, 6], [34, 3], [46, 8], [51, 17], [51, 29], [47, 20], [40, 14], [30, 13], [21, 16], [17, 22]]), GREY_HAIR, { round: 6, tex: streaks(0.5, 8, 0.28, 5) });
  c.paint(c.circle(12, 32, 5), tones('purple', 1, 2, 3, 4), { round: 3 }); c.paint(c.circle(53, 32, 5), tones('purple', 1, 2, 3), { round: 3 }); stroke(c, [[12, 27], [18, 8], [32, 1], [46, 8], [53, 27]], col('purple', 2)); // earmuffs
  scarf(c, tones('purple', 0, 1, 2, 3));
});

const PIA_HOOD = tones('red', 0, 1, 2, 3);

// Pia: writes the tags. All of them.
export const pia = person((c) => {
  c.paint(blob(c, [[8, 46], [8, 22], [17, 5], [32, -2], [47, 5], [56, 22], [56, 46], [46, 55], [18, 55]]), PIA_HOOD, { round: 8, bias: -0.08 });
  bust(c, PIA_HOOD); face(c, TAN_SKIN, 'child');
  eyes(c, TAN_SKIN, BROWN_EYES); brows(c, 'raised', col('brown', 1), 2); portraitNose(c, 31, 36, TAN_SKIN); mouth(c, 'smile', TAN_SKIN[2]); blush(c, 17, 35, 5); blush(c, 43, 35, 5);
  c.paint(blob(c, [[14, 27], [18, 15], [32, 11], [46, 15], [50, 27], [44, 21], [37, 18], [33, 23], [27, 18], [20, 21]]), tones('brown', 0, 1, 2, 3), { round: 4, tex: streaks(1.3, 6, 0.3, 3) });
  // white fleece round the hood
  for (const [x, y] of [[11, 40], [9, 32], [10, 24], [14, 16], [21, 9], [32, 7], [43, 9], [50, 16], [54, 24], [55, 32], [53, 40]] as const) c.paint(c.circle(x, y, 4), SNOW, { round: 3, tex: streaks(x, 3, 0.3, y) });
  for (const [x, y] of [[23, 40], [42, 38]] as const) c.fillRect(x, y, 2, 1, INK(1)); // ink on her face
  tag(c, 24, 57);
});

// Birk: reads his own name out every time he says hello.
export const birk = person((c) => {
  bust(c, [col('brown', 1), ...tones('gold', 0, 0, 1)]); lapels(c, tones('brown', 1, 2, 3)); face(c, BROWN_SKIN, 'broad');
  eyes(c, BROWN_SKIN, GREEN_EYES); brows(c, 'raised', col('brown', 0), 2); bigNose(c, BROWN_SKIN); mouth(c, 'smile', BROWN_SKIN[2]);
  c.paint(blob(c, [[14, 27], [17, 24], [18, 34], [16, 38], [13, 34]]), tones('brown', 0, 1, 2), { round: 2 }); c.paint(blob(c, [[50, 27], [47, 24], [46, 34], [48, 38], [51, 34]]), tones('brown', 0, 1, 2), { round: 2 });
  beanie(c, tones('brown', 1, 2, 3, 4)); collar(c, SNOW);
  // the watchman's lantern
  stroke(c, [[50, 50], [54, 44], [59, 50]], col('slate', 1)); c.paint(c.rect(49, 50, 11, 14), BRASS, { round: 2 }); c.fillRect(51, 53, 7, 8, col('gold', 2)); c.fillRect(53, 55, 3, 5, INK(5));
  tag(c, 23, 59);
});

// Greta: feels so much lighter lately, and wears no tag at all.
export const greta = person((c) => {
  c.paint(blob(c, [[12, 20], [32, 6], [52, 20], [56, 40], [55, 58], [45, 62], [19, 62], [9, 58], [8, 40]]), WHITE_HAIR, { round: 8, tex: streaks(1.5, 10, 0.22, 3) });
  bust(c, tones('blue', 2, 3, 4, 5)); face(c, FAIR_SKIN, 'slim'); wrinkles(c, FAIR_SKIN);
  eyes(c, FAIR_SKIN, [col('slate', 1), col('slate', 2)], true); brows(c, 'soft', col('slate', 2)); portraitNose(c, 31, 35, FAIR_SKIN); mouth(c, 'smile', FAIR_SKIN[2]);
  c.paint(blob(c, [[13, 28], [14, 13], [26, 5], [32, 8], [38, 5], [50, 13], [51, 28], [46, 20], [37, 14], [32, 10], [27, 14], [18, 20]]), WHITE_HAIR, { round: 6, tex: streaks(1.2, 8, 0.22, 5) }); sideLocks(c, WHITE_HAIR, 54);
  scarf(c, tones('frost', 0, 0, 1, 1));
});
