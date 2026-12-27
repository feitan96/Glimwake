// The Rebattle screen: every trainer the player can fight again, for practice.
import { REMATCH_TABS, type RematchData } from '../data/rematches';
import { SPECIES } from '../data/species';
import { TRAINERS } from '../data/trainers';
import { UI } from '../data/palette';
import { formAtLevel } from '../engine/progression';
import { availableRematches, isDouble, rematchTrainer } from '../engine/rematch';
import { live, page } from './page';
import { portrait } from './screens';
import { rivalId, session } from './session';
import { trainerImage } from './sprites';
import { SIDE_LEFT, SIDE_RIGHT, ui, type Box } from './ui';

const PANEL = { x: 184, y: 52, w: 288, h: 172 };
const CARD_W = 68;

const nameOf = (r: RematchData): string => (r.with ? `Two ${TRAINERS[r.trainer].name}s` : TRAINERS[r.trainer].name);

/** Doubles need two Glims. Tired ones count, since practice starts with a healed team. */
const ready = (r: RematchData): boolean => !!r.ally || !isDouble(r) || session.state.party.length > 1;

function detail(d: Box, r: RematchData): void {
  d.removeAll(true);
  const ts = [r.trainer, ...(r.with ? [r.with] : [])].map((id) => TRAINERS[id]);
  const people = ts.flatMap((t) => (t.partner ? [t.sprite, t.partner] : [t.sprite]));
  ui.panel(d, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  people.forEach((p, i) => d.add(trainerImage(ui, p, PANEL.x + 42 + i * 56, PANEL.y + 74)));
  const x = PANEL.x + 24 + 64 + (people.length - 1) * 56;
  const w = PANEL.x + PANEL.w - 12 - x;
  let y = ui.para(d, x, PANEL.y + 14, nameOf(r), w, UI.accent).getBounds().bottom + 4;
  y = ui.para(d, x, y, ts[0].title, w, UI.textDim).getBounds().bottom + 4;
  ui.text(d, x, y, isDouble(r) ? 'Double battle' : 'Single battle');
  if (r.ally) ui.para(d, x, y + 13, `${TRAINERS[r.ally].name} helps you.`, w, UI.textDim);
  const team = ts.flatMap((t) => rematchTrainer(t, session.state.party).team);
  const left = PANEL.x + (PANEL.w - team.length * CARD_W) / 2;
  team.forEach((g, i) => {
    const id = g.species === '$rival' ? formAtLevel(rivalId(), g.level) : g.species;
    const seen = session.state.journal.seen.includes(id);
    const mid = left + i * CARD_W + CARD_W / 2;
    portrait(d, mid - 32, PANEL.y + 78, id, false, !seen);
    ui.text(d, mid, PANEL.y + 144, seen ? SPECIES[id].name : '???', UI.text, 0.5);
    ui.text(d, mid, PANEL.y + 156, `Lv ${g.level}`, UI.textDim, 0.5);
  });
  const note = ready(r) ? 'Practice: no XP, money or items. Your team is healed first, and nothing is lost.' : 'You need two Glims in your team for this battle.';
  ui.para(d, PANEL.x + 4, PANEL.y + PANEL.h + 8, note, PANEL.w - 8, UI.textDim);
}

/** Lets the player pick a battle to fight again, starting on `last`. Returns null when they leave. */
export async function rematchScreen(last?: RematchData): Promise<RematchData | null> {
  const all = availableRematches(session.state);
  const tabs = REMATCH_TABS.filter((name) => all.some((r) => r.tab === name));
  let tab = Math.max(0, tabs.indexOf(last?.tab ?? ''));
  let cur = last ? Math.max(0, all.filter((r) => r.tab === tabs[tab]).indexOf(last)) : 0;
  for (;;) {
    const list = all.filter((r) => r.tab === tabs[tab]);
    const b = page('Rebattle', `Z: Battle${tabs.length > 1 ? '   Left/Right: Area' : ''}   X: Back`);
    ui.tabs(b, 8, 28, 464, tabs, tab);
    const d = live(b);
    const i = await ui.menu({
      x: 8, y: PANEL.y, w: 170, rowH: 18, rows: 9, cursor: cur, parent: b, sideCloses: tabs.length > 1,
      items: list.map((r) => ({ label: nameOf(r), disabled: !ready(r) })),
      onMove: (n) => detail(d, list[n]),
    });
    b.destroy();
    if (i === SIDE_LEFT || i === SIDE_RIGHT) {
      tab = (tab + (i === SIDE_LEFT ? -1 : 1) + tabs.length) % tabs.length;
      cur = 0;
    } else return i < 0 ? null : list[i];
  }
}
