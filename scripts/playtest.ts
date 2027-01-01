// Plays the whole vertical slice in a real browser with real key presses.
// Usage: npm run dev (in another terminal), then: npm run playtest [screenshot folder] [part]
// Part 1: village and trail. 2: the rest of the chapter. 3: shop, Vault, ambushes, save files.
// 4: Milestone 3, from a finished Milestone 2 save in tests/fixtures.
// 5: the road to Cindermouth and its houses, from the same kind of save.
// 6: Cindermouth at night, from the same save.
// 7: the Cinder Depths by day, up to the foundry. 9: the rest of it, finishing both quests.
// 10: Act 2 up to Tamsin. 11: Warden Brannoc, the end of the chapter and Hollowstag. 8: the Depths at night, a bond and the coal.
// 12: the ferry and the Drowned Market by day. 13: the Market at night, its secrets and a Silver Lantern.
// 14: the Sunken Streets by day, with the haggling quest. 15: low tide, the ledger, and dawn on the wrong side.
// 16: night in the shallows and on the wreck, a bond with Riggle, and Riggle in Wickham.
// 17: the travel map, lighting a Waylamp, and travelling between towns.
// 18: Act 3 from the ferry to the scarf. 19: Warden Ysolde, the end of the chapter and what people say after.
// 20: rebattles from the menu: a win, a loss, giving up, and nothing changed afterwards.
// 21: the level cap in menus and battle, on every difficulty, and raised by Warden Ysolde.
// 22: the list of Glims to swap, in battle and in the menu, and to use an item on.
// 23: how the last forms of Milestone 4 arrive, and evolving at the level cap. 24: how they look.
// 25: every journal page fits on its paper.
// 26: the sky-lift and Galehook by day. 27: Galehook at night, and the lift back down.
// 28: up the Galehook Cliffs and the Kite Race. 29: gusts and trainers there. 30: the islands, the summit and the feathers.
// 31: Act 4 from Linnet to Tamsin at the summit. 32: Warden Kestra, the end of the chapter and what people say after.
// 33: over the pass and through Palefrost by day. 34: Palefrost at night, its houses and Hot Cocoa.
// 35: past the ropes and over the frozen lake. 36: the two quests of Palefrost. 37: the trainers south of the lake.
// 38: the Snowfields at every time of day, their new Glims and the travel map.
// 39: the trainers north of the lake, the camp and their rebattles.
// 40: the humming door and two of the echo-rooms. 41: the skaters, the last door and what Runa says after.
// 42: Act 5 from the pass to Warden Edda. 43: the Hush, Rowan and the last echo. 44: Edda's battle and what people say after.
// 45: number keys and the status page. 46: the battle info pages. 47: Brannoc and Edda ask for two Glims.
// 48: the Glim that walks behind the player. 49 to 52: the Vigil.
// 53: the story leads into the Vigil and out again, up to the ferry ticket. 54: the same with an older save. 55 and 56: the later nights and the Long Watch.
// 57: Act 6 from the empty Lamp House over the frozen sea to the lighthouse door. 58: the trainers of the Sea Road and their rebattles.
// 59: the marker lamps, the finds, the camp, and dawn on the island. 60: the Sea Road at every time of day and on the travel map.
// 61: Tamsin sings the lighthouse door open, and the Summer Kitchen. 62: the mirrors of the Long Winter.
// 63: the lamps of the Last Night, and Rowan on the stairs.
// 64: Tamsin comes up, and Rowan is lost against once. 65: Rowan is won against, and what comes after.
// 66: the hatch, Orlo's story, and a lost battle. 67: the last battle is won.
// 68: Phaross falls early, another Glim stands in for it, and it comes back.
// 69: the light is lit fully, with a reload halfway. 70: people choose. 71: the echo at the crown and the changed world.
// 72: Phaross is asked to come along. 73: the Low Well and Mournwell. 74: Tamsin's last battle and the grown wild Glims. Default: all.
// Parts 1 and 4 to 74 need nothing from each other, so they can run side by side in separate folders:
// npm run playtest:all does that. GLIMWAKE_SPEED=3 runs the game's clock three times as fast.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Driver, PART_COUNT, URL_ } from './driver';
import { Bot } from './bot';
import { lampFlag } from '../src/data/places';
import { SPECIES_LIST } from '../src/data/species';
import { LAST_LAMPS, RUG_START, RUG_WAY, winterSun } from '../src/data/maps/lighthouse';

const dir = process.argv[2] ?? 'playtest-shots';
const part = process.argv[3] ?? 'all';
mkdirSync(dir, { recursive: true });
const d = await Driver.open(dir);
const b = new Bot(d);
const t0 = Date.now();
// A browser call has no time limit of its own, so a stuck run would otherwise never end.
const LIMIT_MIN = part === 'all' ? 60 : 15;
setTimeout(() => {
  console.log(`FAILED: still running after ${LIMIT_MIN} minutes`);
  void d.browser.close().finally(() => process.exit(1));
  setTimeout(() => process.exit(1), 5000);
}, LIMIT_MIN * 60000).unref();
const log = async (m: string) => {
  const s = await b.st();
  console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s] ${m} | ${s.map} ${s.x},${s.y} | battles ${b.battles} | ${s.party} | ${s.money}@`);
};
let evo = false;
const flag = (f: string) => d.eval<boolean>(`!!glimwake.session.state.flags['${f}']`);
const check = (ok: boolean, m: string) => {
  if (!ok) throw new Error(`Check failed: ${m}`);
};
interface W { species: string; x: number; y: number; mode: string; pair: boolean }
const wilds = () => d.eval<W[]>(`glimwake.game.scene.getScene('World').wild.list.map(g => ({ species: g.species, x: g.x, y: g.y, mode: g.mode, pair: !!g.partner }))`);

/** Follows the nearest matching wild Glim until a battle happens. */
async function hunt(match: (w: W) => boolean, run = false, tries = 40): Promise<boolean> {
  const before = b.battles;
  for (let i = 0; i < tries && b.battles === before; i++) {
    await b.settle();
    if (b.battles !== before) break;
    const s = await b.st();
    const list = (await wilds()).filter(match).sort((p, q) => Math.abs(p.x - s.x) + Math.abs(p.y - s.y) - Math.abs(q.x - s.x) - Math.abs(q.y - s.y));
    if (!list.length) {
      await d.wait(400);
      continue;
    }
    const w = list[0];
    try {
      if (Math.abs(w.x - s.x) + Math.abs(w.y - s.y) > 1) await b.goTo(w.x, w.y, { near: true, run, bump: true });
      else {
        const k = s.x < w.x ? 'ArrowRight' : s.x > w.x ? 'ArrowLeft' : s.y < w.y ? 'ArrowDown' : 'ArrowUp';
        await d.hold(k, 260);
      }
    } catch (e) {
      if (!/No path/.test(String(e))) throw e;
      await d.wait(300);
    }
  }
  if (evo) {
    while ((await b.st()).battle && !(await d.eval<boolean>(`!!glimwake.game.scene.getScene('Battle').engine.result`))) await b.battleStep(await b.st());
    for (let i = 0; i < 5; i++) {
      await d.wait(700);
      await d.shot(`evo${i}`);
      await d.press('z', 100);
    }
  }
  await b.settle();
  return b.battles > before;
}
const level = () => d.eval<number>(`Math.max(...glimwake.session.state.party.map(g => g.level))`);
const heal = async () => {
  await b.use(19, 28);
  await b.settle();
};

/** After a blackout you wake in the Lamp House; walk back to the trail like a player would. */
const backToTrail = async () => {
  if ((await b.st()).map !== 'lamp_house') return;
  console.log('Lost a battle: walking back to the trail');
  await b.goTo(6, 9);
  await b.settle();
  await b.goTo(8, 0, { run: true });
  await b.settle();
};

/** Saves through the menu and returns the stored text. */
async function saveNow(): Promise<string> {
  await b.settle();
  await d.press('m', 400);
  for (let i = 0; i < 6; i++) await d.press('ArrowDown', 60);
  await d.press('z', 400);
  await d.shot('s_save');
  await d.press('z', 700);
  await b.settle();
  return d.eval<string>(`localStorage.getItem('glimwake.save.' + glimwake.session.slot)`);
}

async function partOne(): Promise<void> {
  await d.until(`window.glimwake?.game?.scene?.isActive('Title')`, 20000);
  await d.wait(900);
  await d.shot('01_title');
  await d.press('z', 400);
  await d.press('z', 500);
  await d.shot('02_look');
  await d.press('ArrowRight', 200);
  await d.press('z', 400);
  await d.page.keyboard.type('Wren');
  await d.press('Enter', 500);
  await d.shot('03_difficulty');
  await d.press('z', 800);
  await d.until(`glimwake.game.scene.isActive('World')`, 20000, () => d.press('z', 200));
  await b.settle();
  await log('Woke up at home');
  await b.goTo(4, 7);
  await b.settle();
  await b.goTo(19, 6, { run: true });
  await b.settle();
  check((await b.st()).map === 'lamp_house', 'entered the Lamp House');
  await b.use(9, 3);
  // Two text boxes, then the choice. STARTER=0, 1 or 2 picks a different Glim.
  await d.wait(6000);
  await d.press('z', 6000);
  await d.press('z', 900);
  for (let i = 0; i < Number(process.env.STARTER ?? 0); i++) await d.press('ArrowRight', 300);
  await d.shot('04_starter');
  await d.press('z', 500);
  await d.shot('04_starter_ask');
  b.shots = { command: '05_command', fight: '06_moves' };
  await b.settle();
  check(await flag('got_starter'), 'got a starter');
  await log('Starter chosen, Tamsin met');
  await b.goTo(6, 9);
  await b.settle();
  await b.goTo(14, 9, { run: true });
  await d.shot('07_wickham');

  // Every resident talks.
  for (const [n, x, y] of await d.eval<[string, number, number][]>(`[...glimwake.game.scene.getScene('World').npcs.values()].filter(n => n.visible !== false).map(n => [n.id ?? n.def?.id, n.x, n.y])`)) {
    try {
      await b.use(x, y);
      const talked = (await b.st()).captured;
      if (talked) await d.wait(700);
      if (n === 'nell') await d.shot('08_nell');
      let guard = 0;
      while ((await b.st()).captured && guard++ < 60) await d.press(guard > 8 ? 'x' : 'z', 120);
      await b.settle();
      if (!talked) console.log(`  ${n} said nothing`);
    } catch (e) {
      console.log(`  could not reach ${n}: ${(e as Error).message}`);
    }
  }
  await log('Talked to everyone');

  // A lost battle on the way ends in the Lamp House, so allow a few tries.
  for (let i = 0; i < 4 && (await b.st()).map !== 'mossback'; i++) {
    await backToTrail();
    if ((await b.st()).map === 'wickham') await b.goTo(8, 0, { run: true });
    await b.settle();
  }
  check((await b.st()).map === 'mossback', 'reached Mossback Trail');
  await b.goTo(6, 34);
  await d.wait(1200);
  await d.shot('09_mossback');
  await b.goTo(3, 37, { near: true });
  await b.use(3, 37);
  await b.settle();
  await log('On the trail');

  // Bond with a partner.
  b.bondWanted = new Set(['filamite', 'kitefinch', 'scarfox', 'puffkin']);
  b.shots = { command: '10_wild', ring: '11_ring' };
  for (let i = 0; i < 6 && (await b.st()).party.split(' ').length < 2; i++) {
    await hunt((w) => !w.pair);
    await backToTrail();
  }
  await log('Bonded');
  check((await b.st()).party.split(' ').length >= 2, 'bonded with a wild Glim');
  await heal();

  // A travelling pair, forced so every run covers it.
  const pairBefore = b.battles;
  await b.goTo(12, 28);
  b.shots = { command: '12_double', fight: '13_double_moves', target: '14_target' };
  await d.eval(`(() => { const w = glimwake.game.scene.getScene('World'); const a = w.debugSpawn('puffkin', 5, 3, 0), c = w.debugSpawn('filamite', 5, 4, 0); a.partner = c; c.partner = a; })()`);
  await hunt((w) => w.pair);
  check(b.battles > pairBefore, 'fought a wild pair');
  await log('Fought a wild pair');
  await heal();

  // Two tiles in front of Pip: in sight, and never the tile Pip walks to.
  if (!(await flag('beat_pip'))) await b.goTo(12, 25);
  await d.wait(400);
  await b.settle();
  check(await flag('beat_pip'), 'beat Pip');
  await log('Pip done');
  await heal();
  for (let i = 0; i < 16 && (await level()) < 9; i++) {
    await hunt((w) => w.species !== 'mimicrate', i % 2 === 0);
    await b.settle();
    if ((await b.st()).map !== 'mossback') {
      await log('Blacked out');
      break;
    }
    if (i % 2) await heal();
  }
  await log('Trained');
  await b.use(21, 23);
  await b.settle();
  b.shots = { command: '15_twins' };
  await b.goTo(39, 25);
  await b.settle();
  if (!(await flag('beat_twins'))) {
    await b.use(39, 24);
    await b.settle();
  }
  await log(`Twins ${await flag('beat_twins') ? 'beaten' : 'won'}`);
  await b.settle();
  if ((await b.st()).map === 'mossback') await heal();
  await d.shot('16_after_twins');
  check(await flag('sneak_tip'), 'the sneaking tip was shown on the trail');
  await log('Side path done');
  writeFileSync(`${dir}/part1.json`, await saveNow());
}

/** Reloads the page and continues from a stored save, which also proves saving works. */
async function resume(name: string, from = dir): Promise<void> {
  const text = readFileSync(`${from}/${name}.json`, 'utf8');
  await d.until(`!!window.glimwake`);
  await d.eval(`localStorage.setItem('glimwake.save.1', ${JSON.stringify(text)})`);
  await d.page.reload();
  await d.until(`window.glimwake?.game?.scene?.isActive('Title')`, 20000);
  await d.wait(900);
  await d.press('z', 500);
  await d.shot('20_title_continue');
  await d.press('z', 1500);
  await d.until(`glimwake.game.scene.isActive('World')`);
  await b.settle();
}

async function partTwo(): Promise<void> {
  await resume('part1');
  const st = await b.st();
  check(st.map === 'mossback' && st.party.split(' ').length >= 2, 'the journey continued after a reload');
  await log('Continued from the save');

  // Every menu page.
  const pages = ['party', 'bag', 'journal', 'quests', 'map', 'rebattle', 'save', 'options'];
  for (let i = 0; i < pages.length; i++) {
    await d.press('m', 350);
    if (i === 0) await d.shot('21_menu');
    for (let k = 0; k < i; k++) await d.press('ArrowDown', 50);
    await d.press('z', 450);
    await d.shot(`22_${pages[i]}`);
    if (pages[i] === 'journal') {
      for (let t = 0; t < 5; t++) {
        for (let k = 0; k < (t ? 1 : 0); k++) await d.press('ArrowDown', 60);
        await d.press('z', 400);
        await d.shot(`23_journal${t}`);
        await d.press('x', 300);
      }
    }
    if (pages[i] === 'options') {
      // Controls is the last row but one.
      for (let k = 0; k < 2; k++) await d.press('ArrowUp', 60);
      await d.press('z', 400);
      await d.shot('23_controls');
    }
    if (pages[i] === 'party') {
      await d.press('z', 300);
      await d.shot('23_party_actions');
    }
    for (let k = 0; k < 8 && (await b.st()).captured; k++) await d.press('x', 250);
    check(!(await b.st()).captured, `${pages[i]} closes with X`);
  }
  await log('Menus done');

  await b.use(21, 23);
  await b.settle();
  await b.use(21, 23);
  await b.settle();
  await heal();
  // Lyle may walk up and end on this very tile, so next to it is enough.
  await b.goTo(9, 16, { near: true });
  await b.settle();
  if (!(await flag('beat_lyle'))) {
    await b.use(8, 16);
    await b.settle();
  }
  await log(`Lyle ${await flag('beat_lyle')}`);
  await heal();

  // Jory and Sel spot the player together.
  b.shots = { command: '24_two_trainers' };
  const n = b.battles;
  const metEarly = (await flag('beat_jory')) || (await flag('beat_sel')); // part 1 can run into them while following a wild Glim
  await b.goTo(33, 15);
  await b.goTo(33, 17);
  await b.settle();
  check(metEarly || b.battles > n, 'Jory and Sel started a battle');
  await log(`Jory ${await flag('beat_jory')} Sel ${await flag('beat_sel')}`);
  if ((await b.st()).map !== 'mossback') {
    await b.goTo(6, 9);
    await b.settle();
    await b.goTo(8, 0, { run: true });
    await b.settle();
  }
  await heal();
  b.shots = { command: '25_hush', fight: '26_hush_moves' };
  await b.goTo(40, 9, { run: true });
  await b.settle();
  check(await flag('shrine_done'), 'the shrine was relit');
  await d.shot('27_shrine');
  await log('Hush done');

  // Evolution through real XP: the last level comes from one wild battle.
  await d.eval(`(() => { const g = glimwake.session.state.party.find(q => ['cindle', 'corkle', 'pressprig'].includes(q.species)); if (!g) return; g.level = 11; g.xp = Math.floor(0.8 * 12 ** 3) - 1; g.hp = 30; const w = glimwake.game.scene.getScene('World'); w.debugSpawn('filamite', 5, 0, 3); })()`);
  b.bondWanted.clear();
  evo = true;
  await hunt((w) => w.species === 'filamite');
  evo = false;
  await log('Evolution');
  check(/wickhound|dispatter|thornquill/.test((await b.st()).party), 'the starter evolved');

  // Night.
  await d.eval(`glimwake.session.state.clock = Math.floor(glimwake.session.state.clock / 1440) * 1440 + 23 * 60`);
  await d.wait(1500);
  await d.shot('28_night');

  // Back to Orlo.
  await b.goTo(6, 38, { run: true });
  await b.goTo(6, 39);
  await b.settle();
  await d.shot('29_wickham_night');
  await b.goTo(19, 6, { run: true });
  await b.settle();
  await b.use(9, 3);
  await b.settle();
  check(await flag('chapter1'), 'Chapter 1 finished');
  await log('Chapter complete');

  // Losing sends you to the last healing spot instead of ending the game.
  await b.goTo(6, 9);
  await b.settle();
  await b.goTo(8, 0, { run: true });
  await b.settle();
  await d.eval(`(() => { const s = glimwake.session.state; s.party.forEach((g, i) => { g.hp = i ? 0 : 1; }); const w = glimwake.game.scene.getScene('World'); w.debugSpawn('rivetoad', 30, 0, -3); })()`);
  const m0 = (await b.st()).money;
  await hunt((w) => w.species === 'rivetoad');
  await b.settle();
  const after = await b.st();
  const home = await d.eval<{ map: string; x: number; y: number }>(`glimwake.session.state.lastHeal`);
  check(after.map === home.map && after.x === home.x && after.y === home.y && !/:0( |$)/.test(after.party), 'a blackout returned the player to the last healing spot, healed');
  check(after.money === m0, 'a blackout costs no money');
  await log('Blackout done');
  writeFileSync(`${dir}/part2.json`, await saveNow());
}

async function partThree(): Promise<void> {
  await resume('part2');
  const go = async (map: string, x: number, y: number) => {
    await d.eval(`glimwake.game.scene.getScene('World').enter('${map}', ${x}, ${y}, 'down')`);
    await d.wait(900);
    await b.settle();
  };
  // Shop: buy one salve with real keys.
  await go('wickham', 23, 14);
  const salves = () => d.eval<number>(`glimwake.session.state.bag.salve ?? 0`);
  const [n0, m0] = [await salves(), (await b.st()).money];
  await d.hold('ArrowRight', 60);
  await b.goTo(24, 13, { near: true });
  const w = await d.eval<{ x: number; y: number }>(`(({ x, y }) => ({ x, y }))(glimwake.game.scene.getScene('World').npcs.get('nell'))`);
  const p = await b.st();
  await d.press(p.x < w.x ? 'ArrowRight' : p.x > w.x ? 'ArrowLeft' : p.y < w.y ? 'ArrowDown' : 'ArrowUp', 200);
  await d.press('z', 1500);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  await d.shot('30_shop');
  await d.press('z', 350); // Salve
  await d.press('z', 350); // one
  await d.shot('31_shop_after');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  check((await salves()) > n0 && (await b.st()).money < m0, 'buying a salve costs money');
  await log('Shop done');

  // Vault: store a Glim, then take it back.
  await go('lamp_house', 11, 5);
  const size = () => d.eval<number>(`glimwake.session.state.party.length`);
  const before = await size();
  await d.press('ArrowUp', 250);
  await d.press('z', 600);
  await d.until(uiShows('Stored:'), 8000, () => d.press('z', 400));
  await d.press('ArrowDown', 150);
  await d.press('z', 500);
  await d.press('ArrowDown', 150);
  await d.press('z', 600); // Store
  const stored = await size();
  await d.press('ArrowRight', 150);
  await d.press('z', 500);
  await d.shot('32_vault');
  await d.press('z', 600);
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  check(stored === before - 1 && (await size()) === before, 'the Vault stores and returns a Glim');
  await log('Vault done');

  // Ambushes and pairs.
  const meet = async (name: string, byPlayer: boolean, usable: number, pair: boolean) => {
    await go('mossback', 40, 6);
    await d.eval(`(() => { const s = glimwake.session.state; s.party.forEach((g, i) => { g.hp = i < ${usable} ? 25 : 0; }); const w = ${world}; w.player.face('right'); const a = w.debugSpawn('kitefinch', 7, ${byPlayer ? 1 : -1}, 0); a.face('right'); if (${pair}) { const q = w.debugSpawn('puffkin', 7, ${byPlayer ? 2 : -2}, 0); a.partner = q; q.partner = a; } void w.engage(a, ${byPlayer}, 'right'); })()`);
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
    await d.wait(2300);
    await d.shot(name);
    const q = await d.eval<{ slots: number; ambush: number | null }>(`(() => { const e = ${world.replace('World', 'Battle')}.engine; return { slots: e.slots, ambush: e.setup.ambush }; })()`);
    console.log(name, JSON.stringify(q));
    await b.settle();
    return q;
  };
  check((await meet('33_behind', true, 9, false)).ambush === 0, 'touching from behind gives you Speed');
  check((await meet('34_caught', false, 9, false)).ambush === 1, 'being caught from behind gives the wild Glim Speed');
  check((await meet('35_pair', true, 9, true)).slots === 2, 'a pair is a double battle');
  check((await meet('36_pair_one_left', true, 1, true)).slots === 1, 'with one Glim left, a pair is a single battle');
  await log('Ambushes done');

  // Export slot 1, then import it into slot 2.
  await d.page.reload();
  await d.until(`window.glimwake?.game?.scene?.isActive('Title')`, 20000);
  await d.wait(900);
  await d.press('z', 500);
  await d.press('ArrowDown', 80);
  await d.press('ArrowDown', 80);
  await d.press('z', 500);
  await d.press('z', 400);
  await d.press('ArrowDown', 80);
  const [dl] = await Promise.all([d.page.waitForEvent('download'), d.press('z', 500)]);
  await dl.saveAs(`${dir}/export.json`);
  // Listen early and wait for the menu, so a slow moment cannot lose the file dialog.
  const chooser = d.page.waitForEvent('filechooser');
  chooser.catch(() => {}); // reported by the await below
  await d.press('ArrowDown', 200);
  await d.press('z', 400);
  await d.until(uiShows('Import from file'), 8000);
  await d.press('ArrowDown', 200);
  await d.press('ArrowDown', 200);
  await d.shot('37_import');
  await d.press('z', 300);
  const fc = await chooser;
  await fc.setFiles(`${dir}/export.json`);
  await d.wait(900);
  await d.shot('37_imported');
  const same = await d.eval<boolean>(`localStorage.getItem('glimwake.save.2') !== null && glimwake.session.saves.load(2).name === glimwake.session.saves.load(1).name`);
  check(same, 'an exported save can be imported');

  // A long journey without a copy gets a reminder, once. Slot 2 goes first: at 3x its date can be ahead, and Continue takes the newest.
  await d.eval(`(() => { const m = glimwake.session.saves; m.delete(2); const s = m.load(1); s.playTime = s.backupAt + 4000; m.save(1, s); })()`);
  const toReminder = async () => {
    await d.page.reload();
    await d.until(`window.glimwake?.game?.scene?.isActive('Title')`, 20000);
    await d.wait(900);
    await d.press('z', 500);
    await d.press('z', 1500);
  };
  await toReminder();
  await d.until(uiShows('Export a copy'), 8000);
  await d.wait(3000);
  await d.shot('38_backup_reminder');
  const [copy] = await Promise.all([d.page.waitForEvent('download'), d.press('z', 500)]);
  check(copy.suggestedFilename() === 'glimwake-slot1.json', 'the reminder exports the journey');
  await d.until(`glimwake.game.scene.isActive('World')`);
  await toReminder();
  await d.until(`glimwake.game.scene.isActive('World')`);
  check(true, 'the reminder stays away after a copy');
  console.log('Save files done');
}

async function partFour(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');
  check(await flag('chapter1'), 'a Milestone 2 save loads');

  // Four Glims, each one XP short of a level past its evolution, share the XP of one real battle.
  // On Story, because some of those levels are past the cap of this chapter.
  await d.eval(`(() => { const s = glimwake.session.state; const lead = s.party[0]; s.difficulty = 'story';
    const make = (species, level) => ({ ...structuredClone(lead), uid: lead.uid + species, species, level, xp: Math.floor(0.8 * (level + 1) ** 3) - 1, hp: 60, nickname: undefined, moves: ['bump'] });
    s.party = [{ ...lead, level: 30, xp: Math.floor(0.8 * 30 ** 3), hp: 90 }, make('puffkin', 12), make('rivetoad', 16), make('cocoil', 23), make('mimicrate', 26)];
    ${world}.debugSpawn('filamite', 12, 0, 3); })()`);
  b.bondWanted.clear();
  await hunt((w) => w.species === 'filamite');
  const party = (await b.st()).party;
  for (const into of ['toadstoic', 'bellowtoad', 'porchmoth', 'cargolem']) check(party.includes(into), `${into} evolved: ${party}`);
  await log('Four evolutions');
  for (const [i, name] of ['toadstoic', 'bellowtoad', 'porchmoth', 'cargolem'].entries()) {
    await d.press('m', 350);
    await d.press('z', 450);
    for (let k = 0; k <= i; k++) await d.press('ArrowDown', 80);
    await d.press('z', 300);
    await d.press('z', 500);
    await d.shot(`40_${name}`);
    for (let k = 0; k < 8 && (await b.st()).captured; k++) await d.press('x', 250);
  }

  // Night visitors, and what the new Glims look like on the map and in battle.
  await d.eval(`glimwake.session.state.clock = 1440 * 9 + 22 * 60; ${world}.enter('mossback', 8, 18, 'down')`);
  await d.wait(900);
  await b.settle();
  const known = await d.eval<boolean>(`(() => { const w = ${world}; for (let i = 0; i < 400; i++) { w.wild.clear(); w.wild.fill(true); if (w.wild.list.some(g => g.species === 'toadstoic')) return true; } return false; })()`);
  check(known, 'Toadstoic visits Mossback at night');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 60; [['toadstoic', -3, 0], ['bellowtoad', 3, 0], ['porchmoth', -2, -2], ['cargolem', 2, -2]].forEach(([n, x, y]) => { const g = w.debugSpawn(n, 14, x, y); g.calm = 60; g.mode = 'idle'; g.wait = 60; g.face('down'); }); })()`);
  await d.wait(300);
  await d.shot('41_map_night');
  await d.eval(`glimwake.session.state.clock = 1440 * 10 + 12 * 60`);
  await d.wait(300);
  await d.shot('42_map_day');
  for (const n of ['toadstoic', 'cargolem']) {
    await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('${n}', 14, 1, 0); void w.engage(g, true, 'right'); })()`);
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
    b.shots = { command: `43_battle_${n}`, fight: `44_moves_${n}` };
    await b.settle();
  }
  await log('Night and battles done');
}

const world = `glimwake.game.scene.getScene('World')`;
const enter = async (map: string, x: number, y: number, facing = 'down') => {
  // Not awaited in the page: arriving can open a message that needs a key press.
  await d.eval(`void ${world}.enter('${map}', ${x}, ${y}, '${facing}')`);
  await d.wait(900);
  await b.settle();
};
const arrive = async (map: string) => {
  await b.settle();
  const at = (await b.st()).map;
  check(at === map, `expected to be in ${map}, not ${at}`);
};
const setHour = async (h: number) => {
  await d.eval(`glimwake.session.state.clock = 1440 * 9 + ${h} * 60`);
  await d.wait(1200);
};

async function partFive(): Promise<void> {
  // Before Chapter 1 ends, the rocks are in the way.
  await resume('m2-mid-chapter1', 'tests/fixtures');
  await enter('mossback', 40, 3, 'up');
  await d.eval(`${world}.wild.clear()`);
  await d.shot('50_road_blocked');
  const blocked = await b.goTo(40, 0).then(() => false, (e) => /No path/.test(String(e)));
  check(blocked, 'the Cinder Road is blocked before Chapter 1 is done');

  // After it, the road is open in the same old saves.
  await resume('m2-chapter1-done', 'tests/fixtures');
  await setHour(12);
  await enter('mossback', 40, 3, 'up');
  await d.eval(`(() => { ${world}.wild.clear(); ${world}.safe = 60; })()`);
  await d.shot('51_road_open');
  await b.goTo(40, 0);
  await arrive('cindermouth');
  await d.shot('52_arrival');
  await log('Walked to Cindermouth');
  await b.use(19, 30);
  await b.settle();
  await b.goTo(20, 20);
  await d.shot('53_plaza');

  // The inn heals, and becomes the place you wake up after a lost battle.
  await b.goTo(8, 12);
  await arrive('cinder_inn');
  await d.shot('54_inn');
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.hp = 1; })`);
  await b.use(4, 3);
  await b.settle();
  const inn = await d.eval<{ map: string; hp: number }>(`({ map: glimwake.session.state.lastHeal.map, hp: Math.min(...glimwake.session.state.party.map((g) => g.hp)) })`);
  check(inn.map === 'cinder_inn' && inn.hp > 1, 'the inn heals the team and is remembered');
  await b.use(11, 5);
  await d.until(uiShows('Stored:'), 8000, () => d.press('z', 400));
  await d.shot('55_inn_vault');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  await b.goTo(6, 8);
  await arrive('cindermouth');

  await b.goTo(20, 10);
  await arrive('cinder_smithy');
  await d.shot('56_smithy');
  await b.use(6, 3);
  await b.settle();
  await b.goTo(6, 8);
  await arrive('cindermouth');

  await b.goTo(32, 12);
  await arrive('cinder_shop');
  await d.shot('57_shop');
  const money = (await b.st()).money;
  await b.use(6, 3);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  for (let i = 0; i < 4; i++) await d.press('ArrowDown', 100);
  await d.shot('58_shop_list');
  await d.press('z', 350); // Forge Tonic
  await d.press('z', 350); // one
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  check((await d.eval<number>(`glimwake.session.state.bag.forge_tonic ?? 0`)) === 1 && (await b.st()).money === money - 550, 'the shop sells a Forge Tonic');
  await b.goTo(4, 7);
  await arrive('cindermouth');
  await log('Inn, smithy and shop done');
}

