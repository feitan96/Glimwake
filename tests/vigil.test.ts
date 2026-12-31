import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { MOVE_LIST, MOVES } from '../src/data/moves';
import { SPECIES_LIST } from '../src/data/species';
import { REACTIONS } from '../src/data/types';
import { BUILDS } from '../src/data/vigil/builds';
import { VIGIL_FIELDS } from '../src/data/vigil/fields';
import { NIGHT_LIST, VIGIL_NIGHTS } from '../src/data/vigil/nights';
import type { VigilNight, VigilWave } from '../src/data/vigil/schema';
import { TRIAL_TEAM } from '../src/data/vigil/trial';
import { BEHAVIOR_TRAITS, VIGIL_REACTIONS } from '../src/data/vigil/words';
import { baseDamage } from '../src/engine/damage';
import { createGlim, defaultMoves } from '../src/engine/glim';
import { Rng } from '../src/engine/rng';
import { bestStance, moveRange, stanceAttacks, stancesOf } from '../src/engine/vigil/moves';
import { acceptHelp, boonsOf, buyUpgrade, HELP_LIGHT, helpLight, kindsOf, loseNight, lastTeam, MAX_BRING, MAX_CROWD, maxBring, newVigilSave, nightOpen, recruits, rememberTeam, rewardNight, rewardWatch, stays, whoMayStay } from '../src/engine/vigil/progress';
import { UPGRADE_LIST } from '../src/data/vigil/upgrades';
import { newGameState } from '../src/engine/state';
import { distanceMap, nextStep } from '../src/engine/vigil/paths';
import { watchGroup } from '../src/engine/vigil/watch';
import { builtField } from '../src/engine/vigil/setup';
import { STEPS_PER_SECOND, Vigil, type DimUnit, type VigilEvent } from '../src/engine/vigil/vigil';
import { playVigil } from '../scripts/vigilBot';

const names = JSON.parse(readFileSync('public/assets/tiles/cindermouth.json', 'utf8')) as Record<string, number>;
const rng = new Rng(7);
const wave = (species: string, o: Partial<VigilWave> = {}): VigilWave => ({ at: 0, gate: 'east', species, level: 15, n: 1, gap: 1, ...o });
const glim = (species: string, moves: string[], level = 20) => ({ glim: createGlim(species, level, rng, { moves }), stance: bestStance({ species, moves }) });

function night(waves: VigilWave[], glims: ReturnType<typeof glim>[] = [], o: Partial<VigilNight> = {}): Vigil {
  return new Vigil({
    night: { id: 't', name: 't', field: 'cindermouth', level: 15, slots: 6, seconds: 200, light: 1000, builds: ['wall', 'brazier', 'bellows', 'hearth'], blows: true, lesson: [], xp: 100, waves, ...o },
    field: VIGIL_FIELDS.cindermouth, grid: builtField('cindermouth', names), glims, seed: 5,
  });
}
function run(v: Vigil, seconds: number, until: (e: VigilEvent[]) => boolean = () => false): VigilEvent[] {
  const all: VigilEvent[] = [];
  for (let i = 0; i < seconds * STEPS_PER_SECOND && !v.result; i++) {
    const e = v.step();
    all.push(...e);
    if (until(e)) break;
  }
  return all;
}
/** Puts the first Dim on a tile, as if it had walked there. */
function dimAt(v: Vigil, x: number, y: number): DimUnit {
  if (!v.dims.length) run(v, 1);
  Object.assign(v.dims[0], { x, y });
  return v.dims[0];
}

