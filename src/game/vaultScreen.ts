// Orlo's Vault: the team and every stored Glim on one screen.
import { ABILITIES } from '../data/abilities';
import { MOVES } from '../data/moves';
import { RAMPS, UI } from '../data/palette';
import type { TypeId } from '../data/schema';
import { TYPE_INFO } from '../data/types';
import { calcStats, displayName, maxHp, speciesOf, type GlimInstance } from '../engine/glim';
import { TEAM_SIZE } from '../engine/state';
import {
  canLeaveTeam, releaseBlock, releaseGlim, storedTypes, storeGlim, takeGlim, tradeGlims, VAULT_SORTS, vaultView, type VaultSort,
} from '../engine/vault';
import { audio } from './audio';
import { live, page } from './page';
import { portrait, STAT_LABEL, statsScreen } from './screens';
import { areaName, session } from './session';
import { glimKey } from './sprites';
import { ui, W, type Box } from './ui';

const TOP = 28;
const HEIGHT = 224;
const TEAM = { x: 8, w: 128, y: 47, rowH: 33 };
const VAULT = { x: 140, w: 188, y: 66, cell: 29, cols: 6, rows: 6 };
const INFO = { x: 332, w: 140 };
const SORT_NAME: Record<VaultSort, string> = { newest: 'Newest', level: 'Level', name: 'Name', type: 'Type' };

type Pane = 'team' | 'bar' | 'vault';

// Kept while the game is open, so the Vault looks the same on the next visit.
let sort: VaultSort = 'newest';
let type: TypeId | null = null;

