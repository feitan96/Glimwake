// Every full-screen menu outside battle. Each screen is one async function
// that resolves when the player leaves it.
import { ABILITIES } from '../data/abilities';
import { AREA_LIST } from '../data/areas';
import { ITEM_LIST, ITEMS, POCKETS } from '../data/items';
import { MOVES } from '../data/moves';
import { RAMPS, UI, hex } from '../data/palette';
import { PLACE_LIST } from '../data/places';
import { QUEST_LIST, QUESTS, type QuestData } from '../data/quests';
import { SPECIES, SPECIES_LIST } from '../data/species';
import { TYPE_INFO } from '../data/types';
import type { EvolutionTrigger, SpeciesData, StatKey } from '../data/schema';
import type { Difficulty } from '../engine/battle';
import { calcStat, calcStats, displayName, healFull, MAX_LEVEL, maxHp, maxStamina, speciesOf, STAT_KEYS, xpForLevel, type GlimInstance } from '../engine/glim';
import { areaProgress, glimsOf, glimTimes, groupedPlaces, placesOf, timesText } from '../engine/journal';
import { levelCap, xpProgress } from '../engine/levelCap';
import { currentQuest } from '../engine/quests';
import { availableRematches } from '../engine/rematch';
import { isFound, isLit, nextPlace, placeOf, questPlace, travelBlock } from '../engine/travel';
import { evolutionTarget, evolve, learnableMoves, tryLearn } from '../engine/progression';
import { backupDue, SaveError, SLOT_COUNT } from '../engine/save';
import { trustOf } from '../engine/companion';
import { clockText, countText, isNight, itemCount, markBonded, removeItem } from '../engine/state';
import { MAPS } from '../data/maps';
import { ENDINGS } from '../data/maps/theEnding';
import type { EndingId } from '../data/mapSchema';
import { audio } from './audio';
import { areaName, save, session, STARTERS } from './session';
import { glimList } from './glimList';
import { infoScreen, REACTION_PAGE, STATUS_PAGE, TYPE_PAGE } from './infoPages';
import { NUMBER_KEYS } from './input';
import { live, page } from './page';
import { canFullscreen, isFullscreen, toggleFullscreen } from './fullscreen';
import { resetSettings, saveSettings, settings, type Settings } from './settings';
import { glimKey, idle, itemIcon } from './sprites';
import { H, SIDE_LEFT, SIDE_RIGHT, ui, W, type Box, type MenuItem } from './ui';

export function portrait(b: Box, x: number, y: number, species: string, alt = false, dark = false, scale = 1) {
  const img = ui.image(b, x, y, glimKey(ui, species, alt)).setScale(scale);
  if (dark) img.setTintFill(hex(UI.panelLight));
  else idle(ui, img);
  return img;
}

// ── Main menu ────────────────────────────────────────────────

/** What the main menu asks the world to do: travel to a town, or open the Rebattle list. */
export type MenuChoice = { travel: string } | 'rebattle';
const MENU = ['Glims', 'Bag', 'Journal', 'Quests', 'Map', 'Rebattle', 'Save', 'Options', 'Title screen', 'Close'] as const;
type MenuLabel = (typeof MENU)[number];

/** The menu while walking around, with the cursor on `start`. Returns null when it just closes. */
export async function mainMenu(start: MenuLabel = 'Glims'): Promise<MenuChoice | null> {
  ui.clearToast();
  const s = session.state;
  let cur = MENU.indexOf(start);
  for (;;) {
    const b = ui.box(140);
    const side = ui.box();
    b.add(side);
    ui.panel(side, 8, 8, 250, 74);
    ui.text(side, 20, 18, areaName(s.pos.map), UI.accent);
    ui.text(side, 246, 18, `Day ${Math.floor(s.clock / 1440) + 1}  ${clockText(s.clock)}`, UI.text, 1);
    ui.text(side, 20, 32, `${s.player.name}`, UI.text);
    ui.text(side, 246, 32, `${s.money} @`, RAMPS.gold[1], 1);
    const cap = levelCap(s);
    if (cap < MAX_LEVEL) ui.text(side, 133, 32, `Level cap ${cap}`, UI.textDim, 0.5);
    const next = currentQuest(s);
    ui.para(side, 20, 48, next ? `Next: ${next.objective}` : 'No open quests. Explore!', 226, UI.textDim);
    const off = (label: MenuLabel) => (label === 'Glims' && !s.party.length) || (label === 'Rebattle' && !availableRematches(s).length);
    const i = await ui.menu({ x: 362, y: 8, w: 110, cursor: cur, parent: b, items: MENU.map((label) => ({ label, disabled: off(label) })), keys: NUMBER_KEYS });
    b.destroy();
    const picked = MENU[i];
    if (!picked || picked === 'Close') return null;
    cur = i;
    if (picked === 'Glims') await partyScreen();
    else if (picked === 'Bag') await bagScreen();
    else if (picked === 'Journal') await journalScreen();
    else if (picked === 'Quests') await questScreen();
    else if (picked === 'Map') {
      const to = await mapScreen();
      if (to) return { travel: to };
    } else if (picked === 'Rebattle') return 'rebattle';
    else if (picked === 'Save') {
      if (await saveScreen()) return null;
    } else if (picked === 'Options') await optionsScreen(true);
    else if ((await ui.ask('Return to the title screen? Unsaved progress will be lost.', ['Yes', 'No'])) === 0) {
      await ui.fade(1);
      ui.scene.stop('World');
      ui.scene.launch('Title');
      return null;
    }
  }
}

// ── Party ────────────────────────────────────────────────────

export const STAT_LABEL = { atk: 'Attack', def: 'Defense', mag: 'Magic', spi: 'Spirit', spe: 'Speed' } as const;

function xpText(g: GlimInstance): string {
  if (g.level >= MAX_LEVEL) return 'Max level';
  return g.level >= levelCap(session.state) ? 'At the level cap' : `${xpForLevel(g.level + 1) - g.xp} XP to next level`;
}

function glimDetail(b: Box, g: GlimInstance): void {
  b.removeAll(true);
  const sp = speciesOf(g);
  const st = calcStats(g);
  ui.panel(b, 168, 28, 304, 226);
  ui.rect(b, 178, 38, 68, 68, UI.panelLight);
  portrait(b, 180, 40, g.species, g.alt);
  ui.text(b, 256, 40, displayName(g), UI.accent);
  ui.text(b, 360, 40, `Lv ${g.level}`, UI.text, 1);
  sp.types.forEach((t, i) => ui.typeChip(b, 256 + i * 42, 52, t));
  ui.bar(b, 257, 72, 100, 5, g.hp / st.hp, ui.hpColor(g.hp / st.hp));
  ui.text(b, 256, 80, `HP ${g.hp}/${st.hp}`);
  ui.bar(b, 257, 95, 100, 2, xpProgress(g, levelCap(session.state)), UI.xp);
  ui.text(b, 256, 99, xpText(g), UI.textDim);
  (Object.keys(STAT_LABEL) as Array<keyof typeof STAT_LABEL>).forEach((k, i) => {
    ui.text(b, 384, 40 + i * 13, STAT_LABEL[k], UI.textDim);
    ui.text(b, 460, 40 + i * 13, String(st[k]), UI.text, 1);
  });
  const ab = ABILITIES[sp.ability];
  ui.text(b, 180, 116, ab.name, UI.accent);
  ui.para(b, 180, 128, ab.description, 282);
  g.moves.forEach((id, i) => moveRow(b, 180, 158 + i * 14, id));
  ui.text(b, 180, 236, `Met: ${areaName(g.metAt)}   Friendship: ${trustOf(g).label}`, UI.textDim);
}