describe('moves in a Vigil', () => {
  it('sort into contact and distance, and every Glim can stand somewhere', () => {
    const attacks = MOVE_LIST.filter((m) => m.category !== 'status');
    expect(attacks.filter((m) => m.contact)).toHaveLength(24);
    expect(MOVE_LIST.filter((m) => m.contact && m.category !== 'physical')).toEqual([]);
    expect(attacks.filter((m) => !m.contact).every((m) => moveRange(m) > 2)).toBe(true);
    for (const s of SPECIES_LIST) for (const level of [5, 20, 40]) {
      const g = { species: s.id, moves: defaultMoves(s, level) };
      expect(stanceAttacks(g.moves, bestStance(g)).length, `${s.id} at ${level}`).toBeGreaterThan(0);
    }
  });

  it.each(MOVE_LIST.map((m) => m.id))('%s does something', (id) => {
    const mv = MOVES[id];
    const v = night([wave('mimicrate', { n: 2, gap: 0, level: 30 })], [glim('snailor', [id]), glim('puffkin', ['steady_breath'])]);
    run(v, 0.1);
    v.roster[0].stance = stancesOf({ moves: [id] })[0];
    v.place(0, 14, 5);
    v.place(1, 13, 5);
    v.glims[0].hp *= 0.4;
    v.glims[1].hp *= 0.4;
    dimAt(v, 15, 5);
    const ev = run(v, 12, (e) => e.some((q) => (q.t === 'attack' || q.t === 'support') && q.move === id));
    expect(ev.some((q) => (mv.category === 'status' ? q.t === 'support' : q.t === 'attack') && 'move' in q && q.move === id)).toBe(true);
  });
});

describe('the way to the fire', () => {
  it('exists in every field, from every gate', () => {
    for (const [id, f] of Object.entries(VIGIL_FIELDS)) {
      const b = builtField(id, names);
      expect([b.w, b.h]).toEqual([30, 13]);
      const d = distanceMap(b, f.fire.map((t) => t.y * b.w + t.x));
      for (const t of Object.values(f.gates).flat()) expect(d[t.y * b.w + t.x]).toBeLessThan(80);
    }
    for (const n of Object.values(VIGIL_NIGHTS)) for (const w of n.waves) expect(VIGIL_FIELDS[n.field].gates[w.gate]).toBeDefined();
  });

  it('gets one step shorter with each step', () => {
    const g = { w: 5, h: 1, solid: new Uint8Array(5) };
    const d = distanceMap(g, [0]);
    expect([...d]).toEqual([0, 1, 2, 3, 4]);
    expect(nextStep(g, d, 4)).toBe(3);
    expect(nextStep(g, d, 0)).toBeNull();
  });

  it('goes around a wall, and through it when there is no way around', () => {
    const v = night([wave('puffkin')]);
    const before = v.route('east');
    const p = before[before.length - 6];
    expect(v.build('wall', p.x, p.y)).toBe(true);
    const around = v.route('east');
    expect(around.some((q) => q.x === p.x && q.y === p.y)).toBe(false);
    for (let y = 2; y <= 11; y++) v.build('wall', 14, y);
    expect(v.route('east').some((q) => v.buildAt(q.x, q.y))).toBe(true);
    const ev = run(v, 200);
    expect(ev.some((e) => e.t === 'broke')).toBe(true);
    expect(ev.some((e) => e.t === 'flame')).toBe(true);
  });

  it('never strands a Dim: with nobody there, all of them arrive', () => {
    const v = night(['puffkin', 'filamite', 'scarfox', 'rivetoad', 'kitefinch', 'riggle'].map((s) => wave(s)));
    expect(run(v, 199).filter((e) => e.t === 'flame')).toHaveLength(6);
  });
});

