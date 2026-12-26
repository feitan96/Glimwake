// A list of Glims to choose from, with the sprite, types and HP of each one.
import { UI } from '../data/palette';
import type { StatusId } from '../data/schema';
import { displayName, maxHp, speciesOf, type GlimInstance } from '../engine/glim';
import { glimKey } from './sprites';
import { ui, type Box } from './ui';

/** Six rows and a title fit above the battle's command panel. */
const ROW_H = 29;
const WIDTH = 300;
/** Sprites are 16 to 32 px, so each is centered in a 32 px space. */
const SPRITE = 32;
const TEXT_X = 48;
const DIMMED = 0.45;

interface GlimListOpts {
  title: string;
  x: number;
  y: number;
  cursor?: number;
  cancel?: boolean;
  parent?: Box;
  disabled?: (i: number) => boolean;
  /** A short word about this Glim, such as "Fighting". */
  note?: (i: number) => string;
  status?: (g: GlimInstance) => StatusId | undefined;
}

/** Returns the chosen index, or -1. */
export function glimList(list: GlimInstance[], o: GlimListOpts): Promise<number> {
  const off = list.map((_, i) => !!o.disabled?.(i));
  return ui.menu({
    x: o.x, y: o.y, w: WIDTH, rowH: ROW_H, title: o.title, cursor: o.cursor, cancel: o.cancel, parent: o.parent,
    items: list.map((g, i) => ({ label: displayName(g), disabled: off[i] })),
    drawRow: (b, i, x, y, color) => {
      const g = list[i];
      const sp = speciesOf(g);
      const hp = maxHp(g);
      const detail = off[i] ? UI.textDim : UI.text;
      const pad = (SPRITE - sp.overworld.size) / 2;
      const img = ui.image(b, x + 10 + pad, y - 4 + pad, glimKey(ui, g.species, g.alt, true));
      if (off[i]) img.setAlpha(DIMMED);
      ui.text(b, x + TEXT_X, y + 2, displayName(g), color);
      ui.text(b, x + 146, y + 2, `Lv${g.level}`, detail, 1);
      sp.types.forEach((t, n) => ui.typeChip(b, x + 156 + n * 42, y, t));
      const status = o.status?.(g);
      if (status) ui.statusChip(b, x + 256, y, status);
      ui.bar(b, x + TEXT_X + 1, y + 17, 96, 4, g.hp / hp, ui.hpColor(g.hp / hp));
      ui.text(b, x + 156, y + 15, `HP ${g.hp}/${hp}`, detail);
      ui.text(b, x + 278, y + 15, g.hp <= 0 ? 'Fainted' : o.note?.(i) ?? '', detail, 1);
    },
  });
}