function moveRow(b: Box, x: number, y: number, id: string): void {
  const m = MOVES[id];
  ui.typeChip(b, x, y, m.type);
  ui.categoryIcon(b, x + 40, y, m.category);
  ui.text(b, x + 57, y + 2, m.name);
  ui.text(b, x + 200, y + 2, m.power ? `Pow ${m.power}` : 'Support', UI.textDim, 1);
  ui.text(b, x + 280, y + 2, `Cost ${m.cost}`, UI.stamina, 1);
}

function partyItems(list: GlimInstance[]): MenuItem[] {
  return list.map((g) => ({ label: displayName(g), right: `Lv${g.level}` }));
}

function partyBars(b: Box, list: GlimInstance[], x: number, y: number, w: number): void {
  list.forEach((g, i) => {
    const f = g.hp / maxHp(g);
    ui.bar(b, x + 18, y + 20 + i * 24, w - 34, 3, f, ui.hpColor(f));
  });
}

/** Party list with live details. Returns the chosen index or -1. */
async function pickGlim(title: string, cursor = 0, disabled: (g: GlimInstance) => boolean = () => false): Promise<number> {
  const b = page(title);
  const list = session.state.party;
  const d = live(b);
  const m = ui.menu({ x: 8, y: 28, w: 154, rowH: 24, cursor, parent: b, items: partyItems(list).map((it, i) => ({ ...it, disabled: disabled(list[i]) })), onMove: (i) => glimDetail(d, list[i]) });
  partyBars(live(b), list, 8, 28, 154);
  const i = await m;
  b.destroy();
  return i;
}

export async function partyScreen(): Promise<void> {
  const list = session.state.party;
  let cur = 0;
  for (;;) {
    cur = await pickGlim('Your Glims   (the first ones start battles)', cur);
    if (cur < 0) return;
    const g = list[cur];
    const b = page('Your Glims');
    glimDetail(live(b), g);
    const a = await ui.menu({ x: 8, y: 28, w: 154, parent: b, title: displayName(g), items: [{ label: 'Stats' }, { label: 'Read moves' }, { label: 'Learn moves' }, { label: 'Move to...', disabled: list.length < 2 }, { label: 'Use item' }, { label: 'Rename' }, { label: 'Back' }] });
    if (a === 0) {
      b.destroy();
      cur = await statsScreen(list, cur);
      continue;
    } else if (a === 1) {
      const d = live(b);
      await ui.menu({
        x: 8, y: 140, w: 154, parent: b, title: 'Moves', items: g.moves.map((m) => ({ label: MOVES[m].name })),
        onMove: (i) => {
          d.removeAll(true);
          ui.panel(d, 168, 204, 304, 50, 'select');
          const m = MOVES[g.moves[i]];
          ui.para(d, 180, 213, `${m.description}`, 282);
          ui.categoryIcon(d, 180, 236, m.category);
          ui.text(d, 197, 238, `${m.category[0].toUpperCase()}${m.category.slice(1)}   ${m.accuracy ? `Accuracy ${m.accuracy}` : 'Never misses'}`, UI.textDim);
        },
      });
    } else if (a === 2) {
      b.destroy();
      await learnScreen(g);
      continue;
    } else if (a === 3) {
      const to = await glimList(list, { x: 170, y: 28, parent: b, title: `Swap ${displayName(g)} with...`, cursor: cur, note: (i) => (list[i] === g ? 'Swapping' : '') });
      if (to >= 0 && to !== cur) {
        [list[cur], list[to]] = [list[to], list[cur]];
        cur = to;
      }
    } else if (a === 4) {
      b.destroy();
      await bagScreen(g);
      continue;
    } else if (a === 5) {
      const n = await ui.textField('New name', displayName(g), 10, true);
      if (n) g.nickname = n === speciesOf(g).name ? undefined : n;
    }
    b.destroy();
  }
}

/** Teach any move the Glim has reached the level for, as often as you like. */
async function learnScreen(g: GlimInstance): Promise<void> {
  let cur = -1;
  for (;;) {
    const list = learnableMoves(g);
    const known = (m: string) => g.moves.includes(m);
    const ready = (i: number) => !known(list[i].move) && list[i].level <= g.level;
    if (cur < 0) cur = Math.max(0, list.findIndex((_, i) => ready(i)));
    const b = page(`Learn moves: ${displayName(g)}   Lv ${g.level}`, 'Z: Learn   X: Back');
    const d = live(b);
    const i = await ui.menu({
      x: 8, y: 28, w: 160, rowH: 18, rows: 11, cursor: cur, parent: b,
      items: list.map((q, n) => ({ label: MOVES[q.move].name, right: known(q.move) ? 'Known' : q.level > g.level ? `Lv${q.level}` : '', disabled: !ready(n) })),
      onMove: (n) => {
        d.removeAll(true);
        const { move, level } = list[n];
        const m = MOVES[move];
        ui.panel(d, 176, 28, 296, 104, ready(n) ? 'select' : 'dark');
        moveRow(d, 182, 40, move);
        ui.para(d, 188, 60, m.description, 272);
        ui.text(d, 188, 90, m.accuracy ? `Accuracy ${m.accuracy}` : 'Never misses', UI.textDim);
        ui.text(d, 188, 110, known(move) ? 'Already known' : level > g.level ? `Can be learned at level ${level}` : 'Ready to learn', ready(n) ? UI.hpGood : UI.textDim);
        ui.panel(d, 176, 138, 296, 88);
        ui.text(d, 188, 148, 'Knows now', UI.accent);
        g.moves.forEach((q, k) => moveRow(d, 182, 163 + k * 14, q));
      },
    });
    b.destroy();
    if (i < 0) return;
    cur = i;
    await learnMove(g, list[i].move, true);
  }
}

const STAT_HELP: Record<StatKey, [string, string]> = {
  hp: ['HP', 'How much damage it can take before it faints.'],
  atk: ['Attack', 'Raises the damage of its physical moves.'],
  def: ['Defense', 'Lowers the damage it takes from physical moves.'],
  mag: ['Magic', 'Raises the damage of its magic moves.'],
  spi: ['Spirit', 'Lowers the damage it takes from magic moves.'],
  spe: ['Speed', 'The faster Glim acts first each turn.'],
};