describe('Glims on the field', () => {
  it('hold up Dims from the front and keep away from them at the back', () => {
    const v = night([wave('mimicrate', { level: 25 })], [glim('mimicrate', ['bump']), glim('puffkin', ['seed_pelt'], 5)]);
    run(v, 0.1);
    v.place(0, 14, 5);
    v.place(1, 14, 10);
    const d = dimAt(v, 14.8, 5);
    run(v, 2);
    expect(d.heldBy).toBe(v.glims[0].id);
    expect(Math.hypot(d.x - 14.8, d.y - 5)).toBeLessThan(0.5);
    v.recall(v.glims[0].id);
    dimAt(v, 15, 10);
    run(v, 1);
    const back = v.glims[0];
    expect(Math.hypot(back.x - v.dims[0].x, back.y - v.dims[0].y)).toBeGreaterThan(1.2);
  });

  it('only shoot from the top of a wall, and fall with it', () => {
    const v = night([wave('puffkin')], [glim('puffkin', ['seed_pelt', 'leaf_nick']), glim('scarfox', ['nip'])]);
    v.build('wall', 14, 5);
    expect(v.placeBlock(1, 14, 5)).toMatch(/Back/);
    expect(v.place(0, 14, 5, 'back')).toBe(true);
    expect(v.glims[0].wall).toBe(v.builds[0].id);
    expect(v.setStance(v.glims[0].id, 'front')).toMatch(/Back/);
    v.dismantle(v.builds[0].id);
    expect(v.glims[0].wall).toBeNull();
  });

  it('need light, a free slot and a rest after fainting', () => {
    const v = night([wave('foundrake', { level: 60 })], [glim('puffkin', ['bump'], 5), glim('puffkin', ['bump'], 5)], { slots: 1 });
    run(v, 0.1);
    v.place(0, 14, 5);
    expect(v.placeBlock(1, 15, 5)).toMatch(/Only 1/);
    dimAt(v, 14.8, 5);
    run(v, 15, (e) => e.some((q) => q.t === 'faint'));
    expect(v.glims).toHaveLength(0);
    expect(v.placeBlock(0, 14, 5)).toMatch(/resting/);
    v.light = 0;
    expect(v.placeBlock(1, 15, 5)).toMatch(/light/);
  });

  it('work faster in the glow of the lantern', () => {
    const count = (lantern: { x: number; y: number }) => {
      const v = night([wave('cargolem', { level: 60 })], [glim('puffkin', ['seed_pelt'])]);
      run(v, 0.1);
      v.place(0, 13, 3);
      const d = dimAt(v, 14, 5);
      v.lantern = lantern;
      let n = 0;
      for (let i = 0; i < 400; i++) {
        Object.assign(d, { x: 14, y: 5, hp: d.maxHp, lock: 1 });
        n += v.step().filter((e) => e.t === 'attack').length;
      }
      return n;
    };
    expect(count({ x: 13, y: 3 })).toBeGreaterThan(count({ x: 28, y: 11 }));
  });
});

describe('Echo in a Vigil', () => {
  it('makes a Firewhirl out of a Brazier and Bellows', () => {
    const v = night([wave('cargolem', { level: 50 }), wave('cargolem', { level: 50 })]);
    v.build('brazier', 15, 4);
    v.build('bellows', 15, 6);
    run(v, 0.1);
    Object.assign(v.dims[0], { x: 14, y: 5 });
    Object.assign(v.dims[1], { x: 13, y: 5 });
    const ev = run(v, 8);
    expect(ev.some((e) => e.t === 'reaction' && e.reaction === 'firewhirl')).toBe(true);
  });

  it('leaves Dims alone until they are hit, and fades', () => {
    const v = night([wave('cargolem', { level: 50 })], [glim('puffkin', ['seed_pelt'])]);
    run(v, 0.1);
    v.place(0, 14, 5);
    const d = dimAt(v, 16, 5);
    expect(d.echo).toBeNull();
    run(v, 5, (e) => e.some((q) => q.t === 'damage'));
    expect(d.echo?.type).toBe('grove');
    v.recall(v.glims[0].id);
    run(v, 3.2);
    expect(d.echo).toBeNull();
  });
});

