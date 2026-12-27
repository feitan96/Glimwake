// Before a night: who comes along, and who fights at the front or at the back.
import { RAMPS, UI } from '../data/palette';
import { SPECIES } from '../data/species';
import type { VigilNight } from '../data/vigil/schema';
import { MOVES } from '../data/moves';
import { displayName, speciesOf } from '../engine/glim';
import { attackReach, bestStance, blockCount, glimCost, stanceAttacks, stancesOf, type Stance } from '../engine/vigil/moves';
import { kindsOf, lastTeam, MAX_BRING, recruits, type Recruit, type Volunteer } from '../engine/vigil/progress';
import { audio } from './audio';
import { live, page } from './page';
import { session } from './session';
import { glimKey } from './sprites';
import { ui, W, type Box } from './ui';
import { GLIM_KEYS, rangeText, STANCE_NAME, strongAgainst, tiles } from './vigilInfo';

const GRID = { x: 6, y: 28, w: 250, h: 176, cell: 30, cols: 8, rows: 5 };
const INFO = { x: 259, w: W - 265 };
const TRAY = { y: 207, h: 44 };

/** Lets the player choose. Returns the Glims in the order of their keys, or null if they went back. */
export async function vigilPrep(night: VigilNight): Promise<Volunteer[] | null> {
  const { vigil } = session.state;
  const list = recruits(session.state, session.rng);
  const picks = lastTeam(vigil, list);
  const b = page(`${night.name}: who comes along?`, 'Z: Choose or leave out   Shift: Front or Back   M: Start   X: Back');
  ui.text(b, W - 12, 7, `Room for ${night.slots} at once, bring up to ${MAX_BRING}`, UI.textDim, 1);
  const d = live(b);
  let at = 0;
  const finish = (result: Volunteer[] | null): Volunteer[] | null => {
    b.destroy();
    return result;
  };
  for (;;) {
    d.removeAll(true);
    drawGrid(d, list, picks, at);
    drawInfo(d, list[at], picks, night);
    drawPicks(d, picks);
    const key = await ui.key(['up', 'down', 'left', 'right', 'ok', 'run', 'menu', 'back'], true);
    const { glim } = list[at];
    const i = picks.findIndex((p) => p.glim === glim);
    if (key === 'back') {
      audio.sfx('cancel');
      return finish(null);
    }
    if (key === 'menu') {
      if (!picks.length) {
        audio.sfx('deny');
        ui.toast('Somebody has to come along.');
        continue;
      }
      audio.sfx('confirm');
      vigil.team = picks.map((p) => ({ uid: p.glim.uid, stance: p.stance }));
      return finish(picks);
    }
    if (key === 'ok') {
      if (i < 0 && picks.length >= MAX_BRING) {
        audio.sfx('deny');
        ui.toast(`Only ${MAX_BRING} can come along. Leave somebody out first.`);
        continue;
      }
      if (i >= 0) picks.splice(i, 1);
      else picks.push({ glim, stance: bestStance(glim) });
      audio.sfx(i >= 0 ? 'cancel' : 'confirm');
    } else if (key === 'run') {
      const other: Stance = picks[i]?.stance === 'front' ? 'back' : 'front';
      if (i < 0 || !stancesOf(glim).includes(other)) {
        audio.sfx('deny');
        ui.toast(i < 0 ? 'Choose it first.' : `It knows no attack for the ${STANCE_NAME[other]}.`);
        continue;
      }
      picks[i].stance = other;
      audio.sfx('confirm');
    } else {
      const step = { up: -GRID.cols, down: GRID.cols, left: -1, right: 1 }[key as 'up' | 'down' | 'left' | 'right'];
      const to = at + step;
      if (to < 0 || to >= list.length) continue;
      at = to;
      audio.sfx('blip');
    }
  }
}

function sprite(b: Box, cx: number, cy: number, r: Pick<Recruit, 'glim'>): void {
  const { size } = speciesOf(r.glim).overworld;
  ui.image(b, Math.round(cx - size / 2), Math.round(cy - size / 2), glimKey(ui, r.glim.species, r.glim.alt, true));
}