/** Every stat with its meaning, next-level growth and talent. Returns the Glim shown last. */
export async function statsScreen(list: GlimInstance[], cur: number): Promise<number> {
  const b = page('Stats', list.length > 1 ? 'Left / Right: Other Glims   X: Back' : 'X: Back');
  const d = live(b);
  for (;;) {
    d.removeAll(true);
    const g = list[cur];
    const sp = speciesOf(g);
    const st = calcStats(g);
    ui.panel(d, 8, 26, 464, 68);
    portrait(d, 16, 28, g.species, g.alt);
    ui.text(d, 92, 36, displayName(g), UI.accent);
    ui.text(d, 92, 50, `Level ${g.level}`);
    sp.types.forEach((t, i) => ui.typeChip(d, 92 + i * 42, 64, t));
    ui.text(d, 200, 36, `Stamina ${maxStamina(g.level)}`, UI.stamina);
    ui.text(d, 270, 36, xpText(g), UI.textDim);
    ui.text(d, 200, 50, ABILITIES[sp.ability].name, UI.accent);
    ui.para(d, 200, 62, ABILITIES[sp.ability].description, 262);
    STAT_KEYS.forEach((k, i) => {
      const y = 100 + i * 24;
      const [name, help] = STAT_HELP[k];
      ui.rect(d, 8, y - 3, 464, 23, i % 2 ? UI.bg : UI.panel);
      if (k !== 'hp' && k !== 'spe') ui.categoryIcon(d, 16, y + 3, k === 'atk' || k === 'def' ? 'physical' : 'magic');
      ui.text(d, 36, y, name, UI.accent);
      ui.text(d, 36, y + 10, help, UI.textDim);
      ui.text(d, 330, y + 5, k === 'hp' ? `${g.hp}/${st.hp}` : String(st[k]), UI.text, 1);
      ui.bar(d, 338, y + 6, 54, 4, Math.min(1, st[k] / calcStat(120, 15, g.level, k)), UI.xp);
      ui.text(d, 464, y + 5, `Talent ${g.ivs[k]}/15`, g.ivs[k] >= 12 ? UI.hpGood : UI.textDim, 1);
    });
    ui.text(d, 464, 246, 'Talent: a bonus it was born with.', UI.textDim, 1);
    const a = await ui.key(list.length > 1 ? ['left', 'right', 'back', 'ok'] : ['back', 'ok']);
    if (a === 'back' || a === 'ok') {
      audio.sfx('cancel');
      b.destroy();
      return cur;
    }
    audio.sfx('blip');
    cur = (cur + (a === 'left' ? list.length - 1 : 1)) % list.length;
  }
}

// ── Bag ──────────────────────────────────────────────────────

// The bag opens at the pocket and item used last.
let pocket = 0;
let bagCursor = 0;

/** The bag, one pocket at a time. With `forGlim`, lists only what could be used on that Glim now. */
export async function bagScreen(forGlim?: GlimInstance): Promise<void> {
  const s = session.state;
  const fieldUse = (i: string) => !!ITEMS[i].usableInField || ITEMS[i].use?.kind === 'evolve';
  let cur = forGlim ? 0 : bagCursor;
  for (;;) {
    const ids = ITEM_LIST.map((i) => i.id).filter((i) => itemCount(s, i) > 0 && (forGlim ? fieldUse(i) : ITEMS[i].pocket === POCKETS[pocket].id));
    const b = page(forGlim ? `Use on ${displayName(forGlim)}` : 'Bag', forGlim ? undefined : 'Z: Select   Left/Right: Pocket   X: Back');
    ui.text(b, W - 12, 7, `${s.money} @`, RAMPS.gold[1], 1);
    const y = forGlim ? 28 : 52;
    if (!forGlim) ui.tabs(b, 8, 28, 464, POCKETS.map((p) => p.name), pocket);
    if (ids.length) ui.panel(b, 250, y, 222, 120);
    else ui.para(b, 20, y + 12, forGlim ? 'You have nothing to use on a Glim right now.' : POCKETS[pocket].empty, 420, UI.textDim);
    const d = live(b);
    const pick = await ui.menu({
      x: 8, y, w: 236, rowH: 18, rows: 10, cursor: cur, parent: b, frame: ids.length > 0, sideCloses: !forGlim,
      items: ids.map((i) => ({ label: ITEMS[i].name, right: ITEMS[i].pocket === 'key' ? '' : countText(itemCount(s, i)), icon: itemIcon(i) })),
      onMove: (i) => {
        d.removeAll(true);
        if (!ids[i]) return;
        cur = i;
        const it = ITEMS[ids[i]];
        const ic = itemIcon(it.id);
        ui.image(d, 262, y + 10, ic.key, ic.frame).setScale(2);
        ui.text(d, 304, y + 20, it.name, UI.accent);
        ui.para(d, 262, y + 50, it.description, 198);
        ui.text(d, 262, y + 102, fieldUse(it.id) ? 'Z: Use' : it.usableInBattle ? 'For use in battle' : it.pocket === 'key' ? 'Keepsake' : '', UI.textDim);
      },
    });
    b.destroy();
    if (!forGlim) bagCursor = cur;
    if (pick === SIDE_LEFT || pick === SIDE_RIGHT) {
      pocket = (pocket + (pick === SIDE_LEFT ? -1 : 1) + POCKETS.length) % POCKETS.length;
      cur = 0;
      continue;
    }
    if (pick < 0) return;
    const it = ITEMS[ids[pick]];
    if (!fieldUse(it.id)) {
      audio.sfx('deny');
      ui.toast(it.usableInBattle ? 'Save that for a battle.' : 'You hold it for a moment. Nice.');
      continue;
    }
    if (!s.party.length) {
      ui.toast('You have no Glims yet.');
      continue;
    }
    const g = forGlim ?? s.party[await pickGlim(`Use ${it.name} on...`)];
    if (g) await applyItem(it.id, g);
    if (forGlim) return;
  }
}

async function applyItem(id: string, g: GlimInstance): Promise<void> {
  const s = session.state;
  const use = ITEMS[id].use!;
  const max = maxHp(g);
  let done = '';
  if ((use.kind === 'heal' || use.kind === 'healFull') && g.hp > 0 && g.hp < max) {
    const n = Math.min(max - g.hp, use.kind === 'heal' ? use.amount : max);
    g.hp += n;
    done = `${displayName(g)} recovered ${n} HP.`;
  } else if (use.kind === 'revive' && g.hp <= 0) {
    g.hp = Math.max(1, Math.floor(max * use.fraction));
    done = `${displayName(g)} is back on its feet!`;
  } else if (use.kind === 'evolve') {
    const into = evolutionTarget(g, { area: MAPS[s.pos.map].area, time: isNight(s.clock) ? 'night' : 'day', item: id });
    if (into) {
      // Stopping the evolution keeps the item.
      if (await evolveInto(g, into)) removeItem(s, id);
      return;
    }
  }
  if (!done) {
    audio.sfx('deny');
    ui.toast('It would have no effect.');
    return;
  }
  removeItem(s, id);
  audio.sfx('heal');
  ui.toast(done);
}

// ── Evolution & moves ────────────────────────────────────────