describe('a night', () => {
  it('is the same again with the same seed and orders', () => {
    const [a, b] = [1, 2].map(() => playVigil(names, 'cindermouth_3', 'careful', 'normal', 42));
    expect(a.time).toBe(b.time);
    expect(a.flames).toBe(b.flames);
    expect(a.stats).toEqual(b.stats);
  });

  it('ends at dawn, or when the last flame goes out', () => {
    const slow = night([wave('snailor', { at: 1 })], [], { seconds: 5 });
    expect(run(slow, 10).some((e) => e.t === 'dawn')).toBe(true);
    expect(slow.result).toEqual({ won: true, stars: 3 });
    expect(slow.dims).toEqual([]);
    const lost = night([wave('scarfox', { n: 12, gap: 0.5 })]);
    run(lost, 199);
    expect(lost.result?.won).toBe(false);
  });

  it('gives no orders after it is over', () => {
    const v = night([], [glim('puffkin', ['bump'])]);
    run(v, 1);
    expect(v.result?.won).toBe(true);
    expect(v.place(0, 14, 5)).toBe(false);
    expect(v.build('wall', 14, 5)).toBe(false);
  });

  it('knows every species and move of the trial team', () => {
    for (const t of TRIAL_TEAM) for (const m of t.moves) expect(MOVES[m], m).toBeDefined();
    expect(Object.keys(BUILDS)).toEqual(['wall', 'brazier', 'bellows', 'hearth']);
  });
});

it('keeps the damage formula of battles', () => {
  expect(baseDamage(20, 40, 50, 50)).toBeCloseTo(10, 5);
  expect(baseDamage(10, 100, 30, 0)).toBeCloseTo(362, 5);
});

describe('what the Vigil explains', () => {
  it('previews a route without changing anything', () => {
    const v = night([]);
    const before = JSON.stringify(v.route('east'));
    const spot = v.route('east')[8];
    const plan = v.route('east', { kind: 'wall', ...spot });
    expect(JSON.stringify(v.route('east'))).toBe(before);
    v.build('wall', spot.x, spot.y);
    expect(v.route('east')).toEqual(plan);
  });

  it('knows which towers react, and which are too far apart', () => {
    const v = night([]);
    expect(v.build('brazier', 14, 5)).toBeTruthy();
    expect(v.partners({ kind: 'bellows', x: 14, y: 7 }).map((p) => p.reaction.id)).toEqual(['firewhirl']);
    expect(v.partners({ kind: 'bellows', x: 27, y: 7 })).toEqual([]);
    expect(v.partners({ kind: 'wall', x: 14, y: 7 })).toEqual([]);
  });

  it('counts down to the next waves in order', () => {
    const v = night([wave('puffkin', { at: 2 }), wave('buzzbat', { at: 5 }), wave('teakit', { at: 9 })]);
    const next = v.nextWaves(3);
    expect(next).toHaveLength(3);
    expect(next[0].in).toBeLessThanOrEqual(next[1].in);
    while (v.nextWaves(1)[0].in > 0.1) v.step();
    run(v, 0.2);
    expect(v.nextWaves(1)[0].wave).toBe(next[1].wave);
  });

  it('has words for every behavior and reaction', () => {
    for (const s of SPECIES_LIST) expect(BEHAVIOR_TRAITS[s.overworld.behavior]).toBeDefined();
    for (const r of REACTIONS) expect(VIGIL_REACTIONS[r.id]).toBeTruthy();
  });
});

