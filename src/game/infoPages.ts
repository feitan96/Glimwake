// Pages that explain the rules: the type chart, Echo reactions and status effects.
// The journal opens them one at a time, the battle screen as a set to leaf through.
import { MOVE_LIST } from '../data/moves';
import { UI } from '../data/palette';
import type { StatusId } from '../data/schema';
import { STATUS_IDS, STATUSES } from '../data/statuses';
import { REACTIONS, TYPE_INFO, TYPES } from '../data/types';
import { typesHit } from '../engine/typechart';
import { audio } from './audio';
import { live, page } from './page';
import { ui, W, type Box } from './ui';

export interface InfoPage {
  title: string;
  /** Entries to move through with Up and Down, if any. */
  entries?: number;
  draw: (b: Box, entry: number) => void;
}

/** Shows one page, or several to turn with Left and Right, until the player leaves. */
export async function infoScreen(pages: InfoPage[]): Promise<void> {
  let at = 0;
  let entry = 0;
  for (;;) {
    const p = pages[at];
    const help = [p.entries ? 'Up/Down: Look' : '', pages.length > 1 ? `Left/Right: Page ${at + 1} of ${pages.length}` : '', 'X: Back'].filter(Boolean).join('   ');
    const b = page(p.title, help);
    p.draw(live(b), entry);
    const a = await ui.key(['left', 'right', 'up', 'down', 'ok', 'back', 'info']);
    b.destroy();
    if (a === 'left' || a === 'right') {
      if (pages.length < 2) continue;
      at = (at + (a === 'left' ? pages.length - 1 : 1)) % pages.length;
      entry = 0;
    } else if (a === 'up' || a === 'down') {
      if (!p.entries) continue;
      entry = (entry + (a === 'up' ? p.entries - 1 : 1)) % p.entries;
    } else {
      audio.sfx('cancel');
      return;
    }
    audio.sfx('blip');
  }
}

export const REACTION_PAGE: InfoPage = {
  title: 'Echo reactions',
  draw(b) {
    ui.para(b, 12, 30, 'A damaging move leaves an Echo of its type. If the next one pairs with it, they react and use the Echo up. Plain moves leave no Echo.', 456);
    REACTIONS.forEach((r, i) => {
      const y = 62 + i * 19;
      ui.rect(b, 8, y - 3, 464, 18, i % 2 ? UI.bg : UI.panel);
      ui.typeChip(b, 12, y, r.pair[0]);
      ui.text(b, 54, y + 2, '+');
      ui.typeChip(b, 62, y, r.pair[1]);
      ui.text(b, 108, y + 2, r.name, UI.accent);
      ui.text(b, 172, y + 2, r.description);
    });
  },
};

const RESISTED_X = 226;
export const TYPE_PAGE: InfoPage = {
  title: 'Type chart',
  draw(b) {
    ui.para(b, 12, 30, 'Strong hits deal x1.5, resisted ones x0.67. Against a Glim with two types, both count: x2.25 at best.', 456);
    ui.text(b, 24, 58, 'Attack', UI.textDim);
    ui.text(b, 90, 58, 'is strong against', UI.textDim);
    ui.text(b, RESISTED_X, 58, 'is resisted by', UI.textDim);
    TYPES.forEach((t, i) => {
      const y = 74 + i * 19;
      ui.typeChip(b, 24, y, t);
      ui.text(b, 72, y + 2, '>');
      const { strong, weak } = typesHit(t);
      strong.forEach((o, n) => ui.typeChip(b, 90 + n * 44, y, o));
      weak.forEach((o, n) => ui.typeChip(b, RESISTED_X + n * 44, y, o));
      if (!strong.length) ui.text(b, 90, y + 2, 'nothing', UI.textDim);
      if (!weak.length) ui.text(b, RESISTED_X, y + 2, 'nothing', UI.textDim);
    });
  },
};

/** Everything that can cause a status, split into what always does and what sometimes does. */
function causes(id: StatusId): { sure: string[]; chance: string[] } {
  const all = [
    ...MOVE_LIST.flatMap((m) => m.effects.flatMap((e) => (e.kind === 'status' && e.status === id && e.who !== 'self' ? [{ name: m.name, chance: e.chance }] : []))),
    ...REACTIONS.flatMap((r) => (r.status?.status === id ? [{ name: `${r.name} (${r.pair.map((t) => TYPE_INFO[t].name).join(' + ')})`, chance: r.status.chance }] : [])),
  ];
  return { sure: all.filter((c) => c.chance >= 1).map((c) => c.name), chance: all.filter((c) => c.chance < 1).map((c) => c.name) };
}

/** "3 turns", or "1 to 2 turns" */
const lasts = ([min, max]: [number, number]): string => (min === max ? `${max} turns` : `${min} to ${max} turns`);

export const STATUS_PAGE: InfoPage = {
  title: 'Status effects',
  entries: STATUS_IDS.length,
  draw(b, entry) {
    ui.para(b, 12, 30, 'A Glim can have one status at a time. It ends by itself, with Clear Tea or Hot Cocoa, or when the battle is over.', 456);
    ui.panel(b, 8, 58, 124, STATUS_IDS.length * 20 + 14);
    STATUS_IDS.forEach((id, i) => {
      const y = 67 + i * 20;
      if (i === entry) ui.rect(b, 14, y - 3, 112, 17, UI.panelLight);
      ui.statusChip(b, 20, y, id);
      ui.text(b, 50, y + 2, STATUSES[id].name, i === entry ? UI.accent : UI.text);
    });
    const id = STATUS_IDS[entry];
    const s = STATUSES[id];
    const { sure, chance } = causes(id);
    ui.panel(b, 138, 58, W - 146, 192);
    ui.statusChip(b, 150, 69, id);
    ui.text(b, 180, 71, s.name, UI.accent);
    ui.text(b, W - 20, 71, `Lasts ${lasts(s.turns)}`, UI.textDim, 1);
    let y = 88;
    const part = (label: string, words: string) => {
      ui.text(b, 150, y, label, UI.textDim);
      y += ui.para(b, 216, y, words, W - 236).height + 9;
    };
    part('Effect', [s.effect, s.after].filter(Boolean).join(' '));
    part('Immune', s.immune ? `${TYPE_INFO[s.immune].name} Glims` : 'No type');
    if (sure.length) part('Always by', sure.join(', '));
    if (chance.length) part('Maybe by', chance.join(', '));
  },
};