export async function vaultScreen(): Promise<void> {
  const s = session.state;
  const b = page("Orlo's Vault", '');
  const d = live(b);
  let pane = 'team' as Pane;
  let at = 0;
  let scroll = 0;
  let held = null as GlimInstance | null;
  let view: GlimInstance[] = [];

  const heldFromTeam = () => !!held && s.party.includes(held);
  /** Last cursor position in a pane. A carried Glim may also go to the free spot after the last one. */
  const last = (p: Pane) => {
    if (p === 'bar') return 1;
    if (p === 'team') return held && !heldFromTeam() && s.party.length < TEAM_SIZE ? s.party.length : s.party.length - 1;
    return heldFromTeam() ? view.length : view.length - 1;
  };
  const refresh = () => {
    if (type && !storedTypes(s.vault).includes(type)) type = null;
    view = vaultView(s.vault, sort, type);
    if (pane === 'vault' && last('vault') < 0) pane = 'team';
    at = Math.max(0, Math.min(at, last(pane)));
  };
  const go = (p: Pane, i: number) => {
    if (last(p) < 0) return;
    pane = p;
    at = Math.max(0, Math.min(i, last(p)));
  };
  const focus = () => (pane === 'team' ? s.party[at] : pane === 'vault' ? view[at] : undefined);

  const steer = (key: 'up' | 'down' | 'left' | 'right') => {
    const { cols } = VAULT;
    if (pane === 'team') {
      if (key === 'up') at = at > 0 ? at - 1 : last('team');
      else if (key === 'down') at = at < last('team') ? at + 1 : 0;
      else if (key === 'right') {
        if (last('vault') >= 0) go('vault', scroll * cols);
        else if (!held) go('bar', 0);
      }
    } else if (pane === 'bar') {
      if (key === 'down') go('vault', at * 3);
      else if (key === 'right') at = 1;
      else if (key === 'left' && at === 0) go('team', 0);
      else if (key === 'left') at = 0;
    } else if (key === 'left') {
      if (at % cols) at--;
      else go('team', Math.floor(at / cols) - scroll);
    } else if (key === 'right') {
      if (at % cols < cols - 1 && at < last('vault')) at++;
    } else if (key === 'down') {
      if (Math.floor(at / cols) < Math.floor(last('vault') / cols)) at = Math.min(at + cols, last('vault'));
    } else if (at >= cols) at -= cols;
    else if (!held) go('bar', at % cols < 3 ? 0 : 1);
  };

  const draw = () => {
    refresh();
    if (pane === 'vault') {
      const row = Math.floor(at / VAULT.cols);
      scroll = Math.max(row - VAULT.rows + 1, Math.min(scroll, row));
    }
    scroll = Math.max(0, Math.min(scroll, Math.ceil((view.length + 1) / VAULT.cols) - VAULT.rows));
    d.removeAll(true);
    ui.text(d, W - 12, 7, `Stored: ${s.vault.length}`, UI.text, 1);
    ui.text(d, 12, 258, held ? `Moving ${displayName(held)}   Z: Place here   X: Put back` : 'Arrows: Move   Z: Select   X: Leave', UI.textDim);
    drawTeam(d, pane === 'team' ? at : -1, held);
    drawVault(d, view, pane, at, scroll, held);
    drawInfo(d, focus() ?? held ?? undefined);
    if (pane === 'bar') ui.para(d, INFO.x + 12, 42, at ? 'Show every Glim, or only one type.' : 'Choose the order of the Vault.', INFO.w - 24, UI.textDim);
  };

  /** Puts the carried Glim down at the cursor. */
  const place = (g: GlimInstance): boolean => {
    const target = focus();
    if (target === g) return true;
    if (pane === 'team' && heldFromTeam()) {
      const from = s.party.indexOf(g);
      [s.party[from], s.party[at]] = [s.party[at], s.party[from]];
      return true;
    }
    if (pane === 'vault' && !heldFromTeam()) return true; // the Vault sorts itself
    if (target) return pane === 'team' ? tradeGlims(s, target, g) : tradeGlims(s, g, target);
    if (!heldFromTeam()) return takeGlim(s, g);
    const stored = storeGlim(s, g);
    if (stored) ui.toast(`${displayName(g)} is resting in the Vault.`);
    return stored;
  };

  const barMenu = async () => {
    if (at === 0) {
      const i = await ui.menu({
        x: 146, y: 56, w: 90, cursor: VAULT_SORTS.indexOf(sort), parent: b, items: VAULT_SORTS.map((k) => ({ label: SORT_NAME[k] })),
      });
      if (i >= 0) sort = VAULT_SORTS[i];
    } else {
      const types = storedTypes(s.vault);
      const i = await ui.menu({
        x: 236, y: 56, w: 90, cursor: type ? types.indexOf(type) + 1 : 0, parent: b,
        items: [{ label: 'All types' }, ...types.map((t) => ({ label: TYPE_INFO[t].name }))],
      });
      if (i >= 0) type = i ? types[i - 1] : null;
    }
    scroll = 0;
  };

  const glimMenu = async (g: GlimInstance) => {
    const inTeam = pane === 'team';
    const full = s.party.length >= TEAM_SIZE;
    const move = { label: 'Move', disabled: inTeam && s.party.length < 2 && !s.vault.length };
    // In the team "Move" comes first: pressing Z too often on the way in then changes nothing.
    const items = [
      ...(inTeam ? [move, { label: 'Store', disabled: !canLeaveTeam(s, g) }] : [{ label: full ? 'Swap in' : 'Take' }, move]),
      { label: 'Stats' },
      { label: 'Release' },
      { label: 'Back' },
    ];
    const x = inTeam ? TEAM.x + TEAM.w : Math.min(VAULT.x + 10 + ((at % VAULT.cols) + 1) * VAULT.cell, INFO.x - 4);
    const y = inTeam ? TEAM.y + at * TEAM.rowH : VAULT.y + (Math.floor(at / VAULT.cols) - scroll) * VAULT.cell;
    const i = await ui.menu({ x, y: Math.min(y, 152), w: 100, title: displayName(g), parent: b, items });
    if (i === 1 && inTeam) {
      if (storeGlim(s, g)) ui.toast(`${displayName(g)} is resting in the Vault.`);
    } else if (i === 0 && !inTeam && !full) {
      if (takeGlim(s, g)) ui.toast(`${displayName(g)} joined your team.`);
    } else if (i === 0 || i === 1) {
      held = g;
      if (!inTeam) go('team', full ? 0 : s.party.length);
    } else if (i === 2) at = await statsScreen(inTeam ? s.party : view, at);
    else if (i === 3) await release(g);
  };

  for (;;) {
    draw();
    const key = await ui.key(['up', 'down', 'left', 'right', 'ok', 'back'], true);
    if (key === 'back') {
      audio.sfx('cancel');
      if (!held) break;
      held = null;
    } else if (key === 'up' || key === 'down' || key === 'left' || key === 'right') {
      audio.sfx('blip');
      steer(key);
    } else if (held) {
      const ok = place(held);
      audio.sfx(ok ? 'confirm' : 'deny');
      if (ok) held = null;
      else ui.toast('Your team needs a Glim that can battle.');
    } else if (pane === 'bar') {
      audio.sfx('confirm');
      await barMenu();
    } else {
      const g = focus();
      if (!g) continue;
      audio.sfx('confirm');
      await glimMenu(g);
    }
  }
  b.destroy();
}

async function release(g: GlimInstance): Promise<void> {
  const s = session.state;
  const name = displayName(g);
  const why = releaseBlock(s, g);
  if (why) {
    audio.sfx('deny');
    await ui.say({
      starter: `${name} was your very first partner. It will not leave you.`,
      only: `There is only one ${speciesOf(g).name} in the world, and it chose you. It is staying.`,
      last: `${name} is the only one who can battle right now.`,
    }[why]);
    return;
  }
  if ((await ui.ask(`Release ${name} (Lv ${g.level})? It goes home for good.`, ['Release', 'Keep'], undefined, 1)) !== 0) return;
  releaseGlim(s, g);
  await ui.say(`${name} looks back once, then heads home to ${areaName(g.metAt)}.`);
}

/** Map sprite, centred on a point. */
function sprite(b: Box, cx: number, cy: number, g: GlimInstance, dim = false): void {
  const size = speciesOf(g).overworld.size;
  ui.image(b, Math.round(cx - size / 2), Math.round(cy - size / 2), glimKey(ui, g.species, g.alt, true)).setAlpha(dim ? 0.3 : 1);
}