describe('what the nights add', () => {
  it('a Hearth heals the Glims around it, and only them', () => {
    const v = night([wave('snailor', { at: 100 })], [glim('puffkin', ['seed_pelt']), glim('puffkin', ['seed_pelt'])]);
    v.build('hearth', 13, 5);
    v.place(0, 14, 5);
    v.place(1, 24, 5);
    for (const g of v.glims) g.hp = 10;
    run(v, 5);
    expect(v.glims[0].hp).toBeGreaterThan(12);
    expect(v.glims[1].hp).toBe(10);
  });

  it('eleven blows drive every Dim back, once a night', () => {
    const v = night([wave('cargolem', { level: 40 }), wave('kitefinch', { level: 40 }), wave('puffkin', { at: 90 })]);
    run(v, 0.1);
    Object.assign(v.dims[0], { x: 12, y: 6 });
    Object.assign(v.dims[1], { x: 12, y: 7 });
    expect(v.strikeAnvil()).toBeNull();
    expect(v.strikeAnvil()).toMatch(/eleven/);
    expect(run(v, 2.2).filter((e) => e.t === 'blow')).toHaveLength(11);
    for (const d of v.dims) expect(d.x).toBeGreaterThan(12.5);
    expect(v.strikeAnvil()).toMatch(/eleven/);
    expect(night([], [], { blows: false }).strikeAnvil()).toMatch(/not at the anvil/);
  });

  it('only builds what the night allows', () => {
    const v = night([], [], { builds: ['wall'] });
    expect(v.buildBlock('hearth', 14, 5)).toMatch(/tonight/);
    expect(v.buildBlock('wall', 14, 5)).toBeNull();
  });

  it('the summary adds up', () => {
    for (let seed = 1; seed <= 5; seed++) {
      const { stats, flames } = playVigil(names, 'cindermouth_3', 'careless', 'normal', seed);
      const sum = (o: object) => (Object.values(o) as number[]).reduce((a, b) => a + b, 0);
      expect(sum(stats.byReaction)).toBe(stats.reactions);
      expect(sum(stats.flamesTo)).toBe(10 - flames);
      expect(sum(stats.byGlim) + sum(stats.byBuild)).toBeLessThanOrEqual(stats.reminded);
      expect(sum(stats.byGlim) + sum(stats.byBuild)).toBeGreaterThan(stats.reminded * 0.8);
    }
  });

  it('every night has room for more Glims', () => {
    expect(NIGHT_LIST.map((n) => n.slots)).toEqual([4, 5, 6, 8, 10, 12]);
    for (const n of NIGHT_LIST) expect(Math.max(...n.waves.map((w) => w.at + w.gap * w.n))).toBeLessThan(n.seconds);
  });
});