async function partSix(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');

  // Night: villagers move, and Brannoc stands by the Great Anvil.
  await setHour(23);
  await enter('cindermouth', 20, 20, 'up');
  await d.shot('59_night_plaza');
  await b.use(19, 17);
  await b.settle();
  await enter('cindermouth', 20, 25, 'up');
  await d.shot('60_night_bridge');
  await b.goTo(7, 22);
  await arrive('ash_house');
  await d.shot('61_ash_house');
  await b.use(5, 3);
  await b.settle();
  await b.goTo(4, 7);
  await arrive('cindermouth');

  // The hidden nook, then home the way we came.
  await b.goTo(37, 30);
  await b.use(38, 30);
  await b.settle();
  check(await d.eval<boolean>(`glimwake.session.state.picked.includes('cm_nook')`), 'the nook behind the hedge can be reached');
  await setHour(12);
  await b.goTo(20, 33);
  await arrive('mossback');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); })()`);

  // The new battle backdrop.
  await enter('cindermouth', 20, 24);
  await d.eval(`(() => { const w = ${world}; w.safe = 0; const g = w.debugSpawn('rivetoad', 11, 1, 0); void w.engage(g, true, 'right'); })()`);
  await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
  b.shots = { command: '62_battle' };
  await b.settle();
  await log('Cindermouth done');
}

const uiShows = (text: string) =>
  `JSON.stringify(glimwake.game.scene.getScene('UI').children.list.map(function t(o) { return [o.text, (o.list ?? []).map(t)]; })).includes("${text}")`;
const strongTeam = () => d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 26; g.xp = Math.floor(0.8 * 26 ** 3); g.hp = 60; })`);
const quest = (id: string) => d.eval<{ stage: number; done: boolean } | undefined>(`glimwake.session.state.quests['${id}']`);
const bag = (id: string) => d.eval<number>(`glimwake.session.state.bag['${id}'] ?? 0`);

/** A team far above any Warden: these parts check the story, and the simulator checks the balance. */
const SURE_LEVEL = 60;
const surelyWins = () => d.eval(`glimwake.session.state.party.forEach((g) => { g.level = ${SURE_LEVEL}; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 130; })`);

/** Fights a Warden to the end. Fails with the state on a loss or a standstill, instead of pressing Z at an inn forever. */
async function winAgainst(id: string, ms = 240000): Promise<void> {
  const start = (await b.st()).map;
  const end = Date.now() + ms;
  while (!(await flag(`beat_${id}`))) {
    const s = await b.st();
    if (s.map && s.map !== start) throw new Error(`Lost to ${id}: ${JSON.stringify(s)}`);
    if (Date.now() > end) throw new Error(`No end to the battle with ${id}: ${JSON.stringify(s)}`);
    if (s.battle) await b.battleStep(s);
    else await d.press('z', 120);
  }
}

async function partSeven(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');
  await strongTeam();
  await setHour(9);
  await enter('cindermouth', 10, 24);
  await b.use(5, 25);
  await b.settle();
  await b.use(18, 16);
  await b.settle();
  check((await quest('ash_bellows'))?.stage === 0 && (await quest('unfinished_bell'))?.stage === 0, 'both quests started');
  await b.goTo(41, 14, { run: true });
  await arrive('cinder_depths');
  await d.shot('70_depths');
  // Dell may stop on the very tile we walk to, so next to it is close enough once they have battled.
  await b.goTo(9, 16, { run: true, near: true });
  await b.settle();
  if (!(await flag('beat_dell'))) await b.goTo(9, 16);
  await b.settle();
  check(await flag('beat_dell'), 'beat Dell');
  await b.use(6, 25);
  await b.settle();
  await d.shot('71_camp');
  await b.goTo(20, 25, { run: true });
  await b.settle();
  check(await flag('beat_torv'), 'beat Torv');
  await b.goTo(30, 24, { run: true });
  await d.shot('72_bridge');
  await b.goTo(33, 18, { run: true });
  await b.settle();
  check(await flag('beat_vera'), 'beat Vera');
  await strongTeam(); // the Haul Crew wait for somebody with two Glims that can fight
  b.shots = { command: '73_haul_crew' };
  await b.goTo(39, 15, { run: true });
  await b.settle();
  check(await flag('beat_haul_crew'), 'beat the Haul Crew');
  await b.goTo(37, 7, { run: true });
  await d.shot('74_foundry');
  await b.use(37, 5);
  await b.settle();
  await b.use(43, 9);
  await b.settle();
  check((await bag('old_bellows')) === 1, 'found the bellows');
  await log('Foundry');
}

async function partNine(): Promise<void> {
  // Picks up where part 7 ends: bellows found, everyone but Isolde beaten.
  await resume('m2-chapter1-done', 'tests/fixtures');
  await strongTeam();
  await setHour(9);
  await d.eval(`(() => { const s = glimwake.session.state; for (const t of ['dell', 'torv', 'vera', 'haul_crew']) { s.flags['beat_' + t] = true; s.defeated.push(t); }
    s.quests.ash_bellows = { stage: 1, done: false }; s.quests.unfinished_bell = { stage: 0, done: false }; s.bag.old_bellows = 1; })()`);
  await enter('cinder_depths', 37, 24);
  await b.goTo(40, 29, { run: true });
  await b.settle();
  check(await flag('beat_isolde'), 'beat Isolde');
  await d.shot('75_vents');
  await b.use(12, 36);
  await b.settle();
  await d.shot('76_tube');
  check((await quest('unfinished_bell'))?.stage === 1, 'found the clapper');
  await b.goTo(11, 28); // through the hidden hedge
  await b.goTo(37, 7, { run: true });
  await b.use(37, 5);
  await b.settle();
  await d.shot('77_bell_hung');
  check((await flag('bell_rung')) && (await bag('bell_clapper')) === 0, 'the bell rang');
  await log('Bell');

  await b.goTo(0, 20, { run: true });
  await arrive('cindermouth');
  await setHour(10);
  await b.use(18, 16);
  await b.settle();
  await b.use(5, 25);
  await b.settle();
  check(!!(await quest('ash_bellows'))?.done && !!(await quest('unfinished_bell'))?.done && (await bag('hearth_coal')) === 1, 'both quests finished');
  await enter('cinder_shop', 5, 5, 'up');
  await b.use(6, 3);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  check(await d.eval<boolean>(uiShows('Hearth Coal')), 'the shop now sells Hearth Coal');
  await d.shot('78_shop_coal');
  await log('Both quests done');
}

async function partEight(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');
  await strongTeam();
  await setHour(23);
  await enter('cinder_depths', 9, 23);
  await d.shot('80_night');
  const seen = await d.eval<string[]>(`(() => { const w = ${world}; const out = new Set(); for (let i = 0; i < 300; i++) { w.wild.clear(); w.wild.fill(true); w.wild.list.forEach((g) => out.add(g.species)); } return [...out]; })()`);
  check(['teakit', 'rivetoad', 'bellowtoad', 'buzzbat'].every((x) => seen.includes(x)), `night Glims near the camp: ${seen}`);

  // Bond with a Teakit, then give it the coal through the Bag.
  await setHour(12);
  await enter('cinder_depths', 13, 24);
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); glimwake.session.state.party.forEach((g) => { g.level = 14; }); glimwake.session.state.bag.brass_lantern = 20; w.debugSpawn('teakit', 12, 2, 0); })()`);
  await d.shot('81_teakit');
  b.bondWanted = new Set(['teakit']);
  b.shots = { command: '82_teakit_battle' };
  for (let i = 0; i < 6 && !(await b.st()).party.includes('teakit'); i++) {
    if (i) await d.eval(`(() => { ${world}.wild.clear(); ${world}.debugSpawn('teakit', 12, 2, 0); })()`);
    await hunt((w) => w.species === 'teakit', false, 12);
  }
  check((await b.st()).party.includes('teakit'), 'bonded with a Teakit');
  await log('Bonded');
  await d.eval(`glimwake.session.state.bag.hearth_coal = 1`);
  const useCoalOn = async (row: number) => {
    await d.press('m', 400);
    await d.press('ArrowDown', 120);
    await d.press('z', 500); // Bag
    for (let i = 0; i < 4 && !(await d.eval<boolean>(uiShows('Hearth Coal'))); i++) await d.press('ArrowRight', 250);
    for (let i = 0; i < 8 && !(await d.eval<boolean>(uiShows('Z: Use'))); i++) await d.press('ArrowDown', 120);
    await d.shot(`83_coal_${row}`);
    await d.press('z', 500);
    for (let i = 0; i < row; i++) await d.press('ArrowDown', 120);
    await d.press('z', 600);
  };
  const close = async () => { for (let i = 0; i < 10 && (await b.st()).captured; i++) await d.press('x', 250); };
  await useCoalOn(0);
  check((await bag('hearth_coal')) === 1, 'the coal does nothing for another Glim');
  await close();
  await useCoalOn((await b.st()).party.split(' ').findIndex((g) => g.startsWith('teakit')));
  await d.wait(1500);
  await d.shot('84_evolving');
  for (let i = 0; i < 30 && !(await b.st()).party.includes('samovarr'); i++) await d.press('z', 500);
  await d.shot('85_samovarr');
  for (let i = 0; i < 4; i++) await d.press('z', 500);
  await close();
  check((await b.st()).party.includes('samovarr') && (await bag('hearth_coal')) === 0, 'the coal turned Teakit into Samovarr and was used up');

  // A full journal page pays a coal.
  await d.eval(`(() => { const s = glimwake.session.state; for (const id of ['teakit', 'rivetoad', 'bellowtoad', 'buzzbat', 'cocoil', 'mimicrate']) if (!s.journal.bonded.includes(id)) s.journal.bonded.push(id); })()`);
  await enter('cinder_depths', 20, 7);
  check((await bag('hearth_coal')) === 1, 'a full page pays a Hearth Coal');
  await d.shot('86_nook');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 60; [['teakit', -1, 0], ['samovarr', 1, 0]].forEach(([n, x, y]) => { const g = w.debugSpawn(n, 14, x, y); g.calm = 60; g.mode = 'idle'; g.wait = 60; g.face('down'); }); })()`);
  await d.wait(300);
  await d.shot('87_on_map');
  await log('Coal done');
}

async function partTen(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');
  await strongTeam();
  await setHour(10);
  check((await quest('embers'))?.stage === 0, 'Act 2 starts by itself in an old save');
  await d.eval(`void ${world}.enter('cindermouth', 21, 13, 'up')`);
  await d.wait(1500);
  await d.shot('100_chapter_card');
  await b.settle();
  check(await flag('chapter2_card'), 'the chapter card played');
  await enter('cinder_smithy', 6, 6, 'up');
  await b.use(6, 3);
  await d.wait(900);
  await d.shot('101_brannoc_day');
  await b.settle();
  check((await quest('embers'))?.stage === 1, 'Brannoc sends you to the foundry');

  await d.eval(`glimwake.session.state.flags.beat_haul_crew = true`);
  await enter('cinder_depths', 38, 14, 'up');
  await b.goTo(38, 10);
  await d.shot('102_hush_at_foundry');
  b.shots = { command: '103_hush_battle' };
  await b.goTo(38, 8);
  await b.settle();
  check((await flag('beat_hush_c')) && (await quest('embers'))?.stage === 2, 'the Hush are beaten');
  await log('Foundry');

  await enter('cindermouth', 26, 15, 'left');
  await d.shot('104_tamsin_waiting');
  b.shots = { command: '105_tamsin_battle' };
  await b.use(23, 16);
  await b.settle();
  check((await quest('embers'))?.stage === 3, 'Tamsin moves the story on, win or lose');
  await log('Tamsin');
}

/** Goes on talking to Brannoc until he asks whether to hold the light. */
async function toOffer(shot: string): Promise<void> {
  await d.until(uiShows('Hold the light'), 30000, () => d.press('z', 300));
  await d.wait(300);
  await d.shot(shot);
}

async function partEleven(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');
  await strongTeam();
  await setHour(10);
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.embers = { stage: 3, done: false }; for (const f of ['chapter2_card', 'beat_haul_crew', 'beat_hush_c', 'beat_tamsin_2']) s.flags[f] = true; })()`);
  // Losing to a Warden sends you back to rest, and he remembers you.
  await d.eval(`(() => { const s = glimwake.session.state; s.lastHeal = { map: 'cinder_inn', x: 5, y: 4 }; s.party.forEach((g) => { g.level = 5; g.hp = 1; }); })()`);
  await enter('cinder_smithy', 6, 6, 'up');
  await b.use(6, 3);
  await arrive('cinder_inn');
  check((await flag('brannoc_told')) && !(await flag('chapter2')), 'losing to Brannoc is not the end');
  await surelyWins();
  await setHour(22);
  await enter('cindermouth', 19, 20, 'up');
  await d.shot('106_brannoc_night');
  b.shots = { command: '107_brannoc_battle' };
  await b.use(19, 17);
  await winAgainst('brannoc');
  await d.wait(700);
  await d.shot('108_forge_awake');
  await toOffer('108b_dims');
  await d.press('ArrowDown', 150);
  await d.press('z', 500);
  await b.settle();
  check((await flag('chapter2')) && !!(await quest('embers'))?.done, 'Chapter 2 is complete');
  check((await quest('first_vigil'))?.stage === 0 && (await bag('ferry_ticket')) === 0, 'the Vigil comes before the ticket');
  await d.shot('109_after');
  // The save that later chapters start from, with a team at a normal level.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.level = 21 - i; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 40; }); glimwake.session.saves.save(1, glimwake.session.state)`);
  writeFileSync(`${dir}/chapter2.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await strongTeam();
  await log('Brannoc');

  // Hollowstag only comes back after the chapter, at dusk.
  const seen = async (h: number) => {
    await setHour(h);
    await enter('mossback', 6, 8);
    return d.eval<boolean>(`(() => { const w = ${world}; for (let i = 0; i < 300; i++) { w.wild.clear(); w.wild.fill(true); if (w.wild.list.some((g) => g.species === 'hollowstag')) return true; } return false; })()`);
  };
  check(!(await seen(12)), 'no Hollowstag by day');
  check(await seen(18), 'Hollowstag comes at dusk');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 60; for (const [x, f] of [[-2, 'down'], [2, 'left']]) { const g = w.debugSpawn('hollowstag', 20, x, 0); g.calm = 60; g.mode = 'idle'; g.wait = 60; g.face(f); } })()`);
  await d.wait(300);
  await d.shot('110_hollowstag_map');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('hollowstag', 20, 1, 0); void w.engage(g, true, 'right'); })()`);
  await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
  b.shots = { command: '111_hollowstag_battle' };
  await b.settle();
  await log('Hollowstag');
}

/** Talks to Skipper Juno and picks an answer once the choice is on screen. */
async function askSkipper(x: number, y: number, option: string, row: number): Promise<void> {
  await b.use(x, y);
  await d.until(uiShows(option), 8000, () => d.press('z', 300));
  for (let i = 0; i < row; i++) await d.press('ArrowDown', 150);
}

async function partTwelve(): Promise<void> {
  // Without a ticket the ferry stays where it is.
  await resume('m2-chapter1-done', 'tests/fixtures');
  await setHour(12);
  await enter('wickham', 19, 25, 'down');
  await b.use(20, 26);
  await d.wait(900);
  await d.shot('120_no_ticket');
  await b.settle();
  check((await b.st()).map === 'wickham', 'no boarding without a ticket');

  await resume('m3-chapter2-done', 'tests/fixtures');
  await setHour(12);
  await enter('wickham', 19, 25, 'down');
  await askSkipper(20, 26, 'Stay in Wickham', 1);
  await d.shot('121_ferry_choice');
  await d.press('z', 400);
  await b.settle();
  check((await b.st()).map === 'wickham', 'you can change your mind');
  await askSkipper(20, 26, 'Stay in Wickham', 0);
  await d.press('z', 400);
  await arrive('drowned_market');
  await d.wait(600);
  await d.shot('122_arrival');
  await log('Sailed to the Market');

  await b.goTo(21, 23);
  await d.shot('123_square');
  await b.use(21, 20);
  await b.settle();
  await b.goTo(8, 22);
  await arrive('market_inn');
  await d.shot('124_inn');
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.hp = 1; })`);
  await b.use(4, 3);
  await b.settle();
  const inn = await d.eval<{ map: string; hp: number }>(`({ map: glimwake.session.state.lastHeal.map, hp: Math.min(...glimwake.session.state.party.map((g) => g.hp)) })`);
  check(inn.map === 'market_inn' && inn.hp > 1, 'the inn heals the team and is remembered');
  await b.use(11, 5);
  await d.until(uiShows('Stored:'), 8000, () => d.press('z', 400));
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  await b.goTo(6, 8);
  await arrive('drowned_market');

  await b.use(18, 15);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  await d.shot('125_bibi');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);

  await b.goTo(21, 9);
  await arrive('counting_house');
  await b.use(6, 4);
  await d.wait(900);
  await d.shot('126_ysolde');
  await b.settle();
  check(await flag('met_ysolde'), 'met Ysolde');
  await b.goTo(6, 8);
  await arrive('drowned_market');
  await b.goTo(7, 10);
  await arrive('ama_house');
  await d.shot('127_ama');
  await b.goTo(4, 7);
  await arrive('drowned_market');

  await b.goTo(35, 21);
  await arrive('lantern_shop');
  await d.eval(`glimwake.session.state.money = 5000`);
  await b.use(6, 3);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  await d.press('ArrowDown', 150);
  await d.press('ArrowDown', 150);
  await d.shot('128_silver_lantern');
  await d.press('z', 350);
  await d.press('z', 350);
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  check((await bag('silver_lantern')) === 1 && (await b.st()).money === 4000, 'Lenna sells a Silver Lantern');
  await b.goTo(4, 7);
  await arrive('drowned_market');
  await b.goTo(36, 14);
  await d.shot('129_stairs');

  await b.goTo(21, 31);
  await askSkipper(22, 31, 'Stay here', 0);
  await d.press('z', 400);
  await arrive('wickham');
  await d.wait(600);
  await d.shot('130_back_home');
  await log('Sailed home');
}

