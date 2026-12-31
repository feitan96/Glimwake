// Validates every data file for missing references, broken maps and dialogue rules.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPECIES_LIST, SPECIES } from '../src/data/species';
import { MOVES, MOVE_LIST } from '../src/data/moves';
import { ABILITIES, ABILITY_LIST } from '../src/data/abilities';
import { ITEMS, POCKETS } from '../src/data/items';
import { SHOP_LIST, SHOPS } from '../src/data/shops';
import { TRAINERS, TRAINER_LIST, RIVAL_PICK } from '../src/data/trainers';
import { MAPS } from '../src/data/maps';
import { QUESTS } from '../src/data/quests';
import { VIGIL_FIELDS } from '../src/data/vigil/fields';
import { VIGIL_NIGHTS } from '../src/data/vigil/nights';
import { SONGS } from '../src/data/music';
import type { Cmd, Cond, MapData } from '../src/data/mapSchema';
import { npcNow, spawnsAt } from '../src/engine/daytime';
import { buildMap, reachable } from '../src/engine/mapgrid';

const ASSETS = join(process.cwd(), 'public', 'assets');
const tilesetNames = (ts: string) => JSON.parse(readFileSync(join(ASSETS, 'tiles', `${ts}.json`), 'utf8')) as Record<string, number>;

function walkCmds(cmds: Cmd[], fn: (c: Cmd) => void) {
  for (const c of cmds) {
    fn(c);
    if ('if' in c) {
      walkCmds(c.then, fn);
      if (c.else) walkCmds(c.else, fn);
    } else if ('beam' in c) walkCmds(c.beam, fn);
  }
}

function allScripts(m: MapData): Array<{ where: string; cmds: Cmd[] }> {
  const out: Array<{ where: string; cmds: Cmd[] }> = [];
  for (const n of m.npcs) if (n.script) out.push({ where: `${m.id}/npc:${n.id}`, cmds: n.script });
  for (const t of m.triggers ?? []) out.push({ where: `${m.id}/trigger@${t.x},${t.y}`, cmds: t.script });
  for (const i of m.interacts ?? []) out.push({ where: `${m.id}/interact@${i.x},${i.y}`, cmds: i.script });
  for (const it of m.items ?? []) if (it.onPick) out.push({ where: `${m.id}/item:${it.id}`, cmds: it.onPick });
  if (m.onEnter) out.push({ where: `${m.id}/onEnter`, cmds: m.onEnter });
  return out;
}

function condRefs(c: Cond, errs: string[], where: string) {
  if ('not' in c) condRefs(c.not, errs, where);
  else if ('all' in c) c.all.forEach((x) => condRefs(x, errs, where));
  else if ('any' in c) c.any.forEach((x) => condRefs(x, errs, where));
  else if ('item' in c && !ITEMS[c.item]) errs.push(`${where}: unknown item ${c.item}`);
  else if ('quest' in c && !QUESTS[c.quest]) errs.push(`${where}: unknown quest ${c.quest}`);
  else if ('held' in c && !VIGIL_NIGHTS[c.held]) errs.push(`${where}: unknown night ${c.held}`);
  else if ('partyHas' in c && !SPECIES[c.partyHas]) errs.push(`${where}: unknown species ${c.partyHas}`);
  else if ('bonded' in c && !SPECIES[c.bonded]) errs.push(`${where}: unknown species ${c.bonded}`);
}

/** Every path through a script: the max number of text boxes shown before control returns. */
const INTERACTIVE = (c: Cmd) => 'choice' in c || 'battle' in c || 'starter' in c || 'vigil' in c || 'chapter' in c || 'watch' in c; // a chapter card fills the screen
function maxBoxes(cmds: Cmd[], run = 0): number {
  let worst = run;
  for (let i = 0; i < cmds.length; i++) {
    const c = cmds[i];
    if ('say' in c) {
      run += Array.isArray(c.say) ? c.say.length : 1;
      worst = Math.max(worst, run);
    } else if (INTERACTIVE(c)) run = 0;
    else if ('beam' in c) worst = Math.max(worst, maxBoxes(c.beam, run));
    else if ('if' in c) {
      const rest = cmds.slice(i + 1);
      return Math.max(worst, maxBoxes([...c.then, ...rest], run), maxBoxes([...(c.else ?? []), ...rest], run));
    }
  }
  return worst;
}