/** Plays the evolution scene and applies it. Returns false if the player stopped it. */
export async function evolveInto(g: GlimInstance, into: string): Promise<boolean> {
  if (!(await evolveScreen(g, into))) return false;
  const learn = evolve(g, into, SPECIES);
  markBonded(session.state, g.species);
  for (const m of learn) await learnMove(g, m);
  return true;
}

export async function evolveScreen(g: GlimInstance, into: string): Promise<boolean> {
  const name = displayName(g);
  await ui.fade(1, 200);
  const b = ui.box(160);
  ui.rect(b, 0, 0, W, H, UI.bg);
  // Slow-turning light behind the Glim.
  const rays = ui.add.graphics().setPosition(240, 96);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rays.fillStyle(hex(i % 2 ? RAMPS.purple[1] : RAMPS.purple[0])).fillTriangle(0, 0, Math.cos(a) * 320, Math.sin(a) * 320, Math.cos(a + 0.52) * 320, Math.sin(a + 0.52) * 320);
  }
  b.add(rays);
  ui.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });
  const from = portrait(b, 176, 32, g.species, g.alt, false, 2);
  const to = ui.image(b, 176, 32, glimKey(ui, into, g.alt)).setScale(2).setVisible(false);
  await ui.fade(0, 200);
  audio.music('evolve');
  await ui.say([`Oh! ${name}'s memory is growing brighter...`]);
  ui.text(b, 240, 246, 'X: Stop the change', UI.textDim, 0.5);
  let stop = false;
  const sees = ui.key(['back']).then(() => (stop = true));
  let gap = 420;
  let on = false;
  for (let i = 0; i < 22 && !stop; i++) {
    on = !on;
    from.setTintFill(hex(UI.accent)).setVisible(!on);
    to.setTintFill(hex(UI.accent)).setVisible(on);
    audio.sfx('sparkle');
    await ui.wait(gap);
    gap = Math.max(60, gap * 0.86);
  }
  const ok = !stop;
  if (ok) {
    ui.dropKey();
    from.setVisible(false);
    to.clearTint().setVisible(true);
    ui.flash(UI.text, 700, 1);
    ui.burst(b, 240, 96, UI.accent);
    audio.fanfare('victory');
    idle(ui, to);
    await ui.wait(500);
    await ui.say([`${name} became ${SPECIES[into].name}!`]);
  } else {
    await sees;
    to.setVisible(false);
    from.clearTint().setVisible(true);
    await ui.say(`${name} settles down and stays just as it is.`);
  }
  await ui.fade(1, 200);
  b.destroy();
  await ui.fade(0, 1);
  return ok;
}

export async function learnMove(g: GlimInstance, id: string, chosen = false): Promise<void> {
  const m = MOVES[id];
  const name = displayName(g);
  if (tryLearn(g, id)) {
    audio.sfx('levelup');
    return ui.say(`${name} learned ${m.name}!`);
  }
  if (!chosen) await ui.say(`${name} wants to learn ${m.name}, but it already knows four moves.`);
  const b = page(`Replace which move with ${m.name}?`, 'Z: Replace   X: Keep the old moves');
  const d = live(b);
  const all = [...g.moves, id];
  const i = await ui.menu({
    x: 8, y: 28, w: 160, rowH: 18, parent: b, items: all.map((q, n) => ({ label: n === 4 ? `Skip ${MOVES[q].name}` : MOVES[q].name })),
    onMove: (n) => {
      d.removeAll(true);
      [id, all[n]].forEach((q, k) => {
        if (k && n === 4) return;
        const y = 28 + k * 96;
        ui.panel(d, 176, y, 296, 90, k ? 'dark' : 'select');
        ui.text(d, 188, y + 10, k ? 'Forget' : 'Learn', k ? UI.hpLow : UI.hpGood);
        moveRow(d, 182, y + 24, q);
        ui.para(d, 188, y + 42, MOVES[q].description, 272);
        ui.text(d, 188, y + 72, MOVES[q].accuracy ? `Accuracy ${MOVES[q].accuracy}` : 'Never misses', UI.textDim);
      });
    },
  });
  b.destroy();
  if (i < 0 || i === 4) return chosen ? undefined : ui.say(`${name} kept its old moves.`);
  const old = MOVES[g.moves[i]].name;
  g.moves[i] = id;
  audio.sfx('levelup');
  await ui.say(`${name} forgot ${old} and learned ${m.name}!`);
}

// ── Starter choice ───────────────────────────────────────────

export async function starterSelect(): Promise<string> {
  const blurb: Record<string, string> = {};
  for (const id of STARTERS) blurb[id] = SPECIES[id].journal;
  let cur = 0;
  const b = ui.box(150);
  ui.rect(b, 0, 0, W, H, UI.bg, 0.92);
  ui.text(b, 240, 14, 'Who will walk with you?', UI.accent, 0.5);
  const d = live(b);
  const draw = (asking = false) => {
    d.removeAll(true);
    STARTERS.forEach((id, i) => {
      const x = 90 + i * 150;
      const on = i === cur;
      const sp = SPECIES[id];
      ui.panel(d, x - 62, 32, 124, 116, on ? 'select' : 'dark');
      const img = ui.image(d, x - 32, 44, glimKey(ui, id, false));
      if (on) {
        idle(ui, img, 260);
        ui.tweens.add({ targets: img, y: 38, duration: 160, yoyo: true, ease: 'Quad.out' });
      } else img.setTint(0x8f8596);
      ui.text(d, x, 116, sp.name, on ? UI.accent : UI.textDim, 0.5);
      ui.typeChip(d, x - 19, 129, sp.types[0]);
    });
    if (asking) return;
    ui.text(d, 240, 256, 'Left / Right: Look   Z: Choose', UI.textDim, 0.5);
    const sp = SPECIES[STARTERS[cur]];
    ui.panel(d, 28, 154, 424, 94);
    ui.para(d, 42, 165, blurb[sp.id], 396);
    const ab = ABILITIES[sp.ability];
    ui.text(d, 42, 204, `${ab.name}:`, UI.accent);
    ui.para(d, 42, 216, ab.description, 396);
  };
  draw();
  for (;;) {
    const a = await ui.key(['left', 'right', 'ok']);
    if (a !== 'ok') {
      cur = (cur + (a === 'left' ? 2 : 1)) % 3;
      audio.sfx('blip');
      draw();
      continue;
    }
    audio.sfx('confirm');
    draw(true);
    if ((await ui.ask(`Choose ${SPECIES[STARTERS[cur]].name}, the ${TYPE_INFO[SPECIES[STARTERS[cur]].types[0]].name} Glim?`)) === 0) break;
    draw();
  }
  b.destroy();
  return STARTERS[cur];
}

// ── Journal ──────────────────────────────────────────────────

const AREA_ROW = 25;