async function partThirteen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await setHour(23);
  await enter('drowned_market', 21, 24, 'up');
  await d.shot('131_night_square');
  await b.use(22, 18);
  await b.settle();
  await enter('drowned_market', 9, 27, 'up');
  await d.shot('132_night_inn');
  await b.goTo(8, 22);
  await arrive('market_inn');
  await b.use(5, 5);
  await b.settle();
  await b.goTo(6, 8);
  await arrive('drowned_market');

  // The garden behind the red house, and the loose plank.
  await b.goTo(38, 4, { run: true });
  await d.shot('133_garden');
  await b.use(39, 1);
  await b.settle();
  await b.goTo(34, 30, { run: true });
  await b.use(34, 31);
  await b.settle();
  const picked = await d.eval<string[]>(`glimwake.session.state.picked`);
  check(['dm_garden', 'dm_plank'].every((id) => picked.includes(id)), 'both secrets can be reached');

  // Hard counts lanterns, so a Bag with only silver ones must throw silver.
  await setHour(12);
  await enter('drowned_market', 24, 20);
  await d.eval(`(() => { const s = glimwake.session.state; s.difficulty = 'hard'; s.bag.silver_lantern = 20; delete s.bag.tin_lantern; delete s.bag.brass_lantern; })()`);
  b.bondWanted = new Set(['kitefinch', 'teakit']);
  b.shots = { command: '134_market_battle', ring: '135_silver_ring' };
  for (let i = 0; i < 6 && !(await b.st()).party.includes('teakit'); i++) {
    await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('teakit', 12, 1, 0); void w.engage(g, true, 'right'); })()`);
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
    await b.settle();
  }
  check((await b.st()).party.includes('teakit') && (await bag('silver_lantern')) < 20, 'a Silver Lantern bonds a Glim');
  await d.shot('136_bonded');
  await log('Silver Lantern');
}

/** Talks to someone with a trade to offer, and answers it: 0 says yes at once, 1 haggles. */
async function trade(x: number, y: number, first: string, answer: 0 | 1, shot?: string): Promise<void> {
  await b.use(x, y);
  await d.until(uiShows(first), 12000, () => d.press('z', 300));
  if (shot) await d.shot(shot);
  if (answer) await d.press('ArrowDown', 200);
  await d.press('z', 400);
  await b.settle();
}
const lowTide = () => d.eval<boolean>(`${world}.low`);

async function partFourteen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await strongTeam();
  await setHour(12);
  await enter('drowned_market', 18, 16, 'up');
  await b.use(18, 15);
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);
  check((await bag('lidless_kettle')) === 1, 'Bibi hands over the kettle');
  await b.goTo(7, 10);
  await arrive('ama_house');
  const ama = await d.eval<{ x: number; y: number }>(`(({ x, y }) => ({ x, y }))(${world}.npcs.get('ama'))`);
  await trade(ama.x, ama.y, 'Take the string', 0, '141_haggle');
  check((await bag('lidless_kettle')) === 1, 'the first offer is no deal, and costs nothing');
  await trade(ama.x, ama.y, 'Take the string', 1);
  check((await bag('mended_net')) === 1, 'Ama swaps the net');
  await b.goTo(4, 7);
  await arrive('drowned_market');
  await trade(35, 14, 'Take the boot', 1);
  check((await bag('song_shell')) === 1, 'Corvin swaps the Song Shell');
  await d.shot('142_stairs_open');
  await b.use(18, 15);
  for (let i = 0; i < 12 && (await b.st()).captured; i++) await d.press('x', 300);
  check(!!(await quest('haggling'))?.done, 'the haggling lesson ends');
  await log('Haggled');
  await surelyWins();

  await b.goTo(37, 13, { run: true });
  await arrive('sunken_streets');
  await d.wait(500);
  await d.shot('143_lantern_street');
  await enter('sunken_streets', 25, 10, 'down');
  await d.shot('144_crossroads');
  await b.goTo(31, 10);
  await d.shot('145_wading');
  await b.goTo(26, 8);
  await b.settle();
  check(await flag('beat_clem'), 'Clem battles');
  await b.goTo(6, 13, { run: true });
  await b.settle();
  await b.use(7, 11);
  await b.settle();
  await d.shot('146_camp');
  check(!(await lowTide()), 'the sea is in by day');
  await enter('sunken_streets', 7, 21, 'down');
  await d.hold('ArrowDown', 600);
  check((await b.st()).y === 21, 'Low Street is under water by day');
  await d.shot('147_high_tide');
  await enter('sunken_streets', 40, 14, 'right');
  await d.shot('148_hall');
  await enter('sunken_streets', 33, 27, 'down');
  await b.goTo(33, 31);
  await b.settle();
  await d.shot('149_wreck');
  await b.use(32, 32);
  await b.settle();
  check(await flag('beat_lamp_patrol'), 'the Lamp Patrol battles');
  await log('Sunken Streets by day');
}

async function partFifteen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await strongTeam();
  await setHour(12);
  await enter('counting_house', 6, 6, 'up');
  await b.use(6, 4);
  await b.settle();
  await b.use(6, 4);
  await b.settle();
  check((await quest('lost_ledger'))?.stage === 0, 'Ysolde asks for her ledger');

  // Night falls while standing there, and the street comes up.
  await enter('sunken_streets', 7, 21, 'down');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); })()`);
  const clockTo = (h: number) => d.eval(`(() => { const s = glimwake.session.state; s.clock = Math.floor(s.clock / 1440) * 1440 + ${h} * 60 - 0.2; })()`);
  await clockTo(20);
  await d.until(`${world}.low`, 8000);
  await d.wait(700);
  await d.shot('151_low_tide');
  await b.goTo(7, 30, { run: true });
  await b.goTo(9, 36, { run: true });
  await b.use(9, 35);
  await b.settle();
  check((await quest('lost_ledger'))?.stage === 1 && (await bag('lost_ledger')) === 1, 'found the ledger');
  await d.shot('152_low_street');

  // Dawn on the far side: the sea waits, also after saving and loading.
  await d.eval(`glimwake.session.state.clock += 1440`);
  await clockTo(5);
  await d.until(`!${world}.night`, 8000);
  await d.wait(600);
  check(await lowTide(), 'the tide waits at dawn');
  await d.shot('153_dawn_wait');
  writeFileSync(`${dir}/tide.json`, await saveNow());
  await resume('tide');
  await d.until(`${world}.map?.id === 'sunken_streets'`, 10000);
  check(await lowTide(), 'the tide still waits after loading');
  await b.goTo(7, 25, { run: true });
  check(await lowTide(), 'the tide waits while you stand on the street');
  await b.goTo(7, 20, { run: true });
  await d.until(`!${world}.low`, 5000);
  await d.shot('154_tide_back');
  await log('The tide let us go');

  await setHour(12);
  await enter('counting_house', 6, 6, 'up');
  await b.use(6, 4);
  await b.settle();
  check(!!(await quest('lost_ledger'))?.done && (await bag('old_compass')) === 1, 'the ledger is paid off');
  await log('Ledger done');
}

async function partSixteen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await setHour(22);
  await enter('sunken_streets', 25, 20, 'down');
  await d.wait(900);
  await d.shot('161_night_lagoon');
  const seen = new Set<string>();
  for (let i = 0; i < 12; i++) {
    await d.eval(`(() => { const w = ${world}; w.safe = 99; w.wild.clear(); w.wild.fill(true); })()`);
    for (const w of await wilds()) seen.add(w.species);
  }
  check(seen.has('riggle'), `Riggle drift here at night (saw ${[...seen].join(', ')})`);
  await d.shot('162_ripples');
  await enter('sunken_streets', 34, 31, 'down');
  await d.wait(500);
  await d.shot('163_wreck_night');

  await d.eval(`glimwake.session.state.bag.silver_lantern = 20`);
  b.bondWanted = new Set(['riggle', 'shroudsail']);
  b.shots = { command: '164_riggle_battle', ring: '165_riggle_ring' };
  await enter('sunken_streets', 17, 13, 'down');
  for (let i = 0; i < 6 && !(await b.st()).party.includes('riggle'); i++) {
    await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('riggle', 17, 0, 1); void w.engage(g, true, 'down'); })()`);
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
    await b.settle();
  }
  check((await b.st()).party.includes('riggle'), 'bonded a Riggle');
  await log('Bonded Riggle');

  await enter('wickham', 17, 23, 'left'); // nothing spawns within 7 tiles of the player
  const home = new Set<string>();
  for (let i = 0; i < 15; i++) {
    await d.eval(`(() => { const w = ${world}; w.safe = 99; w.wild.clear(); w.wild.fill(true); })()`);
    for (const w of await wilds()) home.add(w.species);
  }
  await d.shot('166_wickham_shallows');
  check(home.has('riggle'), `Riggle visit Wickham at night (saw ${[...home].join(', ')})`);
  await log('Riggle in Wickham');
}

async function partSeventeen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  const close = async () => { for (let i = 0; i < 10 && (await b.st()).captured; i++) await d.press('x', 250); };
  const openMap = async () => {
    await d.press('m', 400);
    for (let i = 0; i < 4; i++) await d.press('ArrowDown', 80);
    await d.press('z', 500);
    await d.until(uiShows('Arrows: Look around'), 5000);
  };
  await setHour(12);
  await enter('cindermouth', 24, 21, 'up');
  await d.shot('171_cindermouth_lamp');
  await openMap();
  await d.shot('172_map_old_save');
  await d.press('ArrowRight', 250);
  await d.shot('173_map_wild');
  await d.press('z', 400);
  check(await d.eval<boolean>(uiShows('Arrows: Look around')) && !(await d.eval<boolean>(uiShows('Travel to'))), 'a wild area cannot be picked');
  await d.press('ArrowLeft', 250);
  await d.press('ArrowDown', 250);
  await d.press('ArrowDown', 250);
  await d.press('z', 400);
  check(await d.eval<boolean>(uiShows('Travel to Wickham')), 'Wickham can be picked');
  await d.shot('174_ask');
  const clock = await d.eval<number>('glimwake.session.state.clock');
  await d.press('z', 300);
  await d.shot('175_leaving');
  await d.until(`${world}.map.id === 'wickham' && !${world}.busy`, 8000);
  await d.wait(500);
  await d.shot('176_wickham_lamp');
  const s = await b.st();
  check(s.x === 20 && s.y === 11, 'arrived below the Waylamp');
  check((await d.eval<number>('glimwake.session.state.clock')) - clock < 10, 'travelling takes no time');
  await b.goTo(22, 12);
  await log('Travelled to Wickham');

  // Indoors the map opens, but nobody travels.
  await enter('lamp_house', 6, 6, 'up');
  await openMap();
  check(await d.eval<boolean>(uiShows('Step outside')), 'no travelling from indoors');
  await d.press('z', 300);
  await d.shot('177_indoors');
  await close();
  check((await b.st()).map === 'lamp_house', 'still indoors');

  // A town reached for the first time: the lamp is dark until it is touched.
  await setHour(22);
  await enter('drowned_market', 24, 24, 'up');
  await d.wait(2500);
  await d.shot('178_market_dark');
  await openMap();
  check(await d.eval<boolean>(uiShows('lamp here is dark')), 'the Market lamp is dark');
  await d.shot('179_map_dark_lamp');
  await close();
  await b.use(24, 22);
  await b.settle();
  check(await flag('waylamp_drowned_market'), 'the lamp is lit');
  await d.wait(1200);
  await d.shot('180_market_lit');
  await b.use(24, 22);
  await d.until(uiShows('Arrows: Look around'), 5000);
  await close();
  await enter('sunken_streets', 25, 8, 'down');
  await openMap();
  await d.shot('181_full_map');
  await d.press('ArrowUp', 250);
  await d.press('z', 400);
  await d.press('z', 300);
  await d.until(`${world}.map.id === 'drowned_market' && !${world}.busy`, 8000);
  await b.settle();
  check((await b.st()).y === 23, 'back at the Market lamp from the wild');
  await log('Travelled from the Sunken Streets');
}

async function partEighteen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await strongTeam();
  await setHour(12);
  check((await quest('low_tide'))?.stage === 0, 'Act 3 starts by itself in an old save');
  await d.eval(`void ${world}.enter('drowned_market', 21, 24, 'up')`);
  await d.wait(1600);
  await d.shot('201_chapter_card');
  await b.settle();
  check(await flag('chapter3_card'), 'the chapter card played');
  await enter('counting_house', 6, 6, 'up');
  await b.use(6, 4);
  await b.settle();
  check((await quest('low_tide'))?.stage === 1, 'Ysolde sends you to the old market hall');

  await enter('drowned_market', 9, 27, 'down');
  check(!(await d.eval<boolean>(`${world}.npcs.has('maren')`)), 'Maren has left the jetty');
  await d.eval(`glimwake.session.state.flags.beat_odo = true`);
  await enter('sunken_streets', 43, 12, 'down');
  await d.shot('202_hush_in_the_hall');
  b.shots = { command: '203_hush_battle' };
  await b.goTo(43, 15);
  await b.settle();
  check((await flag('beat_hush_d')) && (await quest('low_tide'))?.stage === 2, 'the Hush are beaten');
  await d.shot('204_maren');
  await b.use(43, 18);
  await b.settle();
  await log('Market hall');

  await d.eval(`glimwake.session.state.flags.beat_lamp_patrol = true`);
  await enter('sunken_streets', 28, 33, 'left');
  await d.eval(`(() => { const w = ${world}; w.safe = 99; w.wild.clear(); })()`);
  await d.shot('205_scarf');
  await b.goTo(25, 33);
  await d.hold('ArrowLeft', 300);
  await d.until(uiShows('KNITTED'), 15000, () => d.press('z', 300));
  await d.shot('206_tamsin');
  await d.until(uiShows('Do not come back'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('207_note');
  await b.settle();
  check((await quest('low_tide'))?.stage === 3 && (await bag('striped_scarf')) === 0, 'Tamsin keeps the scarf');
  check(!(await d.eval<boolean>(`${world}.npcs.has('tamsin')`)), 'Tamsin has gone');
  await log('Scarf');
}

async function partNineteen(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await setHour(12);
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.low_tide = { stage: 3, done: false }; for (const f of ['met_ysolde', 'chapter3_card', 'beat_hush_d']) s.flags[f] = true; s.lastHeal = { map: 'market_inn', x: 5, y: 4 }; })()`);
  // With one usable Glim she waits.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.hp = i ? 0 : 30; })`);
  await enter('counting_house', 6, 6, 'up');
  await b.use(6, 4);
  await d.until(uiShows('only deal in pairs'), 15000, () => d.press('z', 300));
  await d.shot('211_waits_for_two');
  await b.settle();
  check((await b.st()).map === 'counting_house' && !(await flag('beat_ysolde')), 'no battle with a single Glim');
  // Losing sends you back to rest.
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 5; g.hp = 1; })`);
  await b.use(6, 4);
  await arrive('market_inn');
  check((await flag('ysolde_told')) && !(await flag('chapter3')), 'losing to Ysolde is not the end');
  await log('Lost once');

  await surelyWins();
  await setHour(22);
  await enter('drowned_market', 23, 18, 'left');
  b.shots = { command: '212_ysolde_battle' };
  await b.use(22, 18);
  await winAgainst('ysolde');
  await d.until(uiShows('tears the Hush'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('213_page_torn');
  await b.settle();
  check((await flag('chapter3')) && !!(await quest('low_tide'))?.done && (await bag('silver_lantern')) === 5, 'Chapter 3 is complete');
  await d.shot('214_after');
  // The save that later chapters start from, with a team at a normal level.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.level = 26 - i; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 50; }); glimwake.session.saves.save(1, glimwake.session.state)`);
  writeFileSync(`${dir}/chapter3.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await log('Ysolde');

  // The story goes on in what people say, and nothing is left hanging.
  await setHour(12);
  await d.eval(`glimwake.session.state.quests.lost_ledger = { stage: 1, done: true }`); // or she would offer that job first
  for (const [map, x, y, tx, ty, words, shot] of [['drowned_market', 9, 30, 8, 30, 'the price of eels', '215_maren_after'], ['drowned_market', 25, 19, 25, 18, 'a goose', '216_lark_after'], ['counting_house', 6, 6, 6, 4, 'runs to Galehook', '217_ysolde_after'], ['lamp_house', 6, 6, 6, 4, 'Old silver', '218_orlo_after']] as const) {
    await enter(map, x, y, 'up');
    const at = map === 'lamp_house' ? await d.eval<{ x: number; y: number }>(`(({ x, y }) => ({ x, y }))(${world}.npcs.get('orlo'))`) : { x: tx, y: ty };
    await b.use(at.x, at.y);
    await d.until(uiShows(words), 12000, () => d.press('z', 300));
    await d.shot(shot);
    await b.settle();
  }
  await log('Afterwards');
}

const shows = async (text: string, note: string) => check(await d.eval<boolean>(uiShows(text)), note);
const stage = () => d.eval<string>(`glimwake.game.scene.getScene('Battle').probe.stage`);

async function partFortyFive(): Promise<void> {
  await resume('m4-chapter5-done', 'tests/fixtures');
  await setHour(12);
  await enter('palefrost', 21, 14, 'left');
  // While walking, a number does nothing.
  await d.press('1', 400);
  check(!(await b.st()).captured, 'numbers do nothing while walking');
  await d.press('m', 400);
  await d.shot('460_menu_keys');
  for (const [key, words] of [['1', 'Your Glims'], ['2', 'Bag'], ['3', 'Echo reactions'], ['4', 'Quests'], ['5', 'Map'], ['8', 'Always run']] as const) {
    await d.press(key, 500);
    await shows(words, `${key} opens its screen`);
    if (key === '1') await d.shot('461_key_one');
    await d.press('x', 400);
    await shows('Title screen', `back in the menu after ${key}`);
  }
  await d.press('0', 400);
  check(!(await b.st()).captured, '0 closes the menu');
  // With nobody to fight again, 6 is refused.
  await d.eval(`(() => { const s = glimwake.session.state; window.keep = [s.flags, s.quests]; s.flags = {}; s.quests = {}; })()`);
  await d.press('m', 400);
  await d.press('6', 400);
  await shows('Title screen', 'a closed entry stays closed');
  await d.press('x', 300);
  await d.eval(`[glimwake.session.state.flags, glimwake.session.state.quests] = window.keep`);
  await log('Number keys');

  await d.press('m', 400);
  await d.press('3', 400);
  await d.shot('462_journal');
  for (let i = 0; i < 3; i++) await d.press('ArrowDown', 80);
  await d.press('z', 400);
  for (const name of ['burn', 'poison', 'chill', 'daze', 'sleep']) {
    await d.shot(`463_status_${name}`);
    await d.press('ArrowDown', 200);
  }
  await d.press('x', 300);
  await d.press('ArrowDown', 80);
  await d.press('z', 400);
  await d.shot('464_type_chart');
  for (let i = 0; i < 2; i++) await d.press('x', 300);
  await d.press('8', 400);
  await d.press('ArrowUp', 80);
  for (let i = 0; i < 12 && !(await d.eval<boolean>(uiShows('See what every key does'))); i++) await d.press('ArrowUp', 80);
  await d.press('z', 400);
  await shows('Main menu shortcuts', 'the controls page lists the new keys');
  await d.shot('474_controls');
  await log('Journal');
}

async function partFortySix(): Promise<void> {
  await resume('m4-chapter5-done', 'tests/fixtures');
  await setHour(12);
  // A rebattle with Edda, with as much on the HUD as it can hold.
  await openRebattle();
  await d.press('z', 500);
  for (let i = 0; i < 3; i++) await d.press('ArrowDown', 80);
  await d.press('z', 200);
  await command();
  await d.shot('465_double_plain');
  await d.press('i', 400);
  await shows('On the field', 'I opens the field page');
  await d.shot('466_field_plain');
  await d.press('i', 300);
  check((await stage()) === 'command', 'I closes it again');
  await d.eval(`(() => {
    const s = glimwake.game.scene.getScene('Battle'), e = s.engine;
    ['burn', 'chill', 'poison', 'sleep'].forEach((id, i) => { const c = e.all()[i]; e.status.set(c.glim.uid, { id, turns: 3 }); s.mons.get(c.id).data.status = id; Object.assign(c.stages, { atk: 2, def: -1, spe: 1 }); s.mons.get(c.id).marks = { ...c.stages }; });
    e.echo = { type: 'frost', by: '1-0', side: 1, setTurn: e.turn }; s.drawEcho(e.echo);
    e.mist = [2, 0]; e.gustLane = [0, 3]; s.setMist(0, true); s.drawFields(); s.tags(new Map());
  })()`);
  await d.wait(400);
  await d.shot('467_double_full');
  await d.press('i', 400);
  await d.shot('468_field_full');
  for (const title of ['Status effects', 'Type chart', 'Echo reactions', 'On the field']) {
    await d.press('ArrowRight', 300);
    await shows(title, `page: ${title}`);
  }
  await d.press('x', 300);
  await d.press('z', 200);
  for (let i = 0; i < 5; i++) {
    await d.shot(`469_fight_${i}`);
    await d.press('ArrowDown', 100);
  }
  await d.press('i', 300);
  await shows('On the field', 'I works while choosing a move');
  await d.press('x', 300);
  check((await stage()) === 'fight', 'and returns to the moves');
  const targeting = () => d.eval<boolean>(`glimwake.game.scene.getScene('Battle').probe.target >= 0`);
  for (let i = 0; i < 4 && !(await targeting()); i++) {
    // Moves that need no target move on to the next Glim or ally: choose the one with a single target.
    const n = await d.eval<number>(`(() => { const s = glimwake.game.scene.getScene('Battle'), c = s.engine.byId(s.probe.id); return c.glim.moves.findIndex((m) => s.moveData(m).target === 'enemy' && s.engine.canUseMove(c, m)); })()`);
    if (n < 0) break;
    while ((await d.eval<number>(`glimwake.game.scene.getScene('Battle').probe.cur`)) !== n) await d.press('ArrowDown', 80);
    await d.press('z', 200);
  }
  check(await targeting(), 'choosing a target');
  await d.shot('470_target');
  await d.press('i', 300);
  await d.press('x', 300);
  check(await targeting(), 'I returns to the target');
  await d.press('z', 300);
  await d.shot('471_planned');
  await log('Info pages');

  // A single battle against a wild Glim.
  await resume('m2-chapter1-done', 'tests/fixtures');
  await enter('mossback', 8, 18);
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('hollowstag', 20, 1, 0); void w.engage(g, true, 'right'); })()`);
  await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
  await command();
  await d.shot('472_single');
  await d.press('z', 200);
  await d.shot('473_single_moves');
  await b.settle();
  await log('Single');
}

async function partFortySeven(): Promise<void> {
  const oneLeft = () => d.eval(`glimwake.session.state.party.forEach((g, i) => { g.hp = i ? 0 : 30; })`);
  await resume('m2-chapter1-done', 'tests/fixtures');
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.embers = { stage: 3, done: false }; for (const f of ['chapter2_card', 'beat_haul_crew', 'beat_hush_c', 'beat_tamsin_2']) s.flags[f] = true; })()`);
  await setHour(10);
  await oneLeft();
  await enter('cinder_smithy', 6, 6, 'up');
  await b.use(6, 3);
  await d.until(uiShows('A forge takes two'), 30000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('480_brannoc_waits');
  await b.settle();
  check((await b.st()).map === 'cinder_smithy' && !(await flag('beat_brannoc')), 'Brannoc waits for two');
  await log('Brannoc');

  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes', 'pass_open', 'echo_open', 'chapter5_card', 'rowan_met', 'last_door_open', 'last_echo_seen', 'small_light', 'found_palefrost', 'found_snowfields');
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.fourth_note = { stage: 3, done: true }; s.quests.snow = { stage: 4, done: false }; })()`);
  await oneLeft();
  await enter('palefrost', 21, 14, 'left');
  await b.use(20, 13);
  await d.until(uiShows('Two at a time, dear'), 30000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('481_edda_waits');
  await b.settle();
  check((await b.st()).map === 'palefrost' && !(await flag('beat_edda')), 'Edda waits for two');
  await log('Edda');
}

/** Everything a rebattle must leave alone. */
const untouched = () => d.eval<string>(`(() => { const { party, bag, money, flags, defeated, quests, pos, lastHeal, clock } = glimwake.session.state; return JSON.stringify({ party, bag, money, flags, defeated, quests, pos, lastHeal, clock: Math.floor(clock / 5) }); })()`);
const foes = () => d.eval<number[]>(`glimwake.game.scene.getScene('Battle').engine.setup.enemies.flatMap((p) => p.glims.map((g) => g.level))`);
const openRebattle = async () => {
  await d.press('m', 400);
  await d.press('ArrowUp', 80); // the cursor wraps from the top to Close
  for (let i = 0; i < 4; i++) await d.press('ArrowUp', 80);
};
/** Plays the running battle until the Rebattle list is back. */
const finishPractice = async () => {
  await d.until(uiShows('Practice: no XP'), 240000, async () => {
    const s = await b.st();
    if (s.battle && !(await d.eval<boolean>(uiShows('Practice: no XP')))) await b.battleStep(s);
    else await d.wait(80);
  });
  await d.wait(500);
};
const command = () => d.until(`glimwake.game.scene.isActive('Battle') && glimwake.game.scene.getScene('Battle').probe.stage === 'command'`, 30000, () => d.press('z', 100));

async function partTwenty(): Promise<void> {
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  await enter('counting_house', 6, 6, 'up'); // indoors, far from every trainer
  // A tired team: practice heals a copy and leaves the real one tired.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.hp = i ? 0 : 7; })`);
  await openRebattle();
  await d.shot('220_menu');
  await d.press('z', 500);
  const before = await untouched();
  await d.shot('221_wardens');
  await d.press('ArrowDown', 200);
  await d.shot('222_ysolde');
  await d.press('ArrowRight', 300);
  await d.shot('223_mossback');
  for (let i = 0; i < 6; i++) await d.press('ArrowDown', 80);
  await d.shot('224_last_of_mossback');
  await d.press('ArrowRight', 300);
  await d.shot('225_cindermouth');
  await d.press('ArrowRight', 300);
  await d.shot('226_market');
  await log('Rebattle list');

  // Brannoc: round to the first tab, look at the closed buttons, then give up.
  await d.press('ArrowRight', 300);
  await d.press('z', 200);
  await command();
  check(JSON.stringify(await foes()) === '[24,24,24,26]', `Brannoc's levels: ${await foes()}`);
  await d.press('ArrowRight', 100);
  await d.press('z', 300);
  await d.shot('227_no_items');
  await d.press('ArrowLeft', 100);
  await d.press('ArrowDown', 100);
  await d.press('ArrowRight', 100);
  await d.shot('228_give_up');
  await d.press('z', 200);
  await finishPractice();
  await d.shot('229_back_on_the_list');
  check((await untouched()) === before, 'giving up changed nothing');
  await log('Gave up');

  // Kit and Kay: a win, in doubles.
  await d.press('ArrowRight', 300);
  const row = await d.eval<number>(`(() => { const f = glimwake.session.state.flags; return ['tamsin_1', 'pip', 'lyle', 'jory', 'sel'].filter((t) => f['beat_' + t]).length; })()`);
  for (let i = 0; i < row; i++) await d.press('ArrowDown', 80);
  await d.shot('230_twins');
  await d.press('z', 200);
  await command();
  await d.eval(`glimwake.game.scene.getScene('Battle').engine.setup.enemies[0].glims.forEach((g) => { g.hp = 1; })`);
  await d.shot('231_twins_battle');
  await finishPractice();
  check((await untouched()) === before, 'winning changed nothing');
  await log('Won');

  // The same again, but the team is worn out: a loss is no blackout.
  await d.press('z', 200);
  await command();
  await d.eval(`glimwake.game.scene.getScene('Battle').engine.setup.player.glims.forEach((g) => { g.hp = 1; g.level = 1; })`);
  await finishPractice();
  check((await untouched()) === before, 'losing changed nothing');
  await d.press('x', 500);
  await b.settle();
  check((await b.st()).map === 'counting_house', 'still indoors after a loss');
  await d.shot('232_after');

  // Leaving the list without a battle returns to the menu, and doubles need two Glims.
  await d.eval(`glimwake.session.state.party.splice(1)`);
  await openRebattle();
  await d.press('z', 500);
  await d.press('ArrowDown', 200);
  await d.shot('233_needs_two');
  await d.press('z', 400);
  check(!(await b.st()).battle, 'no doubles with a single Glim');
  await d.press('x', 400);
  check(await d.eval<boolean>(uiShows('Title screen')), 'back in the menu');
  await d.press('x', 400);
  await b.settle();
  await log('Rebattles');
}