describe('quest and item data', () => {
  it('bonding objectives point at a real species and stage', () => {
    for (const q of Object.values(QUESTS)) {
      if (!q.onBond) continue;
      expect(SPECIES[q.onBond.species], q.id).toBeDefined();
      expect(q.stages[q.onBond.stage], q.id).toBeDefined();
    }
  });
  it('quests that begin by themselves name a real quest and item', () => {
    for (const q of Object.values(QUESTS)) {
      if (q.after) expect(QUESTS[q.after], q.id).toBeDefined();
      if (q.orWith) expect(ITEMS[q.orWith], q.id).toBeDefined();
    }
  });
  it('the morning after a Vigil begins on a free tile', () => {
    for (const { morning } of Object.values(VIGIL_FIELDS)) {
      const m = MAPS[morning.map];
      const built = buildMap(m, tilesetNames(m.tileset), () => true);
      expect(built.solid[morning.y * built.w + morning.x]).toBeFalsy();
      expect(m.npcs.some((n) => n.x === morning.x && n.y === morning.y)).toBe(false);
    }
  });
  it('every item has its own icon, in the order the game looks them up', () => {
    const icons = JSON.parse(readFileSync(join(ASSETS, 'ui', 'items.json'), 'utf8')) as string[];
    expect(icons).toEqual(Object.keys(ITEMS));
  });
  it('items usable outside battle do something there', () => {
    // Statuses and Stamina reset after every battle, so restoring them on the map has no effect.
    for (const i of Object.values(ITEMS)) if (i.usableInField) expect(['heal', 'healFull', 'revive', 'evolve'], i.id).toContain(i.use?.kind);
  });
});

describe('species data', () => {
  it('has unique ids and journal numbers', () => {
    expect(new Set(SPECIES_LIST.map((s) => s.id)).size).toBe(SPECIES_LIST.length);
    expect(new Set(SPECIES_LIST.map((s) => s.num)).size).toBe(SPECIES_LIST.length);
  });
  it('every reference resolves', () => {
    const errs: string[] = [];
    for (const s of SPECIES_LIST) {
      if (!ABILITIES[s.ability]) errs.push(`${s.id}: ability ${s.ability}`);
      for (const [, mv] of s.learnset) if (!MOVES[mv]) errs.push(`${s.id}: move ${mv}`);
      for (const e of s.evolutions) {
        if (!SPECIES[e.into]) errs.push(`${s.id}: evolves into missing ${e.into}`);
        if (e.trigger.kind === 'item' && !ITEMS[e.trigger.item]) errs.push(`${s.id}: evolution item ${e.trigger.item}`);
      }
      if (!existsSync(join(ASSETS, 'glims', `${s.id}.png`))) errs.push(`${s.id}: missing battle PNG`);
      if (!existsSync(join(ASSETS, 'glims', `${s.id}_ow.png`))) errs.push(`${s.id}: missing overworld PNG`);
      if (s.learnset.filter(([lv]) => lv <= 1).length < 1) errs.push(`${s.id}: needs a level-1 move`);
      if (s.journal.split(/(?<=[.!?])\s/).length !== 2) errs.push(`${s.id}: journal must be 2 sentences`);
      if (s.catchRate < 1 || s.catchRate > 255) errs.push(`${s.id}: catch rate`);
    }
    expect(errs).toEqual([]);
  });
  it('evolutions change the base stats meaningfully', () => {
    for (const s of SPECIES_LIST) for (const e of s.evolutions) {
      const total = (x: typeof s) => Object.values(x.base).reduce((a, b) => a + b, 0);
      expect(total(SPECIES[e.into])).toBeGreaterThan(total(s) + 40);
    }
  });
});

describe('moves & abilities', () => {
  it('moves are well-formed', () => {
    for (const m of MOVE_LIST) {
      expect(m.cost).toBeGreaterThanOrEqual(1);
      expect(m.cost).toBeLessThanOrEqual(5);
      if (m.category === 'status') expect(m.power).toBe(0);
      else expect(m.power).toBeGreaterThan(0);
    }
  });
  it('has at least 12 doubles moves and 6 doubles abilities', () => {
    expect(MOVE_LIST.filter((m) => m.doubles).length).toBeGreaterThanOrEqual(12);
    expect(ABILITY_LIST.filter((a) => a.doubles).length).toBeGreaterThanOrEqual(6);
  });
  it('every move is learnable by someone or explicitly special', () => {
    const learnable = new Set(SPECIES_LIST.flatMap((s) => s.learnset.map(([, m]) => m)));
    const trainerMoves = new Set(TRAINER_LIST.flatMap((t) => t.team.flatMap((g) => g.moves ?? [])));
    const unused = MOVE_LIST.filter((m) => !learnable.has(m.id) && !trainerMoves.has(m.id)).map((m) => m.id);
    expect(unused).toEqual([]);
  });
});