export async function journalScreen(): Promise<void> {
  let tab = 0;
  for (;;) {
    const b = page('Journal');
    const j = session.state.journal;
    ui.text(b, W - 12, 7, `Seen ${j.seen.length}   Bonded ${j.bonded.length}`, UI.text, 1);
    tab = await ui.menu({ x: 8, y: 28, w: 140, rowH: 18, cursor: tab, parent: b, items: ['Glims', 'Areas', 'Echo reactions', 'Status effects', 'Type chart', 'Sneaking'].map((label) => ({ label })) });
    if (tab === 0) await glimPages();
    else if (tab === 1) await areaPages();
    else if (tab === 2) await infoScreen([REACTION_PAGE]);
    else if (tab === 3) await infoScreen([STATUS_PAGE]);
    else if (tab === 4) await infoScreen([TYPE_PAGE]);
    else if (tab === 5) await sneakPage();
    b.destroy();
    if (tab < 0) return;
  }
}

const BEHAVIOR: Record<SpeciesData['overworld']['behavior'], string> = {
  curious: 'Curious. It wanders over to have a look at you.',
  timid: 'Timid. It runs away if it sees or hears you.',
  aggressive: 'Fierce. It chases you if it sees or hears you.',
  sleepy: 'Sleepy. It naps a lot and is easy to surprise.',
  hidden: 'Sly. It hides in plain sight until you come close.',
};

/** How a Glim changes: said in full once the new form is met, and as a hint before that. */
function triggerText(t: EvolutionTrigger): { when: string; hint: string } {
  const more = 'It can still grow into something new';
  switch (t.kind) {
    case 'level': return { when: ` at level ${t.level}`, hint: `${more}.` };
    case 'time': return { when: ` at ${t.time === 'night' ? 'night' : 'daytime'}, from level ${t.minLevel}`, hint: `${more}, but only ${t.time === 'night' ? 'after dark' : 'by day'}.` };
    case 'friendship': return { when: ' once it trusts you', hint: `${more}, once it trusts you. Battle beside it often.` };
    default: return { when: '', hint: `${more}.` };
  }
}

/** What it grows from and into, naming only Glims the player has met. */
function evolutionText(s: SpeciesData): string {
  const seen = (id: string) => session.state.journal.seen.includes(id);
  const from = SPECIES_LIST.find((p) => p.evolutions.some((e) => e.into === s.id));
  const parts = from && seen(from.id) ? [`Grows from ${from.name}.`] : [];
  for (const e of s.evolutions) {
    const { when, hint } = triggerText(e.trigger);
    parts.push(seen(e.into) ? `Grows into ${SPECIES[e.into].name}${when}.` : hint);
  }
  return parts.join(' ');
}

async function glimPages(): Promise<void> {
  const j = session.state.journal;
  const list = [...SPECIES_LIST].sort((a, b) => a.num - b.num);
  const known = (s: SpeciesData) => (j.bonded.includes(s.id) ? 2 : j.seen.includes(s.id) ? 1 : 0);
  const b = page('Journal: Glims', 'X: Back');
  const d = live(b);
  await ui.menu({
    x: 8, y: 28, w: 154, rows: 14, parent: b, allowDisabled: true,
    items: list.map((s) => ({ label: `${String(s.num).padStart(2, '0')} ${known(s) ? s.name : '???'}`, right: known(s) === 2 ? '*' : '', disabled: !known(s) })),
    onMove: (i) => {
      d.removeAll(true);
      const s = list[i];
      const k = known(s);
      ui.panel(d, 168, 28, 304, 224, 'paper');
      const ink = UI.textDark;
      ui.rect(d, 180, 40, 132, 132, k ? RAMPS.brown[4] : RAMPS.brown[3]);
      const img = ui.image(d, 182, 42, glimKey(ui, s.id, false)).setScale(2);
      if (k) idle(ui, img);
      else img.setTintFill(hex(RAMPS.brown[2]));
      ui.text(d, 322, 42, k ? s.name : 'Not yet seen', ink);
      if (k) s.types.forEach((t, n) => ui.typeChip(d, 322 + n * 42, 56, t));
      if (!k) return void ui.para(d, 182, 184, 'A blank page, waiting for a memory.', 278, ink);
      let y = ui.para(d, 322, 76, s.habitat, 140, ink).getBounds().bottom + 6;
      const places = placesOf(s.id);
      const crowded = places.length > 2;
      const lines = crowded ? groupedPlaces(places).map((g) => [g.names, g.brief]) : places.map((p) => [p.name, p.when]);
      for (const [where, when] of lines) {
        y = ui.para(d, 322, y, where, 140, RAMPS.red[1]).getBounds().bottom;
        y = ui.para(d, 322, y, when, 140, ink).getBounds().bottom + (crowded ? 2 : 5);
      }
      const story = ui.para(d, 182, 177, k === 2 ? s.journal : 'Bond with this Glim to learn its story.', 278, ink).getBounds().bottom;
      // A story of four lines pushes the rest down.
      const below = Math.max(212, Math.ceil(story) + 1);
      ui.para(d, 182, below, BEHAVIOR[s.overworld.behavior], 278, RAMPS.brown[1]);
      ui.para(d, 182, below + 13, evolutionText(s), 278, RAMPS.brown[1]);
    },
  });
  b.destroy();
}

/** The last card of the story: which ending it was, and who came along. */
export async function endCard(id: EndingId): Promise<void> {
  const s = session.state;
  const b = ui.box(1050).setAlpha(0);
  ui.image(b, 0, 0, 'bg/title_lit');
  const { title, sub } = ENDINGS[id];
  const t = ui.text(b, 0, 22, title, UI.accent).setScale(2);
  t.x = Math.round(W / 2 - t.width / 2);
  ui.text(b, W / 2, 46, sub, UI.text, 0.5);
  ui.rect(b, 0, 148, W, 76, UI.bg, 0.8);
  const step = 76;
  s.party.forEach((g, i) => {
    const x = Math.round(W / 2 + (i - (s.party.length - 1) / 2) * step);
    idle(ui, ui.image(b, x - 32, 142, glimKey(ui, g.species, g.alt)), 420 + i * 40);
    ui.text(b, x, 210, displayName(g), UI.text, 0.5);
  });
  ui.text(b, W / 2, 234, `${s.player.name}, Lamplighter. Thank you for playing.`, UI.text, 0.5);
  audio.fanfare('chapter');
  await new Promise<void>((done) => ui.tweens.add({ targets: b, alpha: 1, duration: 900, onComplete: () => done() }));
  await ui.wait(1200);
  await ui.key(['ok', 'back']);
  await new Promise<void>((done) => ui.tweens.add({ targets: b, alpha: 0, duration: 500, onComplete: () => done() }));
  b.destroy();
}