async function partTwentyOne(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await setHour(12);
  const levels = () => d.eval<string>("glimwake.session.state.party.map((g) => g.level + ':' + g.xp).join(' ')");
  // At the cap, one XP short of it, above it, and far below.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.level = [30, 29, 33, 18][i]; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 70; if (i === 1) g.xp = Math.floor(0.8 * 30 ** 3) - 1; })`);
  const before = (await levels()).split(' ');
  await enter('mossback', 8, 18);
  await d.press('m', 400);
  await d.shot('240_menu_cap');
  await d.press('z', 400);
  await d.shot('241_at_the_cap');
  await d.press('z', 300);
  await d.press('z', 500);
  await d.shot('242_stats');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);

  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('filamite', 12, 0, 1); void w.engage(g, true, 'down'); })()`);
  await d.until(uiShows('reached the level cap'), 60000, async () => {
    const s = await b.st();
    if (s.battle && s.stage) await b.battleStep(s);
    else await d.wait(30);
  });
  await d.shot('243_reached');
  await b.settle();
  const after = (await levels()).split(' ');
  check(after[0] === before[0] && after[2] === before[2], `Glims at or above the cap stay as they are: ${before} -> ${after}`);
  check(after[1] === `30:${Math.floor(0.8 * 30 ** 3)}` && after[3] !== before[3], `the others grow up to it: ${before} -> ${after}`);
  await log('Cap in battle');

  // Each difficulty in turn.
  for (const [difficulty, text] of [['hard', 'Level cap 28'], ['story', ''], ['normal', 'Level cap 30']]) {
    await d.eval(`glimwake.session.state.difficulty = '${difficulty}'`);
    await d.press('m', 400);
    check((await d.eval<boolean>(uiShows('Level cap'))) === !!text && (!text || (await d.eval<boolean>(uiShows(text)))), `${difficulty}: ${text || 'no cap'}`);
    for (let i = 0; i < 3; i++) await d.press('ArrowUp', 60);
    await d.press('z', 400);
    for (let i = 0; i < 3; i++) await d.press('ArrowUp', 60);
    await d.shot(`244_options_${difficulty}`);
    for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  }

  // Beating the Warden raises it.
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.low_tide = { stage: 3, done: false }; for (const f of ['met_ysolde', 'chapter3_card', 'beat_hush_d']) s.flags[f] = true; })()`);
  await surelyWins();
  await enter('counting_house', 6, 6, 'up');
  await b.use(6, 4);
  await winAgainst('ysolde');
  await d.until(uiShows('Level cap raised to 33'), 60000, () => d.press('z', 150));
  await d.wait(400);
  await d.shot('245_raised');
  await b.settle();
  check((await levels()).split(' ').every((g) => g.startsWith(`${SURE_LEVEL}:`)), 'no Glim above the cap lost a level');
  await log('Cap raised');
}

async function partTwentyTwo(): Promise<void> {
  await resume('m3-chapter3-done', 'tests/fixtures');
  // A full team with every sprite size, one and two types, a fainted Glim and a long nickname.
  await d.eval(`(() => { const s = glimwake.session.state; const [lead] = s.party; const kinds = ['wickhound', 'cargolem', 'shroudsail', 'porchmoth', 'puffkin', 'snailor'];
    s.party = kinds.map((species, i) => ({ ...structuredClone(lead), uid: lead.uid + i, species, level: 26 - i, hp: [60, 70, 50, 0, 25, 9][i], alt: i === 5, nickname: i === 2 ? 'Wwwwwwwwww' : undefined })); })()`);
  const order = () => d.eval<string>(`glimwake.session.state.party.map((g) => g.species).join(' ')`);
  await enter('mossback', 8, 18);
  await d.press('m', 400);
  await d.press('z', 400);
  await d.press('z', 300);
  for (let i = 0; i < 3; i++) await d.press('ArrowDown', 80); // Move to...
  await d.press('z', 400);
  await d.shot('250_menu_swap');
  await d.press('ArrowDown', 100);
  await d.press('z', 400);
  check((await order()).startsWith('cargolem wickhound'), `swapped in the menu: ${await order()}`);
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);

  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('filamite', 12, 0, 1); void w.engage(g, true, 'down'); })()`);
  await command();
  await d.eval(`(() => { const e = glimwake.game.scene.getScene('Battle').engine; e.status.set(e.setup.player.glims[2].uid, { id: 'poison', turns: 3 }); })()`);
  await d.press('ArrowDown', 100);
  await d.press('z', 400);
  await d.shot('251_battle_swap');
  await d.press('ArrowDown', 150);
  await d.shot('252_battle_swap_next');
  await d.press('z', 200);
  await command();
  check(await d.eval<boolean>(`glimwake.game.scene.getScene('Battle').engine.active[0][0].glim.species === 'shroudsail'`), 'the chosen Glim is fighting');

  // The same list for items: a Rekindle is only for the fainted one.
  await d.eval(`(() => { const s = glimwake.game.scene.getScene('Battle').engine.setup; Object.keys(s.bag).forEach((k) => delete s.bag[k]); s.bag.rekindle = 1; })()`);
  await d.press('x', 200);
  await d.press('z', 200); // Fight and back, which reads the bag again
  await d.press('x', 200);
  await d.press('ArrowRight', 100);
  await d.press('z', 300);
  await d.press('z', 300);
  await d.shot('254_use_item_on');
  await d.press('z', 200);
  await command();
  check(await d.eval<boolean>(`glimwake.game.scene.getScene('Battle').engine.setup.player.glims[3].hp > 0`), 'Porchmoth is up again');

  // A fainted Glim must be replaced, and X does not close that list.
  await d.eval(`(() => { const e = glimwake.game.scene.getScene('Battle').engine; e.active[0][0].glim.hp = 1; e.status.set(e.active[0][0].glim.uid, { id: 'poison', turns: 3 }); })()`);
  await d.press('z', 200); // Fight
  for (let i = 0; i < 4; i++) await d.press('ArrowDown', 60); // Rest, so that the poison decides
  await d.press('z', 200);
  await d.until(uiShows('Who goes next?'), 30000, () => d.wait(80));
  await d.press('x', 200);
  check(await d.eval<boolean>(uiShows('Who goes next?')), 'someone has to go');
  await d.shot('253_who_goes_next');
  await d.press('z', 200);
  await b.settle();
  await log('Swaps');
}

const LAST_FORMS = ['hearthorn', 'moorwhal', 'verdantome', 'foundrake', 'belfright', 'yarnulf'];
/** A team for testing evolution: one XP short of a level, or at the cap. */
const makeTeam = (list: Array<[string, number]>, atCap = false) => d.eval(`(() => { const s = glimwake.session.state; const lead = s.party[0];
  s.party = ${JSON.stringify(list)}.map(([species, level], i) => ({ ...structuredClone(lead), uid: lead.uid + species, species, level, xp: Math.floor(0.8 * (level + ${atCap ? 0 : 1}) ** 3) - ${atCap ? 0 : 1}, hp: 70, nickname: undefined, friendship: species === 'scarfox' ? 170 : 70, moves: ['bump', 'quick_dash'] })); })()`);

/** The last forms: by level, after dark, by trust, and at the level cap. */
async function partTwentyThree(): Promise<void> {
  await resume('m3-chapter3-done', 'tests/fixtures');
  const party = async () => (await b.st()).party;
  const fightOne = async () => {
    await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('filamite', 12, 0, 1); void w.engage(g, true, 'down'); })()`);
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
  };
  await enter('mossback', 8, 18);

  await setHour(12);
  await makeTeam([['wickhound', 31], ['dispatter', 31], ['thornquill', 31], ['bellowtoad', 29], ['buzzbat', 24], ['scarfox', 24]]);
  await fightOne();
  await b.settle();
  let now = await party();
  for (const into of ['hearthorn', 'moorwhal', 'verdantome', 'foundrake', 'yarnulf', 'buzzbat']) check(now.includes(into), `${into} by day: ${now}`);
  await setHour(23);
  await makeTeam([['cargolem', 31], ['buzzbat', 24]]);
  await fightOne();
  await b.settle();
  now = await party();
  check(now.includes('belfright'), `Buzzbat changes at night: ${now}`);
  await log('Six last forms');

  // At the cap (33 on Normal) no level can be gained, but the change must still come. Saying no is respected.
  await makeTeam([['wickhound', 33], ['thornquill', 33]], true);
  await fightOne();
  await d.until(uiShows('memory is growing brighter'), 240000, async () => { const s = await b.st(); if (s.battle) await b.battleStep(s); else await d.press('z', 60); });
  await d.wait(300);
  await d.press('z', 400);
  await d.shot('260_evolving');
  await d.press('x', 200);
  await b.settle();
  check((await party()).startsWith('wickhound33'), 'the change can be stopped at the cap');
  await fightOne();
  await b.settle();
  check((await party()).startsWith('wickhound33'), 'it does not ask again');
  await d.eval(`glimwake.session.state.party.reverse()`);
  await fightOne();
  await b.settle();
  now = await party();
  check(now.includes('verdantome33') && now.includes('wickhound33'), `only the one that fought changes at the cap: ${now}`);
  await log('At the cap');
}

/** How the last forms look on the map, in battle, and in the menu. */
async function partTwentyFour(): Promise<void> {
  await resume('m3-chapter3-done', 'tests/fixtures');
  await enter('mossback', 8, 18);
  await setHour(12);
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 60; ${JSON.stringify(LAST_FORMS)}.forEach((n, i) => { const g = w.debugSpawn(n, 30, (i % 3 - 1) * 3, i < 3 ? -2 : 2); g.calm = 60; g.mode = 'idle'; g.wait = 60; g.face('down'); }); })()`);
  await d.wait(300);
  await d.shot('261_map');
  await makeTeam([['hearthorn', 34], ['moorwhal', 34], ['verdantome', 34], ['foundrake', 34], ['belfright', 34], ['yarnulf', 34]], true);
  for (const [i, foe] of LAST_FORMS.entries()) {
    await d.eval(`(() => { const s = glimwake.session.state; const t = ${JSON.stringify(LAST_FORMS)}; s.party.forEach((g) => { g.hp = 90; }); s.party.unshift(s.party.splice(s.party.findIndex((g) => g.species === t[(${i} + 1) % 6]), 1)[0]); const w = ${world}; w.wild.clear(); w.safe = 0; const g = w.debugSpawn('${foe}', 20, 0, 1); void w.engage(g, true, 'down'); })()`);
    b.shots = { command: `262_battle_${foe}` };
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`);
    await b.settle();
  }
  await d.press('m', 400);
  await d.press('z', 400);
  await d.press('z', 300);
  await d.press('z', 500);
  await d.shot('263_stats');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  await log('Last forms seen');
}

/** Every journal page must fit on its paper: once with every Glim met, once with only those that still give a hint. */
async function partTwentyFive(): Promise<void> {
  await resume('m3-chapter3-done', 'tests/fixtures');
  await enter('mossback', 8, 18);
  const PAPER_BOTTOM = 250;
  const STORY_TOP = 177; // the list of places on the right must end above the story
  const pages = [...SPECIES_LIST].sort((a, b) => a.num - b.num);
  for (const hints of [false, true]) {
    const seen = pages.filter((s) => !hints || s.evolutions.length).map((s) => s.id);
    await d.eval(`Object.assign(glimwake.session.state.journal, { seen: ${JSON.stringify(seen)}, bonded: ${JSON.stringify(seen)} })`);
    await d.press('m', 400);
    for (let i = 0; i < 2; i++) await d.press('ArrowDown', 80);
    await d.press('z', 500);
    await d.press('z', 500);
    for (const { id } of pages) {
      const low = await d.eval<string[]>(`(() => { const out = []; const walk = (o) => { if (o.type === 'BitmapText') { const r = o.getBounds(); if (r.x > 175 && r.bottom > (r.x > 300 ? ${STORY_TOP} : ${PAPER_BOTTOM})) out.push(o.text); } (o.list ?? []).forEach(walk); }; glimwake.game.scene.getScenes(true).forEach((q) => q.children.list.forEach(walk)); return out; })()`);
      check(!low.length, `the ${id} page fits: ${low.join(' / ')}`);
      const over = await d.eval<string[]>(`(() => { const t = []; const walk = (o) => { if (o.type === 'BitmapText' && o.text) { const r = o.getBounds(); if (r.x > 175 && r.y > 170) t.push({ r, s: o.text }); } (o.list ?? []).forEach(walk); }; glimwake.game.scene.getScenes(true).forEach((q) => q.children.list.forEach(walk)); t.sort((p, q) => p.r.y - q.r.y); return t.filter((q, i) => i && q.r.y < t[i - 1].r.bottom - 2).map((q) => q.s); })()`);
      check(!over.length, `nothing on the ${id} page overlaps: ${over.join(' / ')}`);
      if (['wickhound', 'hearthorn', 'buzzbat', 'kitefinch', 'scarfox', 'yarnulf', 'gustrel', 'bellwether', 'globbit', 'driftlop', 'aurorabbit'].includes(id)) await d.shot(`264_journal_${id}_${hints ? 'hint' : 'met'}`);
      await d.press('ArrowDown', 60);
    }
    for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  }
  await log('Journal pages fit');
}

async function partTwentySix(): Promise<void> {
  const close = async () => { for (let i = 0; i < 10 && (await b.st()).captured; i++) await d.press('x', 300); };
  // Before the end of Chapter 3 the lift stays where it is.
  await resume('m3-chapter2-done', 'tests/fixtures');
  await setHour(12);
  await enter('drowned_market', 29, 8, 'up');
  await d.shot('270_market_station');
  await b.use(29, 6);
  await d.wait(900);
  await d.shot('271_lift_refused');
  await b.settle();
  check((await b.st()).map === 'drowned_market', 'no lift before Chapter 3 is done');

  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  await enter('drowned_market', 29, 8, 'up');
  await askSkipper(29, 6, 'Stay in the Market', 1);
  await d.press('z', 400);
  await b.settle();
  check((await b.st()).map === 'drowned_market', 'you can stay in the Market');
  await askSkipper(29, 6, 'Stay in the Market', 0);
  await d.press('z', 400);
  await arrive('galehook');
  await d.wait(700);
  await d.shot('272_arrival');
  await log('Rode the lift to Galehook');

  await b.goTo(21, 24);
  await d.wait(400);
  await d.shot('273_square');
  await b.use(22, 21);
  await b.settle();
  check(await flag(lampFlag('galehook')), 'the Waylamp is lit');
  await d.press('m', 400);
  for (let i = 0; i < 4; i++) await d.press('ArrowDown', 80);
  await d.press('z', 500);
  await d.until(uiShows('Arrows: Look around'), 5000);
  await d.shot('274_travel_map');
  await close();

  await b.goTo(16, 19);
  await arrive('gale_inn');
  await d.shot('275_inn');
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.hp = 1; })`);
  await b.use(3, 4);
  await d.wait(900);
  await d.shot('276_brisa');
  await b.settle();
  const inn = await d.eval<{ map: string; hp: number }>(`({ map: glimwake.session.state.lastHeal.map, hp: Math.min(...glimwake.session.state.party.map((g) => g.hp)) })`);
  check(inn.map === 'gale_inn' && inn.hp > 1, 'the inn heals the team and is remembered');
  await b.use(11, 5);
  await d.until(uiShows('Stored:'), 8000, () => d.press('z', 400));
  await close();
  await b.goTo(6, 8);
  await arrive('galehook');

  await b.goTo(27, 18);
  await arrive('kite_shop');
  await d.eval('glimwake.session.state.money = 5000');
  await b.use(6, 3);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  await d.press('ArrowDown', 200);
  await d.shot('277_summit_salve');
  await d.press('z', 350);
  await d.press('z', 350);
  await close();
  check((await bag('summit_salve')) === 1 && (await b.st()).money === 3900, 'Fenna sells a Summit Salve');
  await b.goTo(4, 7);
  await arrive('galehook');

  // The ledge behind the hedge, the mill, and the gate that stays shut.
  const lanterns = await bag('silver_lantern');
  await b.goTo(40, 16);
  await d.shot('278_ledge');
  await b.use(40, 15);
  await b.settle();
  check((await bag('silver_lantern')) === lanterns + 2, 'two Silver Lanterns on the ledge');
  await b.use(3, 18);
  await b.settle();
  await d.shot('279_mill');
  check((await bag('summit_salve')) === 2, 'a Summit Salve by the mill');
  await b.use(27, 6);
  await d.wait(900);
  await d.shot('280_gate');
  await b.settle();
  await b.use(28, 4);
  await b.settle();
  await b.use(24, 12);
  await d.wait(900);
  await d.shot('281_linnet');
  await b.settle();
  await b.use(22, 9);
  await d.wait(900);
  await d.shot('282_weather_house');
  await b.settle();
  await log('Saw Galehook by day');
}

async function partTwentySeven(): Promise<void> {
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(23);
  await enter('galehook', 21, 24, 'down');
  await d.wait(900);
  await d.shot('283_night');
  await b.use(22, 25);
  await b.settle();
  await b.goTo(4, 22);
  await arrive('osric_house');
  await b.use(6, 3);
  await d.wait(900);
  await d.shot('284_osric_night');
  await b.settle();
  await b.goTo(4, 7);
  await arrive('galehook');
  await askSkipper(20, 33, 'Stay here', 0);
  await d.press('z', 400);
  await arrive('drowned_market');
  await d.wait(500);
  await d.shot('285_back');
  await b.goTo(21, 10);
  await log('Rode back down');
}

const onSolidGround = () => d.eval<boolean>(`(() => { const { x, y } = glimwake.session.state.pos; return !${world}.built.solid[y * ${world}.built.w + x]; })()`);
/** Wild Glims get in the way of timing, so some checks play without them. */
const noWilds = () => d.eval(`(() => { const w = ${world}; w.wild.clear(); w.wild.update = () => {}; })()`);

async function partTwentyEight(): Promise<void> {
  const G = 'galehook_cliffs';
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  await surelyWins();
  await enter('galehook', 27, 9, 'up');
  await b.use(27, 6);
  await b.settle();
  check(await flag('cliff_gate'), 'Hale opens the gate');
  await d.shot('290_gate_open');
  await askSkipper(7, 17, 'Maybe later', 0);
  await d.press('z', 300);
  await b.settle();
  check((await quest('weathervane'))?.stage === 0, 'Osric asks for feathers');
  // Part 29 fights the trainers.
  await d.eval(`['ansel', 'petra', 'cosmo', 'rope_team', 'nettie'].forEach((t) => { glimwake.session.state.flags['beat_' + t] = true; })`);
  await b.goTo(28, 0);
  await arrive(G);
  await noWilds();
  await d.wait(900);
  await d.shot('291_meadow');
  check(await onSolidGround(), 'the way in is on the ground');

  // Up to the terrace. A picture halfway, and the save must not remember the sky.
  await b.goTo(18, 38);
  await d.page.keyboard.down('ArrowUp');
  await d.until(`${world}.player.y <= 36`, 5000);
  await d.shot('292_flying');
  await d.page.keyboard.up('ArrowUp');
  check(await onSolidGround(), 'the saved place is never in the sky');
  await d.until(`${world}.player.y === 33 && !${world}.player.moving`, 5000);
  await b.goTo(45, 28);
  await b.use(45, 27);
  await b.settle();
  check((await bag('storm_feather')) === 1, 'a feather on the south island');
  await b.goTo(21, 24);
  await d.wait(300);
  await d.shot('293_vane_down');
  await b.use(22, 24);
  await d.wait(500);
  await d.shot('294_vane_up');
  check(await flag('wind_ridge'), 'the vane turns the ridge wind');
  await b.goTo(29, 14);
  await b.settle();
  await d.shot('295_ridge');
  await log('Flew up to the ridge');

  // The race: give up once, then win it.
  await askSkipper(29, 13, 'Not now', 0);
  await d.press('z', 300);
  await d.until(`!!${world}.race`, 15000, () => d.press('z', 200));
  await d.wait(1200);
  await d.shot('296_race');
  await d.until(`!${world}.race`, 15000);
  await d.until(uiShows('sandwich'), 5000);
  await d.shot('297_time_up');
  await b.settle();
  check((await b.st()).map === G && !(await quest('kite_race'))?.done, 'losing the race costs nothing');
  const salves = await bag('summit_salve');
  await b.use(26, 15);
  await d.wait(400);
  check(!(await flag('wind_ridge')), 'the same wind can be turned from the ridge');
  await askSkipper(29, 13, 'Not now', 0);
  await d.press('z', 300);
  await d.until(`!!${world}.race`, 15000, () => d.press('z', 200));
  await b.goTo(16, 41, { run: true });
  await b.settle();
  check(!!(await quest('kite_race'))?.done && (await bag('summit_salve')) === salves + 3, 'the race can be won');
  await d.shot('298_race_won');
  await log('Won the Kite Race');
}

async function partThirty(): Promise<void> {
  const G = 'galehook_cliffs';
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  // As part 28 leaves it: one feather found, the ridge wind turned up.
  await d.eval(`(() => { const s = glimwake.session.state; ['ansel', 'petra', 'cosmo', 'rope_team', 'nettie'].forEach((t) => { s.flags['beat_' + t] = true; });
    Object.assign(s.flags, { cliff_gate: true, wind_ridge: true, gc_feather_a: true, found_galehook: true }); s.picked.push('gc_feather_a'); s.bag.storm_feather = 1; s.quests.weathervane = { stage: 0, done: false }; s.quests.wind = { stage: 2, done: false }; })()`);
  await enter(G, 29, 14);
  await noWilds();
  // The second feather, the gully from its far end, and the summit.
  await b.goTo(44, 15);
  await b.use(45, 15);
  await b.settle();
  await b.goTo(39, 9);
  await d.wait(300);
  await d.shot('299_gully_vane');
  await b.use(40, 9);
  await d.wait(400);
  check(await flag('wind_gully'), 'the vane turns the gully wind');
  await b.goTo(10, 6);
  await b.use(9, 5);
  await b.settle();
  check((await quest('weathervane'))?.stage === 1 && (await bag('storm_feather')) === 3, 'three feathers');
  await b.goTo(17, 6);
  await d.wait(300);
  await d.shot('300_bell');
  await b.use(17, 5);
  await d.until(uiShows('rings over the cliffs'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('301_bell_rings');
  await b.settle();
  check((await quest('wind'))?.stage === 3, 'the bell rings');
  await b.goTo(29, 2);
  await d.wait(300);
  await d.shot('302_pass');
  await b.use(29, 1);
  await b.settle();
  await log('Reached the summit');

  // Save, reload, and go all the way down.
  const text = await saveNow();
  writeFileSync(`${dir}/cliffs.json`, text);
  await resume('cliffs');
  await noWilds();
  check((await b.st()).map === G && (await flag('wind_gully')), 'the vanes stay as they were after loading');
  await d.press('m', 400);
  for (let i = 0; i < 4; i++) await d.press('ArrowDown', 80);
  await d.press('z', 500);
  await d.until(uiShows('Arrows: Look around'), 5000);
  await d.shot('303_travel_map');
  for (let i = 0; i < 6 && (await b.st()).captured; i++) await d.press('x', 300);
  await b.goTo(24, 45);
  await arrive('galehook');
  await b.use(7, 17);
  await d.wait(900);
  await d.shot('304_osric');
  await b.settle();
  check(!!(await quest('weathervane'))?.done && !(await bag('storm_feather')), 'Osric finishes his weathervane');
  await log('Back in the village');
}

async function partTwentyNine(): Promise<void> {
  const G = 'galehook_cliffs';
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  await surelyWins();
  await enter(G, 13, 31, 'left');
  await noWilds();
  // Stepping into a gust carries you off; between gusts there is time to walk through.
  const phase = (from: number, to: number) => d.until(`(() => { const t = ${world}.gustT % 3.6; return t >= ${from} && t < ${to}; })()`, 9000);
  await phase(1.5, 1.8);
  await d.shot('305_gust_warning');
  await phase(2.1, 2.4);
  await d.press('ArrowLeft', 900);
  const blown = await b.st();
  await d.shot('306_blown');
  check(blown.y < 30, `the gust carries you off (${blown.x},${blown.y})`);
  await b.goTo(13, 31);
  await phase(0, 0.2);
  await d.shot('307_calm');
  await d.page.keyboard.down('Shift');
  await d.hold('ArrowLeft', 900);
  await d.page.keyboard.up('Shift');
  const through = await b.st();
  check(through.x <= 10 && through.y === 31, `you can cross between gusts (${through.x},${through.y})`);
  const silver = await bag('silver_lantern');
  await b.use(6, 30);
  await b.settle();
  check((await bag('silver_lantern')) === silver + 3, 'Silver Lanterns in the nook');
  await log('Crossed the gusts');

  for (const [id, x, y, at] of [['ansel', 22, 27, [21, 27]], ['petra', 33, 25, [32, 25]], ['cosmo', 32, 12, [31, 12]], ['rope_team', 22, 12, [22, 13]], ['nettie', 23, 2, [22, 2]]] as const) {
    await enter(G, at[0], at[1], 'down');
    await noWilds();
    await surelyWins();
    b.shots = { command: `308_${id}` };
    await b.use(x, y);
    await winAgainst(id);
  }
  await log('Beat the cliff trainers');
  await b.settle();
  await openRebattle();
  await d.press('z', 500);
  for (let i = 0; i < 4; i++) await d.press('ArrowRight', 200);
  await d.shot('308_rebattle_tab');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 300);

  for (const [i, sp] of [[0, 'gustrel'], [1, 'bellwether']] as const) {
    await enter(G, 16, 3, 'down');
    await noWilds();
    await d.eval(`${world}.debugSpawn('${sp}', 30, 1, 0)`);
    await d.wait(200);
    await d.shot(`309_${sp}_map`);
    b.shots = { command: `309_${sp}_battle` };
    const w = (await wilds())[0];
    if (w) await b.goTo(w.x, w.y, { near: true, bump: true }).catch(() => {});
    if (w) await b.use(w.x, w.y).catch(() => {});
    await b.settle();
    if (i) await log('Met the new Glims');
  }
  await enter(G, 24, 40, 'up');
  await setHour(23);
  await d.wait(900);
  await d.shot('310_night');
}

const cliffTrainersBeaten = () => d.eval(`['ansel', 'petra', 'cosmo', 'rope_team', 'nettie'].forEach((t) => { glimwake.session.state.flags['beat_' + t] = true; })`);

async function partThirtyOne(): Promise<void> {
  const G = 'galehook_cliffs';
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  check((await quest('wind'))?.stage === 0, 'Act 4 starts by itself in an old save');
  await d.eval(`void ${world}.enter('galehook', 24, 14, 'up')`);
  await d.wait(1600);
  await d.shot('311_chapter_card');
  await b.settle();
  check(await flag('chapter4_card'), 'the chapter card played');
  await b.use(24, 12);
  await d.wait(900);
  await d.shot('312_linnet');
  await b.settle();
  check((await quest('wind'))?.stage === 1, 'Linnet sends you up the cliffs');

  await surelyWins();
  await cliffTrainersBeaten();
  await enter(G, 8, 3, 'right');
  await noWilds();
  await d.shot('313_summit');
  b.shots = { command: '314_hush_battle' };
  await b.goTo(12, 3);
  await b.settle();
  check((await flag('beat_hush_e')) && (await flag('beat_hush_f')) && (await quest('wind'))?.stage === 2, 'both agents are beaten');
  check(!(await d.eval<boolean>(`${world}.npcs.has('hushG')`)), 'the agents have gone');
  await b.use(15, 5);
  await d.wait(900);
  await d.shot('315_kestra_asks');
  await b.settle();
  await b.use(17, 5);
  await d.until(uiShows('NEVER'), 20000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('316_tamsin_lands');
  await b.settle();
  check((await quest('wind'))?.stage === 3, 'the bell rings');

  // Losing to Tamsin is allowed.
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 5; g.hp = 1; g.xp = 100; })`);
  await b.use(14, 3);
  b.shots = { command: '317_tamsin_battle' };
  await b.settle();
  check((await b.st()).map === G && (await quest('wind'))?.stage === 4, 'the story goes on after Tamsin, win or lose');
  check(!(await d.eval<boolean>(`${world}.npcs.has('tamsin')`)), 'Tamsin has gone ahead');
  await b.use(28, 2);
  await b.settle();
  await b.use(29, 1);
  await d.wait(900);
  await d.shot('318_gate_still_shut');
  await b.settle();
  await log('Act 4 up to Tamsin');
}

