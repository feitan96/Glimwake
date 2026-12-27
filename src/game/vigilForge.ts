// Brannoc's forge: Cinders turn into upgrades that last.
import { RAMPS, UI } from '../data/palette';
import { UPGRADE_LIST } from '../data/vigil/upgrades';
import { buyUpgrade, nextLevel } from '../engine/vigil/progress';
import { audio } from './audio';
import { live, page } from './page';
import { save, session } from './session';
import { ui, W } from './ui';

const PANEL = { x: 232, y: 34, w: 240, h: 150 };

export async function vigilForge(): Promise<void> {
  const { vigil } = session.state;
  let cursor = 0;
  for (;;) {
    const b = page("Brannoc's forge", 'Z: Forge   X: Back');
    ui.text(b, W - 12, 7, `Cinders: ${vigil.cinders}`, RAMPS.red[4], 1);
    ui.panel(b, PANEL.x, PANEL.y, PANEL.w, PANEL.h);
    ui.image(b, PANEL.x + 14, PANEL.y + PANEL.h + 8, 'chars/brannoc');
    ui.para(b, PANEL.x + 40, PANEL.y + PANEL.h + 10, 'Bring me Cinders. A night gives 2, and 4 more for each star you did not have yet.', PANEL.w - 48, UI.textDim);
    const d = live(b);
    const pick = await ui.menu({
      x: 8, y: PANEL.y, w: 218, rowH: 20, cursor, parent: b, staysOpen: true, allowDisabled: true,
      items: UPGRADE_LIST.map((u) => {
        const next = nextLevel(vigil, u.id);
        return { label: `${u.name}  ${vigil.upgrades[u.id] ?? 0}/${u.levels.length}`, right: next ? `${next.cost}` : 'Done', disabled: !next || next.cost > vigil.cinders };
      }),
      onMove: (i) => {
        cursor = i;
        const u = UPGRADE_LIST[i];
        const next = nextLevel(vigil, u.id);
        const now = u.levels[(vigil.upgrades[u.id] ?? 0) - 1];
        d.removeAll(true);
        const x = PANEL.x + 12;
        ui.text(d, x, PANEL.y + 12, u.name, UI.accent);
        ui.para(d, x, PANEL.y + 28, u.description, PANEL.w - 24, UI.textDim);
        ui.text(d, x, PANEL.y + 60, 'Now', UI.textDim);
        ui.text(d, x, PANEL.y + 72, now?.text ?? 'Nothing yet.');
        if (!next) return void ui.text(d, x, PANEL.y + 94, 'It cannot get any better.', UI.hpGood);
        ui.text(d, x, PANEL.y + 94, `Next, for ${next.cost} Cinders`, UI.textDim);
        ui.text(d, x, PANEL.y + 106, next.text, RAMPS.teal[2]);
        const short = next.cost - vigil.cinders;
        if (short > 0) ui.text(d, x, PANEL.y + 128, `You need ${short} more.`, UI.hpLow);
      },
    });
    b.destroy();
    if (pick < 0) return;
    if (buyUpgrade(vigil, UPGRADE_LIST[pick].id)) {
      audio.sfx('anvil');
      ui.flash(RAMPS.red[4], 250, 0.4);
      ui.toast(`${UPGRADE_LIST[pick].name}: done!`);
      save();
    } else audio.sfx('deny');
  }
}