function drawGrid(b: Box, list: Recruit[], picks: Volunteer[], at: number): void {
  const { x, y, w, h, cell, cols, rows } = GRID;
  ui.panel(b, x, y, w, h, 'dark');
  const top = Math.max(0, Math.floor(at / cols) - rows + 1);
  list.slice(top * cols, (top + rows) * cols).forEach((r, n) => {
    const i = top * cols + n;
    const [cx, cy] = [x + 6 + (n % cols) * cell, y + 20 + Math.floor(n / cols) * cell];
    const pick = picks.findIndex((p) => p.glim === r.glim);
    ui.rect(b, cx, cy, cell - 2, cell - 2, i === at ? UI.panelLight : pick >= 0 ? RAMPS.teal[0] : UI.bg, i === at || pick >= 0 ? 1 : 0.35);
    sprite(b, cx + 14, cy + 12, r);
    if (pick >= 0) ui.text(b, cx + 2, cy + 1, GLIM_KEYS[pick], UI.accent);
    ui.text(b, cx + 27, cy + 18, String(r.glim.level), i === at ? UI.accent : UI.text, 1);
  });
  ui.text(b, x + 10, y + 7, 'Your team, your Vault, and Glims lent to you', UI.textDim);
  if (top > 0) ui.text(b, x + w - 13, y + 7, '^', UI.accent);
  if (list.length > (top + rows) * cols) ui.text(b, x + w - 13, y + h - 11, '`', UI.accent);
}

function drawInfo(b: Box, r: Recruit, picks: Volunteer[], night: VigilNight): void {
  const { glim } = r;
  const x = INFO.x + 10;
  const right = INFO.x + INFO.w - 10;
  const pick = picks.find((p) => p.glim === glim);
  const stance = pick?.stance ?? bestStance(glim);
  ui.panel(b, INFO.x, GRID.y, INFO.w, GRID.h, pick ? 'select' : 'dark');
  ui.text(b, x, 36, displayName(glim), UI.accent);
  ui.text(b, right, 36, glim.level < night.level ? `Lv ${glim.level}, fights at ${night.level}` : `Lv ${glim.level}`, UI.text, 1);
  speciesOf(glim).types.forEach((t, i) => ui.typeChip(b, x + i * 42, 48, t));
  ui.text(b, right, 50, r.from === 'team' ? 'Your team' : r.from === 'vault' ? 'Vault' : `Lent by ${r.by}`, UI.textDim, 1);
  const job = stance === 'front' ? `Front: holds up ${blockCount(glim)} at once` : `Back: reaches ${tiles(attackReach(glim.moves, stance, false))}`;
  ui.text(b, x, 67, job, RAMPS.teal[2]);
  ui.text(b, right, 67, `${glimCost(glim)} light`, RAMPS.gold[2], 1);
  const used = new Set(stanceAttacks(glim.moves, stance).map((m) => m.id));
  glim.moves.map((id) => MOVES[id]).forEach((mv, i) => {
    const y = 83 + i * 14;
    const on = mv.category === 'status' || used.has(mv.id);
    ui.typeTag(b, x, y - 1, mv.type);
    ui.text(b, x + 28, y, mv.name, on ? UI.text : UI.textDim);
    ui.text(b, right, y, on ? rangeText(mv) : `${STANCE_NAME[stance === 'front' ? 'back' : 'front']} only`, UI.textDim, 1);
  });
  ui.text(b, x, 146, 'Strong against tonight', UI.textDim);
  const good = kindsOf(night).filter((id) => strongAgainst(glim, stance, SPECIES[id].types)).map((id) => SPECIES[id].name);
  ui.para(b, x, 158, good.join(', ') || 'nobody', INFO.w - 20, good.length ? UI.hpGood : UI.textDim);
}

/** The chosen ones, with the keys they will have. */
function drawPicks(b: Box, picks: Volunteer[]): void {
  const w = (W - 12) / MAX_BRING;
  for (let i = 0; i < MAX_BRING; i++) {
    const x = Math.round(6 + i * w);
    const p = picks[i];
    ui.panel(b, x, TRAY.y, Math.round(w) - 1, TRAY.h, p ? 'select' : 'dark');
    ui.text(b, x + 6, TRAY.y + 6, GLIM_KEYS[i], p ? UI.accent : UI.textDim);
    if (!p) continue;
    sprite(b, x + w / 2, TRAY.y + 17, p);
    ui.text(b, x + w / 2, TRAY.y + 31, STANCE_NAME[p.stance], UI.textDim, 0.5);
  }
}