function drawTeam(b: Box, cur: number, held: GlimInstance | null): void {
  const { party } = session.state;
  ui.panel(b, TEAM.x, TOP, TEAM.w, HEIGHT, cur >= 0 ? 'select' : 'dark');
  ui.text(b, TEAM.x + 10, TOP + 8, 'Your team', UI.accent);
  for (let i = 0; i < TEAM_SIZE; i++) {
    const y = TEAM.y + i * TEAM.rowH;
    const g = party[i];
    const on = i === cur;
    ui.rect(b, TEAM.x + 7, y, TEAM.w - 14, TEAM.rowH - 2, on ? UI.panelLight : UI.bg, on ? 1 : 0.35);
    if (!g) ui.text(b, TEAM.x + 42, y + 12, 'Free spot', on ? UI.text : UI.textDim);
    else {
      sprite(b, TEAM.x + 24, y + 15, g, g === held || (on && !!held));
      ui.text(b, TEAM.x + 42, y + 5, displayName(g), on ? UI.accent : UI.text);
      ui.text(b, TEAM.x + 42, y + 15, `Lv ${g.level}`, on ? UI.text : UI.textDim);
      const f = g.hp / maxHp(g);
      ui.bar(b, TEAM.x + 43, y + 26, 70, 2, f, ui.hpColor(f));
    }
    if (on && held) sprite(b, TEAM.x + 24, y + 6, held);
  }
}

function drawVault(b: Box, view: GlimInstance[], pane: Pane, at: number, scroll: number, held: GlimInstance | null): void {
  const { x, w, y, cell, cols, rows } = VAULT;
  ui.panel(b, x, TOP, w, HEIGHT, pane === 'team' ? 'dark' : 'select');
  [`Sort: ${SORT_NAME[sort]}`, `Type: ${type ? TYPE_INFO[type].name : 'All'}`].forEach((label, i) => {
    const on = pane === 'bar' && at === i;
    ui.rect(b, x + 7 + i * 88, TOP + 9, 86, 17, on ? UI.panelLight : UI.bg, on ? 1 : 0.35);
    ui.text(b, x + 13 + i * 88, TOP + 14, label, on ? UI.accent : UI.text);
  });
  const cur = pane === 'vault' ? at : -1;
  if (!view.length && cur < 0) ui.para(b, x + 16, y + 20, 'Nobody is resting here. When your team is full, new Glims come to the Vault.', w - 32, UI.textDim);
  const shown = Math.min(rows * cols, Math.max(view.length, cur + 1) - scroll * cols);
  for (let n = 0; n < shown; n++) {
    const i = scroll * cols + n;
    const cx = x + 7 + (n % cols) * cell;
    const cy = y + Math.floor(n / cols) * cell;
    const g = view[i];
    ui.rect(b, cx, cy, cell - 2, cell - 2, i === cur ? UI.panelLight : UI.bg, i === cur ? 1 : 0.35);
    if (g) {
      sprite(b, cx + 13, cy + 11, g, g === held || (i === cur && !!held));
      const level = String(g.level);
      const lw = ui.measure(level) + 3;
      ui.rect(b, cx + cell - 2 - lw, cy + 17, lw, 10, UI.bg, 0.85);
      ui.text(b, cx + 25, cy + 18, level, i === cur ? UI.accent : UI.text, 1);
    }
    if (i === cur && held) sprite(b, cx + 13, cy + 3, held);
  }
  if (scroll > 0) ui.text(b, x + w - 14, y - 9, '^', UI.accent);
  if (view.length > (scroll + rows) * cols) ui.text(b, x + w - 14, TOP + HEIGHT - 11, '`', UI.accent);
}

function drawInfo(b: Box, g?: GlimInstance): void {
  const { x, w } = INFO;
  ui.panel(b, x, TOP, w, HEIGHT);
  if (!g) return;
  const sp = speciesOf(g);
  const st = calcStats(g);
  portrait(b, x + 10, 34, g.species, g.alt);
  ui.text(b, x + 78, 42, `Lv ${g.level}`);
  sp.types.forEach((t, i) => ui.typeChip(b, x + 78, 54 + i * 14, t));
  if (g.alt) ui.text(b, x + 78, 84, 'Rare!', RAMPS.gold[1]);
  ui.text(b, x + 12, 102, displayName(g), UI.accent);
  ui.text(b, x + 12, 114, `Met: ${areaName(g.metAt)}`, UI.textDim);
  const rows: Array<[string, number]> = [['HP', st.hp]];
  for (const k of Object.keys(STAT_LABEL) as Array<keyof typeof STAT_LABEL>) rows.push([STAT_LABEL[k], st[k]]);
  rows.forEach(([label, v], i) => {
    ui.text(b, x + 12, 130 + i * 11, label, UI.textDim);
    ui.text(b, x + w - 12, 130 + i * 11, String(v), UI.text, 1);
  });
  ui.text(b, x + 12, 199, ABILITIES[sp.ability].name, UI.stamina);
  g.moves.forEach((id, i) => {
    ui.rect(b, x + 12, 211 + i * 9, 4, 7, TYPE_INFO[MOVES[id].type].color);
    ui.text(b, x + 20, 211 + i * 9, MOVES[id].name);
  });
}