async function partThirtyTwo(): Promise<void> {
  const G = 'galehook_cliffs';
  await resume('m3-chapter3-done', 'tests/fixtures');
  await setHour(12);
  await cliffTrainersBeaten();
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.wind = { stage: 4, done: false }; for (const f of ['chapter4_card', 'cliff_gate', 'beat_hush_e', 'beat_hush_f', 'found_galehook', 'found_galehook_cliffs']) s.flags[f] = true; s.lastHeal = { map: 'gale_inn', x: 3, y: 5 }; })()`);
  // With one usable Glim she waits.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.hp = i ? 0 : 30; })`);
  await enter(G, 14, 5, 'right');
  await noWilds();
  await b.use(15, 5);
  await d.until(uiShows('no fun with one'), 20000, () => d.press('z', 300));
  await d.shot('321_waits_for_two');
  await b.settle();
  check((await b.st()).map === G && !(await flag('beat_kestra')), 'no battle with a single Glim');
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 5; g.hp = 1; })`);
  await b.use(15, 5);
  await arrive('gale_inn');
  check((await flag('kestra_told')) && !(await flag('chapter4')), 'losing to Kestra is not the end');
  await log('Lost once');

  await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 60; g.xp = Math.floor(0.8 * 60 ** 3); g.hp = 130; })`);
  await enter(G, 14, 5, 'right');
  await noWilds();
  b.shots = { command: '322_kestra_battle' };
  await b.use(15, 5);
  await winAgainst('kestra');
  await d.until(uiShows('starts to laugh'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('323_she_laughs');
  await d.until(uiShows('She jumps'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('324_she_jumps');
  await b.settle();
  check((await flag('chapter4')) && !!(await quest('wind'))?.done && (await bag('summit_salve')) === 5, 'Chapter 4 is complete');
  // The save that later chapters start from, with a team at a normal level.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.level = 32 - i; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 70; }); glimwake.session.saves.save(1, glimwake.session.state)`);
  writeFileSync(`${dir}/chapter4.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await log('Kestra');

  for (const [map, x, y, tx, ty, hour, words, shot] of [
    ['galehook', 31, 22, 31, 23, 12, 'Forty laps', '326_kestra_after'], ['galehook', 24, 13, 24, 12, 12, 'You rang it', '327_linnet_after'], ['galehook', 27, 8, 27, 6, 12, 'Every hour', '328_hale_after'],
    ['kite_shop', 6, 5, 6, 3, 12, 'off the wall', '329_fenna_after'], ['galehook', 23, 12, 23, 10, 22, 'hat full of eggs', '330_kestra_night'], ['lamp_house', 6, 6, 6, 4, 12, 'count along', '331_orlo_after'],
  ] as const) {
    await setHour(hour);
    await enter(map, x, y, 'up');
    const at = map === 'lamp_house' ? await d.eval<{ x: number; y: number }>(`(({ x, y }) => ({ x, y }))(${world}.npcs.get('orlo'))`) : { x: tx, y: ty };
    await b.use(at.x, at.y);
    await d.until(uiShows(words), 12000, () => d.press('z', 300));
    await d.wait(700);
    await d.shot(shot);
    for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
    await b.settle();
  }
  await log('Afterwards');
}

/** Talks to somebody or uses something, and takes a picture once it says these words. */
async function hear(x: number, y: number, words: string, shot?: string): Promise<void> {
  await b.use(x, y);
  await d.until(uiShows(words), 12000, () => d.press('z', 300));
  await d.wait(700);
  if (shot) await d.shot(shot);
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  await b.settle();
}

async function partThirtyThree(): Promise<void> {
  const [G, P] = ['galehook_cliffs', 'palefrost'];
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await enter(G, 29, 3, 'up');
  await noWilds();
  await d.wait(500);
  await d.shot('331_snow_in_the_pass');
  await hear(29, 1, 'Through!', '332_hale_digs_through');
  check(await flag('pass_open'), 'the pass is open');
  await hear(31, 2, 'open for once');
  await b.goTo(29, 0);
  await arrive(P);
  await d.wait(900);
  await d.shot('333_arrival');
  await log('Walked over the pass');
  await b.goTo(23, 23);
  await d.wait(300);
  await d.shot('334_square');
  await hear(24, 23, 'I had it right here', '335_anders');
  await hear(25, 22, 'The snowman does not');
  await hear(21, 20, 'handprint');
  check(await flag(lampFlag(P)), 'the Waylamp is lit');
  const pia = await standStill('pia');
  await hear(pia.x, pia.y, 'I did the big letters', '336_pia');
  await b.settle();
  check((await bag('name_tag')) === 1, 'Pia gives a name tag');
  await hear(18, 31, 'gave me a little grey lantern', '337_greta');
  await b.goTo(12, 32);
  await b.use(11, 32);
  await b.settle();
  await d.shot('338_pond');
  await b.goTo(41, 15, { run: true });
  await d.shot('339_alley');
  await b.use(41, 14);
  await b.settle();
  await hear(17, 13, 'Somebody kind', '340_statue');
  await b.use(16, 10);
  await b.settle();
  const picked = await d.eval<string[]>('glimwake.session.state.picked');
  check(['pf_pond', 'pf_alley', 'pf_wood'].every((id) => picked.includes(id)), 'all three secrets can be reached');
  await hear(21, 3, 'ROPED OFF');
  await hear(23, 5, 'firewood', '341_birk');
  await hear(27, 10, 'pinned to', '342_almanac_house');
  await b.settle();
  await d.press('m', 400);
  for (let i = 0; i < 4; i++) await d.press('ArrowDown', 80);
  await d.press('z', 500);
  await d.until(uiShows('Arrows: Look around'), 5000);
  await d.shot('343_travel_map');
  for (let i = 0; i < 10 && (await b.st()).captured; i++) await d.press('x', 300);
  // And back again: Hale keeps the way clear.
  await b.goTo(21, 41, { run: true });
  await arrive(G);
  check((await b.st()).y === 1, 'the pass works both ways');
  await log('Saw Palefrost by day');
}

async function partThirtyFour(): Promise<void> {
  const P = 'palefrost';
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await enter(P, 8, 24, 'up');
  await b.goTo(8, 23);
  await arrive('palefrost_inn');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.hp = 1; })');
  await hear(3, 3, 'how everybody is sleeping', '351_runa');
  const inn = await d.eval<{ map: string; hp: number }>('({ map: glimwake.session.state.lastHeal.map, hp: Math.min(...glimwake.session.state.party.map((g) => g.hp)) })');
  check(inn.map === 'palefrost_inn' && inn.hp > 1, 'the inn heals the team and is remembered');
  await enter('mikkel_shop', 4, 5, 'up');
  await d.eval('glimwake.session.state.money = 5000');
  await b.use(5, 3);
  await d.until(uiShows('In bag:'), 8000, () => d.press('z', 400));
  for (let i = 0; i < 2; i++) await d.press('ArrowDown', 200);
  await d.shot('352_cocoa');
  await d.press('z', 350);
  await d.press('z', 350);
  for (let i = 0; i < 10 && (await b.st()).captured; i++) await d.press('x', 300);
  check((await bag('hot_cocoa')) === 1 && (await b.st()).money === 3200, 'Mikkel sells Hot Cocoa');
  await enter('post_office', 5, 6, 'up');
  await hear(6, 3, 'for nobody', '353_signe');
  await hear(2, 3, 'Pigeonholes');
  await setHour(23);
  await enter('anders_house', 4, 6, 'up');
  await hear(6, 3, 'who is late', '354_anders_night');
  await b.goTo(4, 7);
  await arrive(P);
  await d.wait(900);
  await d.shot('355_night');
  await d.eval(`glimwake.session.state.flags.snow_ropes = true`);
  await hear(19, 25, 'grey lantern', '356_birk_night');
  // Somewhere to fight, to see what a battle here looks like.
  await d.eval(`void ${world}.run([{ battle: 'nettie' }])`);
  await d.until(`glimwake.game.scene.isActive('Battle')`, 15000, () => d.press('z', 300));
  await d.wait(4500);
  await d.shot('357_battle_in_the_snow');
  await log('Saw Palefrost at night');
}

/** Stops somebody who wanders, so they are still there when the bot arrives. Returns where they stand. */
const standStill = (id: string) => d.eval<{ x: number; y: number }>(`(() => { const n = ${world}.npcs.get('${id}'); n.def = { ...n.def, wander: 0 }; return { x: n.x, y: n.y }; })()`);
const setFlags = (...names: string[]) => d.eval(`${JSON.stringify(names)}.forEach((f) => { glimwake.session.state.flags[f] = true; })`);

async function partThirtyFive(): Promise<void> {
  const [P, S] = ['palefrost', 'snowfields'];
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await surelyWins();
  await enter(P, 21, 6, 'up');
  await hear(21, 3, 'ROPED OFF', '360_ropes');
  await hear(23, 5, 'Same number both times', '361_birk_opens');
  check(await flag('snow_ropes'), 'Birk opens the ropes');
  await d.shot('362_ropes_open');
  await b.goTo(21, 0, { run: true });
  await arrive(S);
  await noWilds();
  await d.wait(900);
  await d.shot('363_arrival');
  await hear(22, 40, 'POST 1');
  await b.goTo(22, 28, { run: true });
  await d.shot('364_lake');
  // One key press onto the ice carries you off, and you stop by yourself.
  const start = await b.st();
  await d.hold('ArrowUp', 350);
  await d.shot('365_sliding');
  await d.wait(2500);
  const slid = await b.st();
  check(start.y - slid.y > 2 && !slid.moving, `a slide goes on until something is in the way (${start.y} to ${slid.y})`);
  await d.shot('366_stopped');
  await b.goTo(23, 15);
  check((await b.st()).y === 15, 'the lake can be crossed');
  await hear(31, 14, 'packed with snow', '367_bench');
  await hear(23, 5, 'humming', '368_frozen_door');
  await b.use(15, 22);
  await b.settle();
  await d.shot('369_islet');
  await b.use(41, 14);
  await b.settle();
  await b.use(6, 22);
  await b.settle();
  await d.shot('370_way_round');
  await b.use(7, 30);
  await b.settle();
  const picked = await d.eval<string[]>('glimwake.session.state.picked');
  check(['sf_islet', 'sf_north', 'sf_woods', 'sf_firewood'].every((id) => picked.includes(id)), `the finds can be reached: ${picked.filter((id) => id.startsWith('sf_')).join(' ')}`);
  check(!picked.includes('sf_letter'), 'the letter waits for its quest');
  await b.goTo(23, 45, { run: true });
  await arrive(P);
  check((await b.st()).y <= 2, 'back in Palefrost');
  await log('Crossed the Snowfields and back');
}

/** Answers a choice once it is on screen, then lets the talk run out. */
async function answer(x: number, y: number, option: string, row: number, shot: string): Promise<void> {
  await askSkipper(x, y, option, row);
  await d.shot(shot);
  await d.press('z', 400);
  await b.settle();
}

async function partThirtySix(): Promise<void> {
  const [P, S] = ['palefrost', 'snowfields'];
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await surelyWins();
  await setFlags('snow_ropes');
  await enter(P, 23, 23, 'right');
  await hear(24, 23, 'I had it right here');
  await answer(24, 23, 'Maybe later', 0, '371_anders_asks');
  check((await quest('snowman'))?.stage === 0, 'Name the Snowman begins');
  await enter('post_office', 5, 6, 'up');
  await hear(6, 3, 'for nobody');
  await answer(6, 3, 'Maybe later', 0, '372_signe_asks');
  check((await quest('last_letter'))?.stage === 0, 'The Last Letter begins');
  await enter(S, 24, 28, 'up');
  await noWilds();
  await b.goTo(34, 22);
  await d.shot('373_letter_on_the_islet');
  await d.press('ArrowLeft', 200);
  await d.press('ArrowLeft', 200);
  await d.press('ArrowLeft', 200);
  await d.until(uiShows('For GRETA'), 12000, () => d.press('z', 300));
  await b.settle();
  check((await bag('last_letter')) === 1 && (await quest('last_letter'))?.stage === 1, 'the letter is found');
  await hear(31, 14, 'Forty winters', '374_names_on_the_bench');
  await b.settle();
  check((await quest('snowman'))?.stage === 1, 'the name is found');
  await enter(P, 23, 23, 'right');
  await answer(24, 23, 'Solveig', 0, '375_wrong_name');
  check(!(await flag('snowman_named')), 'a wrong name can be tried again');
  const cocoa = await bag('hot_cocoa');
  await answer(24, 23, 'Solveig', 1, '376_right_name');
  check((await quest('snowman'))?.done === true && (await bag('hot_cocoa')) === cocoa + 3, 'the snowman has a name');
  await hear(25, 22, 'Never late', '377_named_snowman');
  await hear(24, 23, 'going skating');
  const pia = await standStill('pia');
  await hear(pia.x, pia.y, 'S-O-L-V-E-I-G');
  const rekindles = await bag('rekindle');
  await b.use(18, 31);
  await d.until(uiShows('go skating'), 12000, () => d.press('z', 300));
  await d.shot('378_greta_reads');
  await b.settle();
  check((await quest('last_letter'))?.done === true && (await bag('last_letter')) === 0 && (await bag('rekindle')) === rekindles + 3, 'the letter arrives');
  await hear(18, 31, 'His name was Emil', '379_greta_after');
  await enter('post_office', 5, 6, 'up');
  await hear(6, 3, 'You delivered it', '380_signe_after');
  await log('Finished both quests');
}

/** Battles these trainers of the Snowfields one after another: id, where they stand, and where to talk to them from. */
async function beatAll(list: Array<[string, number, number, [number, number]]>): Promise<void> {
  for (const [id, x, y, at] of list) {
    await enter('snowfields', at[0], at[1], 'down');
    await noWilds();
    await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 60; g.xp = Math.floor(0.8 * 60 ** 3); g.hp = 130; })`);
    b.shots = { command: `381_${id}` };
    await b.use(x, y);
    await winAgainst(id);
    await b.settle();
  }
}

async function partThirtySeven(): Promise<void> {
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes');
  await beatAll([['henrik', 31, 36, [31, 37]], ['firewood_crew', 9, 31, [9, 30]], ['ivar', 18, 29, [17, 29]]]);
  await hear(9, 32, 'nice, knowing', '382_maja_after');
  await log('Beat everybody south of the lake');
}

async function partThirtyNine(): Promise<void> {
  const S = 'snowfields';
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes', 'beat_firewood_crew');
  await beatAll([['saga', 20, 11, [19, 11]], ['astrid', 33, 9, [33, 10]]]);
  await log('Beat everybody north of the lake');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.hp = 1; })');
  await enter(S, 33, 38, 'right');
  await b.use(34, 38);
  await d.wait(900);
  await d.shot('383_campfire');
  for (let i = 0; i < 12 && (await b.st()).captured; i++) await d.press('z', 500);
  await b.settle();
  check((await d.eval<number>('Math.min(...glimwake.session.state.party.map((g) => g.hp))')) > 1, 'the campfire heals the team');
  await enter('palefrost', 21, 6, 'up');
  await hear(23, 5, 'BLUE DOOR', '384_birk_after');
  await openRebattle();
  await d.press('z', 500);
  await d.press('ArrowLeft', 300); // wraps round to the newest area
  await d.until(uiShows('Astrid'), 6000);
  await d.shot('385_rebattle');
  await d.press('ArrowDown', 200);
  await d.press('ArrowDown', 200);
  await d.shot('386_team_of_five');
  await d.press('ArrowRight', 300); // wraps round to the Wardens
  await d.press('ArrowUp', 300);
  await d.shot('387_team_of_six');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  await log('Trainers and the camp');
}

async function partThirtyEight(): Promise<void> {
  const S = 'snowfields';
  const NEW = ['globbit', 'driftlop', 'aurorabbit'];
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setFlags('snow_ropes', 'beat_henrik', 'beat_firewood_crew', 'beat_ivar', 'beat_saga', 'beat_astrid');
  await surelyWins();
  const met: Record<string, string[]> = {};
  for (const [name, hour] of [['morning', 7], ['day', 13], ['evening', 19], ['night', 23]] as const) {
    await setHour(hour);
    await enter(S, 22, 34, 'down');
    await d.eval(`${world}.safe = 60`);
    await d.wait(2500);
    await d.shot(`386_${name}`);
    met[name] = [...new Set((await wilds()).map((w) => w.species))].sort();
  }
  console.log('wild by time of day', JSON.stringify(met));
  check(Object.values(met).every((l) => l.length > 0), 'wild Glims at every time of day');
  await setHour(12);
  await enter(S, 23, 33, 'down');
  await d.eval(`(() => { const w = ${world}; w.wild.clear(); w.safe = 60; ${JSON.stringify(NEW)}.forEach((n, i) => { const g = w.debugSpawn(n, 30, (i - 1) * 3, -2); g.calm = 60; g.mode = 'idle'; g.wait = 60; g.face('down'); }); })()`);
  await d.wait(300);
  await d.shot('387_new_glims');
  await makeTeam([['aurorabbit', 36], ['driftlop', 33], ['globbit', 30]], true);
  for (const [i, foe] of NEW.entries()) {
    await d.eval(`(() => { const s = glimwake.session.state; s.party.forEach((g) => { g.hp = 60; }); s.party.push(s.party.shift()); const w = ${world}; w.wild.clear(); w.safe = 0; w.debugSpawn('${foe}', 20, 0, 1); })()`);
    b.shots = { command: `388_battle_${i}_${foe}` };
    await d.press('ArrowDown', 200);
    await d.until(`${world.replace('World', 'Battle')}.scene.isActive()`, 15000, () => d.press('ArrowDown', 200));
    await b.settle();
  }
  await enter('palefrost', 21, 6, 'up');
  await setHour(23);
  await hear(19, 25, 'grey lantern', '389_birk_night');
  await d.press('m', 400);
  for (let i = 0; i < 4; i++) await d.press('ArrowDown', 80);
  await d.press('z', 500);
  await d.until(uiShows('Arrows: Look around'), 5000);
  await d.shot('390_travel_map');
  await d.press('ArrowLeft', 300);
  await d.shot('391_travel_map_snowfields');
  for (let i = 0; i < 10 && (await b.st()).captured; i++) await d.press('x', 300);
  await log('Saw the Snowfields at every hour');
}

