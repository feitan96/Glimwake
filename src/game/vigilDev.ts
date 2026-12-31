// Only for the dev server: tries the Vigil out with a copy of a save, without playing up to it.
// The copy lives in a slot of its own. The player's three slots are read and never written.
import { TRIAL_CROWD, TRIAL_TEAM } from '../data/vigil/trial';
import { createGlim } from '../engine/glim';
import { SLOT_COUNT } from '../engine/save';
import { newGameState, type GameState } from '../engine/state';
import { save, session } from './session';
import { ui } from './ui';

const TEST_SLOT = 0;

function readyMade(): GameState {
  const s = newGameState('Wick', 0);
  const team = [
    ...TRIAL_TEAM.map((t) => createGlim(t.species, t.level, session.rng, { moves: t.moves })),
    ...TRIAL_CROWD.map((t) => createGlim(t.species, t.level, session.rng)),
  ];
  s.party = team.slice(0, 6);
  s.vault = team.slice(6);
  s.flags.chapter1 = true;
  return s;
}

/** Asks whose Glims to use. */
export async function pickTestSave(): Promise<void> {
  const { saves } = session;
  const slots = Array.from({ length: SLOT_COUNT }, (_, i) => saves.info(i + 1)).filter((i) => !i.empty && !i.corrupt && i.partyCount);
  const items: Array<{ label: string; load: () => GameState }> = [
    ...(saves.info(TEST_SLOT).playTime === undefined ? [] : [{ label: 'Go on with the last test', load: () => saves.load(TEST_SLOT)! }]),
    ...slots.map((i) => ({ label: `A copy of save ${i.slot}: ${i.name}`, load: () => saves.load(i.slot)! })),
    { label: 'A ready-made team', load: readyMade },
  ];
  const i = await ui.menu({ x: 130, y: 80, w: 220, rowH: 16, title: 'Whose Glims? (saves stay as they are)', cancel: false, items });
  session.state = items[i].load();
  session.slot = TEST_SLOT;
  save();
}
