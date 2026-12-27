// The morning after a night that was won: XP, new moves, evolutions, and the one that stays.
import { MAPS } from '../data/maps';
import { UI } from '../data/palette';
import type { VigilField } from '../data/vigil/schema';
import { displayName, speciesOf, type GlimInstance } from '../engine/glim';
import { levelCap } from '../engine/levelCap';
import { stays, whoMayStay, type Morning } from '../engine/vigil/progress';
import type { Vigil } from '../engine/vigil/vigil';
import { audio } from './audio';
import { evolveReady, learnAll, welcome } from './growth';
import { live, page } from './page';
import { portrait } from './screens';
import { save, session } from './session';
import { glimKey } from './sprites';
import { ui } from './ui';

const ROW_H = 26;
/** Who was stopped from evolving at the level cap is not asked again until the game is closed. */
const keepForm = new Set<string>();

export async function morningRewards(v: Vigil, m: Morning, field: VigilField): Promise<void> {
  if (m.growth.some((g) => g.xp)) await xpPanel(m);
  const team = m.growth.map((g) => g.glim);
  await learnAll(team, m.growth.flatMap((g) => g.newMoves.map((move) => ({ uid: g.glim.uid, move }))));
  await evolveReady(team, new Map(m.growth.map((g) => [g.glim.uid, g.before])), m.growth.filter((g) => g.xp).map((g) => g.glim.uid), MAPS[field.town].area, keepForm);
  if (m.first) await oneThatStays(v, field);
  save();
}

async function xpPanel({ growth }: Morning): Promise<void> {
  const cap = levelCap(session.state);
  const b = ui.box(190);
  const h = 44 + growth.length * ROW_H;
  const y = Math.max(4, Math.round((270 - h) / 2));
  ui.panel(b, 90, y, 300, h);
  ui.text(b, 240, y + 10, 'They held the light with you', UI.accent, 0.5);
  growth.forEach((g, i) => {
    const top = y + 24 + i * ROW_H;
    const { size } = speciesOf(g.glim).overworld;
    ui.image(b, 116 - size / 2, top + 11 - size / 2, glimKey(ui, g.glim.species, g.glim.alt, true));
    ui.text(b, 140, top + 7, displayName(g.glim));
    ui.text(b, 262, top + 7, g.xp ? `+${g.xp} XP` : g.before >= cap ? 'At the level cap' : 'Ahead of the others', g.xp ? UI.text : UI.textDim, 0.5);
    const grew = g.glim.level > g.before;
    ui.text(b, 376, top + 7, grew ? `Lv ${g.before} > ${g.glim.level}` : `Lv ${g.glim.level}`, grew ? UI.hpGood : UI.textDim, 1);
  });
  ui.text(b, 240, y + h - 14, 'Z: Go on', UI.textDim, 0.5);
  audio.sfx(growth.some((g) => g.glim.level > g.before) ? 'levelup' : 'item');
  await ui.key(['ok', 'back']);
  b.destroy();
}

async function oneThatStays(v: Vigil, field: VigilField): Promise<void> {
  const offer = whoMayStay(v, session.state.journal.bonded, session.rng);
  if (!offer.length) return;
  const g = await chooseFriend(offer);
  if (!g) return ui.say('They all run home, and look back once.');
  audio.sfx('bonded');
  await ui.say(`${displayName(g)} stays with you!`);
  await welcome(stays(g, field.town, session.rng));
}

async function chooseFriend(offer: GlimInstance[]): Promise<GlimInstance | null> {
  const b = page('Not everyone wants to go home', 'Left/Right: Look   Z: Ask it to stay   X: Let them all go');
  const d = live(b);
  let at = 0;
  for (;;) {
    d.removeAll(true);
    ui.text(d, 240, 36, offer.length > 1 ? 'They remember who called their name. One of them may stay.' : 'It remembers who called its name.', UI.text, 0.5);
    offer.forEach((g, i) => {
      const x = 240 - offer.length * 74 + i * 148;
      const s = speciesOf(g);
      const known = session.state.journal.bonded.includes(g.species);
      ui.panel(d, x + 4, 56, 140, 176, i === at ? 'select' : 'dark');
      portrait(d, x + 42, 68, g.species);
      ui.text(d, x + 74, 144, displayName(g), i === at ? UI.accent : UI.text, 0.5);
      ui.text(d, x + 74, 157, `Lv ${g.level}`, UI.textDim, 0.5);
      s.types.forEach((t, n) => ui.typeChip(d, x + 74 - s.types.length * 21 + n * 42, 171, t));
      ui.text(d, x + 74, 196, known ? 'You have one' : 'New!', known ? UI.textDim : UI.hpGood, 0.5);
    });
    const key = await ui.key(['left', 'right', 'ok', 'back']);
    if (key === 'left' || key === 'right') {
      at = (at + (key === 'left' ? offer.length - 1 : 1)) % offer.length;
      audio.sfx('blip');
      continue;
    }
    if (key === 'back' && (await ui.ask('Let them all go home?', ['Let them go', 'Wait'], undefined, 1)) !== 0) continue;
    if (key === 'ok') audio.sfx('confirm');
    b.destroy();
    return key === 'ok' ? offer[at] : null;
  }
}