async function partForty(): Promise<void> {
  const S = 'snowfields';
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes', 'beat_saga', 'beat_astrid');
  await enter(S, 23, 8, 'up');
  await noWilds();
  await hear(23, 5, 'the fourth', '400_humming');
  await b.settle();
  check((await quest('fourth_note'))?.stage === 0, 'The Fourth Note begins');
  await enter('palefrost_inn', 4, 5, 'up');
  await hear(3, 3, 'like sitting in a good chair', '401_runa_hums');
  check((await quest('fourth_note'))?.stage === 1, 'Runa knows the tune');
  await enter(S, 23, 8, 'up');
  await noWilds();
  await answer(23, 5, 'Hum a low note', 0, '402_wrong_note');
  check(!(await flag('echo_open')), 'a wrong note can be tried again');
  await answer(23, 5, 'Hum a low note', 2, '403_right_note');
  check(await flag('echo_open'), 'the door opens');
  await d.shot('404_door_open');
  await b.goTo(23, 5);
  await arrive('echo_rooms');
  await d.wait(600);
  await d.shot('405_entrance');
  await hear(17, 27, 'do not offer them tea');
  await b.goTo(10, 24);
  await d.hold('ArrowLeft', 250);
  await d.until(uiShows('Red first'), 12000);
  await d.wait(900);
  await d.shot('406_echo_of_the_lamps');
  await b.settle();
  check(await flag('echo_lamps_seen'), 'the echo plays by itself once');
  await b.use(5, 27);
  await b.settle();
  check(!(await flag('echo_lamp_blue')), 'blue is not first');
  await b.use(5, 20);
  await d.until(uiShows('Red first'), 12000);
  await b.settle();
  for (const [x, y] of [[8, 21], [3, 21]] as const) { await b.use(x, y); await b.settle(); }
  await d.shot('407_two_lamps');
  await b.use(5, 27);
  await b.settle();
  check(await flag('echo_lamps'), 'the lamps free the first echo');
  await d.shot('408_three_lamps');
  await b.goTo(29, 24);
  await d.hold('ArrowRight', 250);
  await d.until(uiShows('last biscuit'), 20000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('409_echo_of_the_biscuit');
  check(await d.eval<boolean>(`!!${world}.eye`), 'the camera follows the echo');
  await b.settle();
  await b.use(36, 21);
  await b.settle();
  check(!(await flag('echo_biscuit')), 'not the first place anyone would look');
  await hear(31, 27, 'You leave them the biscuit', '410_biscuit');
  await b.settle();
  check(await flag('echo_biscuit'), 'the second echo is free');
  await b.goTo(19, 31);
  await arrive(S);
  check((await b.st()).y === 6, 'back out in the snow');
  await log('Two echoes free');
}

async function partFortyOne(): Promise<void> {
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes', 'echo_open', 'echo_lamps', 'echo_lamp_red', 'echo_lamp_white', 'echo_lamp_blue', 'echo_biscuit');
  await d.eval(`glimwake.session.state.quests.fourth_note = { stage: 2, done: false }`);
  await enter('echo_rooms', 19, 23, 'up');
  await b.goTo(19, 21);
  await d.hold('ArrowUp', 250);
  await d.until(uiShows('next stone'), 12000);
  await d.wait(900);
  await d.shot('411_echo_of_the_skaters');
  await d.press('z', 300);
  await d.press('z', 900);
  await d.shot('412_skating');
  await d.until(uiShows('Seven turns'), 20000);
  await d.shot('413_far_side');
  await b.settle();
  check(await d.eval<boolean>(`Math.abs(${world}.cameras.main.midPoint.y - ${world}.player.py) < 60`), 'the camera comes back');
  await b.use(20, 13);
  await b.settle();
  await b.use(22, 4);
  await d.until(uiShows('Dignified'), 12000, () => d.press('z', 300));
  await d.wait(700);
  await d.shot('414_across');
  await b.settle();
  check((await quest('fourth_note'))?.stage === 3, 'all three echoes are free');
  const silver = await bag('silver_lantern');
  await hear(19, 3, 'very small lantern', '415_last_door');
  await b.settle();
  check((await quest('fourth_note'))?.done === true && (await bag('silver_lantern')) === silver + 3, 'the quest ends');
  await hear(17, 4, 'write down why');
  await b.goTo(20, 31);
  await arrive('snowfields');
  await enter('palefrost_inn', 4, 5, 'up');
  await hear(3, 3, 'still up', '417_runa_after');
  await log('Heard the whole tune');
}

/** Plays through a battle and stops at the first words that matter after it. */
const fightUntil = (words: string) => d.until(uiShows(words), 240000, async () => {
  const s = await b.st();
  if (s.battle) await b.battleStep(s);
  else if (s.captured) await d.press('z', 200);
  else await d.wait(60);
});

async function partFortyTwo(): Promise<void> {
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  check((await quest('snow'))?.stage === 0, 'Act 5 starts by itself in an old save');
  await setFlags('snow_ropes', 'pass_open');
  await d.eval(`void ${world}.enter('palefrost', 29, 13, 'up')`);
  await d.wait(1600);
  await d.shot('420_chapter_card');
  await b.settle();
  check(await flag('chapter5_card'), 'the chapter card played');
  await hear(30, 12, 'YOU snoop', '421_tamsin_in_town');
  await hear(27, 10, 'pinned to', '422_note');
  await b.goTo(29, 10);
  await arrive('almanac_house');
  await d.wait(600);
  await d.shot('423_almanac_house');
  await hear(3, 3, 'answered my letter', '424_almanac');
  await b.settle();
  check((await quest('snow'))?.stage === 1, 'the almanac says where Edda went');
  await b.goTo(5, 7);
  await arrive('palefrost');
  check(!(await d.eval<boolean>(`${world}.npcs.has('tamsin')`)), 'Tamsin has gone to the lake');

  // Edda can be met before the echoes are free, and only waits.
  await setFlags('echo_open');
  await d.eval(`glimwake.session.state.quests.fourth_note = { stage: 2, done: false }`);
  await enter('echo_rooms', 19, 6, 'up');
  await d.shot('425_edda_waits');
  await hear(21, 5, 'go round and round', '426_edda_idle');
  await hear(19, 3, 'going round and round');
  check((await quest('snow'))?.stage === 1, 'nothing happens until the echoes are free');
  await log('Found Edda');
}

async function partFortyThree(): Promise<void> {
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes', 'echo_open', 'echo_lamps', 'echo_skates', 'echo_biscuit', 'chapter5_card');
  await d.eval(`glimwake.session.state.quests.fourth_note = { stage: 3, done: true }`);
  // Never having read the almanac must not matter, and neither must losing.
  await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 5; g.hp = 1; g.xp = 100; })`);
  await enter('echo_rooms', 20, 5, 'up');
  await b.use(21, 5);
  await d.until(uiShows('quiet'), 12000);
  await d.wait(900);
  await d.shot('430_hush_offer');
  await d.until(uiShows('sandwich'), 20000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('431_tamsin_slides_in');
  b.shots = { command: '432_tag_battle' };
  await fightUntil('not a yes');
  await d.wait(900);
  await d.shot('433_rowan');
  await d.until(uiShows('find him'), 20000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('434_rowan_does_not_know');
  await d.until(uiShows('Show him the scarf'), 20000, () => d.press('z', 300));
  await d.shot('435_choice');
  await d.press('ArrowDown', 250);
  await d.until(uiShows('dropped a stitch'), 12000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('436_scarf');
  await b.settle();
  check((await quest('snow'))?.stage === 2 && (await flag('rowan_met')), 'the story goes on, win or lose');
  check(!(await d.eval<boolean>(`['rowan', 'hushI', 'hushJ', 'tamsinIce'].some((n) => ${world}.npcs.has(n))`)), 'they have all gone');
  await hear(18, 6, 'HUMMED', '437_tamsin_after');
  await hear(21, 5, 'puddle', '438_edda_opens');
  await b.settle();
  check(await flag('last_door_open'), 'the last door opens');
  await d.shot('439_last_door_open');
  await b.goTo(19, 3);
  await arrive('last_echo');
  await d.wait(500);
  await d.shot('440_last_echo');
  await d.hold('ArrowUp', 250);
  await d.until(uiShows('boats are in'), 12000);
  await d.wait(900);
  await d.shot('441_lullaby');
  await d.until(uiShows('little one'), 20000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('442_goodnight');
  await b.settle();
  await hear(14, 6, 'Every night', '443_edda_listens');
  await b.settle();
  check((await quest('snow'))?.stage === 4, 'Edda wants a battle');
  await b.goTo(14, 13);
  await arrive('echo_rooms');
  check((await b.st()).y === 4, 'back out by the last door');
  await b.settle();
  await enter('lamp_house', 2, 4, 'left');
  await hear(1, 4, 'much smaller light', '444_lise');
  await log('Behind the last door');
}

async function partFortyFour(): Promise<void> {
  const P = 'palefrost';
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await setFlags('snow_ropes', 'pass_open', 'pia_tag', 'echo_open', 'echo_lamps', 'echo_skates', 'echo_biscuit', 'chapter5_card', 'rowan_met', 'last_door_open', 'last_echo_seen', 'small_light',
    'found_palefrost', 'found_snowfields', 'beat_henrik', 'beat_firewood_crew', 'beat_ivar', 'beat_saga', 'beat_astrid');
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.fourth_note = { stage: 3, done: true }; s.quests.snow = { stage: 4, done: false }; s.party.forEach((g) => { g.level = 5; g.hp = 1; }); })()`);
  await enter(P, 21, 14, 'left');
  await d.shot('450_edda_in_the_square');
  await b.use(20, 13);
  await b.settle();
  check((await b.st()).map !== P && (await flag('edda_told')) && !(await flag('chapter5')), 'losing to Edda is not the end');
  await log('Lost once');

  await d.eval(`glimwake.session.state.party.forEach((g) => { g.level = 65; g.xp = Math.floor(0.8 * 65 ** 3); g.hp = 140; })`);
  await enter(P, 21, 14, 'left');
  b.shots = { command: '451_edda_battle' };
  await b.use(20, 13);
  await winAgainst('edda');
  await d.until(uiShows('very small lantern'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('452_edda_remembers');
  const rekindles = await bag('rekindle');
  await b.settle();
  check((await flag('chapter5')) && !!(await quest('snow'))?.done && (await bag('rekindle')) === rekindles + 5, 'Chapter 5 is complete');
  // The save that later chapters start from, with a team at a normal level.
  await d.eval(`glimwake.session.state.party.forEach((g, i) => { g.level = 37 - i; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 80; }); glimwake.session.saves.save(1, glimwake.session.state)`);
  writeFileSync(`${dir}/chapter5.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await log('Edda');

  for (const [map, x, y, tx, ty, hour, words, shot] of [
    [P, 21, 14, 20, 13, 12, 'looked at your tag', '453_edda_after'], [P, 23, 7, 23, 5, 12, 'called me Birk', '454_birk_after'], ['palefrost_inn', 6, 5, 7, 3, 12, 'ANCIENT', '455_tamsin_at_the_inn'],
    ['almanac_house', 5, 5, 6, 4, 22, 'spoon', '456_edda_at_home'], ['almanac_house', 4, 5, 3, 3, 22, 'book 62', '457_new_almanac'], ['lamp_house', 11, 5, 11, 4, 12, 'Do not forget the half', '458_orlo_gone'],
  ] as const) {
    await setHour(hour);
    await enter(map, x, y, 'up');
    await hear(tx, ty, words, shot);
  }
  await log('Afterwards');
}

async function partFortyEight(): Promise<void> {
  const G = 'galehook_cliffs';
  const pet = () => d.eval<{ x: number; y: number; key: string } | null>(`(({ actor: a }) => a && { x: a.x, y: a.y, key: a.key })(${world}.companion)`);
  const behind = async (what: string) => {
    const [p, s] = [await pet(), await b.st()];
    check(!!p && Math.abs(p.x - s.x) + Math.abs(p.y - s.y) === 1, `${what}: ${JSON.stringify(p)} beside ${s.x},${s.y}`);
    return p!;
  };
  await resume('m4-chapter4-done', 'tests/fixtures');
  await setHour(12);
  await enter('palefrost', 21, 20, 'up');
  await noWilds();
  check(!(await pet()), 'it waits for the first step');
  await b.goTo(21, 15);
  await d.wait(400);
  await behind('walking up');
  await d.shot('490_behind');
  await b.goTo(21, 18, { run: true });
  await d.wait(400);
  check((await behind('back over its own tile')).y === 17, 'it changes places with the player');
  await d.shot('491_changed_places');
  await d.press('ArrowUp', 300); // a tap only turns
  await d.press('z', 900);
  check((await b.st()).captured, 'it can be spoken to');
  await d.shot('492_greeting');
  await b.settle();
  await log('Followed and spoken to');

  const first = (await pet())!.key;
  await d.eval(`glimwake.session.state.party[0].hp = 0`);
  await d.wait(300);
  check((await behind('a fainted leader')).key !== first, 'the next healthy Glim takes over');
  await d.shot('493_next_glim');
  await d.eval(`glimwake.session.state.party[0].hp = 60; glimwake.settings.follow = 0`);
  await d.wait(200);
  check(!(await pet()), 'the option turns it off');
  await d.eval(`glimwake.settings.follow = 1`);
  await enter('palefrost_inn', 6, 6, 'up');
  await d.hold('ArrowUp', 500);
  await d.wait(300);
  await behind('indoors');
  await d.shot('494_indoors');
  await log('Swaps, the option and indoors');

  // Rides on the wind and slides over ice are for one.
  await enter(G, 24, 40, 'up');
  await noWilds();
  await b.goTo(24, 38);
  await d.wait(300);
  await behind('on the cliffs');
  const never = await d.eval<string>(`(() => { const w = ${world}, b = w.built, bad = [];
    const at = [...b.winds.keys(), ...Array.from(b.slick.keys()).filter((i) => b.slick[i])];
    for (const i of at) { const [x, y] = [i % b.w, Math.floor(i / b.w)]; if (w.companion.free(x, y)) bad.push(x + ',' + y); }
    return at.length + ' tiles, bad: ' + bad.join(' '); })()`);
  check(!never.startsWith('0 ') && never.endsWith('bad: '), `it never stands in the wind: ${never}`);

  // Every size and shape, from all four sides.
  await enter('palefrost', 21, 18, 'up');
  await noWilds();
  for (const sp of ['cindle', 'moorwhal', 'verdantome', 'aurorabbit']) {
    await d.eval(`glimwake.session.state.party[0].species = '${sp}'`);
    for (const [k, name] of [['ArrowUp', 'up'], ['ArrowDown', 'down']] as const) {
      await d.hold(k, 700);
      await d.wait(350);
      await behind(sp);
      const inFront = await d.eval<boolean>(`${world}.companion.actor.sprite.depth > ${world}.player.sprite.depth`);
      check(inFront === (name === 'up'), `${sp} is drawn ${name === 'up' ? 'in front of' : 'behind'} the player`);
      await d.shot(`495_${sp}_${name}`);
    }
  }
  await d.press('m', 400);
  for (let i = 0; i < 3; i++) await d.press('ArrowUp', 60);
  await d.press('z', 500);
  for (let i = 0; i < 7; i++) await d.press('ArrowDown', 60);
  await d.shot('496_option');
  for (let i = 0; i < 8 && (await b.st()).captured; i++) await d.press('x', 250);
  await log('Sizes and the option page');
}

const vigil = `glimwake.game.scene.getScene('Vigil')`;

const vigilOver = `!!${vigil}.v.result`;
const lanternTo = (x: number, y: number) => d.eval(`void Object.assign(${vigil}.cursor, { x: ${x}, y: ${y} })`);
const vigilPut = async (key: string, x: number, y: number) => {
  await lanternTo(x, y);
  await d.press(key, 120);
};
const vigilAt = (seconds: number) => d.until(`${vigil}.v.time >= ${seconds} || ${vigilOver}`, 120000);

const vigilSave = 'glimwake.session.state.vigil';

/** Opens the Vigil with the ready-made team and chooses a night, up to the moment the player gets the first orders. */
async function openVigil(night: number, shot: number): Promise<void> {
  await d.page.goto(`${URL_}?vigil`);
  await d.until(uiShows('Whose Glims'), 30000);
  await d.wait(500);
  await d.press('z', 500);
  await d.eval(`void Object.assign(${vigilSave}.stars, ${JSON.stringify(Object.fromEntries([1, 2, 3, 4, 5].filter((n) => n < night).map((n) => [`cindermouth_${n}`, 1])))})`);
  if (night === 1) await d.shot(`${shot}0_camp`);
  await toFirstOrders(`${shot}1`);
  check((await d.eval(`${vigil}.night`)) === night - 1, `night ${night} is open`);
}

/** From the menu by the anvil into the newest night, with the Glims that are already chosen. */
async function toFirstOrders(shot: string): Promise<void> {
  await d.press('z', 400);
  await d.shot(`${shot}_which_night`);
  await d.press('z', 500);
  await d.shot(`${shot}_briefing`);
  await d.press('z', 500);
  await d.shot(`${shot}_who_comes`);
  await d.press('m', 600);
}

/** Wins the first night, goes on to the second and looks at everything the Vigil explains. */
async function partFortyNine(): Promise<void> {
  await openVigil(1, 49);
  await d.press('ArrowRight', 100);
  check((await d.eval(`${vigil}.cursor.x`)) === 10, 'the lantern moves');
  await d.press('1', 200);
  check(await d.eval(`${vigil}.v.builds.length === 0`), 'nothing can be built on the first night');
  await vigilPut('5', 12, 6);
  await vigilPut('6', 10, 5);
  await vigilPut('9', 10, 7);
  check(await d.eval(`${vigil}.v.glims.length === 3`), 'three Glims are up');
  await d.press('z', 300);
  await d.shot('493_orders');
  await d.press('x', 200);
  await d.press('i', 400);
  await d.shot('494_about_a_glim');
  await d.press('x', 300);
  await d.wait(500);
  check((await d.eval(`${vigil}.v.time`)) === 0, 'time waits for the player');
  await d.press('m', 50);
  await vigilAt(9);
  await d.wait(150);
  await d.shot('495_first_tip');
  await vigilAt(24);
  await vigilPut('0', 12, 7);
  await vigilAt(45);
  // A Dim explains itself too.
  await d.press('m', 100);
  await d.eval(`{ const m = ${vigil}.v.dims[0]; if (m) Object.assign(${vigil}.cursor, { x: Math.round(m.x), y: Math.round(m.y) }); }`);
  await d.press('i', 400);
  await d.shot('496_about_a_dim');
  await d.press('x', 300);
  await lanternTo(11, 6);
  await d.press('m', 100);
  await d.until(vigilOver, 120000);
  await d.wait(2600);
  await d.shot('497_summary');
  check(await d.eval(`${vigil}.v.result.won && ${vigil}.v.stats.reminded > 15`), 'the first night is won');

  // XP, new moves, evolutions and the one that stays, back to the anvil.
  await d.press('z', 500);
  await d.shot('498_xp');
  const seen = new Set<string>();
  await d.until(uiShows('By the Great Anvil'), 90000, async () => {
    if (!seen.has('friend') && (await d.eval<boolean>(uiShows('Not everyone wants')))) {
      seen.add('friend');
      await d.shot('498b_one_that_stays');
    }
    await d.press((await d.eval<boolean>(uiShows('a nickname?'))) ? 'x' : 'z', 350);
  });
  check(seen.has('friend'), 'three Dims offered to stay');
  const total = 'glimwake.session.state.party.length + glimwake.session.state.vault.length';
  check((await d.eval(total)) === 13, 'one of them joined');
  const stars = await d.eval<number>(`${vigilSave}.stars.cindermouth_1`);
  check((await d.eval(`${vigilSave}.cinders`)) === 2 + 4 * stars, 'Cinders for every star');
  await d.press('ArrowDown', 150);
  await d.press('z', 400);
  await d.shot('498c_forge');
  await d.press('z', 600);
  check(await d.eval(`${vigilSave}.upgrades.footings === 1 && ${vigilSave}.cinders === ${4 * stars - 4}`), 'an upgrade was forged');
  await d.shot('498d_forged');
  await d.press('x', 400);
  await d.press('ArrowUp', 150);
  await toFirstOrders('498e');
  check(await d.eval(`${vigil}.night === 1 && ${vigil}.v.time === 0 && ${vigil}.paused`), 'the second night begins');
  check(await d.eval(`${vigil}.v.buildHp('wall') === 195`), 'walls are stronger now');
  await vigilPut('1', 9, 5);
  await vigilPut('6', 9, 5);
  check(await d.eval(`${vigil}.v.glims[0]?.wall === ${vigil}.v.builds[0]?.id`), 'a Glim stands on the wall');
  await lanternTo(14, 5);
  await d.press('z', 300);
  await d.shot('499_wall_card');
  await d.press('ArrowDown', 200);
  check(await d.eval(`!!${vigil}.plan && ${vigil}.v.builds.length === 1`), 'a preview builds nothing');
  await d.shot('499b_brazier_card');
  await d.press('x', 200);
  check(await d.eval(`${vigil}.plan === null`), 'the preview goes away');
  await d.press('x', 300);
  await d.press('ArrowUp', 100);
  await d.press('z', 600);
  await d.press('ArrowUp', 100);
  await d.press('z', 1500);
  check(await d.eval(`glimwake.game.scene.isActive('Title') && !glimwake.game.scene.isActive('Vigil')`), 'the way out leads to the title');
  console.log('Held the first night');
}

/** The third night: all structures, the eleven blows and the giant. */
async function partFifty(): Promise<void> {
  await openVigil(3, 50);
  for (const [key, x, y] of [['5', 12, 6], ['0', 12, 7], ['1', 9, 5], ['6', 9, 5]] as const) await vigilPut(key, x, y);
  await lanternTo(11, 6);
  await d.press('m', 50);
  for (const [when, key, x, y] of [[20, '2', 14, 5], [32, '9', 10, 8], [46, '4', 11, 5], [60, '3', 14, 8], [76, '8', 9, 7], [90, '7', 8, 6]] as const) {
    await vigilAt(when);
    await vigilPut(key, x, y);
  }
  check(await d.eval(`${vigilOver} || new Set(${vigil}.v.builds.map((b) => b.kind)).size >= 3`), 'the structures are up');
  await d.press('m', 100);
  await lanternTo(14, 8);
  await d.wait(200);
  await d.shot('503_towers');
  await lanternTo(11, 5);
  await d.wait(200);
  await d.shot('504_hearth');
  await d.press('i', 300);
  await d.shot('505_structures');
  await d.press('x', 300);
  await d.press('m', 100);
  await vigilAt(105);
  await d.wait(300);
  await d.shot('506_giant_comes');
  await vigilAt(124);
  await d.press('b', 250);
  await d.shot('507_blow');
  await d.wait(700);
  check(await d.eval(`!${vigil}.v.canStrike`), 'the blows ring only once');
  await vigilAt(135);
  await d.shot('508_late');
  await d.until(vigilOver, 120000);
  await d.wait(2600);
  await d.shot('509_summary');
  check(await d.eval(`${vigil}.v.stats.reactions > 0 && ${vigil}.v.stats.reminded > 20`), 'Dims were reminded, some by reactions');
  console.log('Held the third night');
}

/** Nobody stands in the way: the fire goes out, and the night can be tried again. */
async function partFiftyOne(): Promise<void> {
  await openVigil(2, 51);
  await d.press('m', 50);
  await d.until(vigilOver, 120000);
  await d.wait(2600);
  await d.shot('513_lost');
  check(await d.eval(`!${vigil}.v.result.won`), 'the fire went out');
  await d.press('z', 700);
  check(await d.eval(`${vigil}.night === 1 && ${vigil}.v.time === 0 && ${vigil}.v.flames === 10`), 'the same night starts again');
  // The second loss in a row: Brannoc offers his light.
  const light = await d.eval<number>(`${vigil}.v.light`);
  await d.press('m', 50);
  await d.until(vigilOver, 120000);
  await d.until(uiShows('Yes, please'), 20000);
  await d.shot('514_brannoc_offers');
  await d.press('z', 500);
  await d.shot('515_after_the_offer');
  await d.press('z', 700);
  check((await d.eval(`${vigil}.v.light`)) === light + 50, 'the night begins with more light');
  // Leave everyone but one behind.
  await d.press('x', 300);
  await d.press('ArrowDown', 100);
  await d.press('ArrowDown', 100);
  await d.press('z', 500);
  for (let i = 0; i < 6; i++) {
    await d.press('z', 120);
    await d.press('ArrowRight', 120);
  }
  await d.press('m', 600);
  check(await d.eval(`${vigil}.v.roster.length === 1 && ${vigil}.v.flames === 10`), 'other Glims can be chosen');
  // Back to the anvil: the page before the night tells of the light too.
  await d.press('x', 300);
  for (let i = 0; i < 3; i++) await d.press('ArrowDown', 100);
  await d.press('z', 600);
  await d.press('z', 400);
  await d.press('z', 500);
  await d.shot('516_briefing_with_help');
  console.log('Lost a night and tried again');
}

/** A real save plays along as a copy: its own Glims fight, and the save itself never changes. */
async function partFiftyTwo(): Promise<void> {
  const text = readFileSync('tests/fixtures/m3-chapter2-done.json', 'utf8');
  await d.until('!!window.glimwake');
  await d.eval(`localStorage.setItem('glimwake.save.1', ${JSON.stringify(text)})`);
  await d.page.goto(`${URL_}?vigil`);
  await d.until(uiShows('Whose Glims'), 30000);
  await d.wait(500);
  await d.shot('520_whose_glims');
  await d.press('z', 500);
  check(await d.eval('glimwake.session.slot === 0 && glimwake.session.state.vigil.cinders === 0'), 'an old save gets a Vigil of its own');
  for (let i = 0; i < 3; i++) await d.press('z', 500);
  await d.shot('521_own_glims');
  const own = await d.eval<number>('glimwake.session.state.party.length + glimwake.session.state.vault.length');
  // Turn the first Glim around if it can, leave it out and take it back.
  await d.press('Shift', 200);
  await d.press('z', 200);
  await d.press('z', 200);
  for (let i = 0; i < 6; i++) await d.press('ArrowRight', 80);
  await d.shot('522_somebody_else');
  await d.press('m', 600);
  check((await d.eval(`${vigil}.v.roster.length`)) === 7, 'seven Glims came along');
  check((await d.eval(`${vigil}.v.roster.filter((r) => r.glim.uid.startsWith('lent_')).length`)) === Math.max(0, 7 - own), 'people lend what is missing');
  for (const [key, x] of [['5', 12], ['6', 11], ['7', 10]] as const) await vigilPut(key, x, 6);
  await d.shot('523_they_stand');
  check((await d.eval(`${vigil}.v.glims.length`)) as number >= 2, 'own Glims stand on the field');
  check((await d.eval("localStorage.getItem('glimwake.save.1')")) === text, 'the real save did not change');
  await d.page.reload();
  await d.until(uiShows('Whose Glims'), 30000);
  check(await d.eval(uiShows('Go on with the last test')), 'the test itself is kept');
  await d.wait(300);
  await d.press('z', 500);
  check((await d.eval(`${vigilSave}.team.length`)) === 7, 'it remembers who came along');
  console.log('Played with a copy of a save');
}

const hour = () => d.eval<number>('Math.floor((glimwake.session.state.clock % 1440) / 60)');
const inWorld = `glimwake.game.scene.isActive('World') && !glimwake.game.scene.isActive('Vigil')`;

/** Says yes to Brannoc, up to the menu by the anvil. */
async function acceptVigil(shot: string): Promise<void> {
  await toOffer(`${shot}_offer`);
  await d.press('z', 300);
  await d.until(uiShows('By the Great Anvil'), 15000);
  await d.wait(400);
  await d.shot(`${shot}_camp`);
  check(await d.eval(`glimwake.session.slot === 1 && !glimwake.game.scene.isActive('World')`), 'the Vigil plays with the real save');
}

/** Holds the newest night for a few seconds, then skips to just before dawn. Stops once `until` holds. */
async function winNight(shot: string, until: string): Promise<void> {
  await toFirstOrders(shot);
  await vigilPut('5', 12, 6);
  await vigilPut('6', 11, 6);
  await d.press('m', 50);
  await vigilAt(11);
  await d.eval(`void (${vigil}.v.time = ${vigil}.v.night.seconds - 0.5)`);
  await d.until(vigilOver, 20000);
  check(await d.eval(`${vigil}.v.result.won`), 'the night is won');
  await d.wait(2600);
  await d.until(until, 90000, async () => d.press((await d.eval<boolean>(uiShows('a nickname?'))) ? 'x' : 'z', 350));
}

/** Out of the menu by the anvil. */
async function leaveCamp(): Promise<void> {
  await d.press('ArrowUp', 150);
  await d.press('z', 300);
  await d.until(inWorld, 15000);
  await d.wait(900);
}

/** From Brannoc's defeat through three nights to the ferry ticket, on the save itself. */
async function partFiftyThree(): Promise<void> {
  await resume('m2-chapter1-done', 'tests/fixtures');
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.embers = { stage: 3, done: true }; for (const f of ['chapter2_card', 'brannoc_told', 'chapter2', 'beat_brannoc']) s.flags[f] = true; })()`);
  await setHour(10);
  await enter('lamp_house', 6, 6, 'up');
  check((await quest('first_vigil'))?.stage === 0 && !(await quest('low_tide')), 'only the Vigil is next');
  await d.eval(`void (${world}.map.npcs.find((n) => n.id === 'orlo') && ${world}.talk(${world}.npcs.get('orlo')))`);
  await d.wait(1500);
  await d.shot('530_orlo');
  await b.settle();

  // Leaving without a win changes nothing.
  await enter('cinder_smithy', 6, 6, 'up');
  await b.use(6, 3);
  await acceptVigil('531');
  await leaveCamp();
  const back = await b.st();
  check(back.map === 'cinder_smithy' && back.y === 4 && (await hour()) === 10, 'back at the same time and place');
  await d.shot('532_back');
  await b.settle();
  check((await quest('first_vigil'))?.stage === 0, 'no night was won');

  // One night, and the morning after.
  await b.use(6, 3);
  await acceptVigil('533');
  await winNight('534', uiShows('By the Great Anvil'));
  await leaveCamp();
  await d.shot('535_morning');
  check((await b.st()).map === 'cinder_smithy' && (await hour()) === 6, 'the next morning in the smithy');
  await b.settle();
  check((await quest('first_vigil'))?.stage === 1 && (await bag('ferry_ticket')) === 0, 'two nights to go');

  // Brannoc catches up on a night he has not talked about yet, by the anvil.
  await setHour(22);
  await d.eval(`void (${vigilSave}.stars.cindermouth_2 = 1)`);
  await enter('cindermouth', 19, 20, 'up');
  await b.use(19, 17);
  await b.settle();
  check((await quest('first_vigil'))?.stage === 2, 'the second night counts');

  // The first win of the third night leads straight to the ticket.
  await b.use(19, 17);
  await acceptVigil('536');
  await winNight('537', inWorld);
  await d.wait(900);
  await d.shot('538_after_the_third');
  await d.until(uiShows('received a Ferry Ticket'), 20000, () => d.press('z', 300));
  await d.wait(500);
  await d.shot('539_ticket');
  await b.settle();
  check(!!(await quest('first_vigil'))?.done && (await bag('ferry_ticket')) === 1, 'the third night gives the ticket');
  check((await b.st()).map === 'cinder_smithy' && (await hour()) === 6, 'and it is morning in the smithy');
  await d.wait(600);
  await d.shot('539b_done');

  // The save itself holds all of it.
  writeFileSync(`${dir}/first-vigil-done.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await resume('first-vigil-done');
  check((await bag('ferry_ticket')) === 1 && (await quest('low_tide'))?.stage === 0, 'Act 3 begins');
  await enter('cindermouth', 20, 12, 'down');
  await d.wait(300);
  await d.shot('539c_act_3');
  await log('Held the first Vigil');
}

/** A save from before the Vigil keeps its ticket and its place in the story. */
async function partFiftyFour(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  check((await quest('low_tide'))?.stage === 0 && (await quest('first_vigil'))?.stage === 0, 'both quests are open');
  await setHour(10);
  await enter('cinder_smithy', 6, 6, 'up');
  await b.use(6, 3);
  await toOffer('540_offer');
  await d.press('ArrowDown', 150);
  await d.press('z', 700);
  await d.shot('541_not_now');
  await b.settle();
  await d.eval(`void Object.assign(${vigilSave}.stars, { cindermouth_1: 1, cindermouth_2: 1 })`);
  await b.use(6, 3);
  await b.settle();
  await b.use(6, 3);
  await acceptVigil('542');
  await winNight('543', inWorld);
  await d.until(uiShows('You have your ticket already'), 20000, () => d.press('z', 300));
  await b.settle();
  check(!!(await quest('first_vigil'))?.done && (await bag('ferry_ticket')) === 1, 'still one ticket');
  check((await quest('low_tide'))?.stage === 0, 'Act 3 is where it was');
  await log('Held the Vigil with an older save');
}

/** The fourth and fifth night: two ways in, and room for twelve. */
async function partFiftyFive(): Promise<void> {
  await openVigil(4, 55);
  check(await d.eval(`${vigil}.v.roster.length === 12 && ${vigil}.v.gates.length === 2`), 'twelve Glims and two ways in');
  await d.shot('552_two_roads');
  await d.eval(`void (${vigil}.v.light = 900)`);
  for (const [key, x, y] of [['5', 14, 6], ['1', 11, 5], ['6', 11, 5], ['q', 13, 8], ['e', 12, 4], ['r', 15, 9], ['t', 12, 8], ['f', 10, 5]] as const) await vigilPut(key, x, y);
  check(await d.eval(`[7, 8, 9, 10, 11].every((i) => ${vigil}.v.roster[i].unit !== null) && ${vigil}.v.slotsLeft === 1`), 'Q, E, R, T and F place the last five');
  await vigilPut('w', 10, 8);
  check(await d.eval(`${vigil}.v.glims.length === 7`), 'W only moves the lantern');
  await lanternTo(16, 10);
  await d.press('z', 300);
  await d.shot('553_wall_on_the_south_road');
  await d.press('x', 200);
  check(await d.eval(`${vigil}.planRoutes.length === 0`), 'the preview of the ways goes away');
  await d.press('m', 50);
  await vigilAt(30);
  await lanternTo(14, 8);
  check(await d.eval(`${vigil}.v.dims.some((m) => m.y > 8) || ${vigil}.v.stats.reminded > 0`), 'they come from the south too');
  await d.shot('554_both_ways');
  await vigilAt(60);
  await d.shot('555_later');
  await d.eval(`void (${vigil}.v.time = ${vigil}.v.night.seconds - 0.5)`);
  await d.until(vigilOver, 20000);
  await d.wait(2600);
  check(await d.eval(`${vigil}.v.result.won`), 'the fourth night is won');
  await d.until(uiShows('By the Great Anvil'), 90000, async () => d.press((await d.eval<boolean>(uiShows('a nickname?'))) ? 'x' : 'z', 350));

  await toFirstOrders('556');
  check(await d.eval(`${vigil}.night === 4 && ${vigil}.v.night.slots === 10`), 'the fifth night opens');
  check(await d.eval(`${vigilSave}.crowd.length === 12`), 'it remembers all twelve');
  await d.eval(`void (${vigil}.v.flames = 1)`);
  await d.press('m', 50);
  await d.until(vigilOver, 120000);
  await d.wait(2600);
  await d.shot('557_lost');
  check(await d.eval(`!${vigil}.v.result.won`), 'nobody stood in the way');
  // The first nights still have room for seven, on the same ground as before.
  await d.press('ArrowUp', 100);
  await d.press('z', 500);
  await d.press('z', 400);
  for (let i = 0; i < 4; i++) await d.press('ArrowUp', 80);
  await d.press('z', 500);
  await d.press('z', 500);
  await d.press('m', 600);
  check(await d.eval(`${vigil}.night === 0 && ${vigil}.v.roster.length === 7 && ${vigil}.v.gates.length === 1`), 'the first night is as it was');
  await d.shot('558_first_night_again');
  console.log('Held the fourth night');
}

/** The Long Watch on a real save: a score, a flame that burns again, and the morning after. */
async function partFiftySix(): Promise<void> {
  await resume('m3-chapter2-done', 'tests/fixtures');
  await d.eval(`(() => { const s = glimwake.session.state; s.quests.first_vigil = { stage: 2, done: true }; s.vigil.stars = { cindermouth_1: 1, cindermouth_2: 1, cindermouth_3: 1, cindermouth_4: 1 }; })()`);
  await setHour(10);
  await enter('cinder_smithy', 6, 6, 'up');
  await b.use(6, 3);
  await acceptVigil('560');
  await d.press('z', 400);
  check(await d.eval(uiShows('Locked')), 'the Long Watch waits for the fifth night');
  await d.press('x', 300);
  await d.eval(`void (${vigilSave}.stars.cindermouth_5 = 1)`);
  await toFirstOrders('561');
  check(await d.eval(`!!${vigil}.v.night.endless && ${vigil}.v.slotsLeft === 12`), 'the Long Watch begins');
  await d.eval(`void (${vigil}.v.light = 900)`);
  for (const [key, x, y] of [['5', 14, 6], ['6', 11, 5], ['7', 13, 8], ['2', 12, 8], ['3', 12, 5]] as const) await vigilPut(key, x, y);
  await lanternTo(14, 7);
  await d.press('m', 50);
  await vigilAt(35);
  await d.shot('562_score');
  // The first giant: two flames are out, and it is almost reminded.
  await d.eval(`void (${vigil}.v.flames = 8)`);
  await d.until(`${vigil}.v.dims.some((m) => m.boss) || ${vigilOver}`, 120000, async () => { await d.eval(`void (${vigil}.v.flames = 8)`); await d.wait(100); });
  await d.wait(500);
  await d.shot('563_giant');
  await d.eval(`{ const g = ${vigil}.v.dims.find((m) => m.boss); ${vigil}.v.flames = 8; Object.assign(g, { hp: 0.01, status: { id: 'burn', left: 5 } }); }`);
  await d.until(`${vigil}.v.stats.giants === 1`, 5000);
  await d.shot('564_a_flame_again');
  check(((await d.eval(`${vigil}.v.flames`)) as number) >= 8, 'a flame burns again');
  await d.press('x', 300);
  await d.shot('565_end_it');
  await d.press('ArrowDown', 100);
  await d.press('z', 2600);
  await d.shot('566_the_score');
  const score = await d.eval<number>(`${vigil}.v.score`);
  check(score >= 5 && (await d.eval(`${vigilSave}.best.score`)) === score, 'the best score is kept');
  check(await d.eval(uiShows('Your best watch so far')), 'and the player hears about it');
  await d.press('ArrowUp', 100);
  await d.press('z', 500);
  await d.press('z', 400);
  await d.shot('567_best_in_the_list');
  check(await d.eval(uiShows(`Best ${score}`)), 'the list shows it');
  await d.press('x', 300);
  await leaveCamp();
  await d.shot('568_morning');
  check((await b.st()).map === 'cinder_smithy' && (await hour()) === 6, 'after a giant it is the next morning');
  await b.settle();
  check((await bag('ferry_ticket')) === 1, 'the story is where it was');
  writeFileSync(`${dir}/long-watch-done.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await resume('long-watch-done');
  check((await d.eval(`${vigilSave}.best.score`)) === score, 'and still there after a reload');
  await log('Kept the Long Watch');
}

const SEA = 'causeway';
const onSea = async (hour: number, ...flags: string[]) => {
  await resume('m4-chapter5-done', 'tests/fixtures');
  await setHour(hour);
  await surelyWins();
  await setFlags('causeway_open', 'chapter6_card', ...flags);
};

async function partFiftySeven(): Promise<void> {
  await resume('m4-chapter5-done', 'tests/fixtures');
  await setHour(12);
  await enter('palefrost', 30, 37, 'down');
  check(!!(await quest('light')), 'The Light begins by itself in an older save');
  await hear(30, 38, 'A rope hangs', '570_rope');
  await d.eval(`void ${world}.enter('lamp_house', 6, 6, 'up')`);
  await d.until(uiShows('says hello'), 10000);
  await d.wait(700);
  await d.shot('571_nobody_home');
  await b.settle();
  check(!(await d.eval(`!!${world}.npcs.get('orlo')`)), 'Orlo is gone');
  await hear(11, 4, 'no place', '572_letter');
  check((await quest('light'))?.stage === 1, 'the letter sends the player to Birk');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.hp = 1; })');
  await enter('bree_house', 6, 6, 'up');
  const bree = await standStill('bree');
  await hear(bree.x, bree.y, 'good coat', '573_bree');
  check(await d.eval<boolean>('glimwake.session.state.party.every((g) => g.hp > 1)'), 'Aunt Bree still heals');

  await enter('palefrost', 23, 7, 'up');
  await hear(23, 5, 'lantern', '574_birk');
  check((await quest('light'))?.stage === 2 && (await flag('causeway_open')), 'Birk opens the sea road');
  await hear(23, 5, 'Too early');
  await b.goTo(30, 41, { run: true });
  await b.settle();
  await arrive(SEA);
  await noWilds();
  await d.shot('575_sea_by_day');
  const shut = await b.goTo(22, 12).then(() => false, (e) => /No path/.test(String(e)));
  check(shut, 'by day there is only water');
  await d.eval(`(() => { const s = glimwake.session.state; s.clock = Math.floor(s.clock / 1440) * 1440 + 20 * 60 - 0.2; })()`);
  await d.until(`${world}.low`, 8000);
  await d.wait(900);
  await d.shot('576_sea_freezes');
  await setFlags('beat_sten', 'beat_liv', 'beat_olaug', 'beat_lamp_walkers', 'beat_frode');
  await d.eval(`['sten', 'liv', 'olaug', 'lamp_walkers', 'frode'].forEach((t) => { if (!glimwake.session.state.defeated.includes(t)) glimwake.session.state.defeated.push(t); })`);
  await b.goTo(22, 17, { run: true });
  await d.shot('577_smooth_ice');
  await b.goTo(22, 28, { run: true });
  await d.shot('578_across');
  await b.goTo(16, 40, { run: true });
  await d.shot('579_island');
  await b.goTo(22, 51, { run: true });
  check((await quest('light'))?.stage === 2, 'nothing happens before the doorstep');
  await d.hold('ArrowUp', 250);
  await d.until(uiShows('Is Orlo in there'), 15000, () => d.press('z', 300));
  await d.wait(500);
  await d.shot('580_door_choice');
  await d.press('z', 400);
  await d.until(uiShows('goose song'), 15000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('581_goose_song');
  await b.settle();
  check((await quest('light'))?.stage === 3, 'the door is barred');
  await hear(22, 49, 'barred', '582_door_after');
  writeFileSync(`${dir}/sea-road-done.json`, await d.eval<string>(`localStorage.getItem('glimwake.save.1')`));
  await log('Reached the lighthouse door');
}

/** The saved team still has its first moves, which are too weak for five late Glims in a row. */
const lateMoves = () => d.eval(`(() => { const s = glimwake.session.state; const lead = s.party[0];
  const team = { hearthorn: ['mantel_crash', 'kiln_breath', 'wick_lash', 'quake'], moorwhal: ['homecoming', 'anchor_drop', 'tidal_ring', 'undertow'],
    verdantome: ['page_cut', 'last_chapter', 'thorn_lash', 'gust_lane'], belfright: ['midnight_toll', 'arc_lash', 'night_peal', 'gloom_bite'] };
  s.party = Object.entries(team).map(([species, moves]) => ({ ...structuredClone(lead), uid: lead.uid + species, species, moves })); })()`);

async function partFiftyEight(): Promise<void> {
  await onSea(22);
  await lateMoves();
  for (const [id, x, y, at] of [['sten', 12, 14, [13, 15]], ['liv', 11, 30, [12, 31]], ['lamp_walkers', 15, 44, [15, 45]], ['olaug', 19, 50, [18, 50]], ['frode', 32, 58, [32, 59]]] as const) {
    await enter(SEA, at[0], at[1], 'up');
    await noWilds();
    await surelyWins();
    b.shots = { command: `583_${id}` };
    await b.use(x, y);
    await winAgainst(id);
    await b.settle();
    await log(`Beat ${id}`);
  }
  await enter('lamp_house', 6, 6, 'up');
  await openRebattle();
  await d.press('z', 500);
  await d.press('ArrowLeft', 400);
  await shows('Olaug', 'the Lighthouse tab lists its trainers');
  await d.shot('584_rebattle_tab');
  await log('Rebattles');
}

async function partFiftyNine(): Promise<void> {
  await onSea(22, 'beat_lamp_walkers', 'beat_sten', 'beat_liv', 'beat_olaug', 'beat_frode');
  await d.eval(`glimwake.session.state.defeated.push('sten', 'liv', 'olaug', 'lamp_walkers', 'frode')`);
  await enter(SEA, 13, 48, 'up');
  await noWilds();
  await answer(13, 47, 'Maybe later', 0, '585_jonas_asks');
  check((await quest('way_lights'))?.stage === 0, 'The Way Lights begins');
  await enter(SEA, 22, 28, 'up');
  await noWilds();
  await b.use(30, 20);
  await b.settle();
  await d.shot('586_lamp_east');
  await b.use(13, 23);
  await b.settle();
  await d.shot('587_lamp_west');
  await b.use(34, 12);
  await b.settle();
  await d.shot('588_lamp_wreck');
  check((await quest('way_lights'))?.stage === 1, 'all three lamps burn');
  for (const [x, y] of [[33, 14], [14, 24], [33, 32], [35, 40], [36, 44], [5, 55]] as const) {
    await b.use(x, y);
    await b.settle();
  }
  const picked = await d.eval<string[]>('glimwake.session.state.picked');
  check(['cw_wreck', 'cw_rock', 'cw_east', 'cw_pocket', 'cw_garden', 'cw_cove'].every((id) => picked.includes(id)), `the finds can be reached: ${picked.filter((id) => id.startsWith('cw_')).join(' ')}`);
  const cocoa = await bag('hot_cocoa');
  await hear(13, 47, 'All three', '589_jonas_thanks');
  check(!!(await quest('way_lights'))?.done && (await bag('hot_cocoa')) === cocoa + 5, 'The Way Lights is done');
  await hear(32, 47, 'much too low', '590_swing');
  await hear(28, 56, 'smells burnt', '591_last_stone');
  await log('Lamps, finds and stones');

  // Dawn on the island: the way home stays, also after saving, and goes once the player is ashore.
  await d.eval(`(() => { const s = glimwake.session.state; s.clock = Math.floor(s.clock / 1440) * 1440 + 1440 + 5 * 60 - 0.2; })()`);
  await d.until(`!${world}.night`, 8000);
  await d.wait(700);
  check(await lowTide(), 'the ice waits at dawn');
  await d.shot('592_dawn');
  writeFileSync(`${dir}/ice.json`, await saveNow());
  await resume('ice');
  await d.until(`${world}.map?.id === 'causeway'`, 10000);
  await noWilds();
  check(await lowTide(), 'the ice still waits after loading');
  await b.goTo(22, 12, { run: true });
  check(await lowTide(), 'and never breaks under anybody');
  await b.goTo(22, 6, { run: true });
  await d.until(`!${world}.low`, 5000);
  await d.shot('593_ice_gone');
  await log('Home before the ice went');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.hp = 1; })');
  await enter(SEA, 11, 49, 'up');
  await b.use(11, 48);
  await b.settle();
  check(await d.eval<boolean>('glimwake.session.state.party.every((g) => g.hp > 1)'), 'the camp heals');
  await log('Rested at the camp');
}