/** The wild Glims of each area, how many are bonded, and the gift for a full page. */
async function areaPages(): Promise<void> {
  const s = session.state;
  const b = page('Journal: Areas', 'X: Back');
  const d = live(b);
  const cells = AREA_LIST.map((a) => areaProgress(s, a));
  await ui.menu({
    x: 8, y: 28, w: 154, rowH: 18, rows: 11, parent: b, staysOpen: true,
    items: AREA_LIST.map((a, i) => ({ label: areaName(a.map), right: `${cells[i].bonded}/${cells[i].total}` })),
    onMove: (i) => {
      d.removeAll(true);
      const a = AREA_LIST[i];
      const map = MAPS[a.map];
      ui.panel(d, 168, 28, 304, 224, 'paper');
      ui.text(d, 182, 40, map.name, UI.textDark);
      ui.text(d, 458, 40, `Bonded ${cells[i].bonded} of ${cells[i].total}`, UI.textDark, 1);
      glimsOf(map).forEach((id, n) => {
        const y = 56 + n * AREA_ROW;
        const seen = s.journal.seen.includes(id);
        const size = SPECIES[id].overworld.size;
        ui.rect(d, 180, y, 280, AREA_ROW - 2, RAMPS.brown[4]);
        const img = ui.image(d, 193 - size / 2, y + AREA_ROW - 3 - size, glimKey(ui, id, false, true));
        if (!seen) img.setTintFill(hex(RAMPS.brown[2]));
        ui.text(d, 208, y + 6, seen ? SPECIES[id].name : '???', UI.textDark);
        ui.text(d, 263, y + 6, timesText(glimTimes(map.spawns!, id)!), RAMPS.brown[1]);
        if (s.journal.bonded.includes(id)) ui.text(d, 452, y + 6, '*', RAMPS.red[1], 0.5);
      });
      const gift = `${a.reward.n} x ${ITEMS[a.reward.item].name}`;
      ui.text(d, 182, 236, cells[i].rewarded ? `Page complete! Orlo sent you ${gift}.` : `Bond with them all for a gift: ${gift}.`, UI.textDark);
    },
  });
  b.destroy();
}

async function sneakPage(): Promise<void> {
  const b = page('Sneaking', 'X: Back');
  const run = settings.run ? 'Hold X or Shift to walk (Always run is on).' : 'Walking is the default. Just do not hold X or Shift.';
  const rows: Array<[string, string]> = [
    ['1. Walk', `Walking is silent. Running is heard from any side. ${run}`],
    ['2. Get behind it', 'A Glim only sees ahead of itself. Watch which way it faces and circle around, out of its view.'],
    ['3. Bump into its back', 'Your whole side gets double Speed on the first turn. A sleeping Glim can be surprised from any side.'],
    ['Watch your own back', 'If a Glim that is chasing you catches you from behind, its side gets the Speed instead. Turn to face it!'],
    ['If it sees you', 'A "!" means it noticed. Timid Glims flee, aggressive ones chase, curious ones wander over.'],
  ];
  rows.forEach(([t, s], i) => {
    const y = 32 + i * 43;
    ui.panel(b, 8, y, 464, 40);
    ui.text(b, 20, y + 9, t, UI.accent);
    ui.para(b, 160, y + 9, s, 300);
  });
  await ui.key();
  b.destroy();
}

// ── Quests ───────────────────────────────────────────────────

export async function questScreen(): Promise<void> {
  const q = session.state.quests;
  const list = QUEST_LIST.filter((x) => q[x.id]).sort((a, b) => Number(q[a.id].done) - Number(q[b.id].done));
  const b = page('Quests', list.some((x) => !q[x.id].done) ? 'Z: Follow   X: Back' : 'X: Back');
  if (!list.length) {
    ui.text(b, 20, 40, 'No quests yet.');
    await ui.key();
    return b.destroy();
  }
  const d = live(b);
  const right = (x: QuestData) => (q[x.id].done ? 'Done' : currentQuest(session.state)?.quest === x ? '*' : '');
  let cur = 0;
  const pick = () => ui.menu({
    x: 8, y: 28, w: 170, rowH: 18, rows: 11, cursor: cur, parent: b, items: list.map((x) => ({ label: x.name, right: right(x), disabled: q[x.id].done })),
    onMove: (i) => {
      d.removeAll(true);
      const x = QUESTS[list[i].id];
      const st = q[x.id];
      ui.panel(d, 184, 28, 288, 150);
      ui.text(d, 198, 40, x.name, UI.accent);
      ui.text(d, 460, 40, x.kind === 'main' ? 'Main story' : 'Side quest', UI.textDim, 1);
      ui.text(d, 198, 54, x.area, UI.textDim);
      let y = 74;
      const line = (t: string, done: boolean) => {
        const p = ui.para(d, 212, y, t, 246, done ? UI.textDim : UI.text);
        ui.rect(d, 200, y + 2, 5, 5, done ? UI.hpGood : UI.accent);
        y += p.height + 8;
      };
      for (let n = 0; n < x.stages.length && (st.done || n <= st.stage); n++) line(x.stages[n], st.done || n < st.stage);
      if (st.done) line(x.doneText, true);
      else ui.para(d, 184, 188, right(x) ? '* You are following this quest. Its next step shows in the menu and when you arrive somewhere new.' : 'Press Z to follow this quest.', 288, UI.textDim);
    },
  });
  while ((cur = await pick()) >= 0) session.state.pinned = list[cur].id;
  b.destroy();
}

// ── Travel map ───────────────────────────────────────────────

const MAP_AT = { x: 8, y: 27, w: 304, h: 226 };
const MARK = { lit: 0, dark: 1, wild: 2, quest: 3 };