describe('what lasts after a night', () => {
  const won = (glims: ReturnType<typeof glim>[], stars = 3): Vigil => {
    const v = night([wave('snailor', { at: 1, level: 1 })], glims);
    v.night.id = 'cindermouth_1';
    glims.forEach((_, i) => v.place(i, 12 + i, 5));
    run(v, 199);
    v.result = { won: true, stars };
    return v;
  };
  const state = (...levels: number[]) => {
    const s = newGameState('T', 0);
    s.party = levels.map((n) => createGlim('puffkin', n, rng, { moves: ['seed_pelt'] }));
    return s;
  };
  const bring = (s: ReturnType<typeof state>) => s.party.map((g) => ({ glim: g, stance: 'back' as const }));

  it('Cinders pay for every new star, and a little for every win', () => {
    const s = state(20);
    expect(rewardNight(s, won(bring(s), 1), 25)).toMatchObject({ first: true, cinders: 6 });
    expect(rewardNight(s, won(bring(s), 3), 25)).toMatchObject({ first: false, cinders: 10 });
    expect(rewardNight(s, won(bring(s), 2), 25)).toMatchObject({ first: false, cinders: 2 });
    expect(s.vigil).toMatchObject({ cinders: 18, stars: { cindermouth_1: 3 } });
  });

  it('a night that was lost gives nothing', () => {
    const s = state(20);
    const v = won(bring(s));
    v.result = { won: false, stars: 0 };
    expect(rewardNight(s, v, 25)).toEqual({ first: false, cinders: 0, growth: [] });
    expect(s.vigil).toEqual(newVigilSave());
  });

  it('XP goes to own Glims that fought, never past the cap, and later only to those behind', () => {
    const s = state(10, 20, 25);
    const v = won(bring(s));
    v.night.xp = 400;
    const xp = s.party.map((g) => g.xp);
    v.roster[1].fought = false;
    const { growth } = rewardNight(s, v, 25);
    expect(growth.map((g) => g.glim)).toEqual([s.party[0], s.party[2]]);
    expect(s.party[0].xp).toBeGreaterThan(xp[0]);
    expect(s.party[0].level).toBeGreaterThan(10);
    expect([s.party[1].xp, s.party[2].level]).toEqual([xp[1], 25]);
    s.party[1].level = 24;
    const again = rewardNight(s, won(bring(s)), 25).growth;
    expect(again.map((g) => g.xp > 0)).toEqual([true, false, false]);
  });

  it('nights open one after the other', () => {
    const s = newVigilSave();
    expect([0, 1, 2].map((i) => nightOpen(s, i))).toEqual([true, false, false]);
    s.stars.cindermouth_1 = 1;
    expect([0, 1, 2].map((i) => nightOpen(s, i))).toEqual([true, true, false]);
  });

  it('the later nights have room for twelve, and remember them apart from the first seven', () => {
    expect(NIGHT_LIST.map(maxBring)).toEqual([7, 7, 7, 12, 12, 12]);
    const many = state(...Array.from({ length: 14 }, () => 20));
    const list = recruits(many, rng);
    const s = newVigilSave();
    const seven = lastTeam(s, list);
    rememberTeam(s, seven, MAX_BRING);
    expect(lastTeam(s, list, MAX_CROWD)).toHaveLength(7);
    rememberTeam(s, list.slice(2, 14).map((r) => ({ glim: r.glim, stance: 'back' })), MAX_CROWD);
    expect(lastTeam(s, list, MAX_CROWD)).toHaveLength(12);
    expect(lastTeam(s, list)).toEqual(seven);
  });

  it('people lend Glims only to those who have too few', () => {
    const few = state(20);
    const list = recruits(few, rng);
    expect(list).toHaveLength(MAX_BRING);
    expect(list.filter((r) => r.from === 'lent').every((r) => r.by && stancesOf(r.glim).length)).toBe(true);
    const many = state(20, 20, 20);
    many.vault = state(9, 12, 15, 18, 21).party;
    expect(recruits(many, rng).some((r) => r.from === 'lent')).toBe(false);
    expect(lastTeam(newVigilSave(), list)).toHaveLength(MAX_BRING);
    const save = { ...newVigilSave(), team: [{ uid: 'gone', stance: 'back' as const }, { uid: list[2].glim.uid, stance: 'back' as const }] };
    expect(lastTeam(save, list).map((p) => p.glim)).toEqual([list[2].glim]);
  });

  it('every upgrade can be bought up to its last level, and does something', () => {
    for (const u of UPGRADE_LIST) {
      const s = { ...newVigilSave(), cinders: 100 };
      const before = boonsOf(s);
      for (const l of u.levels) {
        const had = s.cinders;
        expect(buyUpgrade(s, u.id)).toBe(true);
        expect(had - s.cinders).toBe(l.cost);
      }
      expect(buyUpgrade(s, u.id)).toBe(false);
      expect(boonsOf(s)).not.toEqual(before);
    }
    expect(buyUpgrade(newVigilSave(), 'wick')).toBe(false);
    const v = new Vigil({
      night: { ...VIGIL_NIGHTS.cindermouth_3 }, field: VIGIL_FIELDS.cindermouth, grid: builtField('cindermouth', names), glims: [], boons: { hp: 2, power: 2, light: 50, flames: 1 },
    });
    expect([v.flames, v.light, v.buildHp('wall'), v.auraHeal('hearth')]).toEqual([11, 210, 300, 0.1]);
  });

  it('Brannoc offers light after two losses of the same night, until it is won', () => {
    const s = state(20);
    const [first, second] = NIGHT_LIST;
    expect(loseNight(s.vigil, first)).toBe(false);
    expect(loseNight(s.vigil, second)).toBe(false);
    expect(loseNight(s.vigil, first)).toBe(true);
    expect(loseNight(s.vigil, first)).toBe(true); // after a no he asks again
    acceptHelp(s.vigil, first);
    expect(loseNight(s.vigil, first)).toBe(false);
    expect([first, second].map((n) => helpLight(s.vigil, n.id))).toEqual([HELP_LIGHT, 0]);
    s.vigil.upgrades.oil = 1;
    expect([boonsOf(s.vigil, first.id).light, boonsOf(s.vigil, second.id).light]).toEqual([15 + HELP_LIGHT, 15]);
    // It costs nothing: a win pays as usual, and then both are forgotten for this night only.
    expect(rewardNight(s, won(bring(s), 3), 25)).toMatchObject({ first: true, cinders: 14 });
    expect(s.vigil).toMatchObject({ helped: [], losses: { [second.id]: 1 } });
    expect(helpLight(s.vigil, first.id)).toBe(0);
    expect(loseNight(s.vigil, first)).toBe(false);
  });

  it('the Long Watch is never lost, so there is no help with it', () => {
    const s = newVigilSave();
    for (let i = 0; i < 3; i++) expect(loseNight(s, VIGIL_NIGHTS.cindermouth_watch)).toBe(false);
    expect(s.losses).toEqual({});
  });

  it('up to three different Dims offer to stay, new kinds first', () => {
    const v = playVigil(names, 'cindermouth_3', 'careful', 'normal', 3);
    const offer = whoMayStay(v, ['filamite', 'riggle', 'kitefinch', 'rivetoad'], rng);
    expect(offer).toHaveLength(3);
    expect(new Set(offer.map((g) => g.species)).size).toBe(3);
    expect(offer.some((g) => ['filamite', 'riggle', 'kitefinch', 'rivetoad', 'bellowtoad'].includes(g.species))).toBe(false);
    const g = stays(offer[0], 'cindermouth', rng);
    expect(g).toMatchObject({ species: offer[0].species, level: offer[0].level, metAt: 'cindermouth' });
    expect(g.uid).not.toBe(offer[0].uid);
  });
});