async function partSixty(): Promise<void> {
  await onSea(12, 'found_causeway');
  for (const [hour, name] of [[7, 'morning'], [12, 'day'], [18, 'evening'], [23, 'night']] as const) {
    await setHour(hour);
    await enter(SEA, 18, 53, 'up');
    await d.eval(`${world}.safe = 60`);
    await d.wait(2500);
    const seen = await wilds();
    check(seen.length > 0, `wild Glims are about in the ${name}`);
    console.log(name, [...new Set(seen.map((w) => w.species))].join(' '));
    await d.shot(`594_island_${name}`);
  }
  await enter(SEA, 32, 48, 'up');
  await d.shot('595_garden');
  await enter(SEA, 22, 6, 'down');
  await d.shot('596_shore_at_night');
  await d.press('m', 400);
  await d.press('5', 700);
  await d.shot('597_travel_map');
  await shows('The Sea Road', 'the travel map knows the place');
  await log('Looked around the Sea Road');
}

/** Starts on a floor of the lighthouse with everything below it done. */
const upTheTower = async (map: string, x: number, y: number, ...flags: string[]) => {
  await resume('m5-door-barred', 'tests/fixtures');
  await setFlags('tamsin_at_door', 'lighthouse_open', ...flags);
  await d.eval(`glimwake.session.state.quests.light = { stage: 5, done: false }`);
  await lateMoves();
  await surelyWins();
  await d.eval(`void ${world}.enter('${map}', ${x}, ${y}, 'up')`);
  await d.wait(900);
};
/** One step up into a scene. `goTo` would talk through it before anything can be checked. */
const stepInto = async (words: string) => {
  await d.hold('ArrowUp', 250);
  await d.until(uiShows(words), 10000, () => d.wait(100));
};
/** Wins the battle a script begins, up to the flag it sets afterwards. */
const winUntil = async (what: string, ms = 240000) => {
  const end = Date.now() + ms;
  while (!(await flag(what))) {
    const s = await b.st();
    if (Date.now() > end) throw new Error(`Never got to ${what}: ${JSON.stringify(s)}`);
    if (s.battle) await b.battleStep(s);
    else await d.press('z', 120);
  }
  await b.settle();
};

async function partSixtyOne(): Promise<void> {
  await resume('m5-door-barred', 'tests/fixtures');
  await setHour(22);
  await enter('palefrost_inn', 6, 5, 'up');
  await hear(7, 3, 'WHERE', '610_tamsin_hears');
  check((await quest('light'))?.stage === 4 && !(await d.eval(`!!${world}.npcs.get('tamsin')`)), 'Tamsin sets off for the door');
  await enter(SEA, 22, 52, 'up');
  await noWilds();
  await d.shot('611_at_the_door');
  await d.hold('ArrowUp', 250);
  await b.goTo(22, 51).catch(() => {});
  if ((await quest('light'))?.stage === 4) await d.hold('ArrowUp', 250);
  await d.until(`${uiShows('He went up')} || glimwake.session.state.quests.light.stage === 5 && !${world}.busy`, 30000, () => d.press('z', 300));
  await d.shot('612_door_opens');
  await b.settle();
  check((await quest('light'))?.stage === 5 && (await flag('lighthouse_open')), 'the last line opens the door');
  await d.shot('613_open_door');
  await lateMoves();
  await surelyWins();
  await b.goTo(22, 51);
  await d.hold('ArrowUp', 700);
  await d.until(`${world}.map?.id === 'lighthouse_1'`, 8000);
  await b.settle();
  await d.shot('614_kitchen');
  await stepInto('crocodiles');
  await d.wait(700);
  await d.shot('615_lise');
  await b.settle();
  check(await flag('lh1_seen'), 'Lise showed the way');

  // The wrong rug.
  await b.goTo(8, 11);
  await d.hold('ArrowUp', 250);
  await d.until(uiShows('SNAP'), 8000);
  await d.wait(500);
  await d.shot('616_crocodile');
  await b.settle();
  check((await b.st()).y === 11, 'a crocodile sends you back');
  // And Lise's way, corner by corner.
  let [x, y] = RUG_START;
  await b.goTo(x, y);
  for (const leg of RUG_WAY.match(/(.)\1*/g)!) {
    x += leg[0] === 'R' ? leg.length : leg[0] === 'L' ? -leg.length : 0;
    y += leg[0] === 'D' ? leg.length : leg[0] === 'U' ? -leg.length : 0;
    await b.goTo(x, y);
  }
  await b.settle();
  check(await flag('lh1_crossed'), 'her way leads over the rugs');
  await b.use(19, 2);
  await b.settle();
  check((await b.st()).map === 'lighthouse_1', 'the mist holds the stairs');
  b.shots = { command: '617_first_agent' };
  await b.use(16, 2);
  await winUntil('lh1_free');
  await d.shot('618_kitchen_free');
  await b.goTo(17, 9);
  await b.settle();
  check((await bag('starglass_lantern')) === 1, 'found a Starglass Lantern');
  await b.goTo(19, 2);
  await d.hold('ArrowUp', 400);
  await arrive('lighthouse_2');
  await log('Up to the second floor');
}

async function partSixtyTwo(): Promise<void> {
  await upTheTower('lighthouse_2', 10, 12, 'lh1_free', 'lh1_crossed');
  await d.shot('620_long_winter');
  await stepInto('dark at my end');
  await d.wait(500);
  await d.shot('621_mirrors_memory');
  await b.settle();
  await hear(14, 2, 'winter in here', '622_agent_waits');
  const turn = async (i: number) => { await b.use(winterSun.mirrors[i].x, winterSun.mirrors[i].y); await d.wait(200); };
  for (const i of [4, 3, 0]) await turn(i);
  await d.shot('623_beam_half_way');
  check(!(await flag('lh2_star')), 'not there yet');
  await turn(1);
  await d.until(`!!glimwake.session.state.flags.lh2_star`, 5000);
  await d.wait(900);
  await d.shot('624_star_lit');
  await b.settle();
  await b.goTo(20, 9).catch(() => {});
  await b.use(20, 10);
  await b.settle();
  check((await bag('starglass_lantern')) === 1, 'the treasure behind the bed');
  b.shots = { command: '625_second_agent' };
  await b.use(14, 2);
  await winUntil('lh2_free');
  await d.shot('626_winter_free');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.hp = 1; })');
  await b.use(11, 2);
  await b.settle();
  check(await d.eval<boolean>('glimwake.session.state.party.every((g) => g.hp > 1)'), 'the stove heals');
  await b.goTo(18, 2);
  await d.hold('ArrowUp', 400);
  await arrive('lighthouse_3');
  await b.goTo(12, 11).catch(() => {});
  await log('Up to the third floor');
}

async function partSixtyThree(): Promise<void> {
  await upTheTower('lighthouse_3', 12, 11, 'lh1_free', 'lh1_crossed', 'lh2_free', 'lh2_star');
  await stepInto('One for the boats');
  await d.wait(500);
  await d.shot('630_five_lamps');
  await d.press('z', 200);
  await d.press('z', 200);
  await d.until(uiShows('she could reach'), 30000, () => d.wait(100));
  await d.wait(300);
  await d.shot('631_the_last_one');
  await b.settle();
  const light = async (k: number) => { await b.use(LAST_LAMPS[k].x, LAST_LAMPS[k].y); await b.settle(); };
  for (const k of [4, 3, 1]) await light(k);
  check(!(await flag('lh3_lamp_4')), 'the wrong lamp puts them all out');
  for (const k of [4, 3, 2, 1, 0]) await light(k);
  check(await flag('lh3_lamps'), 'the other way round brings them back');
  await d.shot('632_all_five');
  await b.goTo(24, 11);
  await b.settle();
  check((await bag('starglass_lantern')) === 1, 'the last Starglass Lantern');
  b.shots = { command: '633_two_agents' };
  await b.use(11, 2);
  await winUntil('lh3_free');
  await d.shot('634_night_free');
  await answer(20, 2, 'Tamsin is downstairs', 0, '635_rowan_on_the_stairs');
  check((await quest('light'))?.stage === 6, 'Rowan needs a little longer');
  await hear(20, 2, 'Not yet', '636_not_yet');
  await d.press('m', 400);
  await d.press('2', 500);
  await d.shot('637_bag');
  for (let i = 0; i < 2; i++) await d.press('x', 300);
  writeFileSync(`${dir}/rowan-on-the-stairs.json`, await saveNow());
  await log('At the top of the stairs');
}

async function partSixtyFour(): Promise<void> {
  const F = 'lighthouse_3';
  await resume('m5-rowan-stairs', 'tests/fixtures');
  await enter(F, 20, 4, 'up');
  await hear(20, 2, 'only promise', '640_a_promise');
  check((await quest('light'))?.stage === 7, 'Rowan will not leave the stairs');
  await setHour(22);
  await enter(SEA, 23, 51, 'up');
  await noWilds();
  await answer(24, 50, 'Go up together', 0, '641_going_up');
  await d.until(`${world}.map?.id === '${F}'`, 8000);
  await b.settle();
  check((await quest('light'))?.stage === 8, 'Tamsin comes along');
  await d.shot('642_brother_and_sister');
  await hear(21, 3, 'little girl', '643_you_talk_first');
  await answer(20, 2, 'Let me rest', 1, '644_rest_first');
  check((await flag('rowan_told')) && (await b.st()).map === F, 'resting first is fine');
  await hear(21, 3, 'his trick', '645_the_trick');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.level = 5; g.hp = 1; })');
  await answer(20, 2, 'I am ready', 0, '646_ready');
  await b.settle();
  check(!(await flag('rowan_remembers')) && (await quest('light'))?.stage === 8 && !(await flag('beat_rowan')), 'losing to Rowan is not the end');
  await log('Lost to Rowan once');
}