/** The travel map. Returns the town to travel to, or null. */
export async function mapScreen(): Promise<string | null> {
  const s = session.state;
  const found = PLACE_LIST.filter((p) => isFound(s, p.map));
  const here = placeOf(s.pos.map);
  const goal = questPlace(s);
  const indoors = !!MAPS[s.pos.map].indoor;
  const b = page('Map', 'Arrows: Look around   Z: Travel   X: Back');
  ui.rect(b, MAP_AT.x - 1, MAP_AT.y - 1, MAP_AT.w + 2, MAP_AT.h + 2, UI.accent);
  ui.image(b, MAP_AT.x, MAP_AT.y, 'ui/map').setOrigin(0);
  const at = (x: number, y: number) => [MAP_AT.x + x, MAP_AT.y + y] as const;
  for (const p of PLACE_LIST) {
    const [x, y] = at(p.x, p.y);
    if (!found.includes(p)) ui.image(b, x, y, 'ui/mapclouds').setOrigin(0.5);
    else {
      ui.image(b, x, y, 'ui/mapmarks', !p.lamp ? MARK.wild : isLit(s, p.map) ? MARK.lit : MARK.dark).setOrigin(0.5);
      const name = MAPS[p.map].name.replace(/^The /, '');
      const w = ui.measure(name);
      ui.rect(b, x - Math.ceil(w / 2) - 3, y + 10, w + 6, 11, UI.bg, 0.75);
      ui.text(b, x, y + 12, name, UI.text, 0.5);
    }
    if (p.map === goal) {
      const star = ui.image(b, x + 14, y - 10, 'ui/mapmarks', MARK.quest).setOrigin(0.5);
      ui.tweens.add({ targets: star, y: y - 13, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    if (p === here) ui.image(b, x - 15, y - 6, `chars/player${s.player.look}`).setOrigin(0.5);
  }
  const d = live(b);
  let cur = here && found.includes(here) ? here : found[0];
  for (;;) {
    d.removeAll(true);
    const [x, y] = at(cur.x, cur.y);
    for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      ui.rect(d, x + cx * 11 - (cx > 0 ? 4 : 0), y + cy * 10, 5, 1, UI.accent);
      ui.rect(d, x + cx * 11, y + cy * 10 - (cy > 0 ? 4 : 0), 1, 5, UI.accent);
    }
    const block = travelBlock(s, cur.map, indoors);
    ui.panel(d, 318, 26, 154, 228);
    let ty = 38;
    const add = (t: string, color: string = UI.text, gap = 8) => { ty += ui.para(d, 330, ty, t, 132, color).height + gap; };
    add(MAPS[cur.map].name, UI.accent, 3);
    add(`${cur.kind === 'town' ? 'Town' : 'Wild area'}${cur === here ? ', you are here' : ''}`, UI.textDim);
    add(cur.about);
    const area = AREA_LIST.find((a) => a.map === cur.map);
    if (area) {
      const { bonded, total } = areaProgress(s, area);
      add(`Glims bonded: ${bonded}/${total}`, UI.textDim);
    }
    if (cur.map === goal) add(`Quest: ${currentQuest(s)!.objective}`, RAMPS.red[4]);
    if (block === 'no_lamp') add('No Waylamp here. You can only walk in.', UI.textDim);
    else if (block === 'dark') add('The Waylamp here is dark. Touch it to light it.', UI.textDim);
    else if (block === 'indoors') add('Step outside to travel.', UI.textDim);
    else add('The Waylamp is lit. Press Z to travel.', RAMPS.green[4]);
    const k = await ui.key(['up', 'down', 'left', 'right', 'ok', 'back'], true);
    if (k === 'back') break;
    if (k !== 'ok') {
      const next = nextPlace(cur, k as 'up' | 'down' | 'left' | 'right', found);
      if (next !== cur) audio.sfx('blip');
      cur = next;
    } else if (block) audio.sfx('deny');
    else if ((await ui.ask(`Travel to ${MAPS[cur.map].name}?`)) === 0) {
      b.destroy();
      return cur.map;
    }
  }
  audio.sfx('cancel');
  b.destroy();
  return null;
}

// ── Saves ────────────────────────────────────────────────────

const time = (s = 0) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;

/** Three save cards. Returns the slot (1-3) or 0. */
async function pickSlot(title: string, cursor: number, allowEmpty: boolean): Promise<number> {
  const b = page(title);
  const infos = Array.from({ length: SLOT_COUNT }, (_, i) => session.saves.info(i + 1, areaName));
  const card = live(b);
  let shown = cursor;
  const draw = (cur: number) => {
    shown = cur;
    card.removeAll(true);
    infos.forEach((s, i) => {
      const y = 32 + i * 74;
      const on = i === cur;
      ui.panel(card, 40, y, 400, 68, on ? 'select' : 'dark');
      ui.text(card, 56, y + 12, `Slot ${i + 1}`, on ? UI.accent : UI.textDim);
      if (s.empty) return void ui.text(card, 170, y + 30, 'Empty', UI.textDim);
      if (s.corrupt) return void ui.text(card, 170, y + 30, 'This save is damaged and cannot be read.', UI.hpLow);
      if (s.lead) ui.image(card, 96, y + 2, glimKey(ui, s.lead, false));
      ui.text(card, 176, y + 14, s.name!, UI.text);
      ui.text(card, 176, y + 28, s.area!, UI.text);
      ui.text(card, 176, y + 42, `Time ${time(s.playTime)}   Glims ${s.partyCount}`, UI.textDim);
      ui.text(card, 424, y + 14, new Date(s.savedAt!).toLocaleDateString('en-GB'), UI.textDim, 1);
    });
  };
  draw(cursor);
  for (;;) {
    const a = await ui.key(['up', 'down', 'ok', 'back']);
    if (a === 'back') {
      audio.sfx('cancel');
      b.destroy();
      return 0;
    }
    if (a === 'ok') {
      if (infos[shown].empty && !allowEmpty) {
        audio.sfx('deny');
        continue;
      }
      audio.sfx('confirm');
      b.destroy();
      return shown + 1;
    }
    audio.sfx('blip');
    draw((shown + (a === 'up' ? SLOT_COUNT - 1 : 1)) % SLOT_COUNT);
  }
}

async function saveScreen(): Promise<boolean> {
  if (!session.state.party.length) {
    await ui.say('Meet Keeper Orlo first. Then there will be something worth remembering.');
    return false;
  }
  const slot = await pickSlot('Save your journey', session.slot - 1, true);
  if (!slot) return false;
  const info = session.saves.info(slot);
  if (!info.empty && slot !== session.slot && (await ui.ask(`Slot ${slot} holds another journey. Overwrite it?`, ['Overwrite', 'Cancel'])) !== 0) return false;
  session.slot = slot;
  const ok = save();
  if (ok) {
    audio.sfx('save');
    ui.toast('Journey saved.');
    await remindBackup();
  } else await ui.say('The browser would not store the save. Use Save files on the title screen to export a copy.');
  return ok;
}

/** After enough play since the last copy, offers to export the current journey. */
export async function remindBackup(): Promise<void> {
  const s = session.state;
  if (!backupDue(s)) return;
  const text = 'Saves live only in this browser, and clearing its data deletes them. Keep a copy as a file? Save files on the title screen can load it again.';
  const pick = await ui.ask(text, ['Export a copy', 'Later']);
  s.backupAt = s.playTime;
  save();
  if (pick === 0) exportSlot(session.slot);
}

function exportSlot(slot: number): void {
  const url = URL.createObjectURL(new Blob([session.saves.exportText(slot)!], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `glimwake-slot${slot}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  ui.toast('Save file exported.');
}

/** First empty slot, or let the player choose one to replace. */
export async function newGameSlot(): Promise<number> {
  for (let i = 1; i <= SLOT_COUNT; i++) if (session.saves.info(i).empty) return i;
  const slot = await pickSlot('Every slot is full. Start over in which one?', 0, true);
  if (!slot) return 0;
  return (await ui.ask(`Replace the journey in slot ${slot}? It cannot be brought back.`, ['Replace', 'Cancel'])) === 0 ? slot : 0;
}

/** Load / export / import / delete. Returns a slot to load, or 0. */
export async function saveFiles(): Promise<number> {
  let cur = 0;
  for (;;) {
    const slot = await pickSlot('Save files', cur, true);
    if (!slot) return 0;
    cur = slot - 1;
    const info = session.saves.info(slot);
    const has = !info.empty && !info.corrupt;
    const act = await ui.menu({ x: 180, y: 90, w: 130, title: `Slot ${slot}`, items: [{ label: 'Load', disabled: !has }, { label: 'Export to file', disabled: info.empty }, { label: 'Import from file' }, { label: 'Delete', disabled: info.empty }, { label: 'Back' }] });
    if (act === 0) return slot;
    if (act === 1) exportSlot(slot);
    else if (act === 2) {
      const text = await openFile();
      if (text === null) continue;
      if (!info.empty && (await ui.ask(`Replace the journey in slot ${slot}?`, ['Replace', 'Cancel'])) !== 0) continue;
      try {
        session.saves.importText(slot, text);
        audio.sfx('save');
        ui.toast('Save file imported.');
      } catch (e) {
        await ui.say(e instanceof SaveError ? e.message : 'The browser could not store that save.');
      }
    } else if (act === 3 && (await ui.ask(`Delete slot ${slot}? It cannot be brought back.`, ['Delete', 'Cancel'])) === 0) session.saves.delete(slot);
  }
}

function openFile(): Promise<string | null> {
  return new Promise((res) => {
    const f = document.createElement('input');
    f.type = 'file';
    f.accept = '.json,application/json';
    f.onchange = () => (f.files?.[0] ? f.files[0].text().then(res, () => res('')) : res(null));
    f.oncancel = () => res(null);
    f.click();
  });
}

// ── Options ──────────────────────────────────────────────────

const DIFFS: Difficulty[] = ['story', 'normal', 'hard'];
export const DIFF_TEXT: Record<Difficulty, string> = {
  story: 'Story: foes hit softer, bonding is easier, endless Tin Lanterns, no level cap.',
  normal: 'Normal: the intended journey. Endless Tin Lanterns, a level cap per chapter.',
  hard: 'Hard: foes hit harder, bonding is tougher, lanterns run out, lower level cap.',
};

/** One line of the Options page: something to change, or something to open. */
interface OptionRow {
  label: string;
  help: () => string;
  value?: () => string;
  change?: (n: number) => void;
  open?: () => Promise<void>;
}

const OFF_ON = ['Off', 'On'];
const MAX_VOLUME = 10;

function volumeRow(label: string, key: 'music' | 'sfx', help: string): OptionRow {
  return {
    label, help: () => help, value: () => `${settings[key]}`,
    change: (n) => { settings[key] = Math.max(0, Math.min(MAX_VOLUME, settings[key] + n)); },
  };
}

function choiceRow<K extends keyof Settings>(label: string, key: K, names: string[], help: () => string): OptionRow {
  return {
    label, help, value: () => names[settings[key]],
    change: (n) => { settings[key] = ((settings[key] + n + names.length) % names.length) as Settings[K]; },
  };
}

function optionRows(inGame: boolean): OptionRow[] {
  const s = session.state;
  const rows: OptionRow[] = [
    volumeRow('Music volume', 'music', '0 turns the music off.'),
    volumeRow('Sound volume', 'sfx', '0 turns the sounds off.'),
    choiceRow('Text speed', 'text', ['Slow', 'Normal', 'Instant'], () => 'How fast dialogue appears.'),
    choiceRow('Battle speed', 'battle', ['Normal', 'Fast'], () => 'Fast shortens battle animations and messages.'),
    choiceRow('Always run', 'run', OFF_ON, () => (settings.run ? 'You run by default. Hold X or Shift to walk quietly.' : 'You walk by default. Hold X or Shift to run.')),
    choiceRow('Clock on the map', 'clock', OFF_ON, () => 'The main menu always shows the time.'),
    choiceRow('Glim walks with you', 'follow', OFF_ON, () => 'Your first healthy Glim follows you. Turn to it and press Z.'),
    choiceRow('Screen shake', 'shake', OFF_ON, () => 'Shakes the screen on hits and rumbles.'),
  ];
  if (canFullscreen()) {
    rows.push({
      label: 'Fullscreen', help: () => (isFullscreen() ? 'Turn it off here, or hold Esc.' : 'Fills the whole screen.'), value: () => OFF_ON[Number(isFullscreen())],
      change: () => void toggleFullscreen().then((ok) => ok || ui.toast('The browser did not allow it. Try F11.')),
    });
  }
  if (inGame) {
    rows.push({
      label: 'Difficulty', help: () => DIFF_TEXT[s.difficulty], value: () => s.difficulty[0].toUpperCase() + s.difficulty.slice(1),
      change: (n) => { s.difficulty = DIFFS[(DIFFS.indexOf(s.difficulty) + n + DIFFS.length) % DIFFS.length]; },
    });
  }
  rows.push(
    { label: 'Controls', help: () => 'See what every key does.', open: controlsPage },
    {
      label: 'Reset to defaults', help: () => (inGame ? 'Volume, speeds and switches. Difficulty stays as it is.' : 'Volume, speeds and switches.'),
      open: async () => {
        if ((await ui.ask('Put the options back to their defaults?', ['Reset', 'Cancel'], undefined, 1)) !== 0) return;
        resetSettings();
        audio.volumes();
        saveSettings();
        ui.toast('Options are back to their defaults.');
      },
    },
  );
  return rows;
}

export async function optionsScreen(inGame: boolean): Promise<void> {
  const b = page('Options', 'Left / Right: Change   Z: Select   X: Back');
  const d = live(b);
  const rows = optionRows(inGame);
  const items: MenuItem[] = rows.map((r) => ({ label: r.label }));
  const refresh = () => rows.forEach((r, i) => { items[i].right = r.value ? `< ${r.value()} >` : undefined; });
  const change = (i: number, n: number) => {
    const row = rows[i];
    if (!row.change) return false;
    row.change(n);
    refresh();
    audio.volumes();
    saveSettings();
    return true;
  };
  let redraw = () => {};
  // Fullscreen switches a moment after the key press, and the browser can end it too.
  const onFullscreen = () => {
    refresh();
    redraw();
  };
  document.addEventListener('fullscreenchange', onFullscreen);
  let cur = 0;
  while (cur >= 0) {
    refresh();
    const i = await ui.menu({
      x: 90, y: 30, w: 300, rowH: 16, cursor: cur, parent: b, items, onSide: change, onOpen: (r) => { redraw = r; },
      onMove: (n) => {
        d.removeAll(true);
        ui.text(d, 240, 240, rows[n].help(), UI.textDim, 0.5);
      },
    });
    if (i >= 0 && !change(i, 1)) await rows[i].open?.();
    cur = i;
  }
  document.removeEventListener('fullscreenchange', onFullscreen);
  b.destroy();
}

async function controlsPage(): Promise<void> {
  const b = page('Controls', 'X: Back');
  const groups: Array<[string, Array<[string, string]>]> = [
    ['Walking around', [
      ['Move', 'Arrow keys, or W A S D'],
      ['Talk, look, pick up', 'Z or Space'],
      [settings.run ? 'Walk quietly' : 'Run', 'Hold X or Shift'],
      ['Open the menu', 'Enter, M or Esc'],
    ]],
    ['Menus, dialogue and battles', [
      ['Choose, or read on', 'Z, Space or Enter'],
      ['Go back', 'X, Esc or Backspace'],
      ['Change a page or a value', 'Left / Right'],
      ['Main menu shortcuts', 'The number beside an entry'],
      ['Types and effects in battle', 'I'],
    ]],
  ];
  let y = 34;
  for (const [title, keys] of groups) {
    const h = 30 + keys.length * 17;
    ui.panel(b, 60, y, 360, h);
    ui.text(b, 74, y + 10, title, UI.accent);
    keys.forEach(([what, how], i) => {
      ui.text(b, 74, y + 28 + i * 17, what);
      ui.text(b, 240, y + 28 + i * 17, how, UI.textDim);
    });
    y += h + 8;
  }
  await ui.key();
  b.destroy();
}