describe('the later nights and the Long Watch', () => {
  const crowd = () => ['cocoil', 'puffkin', 'kitefinch', 'rivetoad', 'snailor', 'wickhound'].map((s) => glim(s, defaultMoves(SPECIES_LIST.find((q) => q.id === s)!, 24), 24));
  const watch = (seed = 5, glims = crowd()): Vigil => new Vigil({
    night: VIGIL_NIGHTS.cindermouth_watch, field: VIGIL_FIELDS.cindermouth_two_roads, grid: builtField('cindermouth_two_roads', names), glims, seed,
  });

  it('nobody who stays is stronger than the night itself', () => {
    for (const n of NIGHT_LIST) for (const w of n.waves) if (!w.boss) expect(w.level).toBeLessThanOrEqual(n.level + 1);
  });

  it('use both ways in, and the first nights only one', () => {
    for (const n of NIGHT_LIST) {
      const v = new Vigil({ night: n, field: VIGIL_FIELDS[n.field], grid: builtField(n.field, names), glims: [] });
      expect(v.gates).toEqual(NIGHT_LIST.indexOf(n) < 3 ? ['east'] : ['east', 'south']);
      for (const g of v.gates) expect(v.route(g).at(-1)!.x).toBe(6);
    }
  });

  it('nothing can be built where they come in', () => {
    const v = watch();
    for (const [x, y] of [[16, 12], [17, 11], [29, 6], [28, 7]]) expect(v.buildBlock('wall', x, y)).toMatch(/come in/);
    expect(v.buildBlock('wall', 16, 10)).toBeNull();
  });

  it('every kind in it exists and its info page has room for all of them', () => {
    for (const n of NIGHT_LIST) {
      const kinds = [...kindsOf(n), ...(n.endless?.giants ?? [])];
      expect(kinds.every((id) => SPECIES_LIST.some((s) => s.id === id)), n.id).toBe(true);
      expect(kindsOf(n).length, n.id).toBeLessThanOrEqual(9);
    }
  });

  it('groups never end, get stronger, and every fifth is a giant', () => {
    const { endless } = VIGIL_NIGHTS.cindermouth_watch;
    let last = 0;
    const groups = Array.from({ length: 200 }, (_, i) => {
      const g = watchGroup(i + 1, last, endless!, ['east', 'south'], rng);
      expect(g.at).toBeGreaterThan(last);
      last = g.at;
      return g;
    });
    expect(groups.filter((g) => g.boss)).toHaveLength(40);
    expect(groups.slice(0, 5).map((g) => !!g.boss)).toEqual([false, false, false, false, true]);
    for (let i = 5; i < 200; i++) {
      expect(groups[i].level).toBeGreaterThanOrEqual(groups[i - 5].level);
      expect(groups[i].hp!).toBeGreaterThan(groups[i - 5].hp!);
    }
    expect(groups[199].level).toBeLessThanOrEqual(60);
  });

  it('always knows the next groups and never sees a dawn', () => {
    const v = watch(5, []);
    for (let i = 0; i < 20 * STEPS_PER_SECOND; i++) {
      v.step();
      expect(v.nextWaves(3)).toHaveLength(3);
    }
    run(v, 600);
    expect(v.result).toEqual({ won: false, stars: 0 });
    expect(v.flames).toBe(0);
  });

  it('a giant is worth five points and lights a flame again, but never more than there were', () => {
    const v = watch(5, []);
    const giant = (flames: number): VigilEvent[] => {
      run(v, 200, (e) => e.some((q) => q.t === 'spawn'));
      v.flames = flames;
      Object.assign(v.dims[0], { boss: true, hp: 0.001, status: { id: 'burn', left: 5 } });
      const all = v.step();
      v.dims = [];
      return all;
    };
    expect(giant(4)).toContainEqual({ t: 'relit', left: 5 });
    expect([v.flames, v.score]).toEqual([5, 5]);
    expect(giant(10).some((e) => e.t === 'relit')).toBe(false);
    expect([v.flames, v.score, v.stats.giants]).toEqual([10, 10, 2]);
  });

  it('a giant on another night lights nothing', () => {
    const v = night([wave('bellowtoad', { boss: true })]);
    run(v, 1);
    v.flames = 4;
    v.dims[0].hp = 0.001;
    v.dims[0].status = { id: 'burn', left: 5 };
    run(v, 1);
    expect([v.stats.giants, v.flames]).toEqual([1, 4]);
  });

  it('the player can end it, and only the best score is kept', () => {
    const s = newVigilSave();
    const v = watch();
    v.stats.reminded = 60;
    v.time = 200.7;
    v.endWatch();
    expect(v.result).toEqual({ won: false, stars: 0 });
    expect(rewardWatch(s, v)).toEqual({ record: true, before: { score: 0, seconds: 0 }, cinders: 2 });
    expect(s).toMatchObject({ best: { score: 60, seconds: 200 }, cinders: 2, stars: {} });
    v.stats.reminded = 40;
    expect(rewardWatch(s, v)).toMatchObject({ record: false, cinders: 1 });
    expect(s.best).toEqual({ score: 60, seconds: 200 });
  });

  it('an ordinary night cannot be ended early', () => {
    const v = night([wave('puffkin')]);
    v.endWatch();
    expect(v.result).toBeNull();
  });

  it('nobody holds it forever', () => {
    const v = playVigil(names, 'cindermouth_watch', 'careful', 'story', 2);
    expect(v.flames).toBe(0);
    expect(v.score).toBeGreaterThan(20);
  });
});