async function partSixtyFive(): Promise<void> {
  const F = 'lighthouse_3';
  await resume('m5-rowan-stairs', 'tests/fixtures');
  await setFlags('rowan_told');
  await d.eval(`glimwake.session.state.quests.light = { stage: 8, done: false }`);
  await lateMoves();
  await surelyWins();
  await enter(F, 20, 4, 'up');
  const rekindles = await bag('rekindle');
  b.shots = { command: '650_rowan_battle' };
  await askSkipper(20, 2, 'I am ready', 0);
  await d.press('z', 400);
  // His trick is only seen if one of ours leaves an Echo he likes, so this picture may be missing.
  let over = false;
  const trick = (async () => {
    while (!over && !(await d.eval<boolean>(`JSON.stringify(glimwake.game.scene.getScene('Battle').line?.text ?? '').includes('Rowan: ')`).catch(() => false))) await d.wait(80);
    if (!over) await d.shot('650b_his_trick');
  })();
  await winAgainst('rowan');
  over = true;
  await trick;
  await d.until(uiShows('Third stripe'), 20000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('651_third_stripe');
  await d.until(uiShows('in the pile'), 30000, () => d.press('z', 300));
  await d.wait(900);
  await d.shot('652_heavy_things');
  await b.settle();
  await d.until(`!!glimwake.session.state.flags.rowan_remembers && !${world}.busy`, 20000, () => d.press('z', 300));
  check((await quest('light'))?.stage === 9 && (await bag('rekindle')) === rekindles + 5, 'Rowan remembers');
  await d.shot('653_stairs_free');
  await hear(3, 3, 'tooth', '654_rowan_by_the_stove');
  await hear(1, 3, 'itches', '655_tamsin_by_the_stove');
  await b.use(2, 2);
  await b.settle();
  await b.goTo(20, 2);
  writeFileSync(`${dir}/rowan-remembers.json`, await saveNow());
  await log('Rowan remembers');
  await d.eval('glimwake.session.state.quests.lost_ledger = { stage: 1, done: true }'); // Ysolde would offer it first
  for (const [map, x, y, tx, ty, hour, words, shot] of [
    ['bree_house', 6, 4, 6, 3, 12, 'flour', '657_bree'], ['galehook', 31, 24, 31, 23, 12, 'NAME', '658_kestra'],
    ['palefrost', 21, 14, 20, 13, 12, 'hummed', '659_edda'], ['drowned_market', 22, 19, 22, 18, 22, 'passenger', '65a_ysolde'],
  ] as const) {
    await setHour(hour);
    await enter(map, x, y, 'up');
    await hear(tx, ty, words, shot);
  }
  await log('The Wardens hear of it');
}

/** In order: the first one is part 1. */
const CROWN = 'lighthouse_crown';

/** Presses on until these words are on the screen, and takes a picture of them. */
const picture = async (words: string, shot: string) => {
  await d.until(uiShows(words), 30000, () => d.press('z', 250));
  await d.wait(900);
  await d.shot(shot);
};

/** Up through the hatch and Orlo's story, to the question whether the player is ready. */
async function partSixtySix(): Promise<void> {
  await resume('m5-under-the-hatch', 'tests/fixtures');
  await enter('lighthouse_3', 20, 2, 'up');
  await stepInto('round hatch');
  await d.wait(600);
  await d.shot('660_the_hatch');
  await picture('Knock', '661_knock');
  await picture('Mind your head', '662_mind_your_head');
  await d.until(`${world}.map?.id === '${CROWN}' && !${world}.busy`, 20000, () => d.press('z', 250));
  check((await quest('light'))?.stage === 10, 'Orlo opens the hatch');
  await d.wait(700);
  await d.shot('663_the_lamp_room');
  await d.hold('ArrowUp', 250);
  await picture('Three hundred', '665_this_is_phaross');
  await picture('Who was Lise', '666_two_questions');
  await picture('stop hurting', '667_stop_hurting');
  await picture('climbs out', '668_beside_you');
  await d.until(uiShows('Let me rest'), 20000, () => d.press('z', 250));
  await d.press('ArrowDown', 150);
  await d.press('z', 400);
  await b.settle();
  check((await flag('orlo_told')) && (await quest('light'))?.stage === 10, 'resting first is fine');
  await d.shot('669_ready_when_you_are');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.hp = 1; })');
  await hear(9, 8, 'weighs almost', '66a_phaross_heals');
  check(await d.eval<boolean>('glimwake.session.state.party.every((g) => g.hp > 1)'), 'Phaross heals the team');
  await d.eval('glimwake.session.state.party.forEach((g) => { g.level = 5; g.hp = 1; })');
  await answer(8, 6, 'I am ready', 0, '66b_ready');
  await b.settle();
  const after = await b.st();
  check(after.map === CROWN && !(await flag('beat_orlo')) && (await quest('light'))?.stage === 10, 'losing to Orlo leads back to the lamp room');
  check((await flag('orlo_lost_once')) && (await d.eval<boolean>('glimwake.session.state.party.every((g) => g.hp > 1)')), 'the team is healed on the spot');
  await hear(8, 6, 'stubborn', '66c_again');
  await b.goTo(8, 10);
  await d.hold('ArrowDown', 250);
  await d.until(`${world}.map?.id === 'lighthouse_3' && !${world}.busy`, 8000);
  await stepInto('');
  await d.until(`${world}.map?.id === '${CROWN}'`, 8000);
  await log('Lost to Orlo once');
}

/** Begins the last battle with a strong team, up to the first choice in it. */
const lastBattle = async () => {
  await resume('m5-under-the-hatch', 'tests/fixtures');
  await d.eval('glimwake.session.state.quests.light = { stage: 10, done: false }');
  await setFlags('orlo_told');
  await d.eval(`glimwake.session.state.difficulty = 'story'`); // a picture of every moment matters here, not the odds
  await lateMoves();
  await surelyWins();
  await enter(CROWN, 8, 7, 'up');
  await askSkipper(8, 6, 'I am ready', 0);
  await d.press('z', 400);
  for (;;) {
    const s = await b.st();
    if (s.battle && s.stage === 'command') return;
    await d.press('z', 120);
  }
};
/** Takes a picture once this line shows in the battle. Says no if `over` comes first. */
const battleLine = async (words: string, shot: string, over: () => boolean): Promise<boolean> => {
  while (!over() && !(await d.eval<boolean>(`JSON.stringify(glimwake.game.scene.getScene('Battle').line?.text ?? '').includes('${words}')`).catch(() => false))) await d.wait(80);
  if (!over()) await d.shot(shot);
  return !over();
};

async function partSixtySeven(): Promise<void> {
  await lastBattle();
  await d.shot('670_five_lamps');
  await d.press('i', 400);
  await d.shot('671_lamps_on_the_info_page');
  await d.press('x', 400);
  let over = false;
  const seen = (words: string, shot: string) => battleLine(words, shot, () => over);
  const moments = [seen('put out a lamp', '672_a_lamp_goes_out'), seen('One for the boats', '673_one_for_the_boats'), seen('wide awake', '674_phaross_wakes')];
  await winAgainst('orlo');
  over = true;
  const [out, , woke] = await Promise.all(moments);
  check(out && woke, 'a lamp went out, and Phaross woke up');
  await picture('clapped', '675_all_five');
  await picture('all right', '676_two_questions');
  await picture('goodnight', '677_goodnight');
  await d.until(`!${world}.busy`, 20000, () => d.press('z', 250));
  check((await quest('light'))?.stage === 11, 'Orlo puts his lantern down');
  await d.wait(500);
  await d.shot('678_afterwards');
  await hear(9, 6, 'second word', '679_orlo_after');
  await hear(11, 6, 'one wing', '67a_phaross_after');
  check(await d.eval<boolean>(`glimwake.session.state.journal.seen.includes('phaross')`), 'Phaross is in the journal');
  writeFileSync(`${dir}/lantern-down.json`, await saveNow());
  await enter('lighthouse_3', 5, 5, 'left');
  await hear(3, 3, 'tea', '67b_rowan_after');
  await hear(1, 3, 'furious', '67c_tamsin_after');
  await log('Won against Orlo');
}

async function partSixtyEight(): Promise<void> {
  await lastBattle();
  const fighting = () => d.eval<string>(`glimwake.game.scene.getScene('Battle').engine.playerControlled().map((c) => c.id).join()`);
  check((await fighting()) === '0-0', 'the player begins with one Glim');
  await d.eval(`(() => { const e = glimwake.game.scene.getScene('Battle').engine; const g = e.setup.ally.glims[0]; g.hp = 1; e.status.set(g.uid, { id: 'poison', turns: 9 }); })()`);
  const end = Date.now() + 60000;
  while (!(await d.eval<boolean>(uiShows('Who goes next')))) {
    if (Date.now() > end) throw new Error('nobody was asked to stand in');
    const s = await b.st();
    if (s.battle && s.stage === 'command') await b.battleStep(s);
    else await d.wait(100);
  }
  await d.wait(400);
  await d.shot('680_who_stands_in');
  let over = false;
  const back = battleLine('makes room', '682_makes_room', () => over);
  const woke = battleLine('wide awake', '683_awake_again', () => over);
  while ((await b.st()).stage !== 'command') await d.press('z', 150);
  check((await fighting()) === '0-0,0-1', 'the player commands two Glims while Phaross is down');
  await d.shot('681_two_of_ours');
  await winAgainst('orlo');
  over = true;
  check((await back) && (await woke), 'the stand-in makes room when Phaross gets up');
  await log('Phaross fell and came back');
}

const TITLES = { relit: 'The Light Came Home', chosen: 'The Light You Keep' };
/** From the question at the lamp to the epilogue: `row` is the way the player lights it. */
const lightTheLamp = async (row: number, shot: string) => {
  await resume('m5-lantern-down', 'tests/fixtures');
  await enter(CROWN, 9, 7, 'up');
  await askSkipper(9, 6, 'How should I light it', 0);
  await d.press('z', 400);
  await d.until(uiShows('Let people choose'), 20000, () => d.press('z', 250));
  await d.wait(400);
  await d.shot(`${shot}0_two_ways`);
  for (let i = 0; i < row; i++) await d.press('ArrowDown', 150);
  await d.press('z', 400);
  await d.until(uiShows('Light the lamp'), 20000, () => d.press('z', 250));
  await d.wait(300);
  await d.shot(`${shot}1_are_you_sure`);
};
const savedFlag = (f: string) => d.eval<boolean>(`/${f}\\W+true/.test(localStorage.getItem('glimwake.save.1'))`);
const onMap = (map: string) => d.eval<boolean>(`${world}.map?.id === '${map}'`);

async function partSixtyNine(): Promise<void> {
  // Not yet is always possible, twice.
  await resume('m5-lantern-down', 'tests/fixtures');
  await enter(CROWN, 9, 7, 'up');
  await answer(9, 6, 'Not yet', 1, '690_not_yet');
  check(!(await flag('chapter6')) && (await quest('light'))?.stage === 11, 'waiting changes nothing');
  await lightTheLamp(0, '69');
  await d.press('z', 200);
  await picture('steps into the flame', '692_into_the_flame');
  await picture('how warm you were', '693_old_friend');
  await picture('the big light goes round', '694_the_big_light');
  await picture('Six eggs', '695_palefrost');
  // Closing the game halfway loses nothing: the choice was saved before the epilogue.
  check(await savedFlag('ending_relit'), 'the choice is saved before the epilogue');
  await d.page.reload();
  await d.until(`window.glimwake?.game?.scene?.isActive('Title')`, 20000);
  await d.wait(900);
  await d.shot('696_title_lit');
  await d.press('z', 500);
  await d.press('z', 1500);
  await d.until(`glimwake.game.scene.isActive('World')`);
  await b.settle();
  check((await onMap(CROWN)) && (await flag('ending_relit')) && (await quest('light'))?.done === true, 'a journey closed halfway goes on in the lamp room');
  await d.shot('697_crown_after_reload');
  await lightTheLamp(0, '69');
  await d.press('z', 200);
  await picture('bring me a chair', '698_a_chair');
  await picture('father whistled', '699_brannoc');
  await picture('He let me win', '69a_ysolde');
  await picture('MY snail', '69b_dock');
  await picture('Her name was Lise', '69c_lise');
  await picture('Nobody went to work', '69d_swarms');
  await picture(TITLES.relit, '69e_end_card');
  await d.until(uiShows('Chapter 6 complete'), 20000, () => d.press('z', 250));
  await d.wait(900);
  await d.shot('69f_chapter');
  await b.settle();
  check((await onMap('wickham')) && !(await flag('ending_chosen')), 'free play begins in Wickham');
  await d.wait(500);
  await d.shot('69g_wickham_morning');
  writeFileSync(`${dir}/ended.json`, await saveNow());
  await log('The light came home');
}

async function partSeventy(): Promise<void> {
  await lightTheLamp(1, '70');
  await d.press('z', 200);
  await picture('hang up what', '702_palefrost');
  await picture('put one down tonight', '703_ysolde');
  await picture('grey year in the light', '704_dock');
  await picture('REALLY far', '705_really_far');
  await picture('Only the worst of it', '706_bree_asks');
  await picture('small ones answer', '707_small_lights');
  await picture(TITLES.chosen, '708_end_card');
  await d.until(uiShows('Chapter 6 complete'), 20000, () => d.press('z', 250));
  await b.settle();
  check((await onMap('wickham')) && (await flag('ending_chosen')) && !(await flag('ending_relit')), 'the other choice leads home too');
  await setHour(12);
  await enter('palefrost', 20, 16, 'up');
  await d.shot('709_kept_lanterns');
  await hear(20, 13, 'leans a bit', '70a_edda');
  await enter('lamp_house', 9, 5, 'up');
  await hear(9, 3, 'I kept Lise', '70b_orlo_home');
  await log('The light you keep');
}

async function partSeventyOne(): Promise<void> {
  await resume('m5-lantern-down', 'tests/fixtures');
  await setFlags('chapter6', 'ending_relit');
  await d.eval('glimwake.session.state.quests.light = { stage: 11, done: true }');
  await setHour(22);
  await enter(CROWN, 10, 9, 'up');
  await d.shot('710_the_lamp_burns');
  await hear(8, 5, 'turns slowly', '711_phaross_in_the_lamp');
  const before = await d.eval<string>('JSON.stringify([glimwake.session.state.flags, glimwake.session.state.party, glimwake.session.state.bag, glimwake.session.state.quests, glimwake.session.state.lastHeal])');
  const day = await d.eval<number>('glimwake.session.state.clock');
  await askSkipper(12, 5, 'The other way', 0);
  await d.shot('712_the_echo');
  await d.press('z', 200);
  await picture('hang up what', '713_what_if');
  check(!(await savedFlag('ending_chosen')), 'a what-if is never saved');
  await picture('one you', '714_back_again');
  await b.settle();
  check(await onMap(CROWN), 'the echo leads back to the crown');
  const after = await d.eval<string>('JSON.stringify([glimwake.session.state.flags, glimwake.session.state.party, glimwake.session.state.bag, glimwake.session.state.quests, glimwake.session.state.lastHeal])');
  check(after === before, 'the what-if changed nothing');
  check((await d.eval<number>('glimwake.session.state.clock')) - day < 60, 'the clock is back where it was');
  await d.shot('715_crown_again');
  await noWilds();
  await enter('causeway', 23, 52, 'up');
  await d.shot('716_lit_tower');
  await enter('wickham', 29, 25, 'right');
  await d.shot('717_wickham_night');
  for (let i = 0; i < 3; i++) { await d.wait(2500); await d.shot(`718_beam_${i}`); }
  await hear(31, 25, 'four evenings', '719_tamsin');
  await hear(31, 26, 'like furniture', '71a_rowan');
  await hear(32, 4, 'crossed out', '71b_sign');
  await setHour(12);
  await enter('bree_house', 6, 5, 'up');
  await hear(6, 3, 'he STAYS', '71c_bree');
  await enter('lamp_house', 9, 5, 'up');
  await hear(9, 3, 'every evening now', '71d_orlo');
  await d.eval('glimwake.session.state.quests.lost_ledger = { stage: 1, done: true }'); // Ysolde would offer it first
  for (const [map, x, y, tx, ty, hour, words, shot] of [
    ['cindermouth', 19, 18, 19, 17, 22, 'beg me to stop', '71e_brannoc'], ['drowned_market', 22, 19, 22, 18, 22, 'Full price', '71f_ysolde'],
    ['galehook', 31, 24, 31, 23, 12, 'WINKED', '71g_kestra'], ['palefrost', 21, 14, 20, 13, 12, 'my handwriting', '71h_edda'],
  ] as const) {
    await setHour(hour);
    await enter(map, x, y, 'up');
    await hear(tx, ty, words, shot);
  }
  await log('The changed world');
}

/** In a battle against a legend: waits for the first choice, takes a picture, and makes the next lantern work. */
const facing = async (species: string, shot: string) => {
  for (;;) {
    const s = await b.st();
    if (s.battle && s.stage === 'command') break;
    await d.press('z', 120);
  }
  await d.wait(500);
  await d.shot(shot);
  check(await d.eval<boolean>(`glimwake.game.scene.getScene('Battle').engine.foesOf(glimwake.game.scene.getScene('Battle').engine.playerControlled()[0])[0].glim.species === '${species}'`), `${species} is here`);
};
const sureBond = async (species: string) => {
  b.bondWanted = new Set([species]);
  await d.eval(`(() => { const e = glimwake.game.scene.getScene('Battle').engine; e.foesOf(e.playerControlled()[0])[0].glim.hp = 5; e.rng.next = () => 0; })()`);
};
const hasBonded = (species: string) => d.eval<boolean>(`glimwake.session.state.journal.bonded.includes('${species}')`);
const levelAll = (level: number) => d.eval(`glimwake.session.state.party.forEach((g) => { g.level = ${level}; g.xp = Math.floor(0.8 * g.level ** 3); g.hp = 40; })`);

async function partSeventyTwo(): Promise<void> {
  await resume('m5-story-done', 'tests/fixtures');
  await noWilds();
  await enter(CROWN, 8, 6, 'up');
  await answer(8, 5, 'Let it shine', 1, '720_ask_phaross');
  check(!(await hasBonded('phaross')), 'letting it shine changes nothing');
  await levelAll(5);
  await askSkipper(8, 5, 'Ask it to come along', 0);
  await d.press('z', 300);
  await facing('phaross', '721_phaross_battle');
  await picture('breathes on your Glims', '722_lost');
  await b.settle();
  const after = await b.st();
  check(after.map === CROWN && (await d.eval<boolean>('glimwake.session.state.party.every((g) => g.hp > 1)')), 'a loss heals the team on the spot');
  await surelyWins();
  await askSkipper(8, 5, 'Ask it to come along', 0);
  await d.press('z', 300);
  await facing('phaross', '723_again');
  await sureBond('phaross');
  for (let i = 0; i < 400 && !(await hasBonded('phaross')); i++) {
    const s = await b.st();
    if (s.battle) await b.battleStep(s);
    else if (s.raw) await d.press('Escape');
    else await d.press('z', 100);
  }
  check(await hasBonded('phaross'), 'Phaross comes along');
  await b.settle();
  await d.wait(400);
  await d.shot('724_the_flame_stays');
  await hear(8, 5, 'two places', '725_two_places');
  await enter('causeway', 23, 47, 'down');
  await setHour(22);
  await d.shot('726_the_tower_is_still_lit');
  writeFileSync(`${dir}/with-phaross.json`, await saveNow());
  await log('Phaross came along');
}

async function partSeventyThree(): Promise<void> {
  const [W, S] = ['low_well', 'sunken_streets'];
  await resume('m5-story-done', 'tests/fixtures');
  await surelyWins();
  await noWilds();
  await setHour(12);
  await enter('drowned_market', 35, 15, 'up');
  check((await quest('deep_tide'))?.stage === 0, 'the quest began by itself');
  await hear(35, 14, 'It cries', '730_corvin');
  check((await quest('deep_tide'))?.stage === 1, 'Corvin sends the player down');
  await setHour(22);
  await enter(S, 4, 33, 'up');
  await noWilds();
  await d.shot('731_the_stair');
  await d.hold('ArrowUp', 700);
  await d.until(`${world}.map?.id === '${W}' && !${world}.busy`, 10000);
  await d.wait(600);
  await d.shot('732_the_low_well');
  check((await quest('deep_tide'))?.stage === 2, 'the well is found');
  await hear(14, 7, 'crying at the bottom', '733_the_rim');
  await hear(3, 8, 'laughing', '734_key');
  await hear(26, 8, 'teacher', '735_bell');
  await hear(8, 18, 'plums', '736_tin');
  await b.use(14, 7);
  await picture('great dark shape', '737_mournwell_rises');
  await d.until(uiShows('Stay with it'), 20000, () => d.press('z', 250));
  await d.press('ArrowDown', 150);
  await d.press('z', 300);
  await b.settle();
  await d.wait(300);
  await d.shot('738_it_waits');
  await askSkipper(14, 7, 'Stay with it', 0);
  await d.press('z', 300);
  await facing('mournwell', '739_mournwell_battle');
  await sureBond('mournwell');
  for (let i = 0; i < 400 && !(await hasBonded('mournwell')); i++) {
    const s = await b.st();
    if (s.battle) await b.battleStep(s);
    else if (s.raw) await d.press('Escape');
    else await d.press('z', 100);
  }
  await b.settle();
  check((await quest('deep_tide'))?.done === true, 'the quest is done');
  await hear(14, 7, 'quiet and clear', '73a_quiet');
  // It is day by now: the water waits until the player is out.
  await setHour(12);
  await b.goTo(14, 19);
  await d.hold('ArrowDown', 400);
  await d.until(`${world}.map?.id === '${S}' && !${world}.busy`, 10000);
  await d.wait(400);
  await d.shot('73b_up_by_day');
  await enter('drowned_market', 35, 15, 'up');
  await hear(35, 14, 'MY door key', '73c_corvin_key');
  await log('Mournwell came along');
}

async function partSeventyFour(): Promise<void> {
  await resume('m5-story-done', 'tests/fixtures');
  await levelAll(5);
  await enter('wickham', 30, 25, 'right');
  await answer(31, 25, 'Later', 1, '740_right_now');
  check(!(await flag('beat_tamsin_4')), 'later is fine');
  await askSkipper(31, 25, 'Right now', 0);
  await d.press('z', 300);
  await picture('three hundred', '741_lost');
  await b.settle();
  check((await b.st()).map === 'wickham' && !(await flag('beat_tamsin_4')), 'a loss costs nothing');
  await surelyWins();
  const { money } = await b.st();
  await askSkipper(31, 25, 'Right now', 0);
  await d.press('z', 300);
  await winAgainst('tamsin_4');
  await picture('only cry if I lost', '742_won');
  await b.settle();
  check((await b.st()).money === money + 8000, 'the first win pays');
  await openRebattle();
  await d.press('z', 500);
  check(await d.eval<boolean>(uiShows('Tamsin')), 'Tamsin is on the Rebattle list');
  await d.shot('743_rebattle_list');
  await d.press('x', 300);
  await d.press('x', 300);
  await b.settle();
  // Riggle only lives in the streets by night, so it stays as small as it was.
  const levels = async () => (await d.eval<number[]>(`${world}.wild.list.filter((g) => g.species !== 'riggle').map((g) => g.level)`));
  await levelAll(50);
  for (const [map, x, y, shot] of [['causeway', 23, 52, '744_sea_road'], ['sunken_streets', 25, 10, '745_streets_at_night']] as const) {
    await setHour(22);
    await enter(map, x, y, 'down');
    const now = await levels();
    check(now.length > 0 && Math.min(...now) >= (map === 'causeway' ? 46 : 45), `strong wild Glims in ${map}: ${now}`);
    await d.shot(shot);
  }
  await log('Tamsin and the grown Glims');
}

const PARTS = [
  partOne, partTwo, partThree, partFour, partFive, partSix,
  partSeven, partEight, partNine, partTen, partEleven, partTwelve,
  partThirteen, partFourteen, partFifteen, partSixteen, partSeventeen, partEighteen,
  partNineteen, partTwenty, partTwentyOne, partTwentyTwo, partTwentyThree, partTwentyFour,
  partTwentyFive, partTwentySix, partTwentySeven, partTwentyEight, partTwentyNine, partThirty,
  partThirtyOne, partThirtyTwo, partThirtyThree, partThirtyFour, partThirtyFive, partThirtySix,
  partThirtySeven, partThirtyEight, partThirtyNine, partForty, partFortyOne, partFortyTwo,
  partFortyThree, partFortyFour, partFortyFive, partFortySix, partFortySeven, partFortyEight,
  partFortyNine, partFifty, partFiftyOne, partFiftyTwo, partFiftyThree, partFiftyFour,
  partFiftyFive, partFiftySix, partFiftySeven, partFiftyEight, partFiftyNine, partSixty,
  partSixtyOne, partSixtyTwo, partSixtyThree, partSixtyFour, partSixtyFive, partSixtySix, partSixtySeven, partSixtyEight,
  partSixtyNine, partSeventy, partSeventyOne, partSeventyTwo, partSeventyThree, partSeventyFour,
];

try {
  check(PARTS.length === PART_COUNT, 'PART_COUNT in driver.ts matches the parts here');
  check(part === 'all' || !!PARTS[Number(part) - 1], `there is a part ${part}`);
  for (const [i, play] of PARTS.entries()) if (part === 'all' || part === String(i + 1)) await play();
} catch (e) {
  console.log('FAILED:', e);
  process.exitCode = 1;
  await log('state').catch(() => {});
  await d.shot('fail');
}
await d.eval(`localStorage.getItem('glimwake.save.1')`).then((v) => console.log('save size', String(v).length));
console.log('Console errors:', d.errors.length, d.errors.slice(0, 5));
if (d.errors.length) process.exitCode = 1;
await d.browser.close();
