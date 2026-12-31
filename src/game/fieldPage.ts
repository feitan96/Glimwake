// The battle's Field page: every Glim that is out, what affects it, and what it is weak to.
import { UI } from '../data/palette';
import type { StageKey, TypeId } from '../data/schema';
import { STATUSES } from '../data/statuses';
import { TYPE_INFO } from '../data/types';
import { accStageMult, stageMult, type Battle, type Combatant } from '../engine/battle';
import { displayName, speciesOf } from '../engine/glim';
import { multiplierText, typesAgainst } from '../engine/typechart';
import type { InfoPage } from './infoPages';
import { glimKey } from './sprites';
import { ui, W, type Box } from './ui';

export const STAGE_TAG: Record<StageKey, string> = { atk: 'ATK', def: 'DEF', mag: 'MAG', spi: 'SPI', spe: 'SPE', acc: 'ACC' };

const CARD_H = 52;
const TEXT_X = 50;
const RESIST_X = 236;
const TAG_STEP = 24;

/** "1 turn", "3 turns" */
const turnsText = (n: number): string => `${n} ${n === 1 ? 'turn' : 'turns'}`;

/** The turns a status has left, or nothing for Sleep: how long that lasts is a surprise. */
export function turnsLeft(e: Battle, c: Combatant): number | undefined {
  const st = e.statusOf(c);
  return st && st.id !== 'sleep' ? st.turns : undefined;
}

export function typeRow(b: Box, x: number, y: number, label: string, types: TypeId[]): void {
  ui.text(b, x, y + 1, label, UI.textDim);
  const from = x + 44;
  types.forEach((t, i) => ui.typeTag(b, from + i * TAG_STEP, y, t));
  if (!types.length) ui.text(b, from, y + 1, 'nothing', UI.textDim);
}

/** What lies over the whole field: the Echo, mist and tailwinds. */
function fieldText(e: Battle): string {
  const parts = [e.echo ? `${TYPE_INFO[e.echo.type].name} Echo until this turn ends` : 'No Echo'];
  for (const side of [0, 1] as const) {
    const whose = side ? 'Foes' : 'Your side';
    if (e.mist[side]) parts.push(`${whose} in mist: ${turnsText(e.mist[side])}`);
    if (e.gustLane[side]) parts.push(`${whose} with tailwind: ${turnsText(e.gustLane[side])}`);
  }
  return parts.join('.  ');
}

export function fieldPage(e: Battle): InfoPage {
  return {
    title: 'On the field, fastest first',
    draw(b) {
      const all = e.all().sort((p, q) => e.effectiveSpeed(q) - e.effectiveSpeed(p));
      all.forEach((c, i) => {
        const y = 27 + i * CARD_H;
        const { types, overworld } = speciesOf(c.glim);
        ui.panel(b, 6, y, W - 12, CARD_H - 2, c.side === 0 ? 'select' : 'dark');
        const pad = (32 - overworld.size) / 2;
        ui.image(b, 13 + pad, y + 9 + pad, glimKey(ui, c.glim.species, c.glim.alt, true));
        ui.text(b, TEXT_X, y + 9, displayName(c.glim), c.side === 0 ? UI.text : UI.hpLow);
        types.forEach((t, n) => ui.typeChip(b, 134 + n * 42, y + 8, t));
        const st = e.statusOf(c);
        if (st) {
          ui.statusChip(b, 222, y + 8, st.id, turnsLeft(e, c));
          ui.text(b, 258, y + 10, STATUSES[st.id].brief, UI.text);
        } else ui.text(b, 222, y + 10, 'No status', UI.textDim);
        const stages = (Object.entries(c.stages) as Array<[StageKey, number]>).filter(([, v]) => v)
          .map(([key, v]) => `${STAGE_TAG[key]} ${multiplierText((key === 'acc' ? accStageMult : stageMult)(v))}`).join('   ');
        ui.text(b, TEXT_X, y + 22, stages || 'No stat changes', stages ? UI.text : UI.textDim);
        const { strong, weak } = typesAgainst(types);
        typeRow(b, TEXT_X, y + 34, 'Weak to', strong);
        typeRow(b, RESIST_X, y + 34, 'Resists', weak);
      });
      ui.text(b, 12, 30 + all.length * CARD_H, fieldText(e), UI.accent);
      const { lamps } = e.setup;
      if (lamps) {
        const share = (n: number) => `${Math.round(n * 100)}%`;
        ui.text(b, 12, 41 + all.length * CARD_H, `${e.lampsLit} of ${lamps.count} lamps lit: your side hits ${share(1 - e.lampPower())} weaker. Reactions light a lamp again.`, UI.accent);
      }
    },
  };
}