describe('trainers', () => {
  it('reference real species, moves and sprites', () => {
    const errs: string[] = [];
    for (const t of TRAINER_LIST) {
      for (const g of t.team) {
        if (g.species !== '$rival' && !SPECIES[g.species]) errs.push(`${t.id}: ${g.species}`);
        for (const m of g.moves ?? []) if (!MOVES[m]) errs.push(`${t.id}: move ${m}`);
      }
      for (const s of [t.sprite, t.partner]) if (s && !existsSync(join(ASSETS, 'chars', `${s}.png`))) errs.push(`${t.id}: sprite ${s}`);
      if (t.music && !SONGS[t.music]) errs.push(`${t.id}: music ${t.music}`);
    }
    for (const [a, b] of Object.entries(RIVAL_PICK)) if (!SPECIES[a] || !SPECIES[b]) errs.push(`rival ${a}->${b}`);
    expect(errs).toEqual([]);
  });
});

describe('maps', () => {
  for (const m of Object.values(MAPS)) {
    describe(m.id, () => {
      const names = tilesetNames(m.tileset);
      const built = buildMap(m, names, () => false);
      const builtAlt = buildMap(m, names, () => true);
      const walk = (x: number, y: number) => x >= 0 && y >= 0 && x < built.w && y < built.h && !built.solid[y * built.w + x];

      it('builds with consistent rows and known tiles', () => {
        expect(built.w).toBeGreaterThan(0);
        expect(builtAlt.w).toBe(built.w);
      });

      it('has valid music, warps and NPC placement', () => {
        const errs: string[] = [];
        if (!SONGS[m.music]) errs.push(`music ${m.music}`);
        if (m.nightMusic && !SONGS[m.nightMusic]) errs.push(`night music ${m.nightMusic}`);
        for (const w of m.warps) {
          const t = MAPS[w.to];
          if (!t) { errs.push(`warp to missing map ${w.to}`); continue; }
          const tb = buildMap(t, tilesetNames(t.tileset), () => false);
          if (tb.solid[w.ty * tb.w + w.tx]) errs.push(`warp ${w.x},${w.y} lands on a solid tile in ${w.to} (${w.tx},${w.ty})`);
          // arriving next to a warp must not bounce you straight back
          if (t.warps.some((b) => b.x === w.tx && b.y === w.ty)) errs.push(`warp ${w.x},${w.y} lands on another warp`);
        }
        for (const n of m.npcs) {
          if (!walk(n.x, n.y)) errs.push(`npc ${n.id} on solid tile ${n.x},${n.y}`);
          if (n.glim ? !SPECIES[n.glim] : !existsSync(join(ASSETS, 'chars', `${n.sprite}.png`))) errs.push(`npc ${n.id} sprite ${n.sprite}`);
          if (n.trainer && !TRAINERS[n.trainer]) errs.push(`npc ${n.id} trainer ${n.trainer}`);
        }
        for (const s of m.signs ?? []) if (m.rows[s.y][s.x] !== 'S') errs.push(`sign at ${s.x},${s.y} not on an S tile`);
        for (const it of m.items ?? []) {
          if (!ITEMS[it.item]) errs.push(`item ${it.item}`);
          if (!it.hidden && !walk(it.x, it.y)) errs.push(`visible item ${it.id} on solid tile`);
        }
        for (const sp of m.spawns ?? []) {
          if (!SPECIES[sp.species]) errs.push(`spawn species ${sp.species}`);
          const has = built.habitats.some((h, i) => !built.solid[i] && h.some((x) => sp.habitat.includes(x)));
          if (!has) errs.push(`spawn ${sp.species}: no tiles with habitat ${sp.habitat.join('/')}`);
        }
        expect(errs).toEqual([]);
      });

      it('scripts reference real content and keep dialogue short', () => {
        const errs: string[] = [];
        const npcIds = new Set(m.npcs.map((n) => n.id));
        for (const { where, cmds } of allScripts(m)) {
          walkCmds(cmds, (c) => {
            if ('battle' in c) for (const t of [c.battle, c.ally, c.with]) if (t && !TRAINERS[t]) errs.push(`${where}: trainer ${t}`);
            if ('give' in c && !ITEMS[c.give]) errs.push(`${where}: item ${c.give}`);
            if ('take' in c && !ITEMS[c.take]) errs.push(`${where}: item ${c.take}`);
            if ('quest' in c && typeof c.quest === 'string' && !QUESTS[c.quest]) errs.push(`${where}: quest ${c.quest}`);
            if ('shop' in c && !SHOPS[c.shop]) errs.push(`${where}: shop ${c.shop}`);
            if ('warp' in c) {
              const to = MAPS[c.warp];
              if (!to) errs.push(`${where}: warp ${c.warp}`);
              else {
                const tb = buildMap(to, tilesetNames(to.tileset), () => true);
                const busy = to.npcs.some((n) => [false, true].some((night) => { const at = npcNow(n, night); return at?.x === c.x && at.y === c.y; }));
                if (tb.solid[c.y * tb.w + c.x] || busy) errs.push(`${where}: warp lands on something in ${c.warp} (${c.x},${c.y})`);
              }
            }
            if ('music' in c && !SONGS[c.music]) errs.push(`${where}: music ${c.music}`);
            for (const k of ['move', 'face', 'emote', 'show', 'hide'] as const) {
              const v = (c as Record<string, unknown>)[k];
              if (typeof v === 'string' && v !== 'player' && !npcIds.has(v)) errs.push(`${where}: ${k} unknown npc ${v}`);
            }
            if ('if' in c) condRefs(c.if, errs, where);
            if ('say' in c) for (const box of Array.isArray(c.say) ? c.say : [c.say]) if (box.length > 190) errs.push(`${where}: text box too long (${box.length})`);
          });
          const boxes = maxBoxes(cmds);
          if (boxes > 3) errs.push(`${where}: ${boxes} text boxes before control returns`);
        }
        for (const t of TRAINER_LIST) for (const k of ['intro', 'defeat', 'after', 'waitForTwo'] as const) if ((t[k]?.length ?? 0) > 3) errs.push(`trainer ${t.id}.${k} too long`);
        expect(errs).toEqual([]);
      });

      it('has nothing standing inside its buildings', () => {
        // Anything else drawn there would show on top of the roof or the wall.
        const errs = (m.buildings ?? []).flatMap((b) => m.rows.slice(b.y, b.y + b.h)
          .filter((r) => /[^BH]/.test(r.slice(b.x, b.x + b.w))).map((r) => `building ${b.x},${b.y}: ${r.slice(b.x, b.x + b.w)}`));
        expect(errs).toEqual([]);
      });

      // Maps with wind are walked by tests/wind.test.ts, which knows how to fly.
      it.skipIf(m.winds)('has no blocked paths: every warp, NPC, item and trigger is reachable', () => {
        const start = m.warps[0];
        const tb = built;
        // Pickups and doors on tide streets count as reachable: the sea lets everyone in at night.
        const lowSeen = reachable(buildMap(m, names, () => false, true), start.x, start.y);
        // start from the tile you arrive on when entering via the first warp's partner
        let sx = start.x;
        let sy = start.y;
        const seen = reachable(tb, sx, sy);
        const reach = (x: number, y: number) => seen[y * tb.w + x] === 1;
        const nearReach = (n: { x: number; y: number }) => adjReach(n.x, n.y) || reach(n.x, n.y);
        const adjReach = (x: number, y: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < tb.w && y + dy < tb.h && reach(x + dx, y + dy));
        const errs: string[] = [];
        for (const w of m.warps) if (!reach(w.x, w.y)) errs.push(`warp ${w.x},${w.y}`);
        const taken = new Set(m.warps.map((w) => `${w.x},${w.y}`));
        for (const n of m.npcs) {
          const night = npcNow(n, true);
          if (!night || night === n) continue;
          const spot = `${night.x},${night.y}`;
          if (!walk(night.x, night.y) || !nearReach(night) || taken.has(spot)) errs.push(`npc ${n.id} at night ${spot}`);
          taken.add(spot);
          // Someone standing in a gap must not wall off the rest of the map.
          const blocked = { ...tb, solid: tb.solid.slice() };
          blocked.solid[night.y * tb.w + night.x] = 1;
          const left = reachable(blocked, sx, sy);
          const lost = seen.reduce((k, v, i) => k + (v === 1 && left[i] !== 1 ? 1 : 0), 0);
          if (lost > 1) errs.push(`npc ${n.id} at night blocks ${lost - 1} tiles`);
        }
        // On a map with a tide, people and signs may be on the far side of it.
        const nearLow = (x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => lowSeen[(y + dy) * tb.w + x + dx] === 1);
        for (const n of m.npcs) if (!n.cond && !nearLow(n.x, n.y)) errs.push(`npc ${n.id}`);
        for (const it of m.items ?? []) if (!nearLow(it.x, it.y)) errs.push(`item ${it.id}`);
        for (const t of m.triggers ?? []) if (lowSeen[t.y * tb.w + t.x] !== 1) errs.push(`trigger ${t.x},${t.y}`);
        for (const s of m.signs ?? []) if (!nearLow(s.x, s.y)) errs.push(`sign ${s.x},${s.y}`);
        for (const i of m.interacts ?? []) if (!nearLow(i.x, i.y)) errs.push(`interact ${i.x},${i.y}`);
        void sx; void sy;
        expect(errs).toEqual([]);
      });
    });
  }

  it('shops sell real items with a price, and every item has a bag pocket', () => {
    const errs: string[] = [];
    for (const shop of SHOP_LIST) {
      const ids = shop.stock.map((e) => e.item);
      if (new Set(ids).size < ids.length) errs.push(`${shop.id}: item listed twice`);
      if (shop.stock.every((e) => e.cond)) errs.push(`${shop.id}: nothing to sell at the start`);
      for (const e of shop.stock) {
        if (!(ITEMS[e.item]?.price > 0)) errs.push(`${shop.id}: ${e.item} has no price`);
        if (e.cond) condRefs(e.cond, errs, shop.id);
      }
    }
    for (const i of Object.values(ITEMS)) if (!POCKETS.some((p) => p.id === i.pocket)) errs.push(`${i.id}: no pocket`);
    expect(errs).toEqual([]);
  });

  it('every time of day has its own mix of wild Glims', () => {
    for (const m of Object.values(MAPS)) {
      if (!m.spawns) continue;
      const mixes = [6, 12, 18, 23].map((h) => m.spawns!.filter((r) => spawnsAt(r, h * 60)).map((r) => `${r.species}${r.weight}`).join());
      expect(mixes.every((x) => x.length > 0), m.id).toBe(true);
      if (!m.dark) expect(new Set(mixes).size, m.id).toBe(4); // it is always night in the dark
    }
  });

  it('the map graph connects every map', () => {
    const seen = new Set(['bree_house']);
    const q = ['bree_house'];
    while (q.length) {
      const id = q.shift()!;
      const next = MAPS[id].warps.map((w) => w.to);
      for (const { cmds } of allScripts(MAPS[id])) walkCmds(cmds, (c) => { if ('warp' in c) next.push(c.warp); });
      for (const to of next) if (!seen.has(to)) { seen.add(to); q.push(to); }
    }
    expect([...seen].sort()).toEqual(Object.keys(MAPS).sort());
  });
});

describe('music', () => {
  const len = (notes: string) => notes.split(/\s+/).filter((t) => t && t !== '|').reduce((a, t) => a + (t.includes(':') ? Number(t.split(':')[1]) : 1), 0);
  for (const [id, song] of Object.entries(SONGS)) {
    it(`${id}: tracks line up`, () => {
      const lens = song.tracks.map((t) => len(t.notes));
      const max = Math.max(...lens);
      for (const l of lens) expect(max % l, `${id} track lengths ${lens.join(',')}`).toBe(0);
      for (const t of song.tracks) for (const tok of t.notes.split(/\s+/).filter((x) => x && x !== '|')) {
        const name = tok.split(':')[0];
        if (t.wave === 'noise') expect(['k', 's', 'h', '.']).toContain(name);
        else expect(name === '.' || /^[A-G](#|b)?[0-8]$/.test(name), `${id}: bad note ${tok}`).toBe(true);
      }
    });
  }
});
