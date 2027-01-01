import { describe, expect, it } from 'vitest';
import { typeMultiplier, typeMultiplierSingle, findReaction, STRONG, RESIST } from '../src/engine/typechart';
import { STRONG_AGAINST, TYPES, REACTIONS } from '../src/data/types';
import { Rng } from '../src/engine/rng';
import { createGlim, wildLevel, calcStats, xpForLevel, maxHp } from '../src/engine/glim';
import { TRAINERS } from '../src/data/trainers';
import { Battle, type Action, type BattleSetup, type Difficulty, type PartyRef } from '../src/engine/battle';
import { MOVES } from '../src/data/moves';
import { SPECIES } from '../src/data/species';
import { bondChance, bondShakes, catchUpFactor, evolutionTarget, evolve, gainXp, learnableMoves, mayEvolve, xpShare, xpYield } from '../src/engine/progression';
import { BACKUP_EVERY, backupDue, MemoryStore, SaveManager, serialize, deserialize, SaveError } from '../src/engine/save';
import { bondSteps } from '../src/engine/quests';
import { countText, isInfinite, itemCount, newGameState, type GameState } from '../src/engine/state';
import type { TypeId } from '../src/data/schema';

const rng = () => new Rng(1234);

function party(name: string, specs: Array<[string, number, string[]?]>, controller: 'player' | 'ai' = 'ai', ai: PartyRef['ai'] = 'trainer'): PartyRef {
  const r = rng();
  return { name, controller, ai, glims: specs.map(([s, l, m]) => createGlim(s, l, r, { moves: m, ivs: { hp: 8, atk: 8, def: 8, mag: 8, spi: 8, spe: 8 } })) };
}

function battle(setup: Partial<BattleSetup> & Pick<BattleSetup, 'player' | 'enemies'>): Battle {
  const b = new Battle({ kind: 'trainer', format: 'single', seed: 7, ...setup });
  b.start();
  return b;
}

describe('items in battle', () => {
  it('Hot Cocoa heals fully and cures, even at full HP', () => {
    for (const hurt of [true, false]) {
      const player = party('Wren', [['moorwhal', 34]], 'player');
      const b = battle({ player, enemies: [party('Foe', [['puffkin', 5, ['bump']]])], bag: { hot_cocoa: 1 } });
      const g = player.glims[0];
      b.status.set(g.uid, { id: 'chill', turns: 3 });
      if (hurt) g.hp = 1;
      const said = JSON.stringify(b.submitTurn(new Map<string, Action>([['0-0', { kind: 'item', item: 'hot_cocoa', partyIndex: 0 }]])));
      expect(b.status.has(g.uid)).toBe(false);
      expect(g.hp).toBeGreaterThan(maxHp(g) - 20); // the little foe still gets its turn
      expect(said.includes('recovered')).toBe(hurt);
      expect(said).toContain('feels much better');
    }
  });
});

describe('type matchups', () => {
  it('strong hits are 1.5x', () => {
    for (const a of TYPES) for (const d of STRONG_AGAINST[a]) expect(typeMultiplierSingle(a, d)).toBeCloseTo(STRONG);
  });
  it('a type resists itself and the types it is strong against', () => {
    for (const t of TYPES) {
      if (t === 'plain') continue;
      expect(typeMultiplierSingle(t, t)).toBeCloseTo(RESIST);
      for (const weak of STRONG_AGAINST[t]) {
        if (STRONG_AGAINST[weak].includes(t)) continue; // mutual pair (Frost/Shade)
        expect(typeMultiplierSingle(weak, t)).toBeCloseTo(RESIST);
      }
    }
  });
  it('plain is neutral both ways', () => {
    for (const t of TYPES) {
      expect(typeMultiplierSingle('plain', t)).toBe(1);
      expect(typeMultiplierSingle(t, 'plain')).toBe(1);
    }
  });
  it('matches the brief exactly', () => {
    const brief: Record<string, TypeId[]> = {
      ember: ['grove', 'frost'], tide: ['ember', 'stone'], grove: ['tide', 'stone'], stone: ['volt', 'ember'],
      volt: ['tide', 'gale'], gale: ['grove', 'shade'], frost: ['gale', 'shade'], shade: ['volt', 'frost'],
    };
    for (const [a, list] of Object.entries(brief)) expect(STRONG_AGAINST[a as TypeId].sort()).toEqual([...list].sort());
  });
  it('dual types multiply', () => {
    expect(typeMultiplier('tide', ['volt', 'stone'])).toBeCloseTo(RESIST * STRONG); // volt resists tide, stone is weak to it
    expect(typeMultiplier('tide', ['ember', 'stone'])).toBeCloseTo(STRONG * STRONG);
    expect(typeMultiplierSingle('frost', 'shade')).toBe(STRONG);
    expect(typeMultiplierSingle('shade', 'frost')).toBe(STRONG);
    expect(typeMultiplier('volt', ['volt', 'stone'])).toBeCloseTo(RESIST * RESIST);
  });
  it('has exactly 10 distinct order-independent reactions', () => {
    expect(REACTIONS.length).toBe(10);
    const keys = new Set(REACTIONS.map((r) => [...r.pair].sort().join('+')));
    expect(keys.size).toBe(10);
    expect(findReaction('tide', 'volt')?.id).toBe('surge');
    expect(findReaction('volt', 'tide')?.id).toBe('surge');
    expect(findReaction('ember', 'frost')?.id).toBe('steam_mist');
    expect(findReaction('tide', 'tide')).toBeUndefined();
  });
});

describe('damage', () => {
  it('strong moves deal more than neutral, resisted less', () => {
    const b = battle({ player: party('P', [['corkle', 20]], 'player'), enemies: [party('E', [['cindle', 20]])] });
    const me = b.active[0][0]!;
    const foe = b.active[1][0]!;
    const tide = b.computeDamage(me, foe, MOVES.splash_shot, { roll: 1 }).damage;
    const plain = b.computeDamage(me, foe, { ...MOVES.splash_shot, type: 'plain' }, { roll: 1 }).damage;
    expect(tide).toBeGreaterThan(plain);
    const b2 = battle({ player: party('P', [['corkle', 20]], 'player'), enemies: [party('E', [['pressprig', 20]])] });
    const resisted = b2.computeDamage(b2.active[0][0]!, b2.active[1][0]!, MOVES.splash_shot, { roll: 1 }).damage;
    expect(resisted).toBeLessThan(tide);
  });
  it('STAB, crits and spread modify damage', () => {
    const b = battle({ player: party('P', [['cindle', 15]], 'player'), enemies: [party('E', [['scarfox', 15]])] });
    const me = b.active[0][0]!;
    const foe = b.active[1][0]!;
    const base = b.computeDamage(me, foe, MOVES.cinder, { roll: 1 }).damage;
    expect(b.computeDamage(me, foe, MOVES.cinder, { roll: 1, crit: true }).damage).toBeGreaterThan(base);
    expect(b.computeDamage(me, foe, MOVES.cinder, { roll: 1, multi: true }).damage).toBeLessThan(base);
    expect(b.computeDamage(me, foe, { ...MOVES.cinder, type: 'tide' }, { roll: 1 }).damage).toBeLessThan(base); // no STAB
  });
  it('always deals at least 1 damage', () => {
    const b = battle({ player: party('P', [['filamite', 2]], 'player'), enemies: [party('E', [['cocoil', 50]])] });
    expect(b.computeDamage(b.active[0][0]!, b.active[1][0]!, MOVES.zap, { roll: 0.9 }).damage).toBeGreaterThanOrEqual(1);
  });
  it('enemy damage scales with difficulty', () => {
    const mk = (d: 'story' | 'hard') => battle({ difficulty: d, player: party('P', [['scarfox', 15]], 'player'), enemies: [party('E', [['scarfox', 15]])] });
    const s = mk('story');
    const h = mk('hard');
    expect(s.computeDamage(s.active[1][0]!, s.active[0][0]!, MOVES.bump, { roll: 1 }).damage).toBeLessThan(
      h.computeDamage(h.active[1][0]!, h.active[0][0]!, MOVES.bump, { roll: 1 }).damage,
    );
  });
});

describe('battle flow', () => {
  it('a single battle ends with a winner', () => {
    for (let seed = 1; seed < 30; seed++) {
      const b = new Battle({ kind: 'trainer', format: 'single', seed, player: party('P', [['cindle', 10]], 'ai'), enemies: [party('E', [['pressprig', 8]])] });
      b.start();
      let n = 0;
      while (!b.result && n++ < 200) b.submitTurn(new Map());
      expect(b.result).not.toBeNull();
    }
  });

  it('turn order: swaps first, then priority, then speed', () => {
    const b = battle({
      format: 'single',
      player: party('P', [['snailor', 10, ['quick_dash', 'bump']], ['scarfox', 10]], 'player'),
      enemies: [party('E', [['kitefinch', 10, ['bump']]])],
    });
    const events = b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'quick_dash', target: '1-0' }]]));
    const moves = events.filter((e) => e.t === 'move');
    expect(moves[0]).toMatchObject({ id: '0-0' }); // slow Snailor goes first with priority
    const b2 = battle({ player: party('P', [['snailor', 10], ['scarfox', 10]], 'player'), enemies: [party('E', [['kitefinch', 10, ['quick_dash']]])] });
    const ev2 = b2.submitTurn(new Map<string, Action>([['0-0', { kind: 'swap', partyIndex: 1 }]]));
    const firstAct = ev2.find((e) => e.t === 'recall' || e.t === 'move');
    expect(firstAct?.t).toBe('recall');
  });

  it('Echo: a damaging move leaves its type, next move reacts and consumes it', () => {
    const b = battle({
      format: 'double',
      player: party('P', [['corkle', 15, ['splash_shot']], ['filamite', 15, ['zap']]], 'player'),
      enemies: [party('E', [['scarfox', 30, ['glare']], ['scarfox', 30, ['glare']]])],
    });
    // Corkle (faster? ensure by stages) acts first with Tide, then Filamite's Volt reacts → Surge.
    b.active[0][0]!.stages.spe = 6;
    const ev = b.submitTurn(new Map<string, Action>([
      ['0-0', { kind: 'move', move: 'splash_shot', target: '1-0' }],
      ['0-1', { kind: 'move', move: 'zap', target: '1-0' }],
    ]));
    const reaction = ev.find((e) => e.t === 'reaction');
    expect(reaction).toMatchObject({ reaction: 'surge', by: '0-1' });
    expect(b.echo).toBeNull();
  });

  it('Echo lasts until the end of the next turn, then fades', () => {
    const b = battle({ player: party('P', [['cindle', 15, ['cinder']]], 'player'), enemies: [party('E', [['snailor', 40, ['glare']]])] });
    b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'cinder', target: '1-0' }]]));
    expect(b.echo?.type).toBe('ember');
    b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }]]));
    expect(b.echo).toBeNull();
  });

  it('preview accounts for a partner who moves earlier this turn', () => {
    const b = battle({
      format: 'double',
      player: party('P', [['corkle', 15, ['splash_shot']], ['filamite', 15, ['zap']]], 'player'),
      enemies: [party('E', [['scarfox', 10], ['scarfox', 10]])],
    });
    b.active[0][0]!.stages.spe = 6;
    const planned = new Map<string, Action>([['0-0', { kind: 'move', move: 'splash_shot', target: '1-0' }]]);
    expect(b.previewReaction(b.active[0][1]!, 'zap', planned).reaction?.id).toBe('surge');
    expect(b.previewReaction(b.active[0][1]!, 'zap', new Map()).reaction).toBeNull();
  });

  it('redirects to the other foe if the target fainted first', () => {
    const b = battle({
      format: 'double',
      player: party('P', [['cindle', 30, ['cinder']], ['pressprig', 30, ['leaf_nick']]], 'player'),
      enemies: [party('E', [['puffkin', 2, ['bump']], ['puffkin', 30, ['bump']]])],
    });
    b.active[0][0]!.stages.spe = 6;
    const ev = b.submitTurn(new Map<string, Action>([
      ['0-0', { kind: 'move', move: 'cinder', target: '1-0' }],
      ['0-1', { kind: 'move', move: 'leaf_nick', target: '1-0' }],
    ]));
    const second = ev.filter((e) => e.t === 'move' && e.id === '0-1')[0] as { targets: string[] };
    expect(second.targets).toEqual(['1-1']);
  });

  it('multi-target moves deal 75% to each target', () => {
    const b = battle({ format: 'double', player: party('P', [['cindle', 20], ['scarfox', 20]], 'player'), enemies: [party('E', [['scarfox', 20], ['scarfox', 20]])] });
    const me = b.active[0][0]!;
    const foe = b.active[1][0]!;
    const single = b.computeDamage(me, foe, MOVES.ember_spray, { roll: 1 }).damage;
    const spread = b.computeDamage(me, foe, MOVES.ember_spray, { roll: 1, multi: true }).damage;
    expect(spread / single).toBeCloseTo(0.75, 1);
  });

  it('Sleep never locks a Glim out for more than 2 turns', () => {
    for (let seed = 1; seed < 40; seed++) {
      const b = new Battle({ kind: 'trainer', format: 'single', seed,
        player: party('P', [['scarfox', 20, ['bump']]], 'player'),
        enemies: [party('E', [['puffkin', 20, ['spore_puff']]])] });
      b.start();
      let skipped = 0;
      let maxSkip = 0;
      for (let t = 0; t < 12 && !b.result; t++) {
        const ev = b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'bump', target: '1-0' }]]));
        const acted = ev.some((e) => e.t === 'move' && e.id === '0-0');
        if (acted) skipped = 0;
        else maxSkip = Math.max(maxSkip, ++skipped);
        b.active[1][0] && (b.active[1][0]!.stamina = 99);
        b.active[0][0] && (b.active[0][0]!.glim.hp = b.active[0][0]!.stats.hp); // keep it alive
      }
      expect(maxSkip).toBeLessThanOrEqual(2);
    }
  });

  it('Bonding only when exactly one wild Glim remains', () => {
    const b = new Battle({ kind: 'wild', format: 'double', seed: 3, player: party('P', [['cindle', 10], ['corkle', 10]], 'player'),
      enemies: [party('Wild', [['puffkin', 5], ['puffkin', 5]], 'ai', 'wild')] });
    b.start();
    expect(b.canBond()).toBe(false);
    b.setup.enemies[0].glims[1].hp = 0;
    b.active[1][1] = null;
    expect(b.canBond()).toBe(true);
  });

  it('a Warden fighting alone leaves an Echo for its own next move', () => {
    const reactions = (ai: PartyRef['ai']) => {
      let n = 0;
      for (let seed = 1; seed <= 60; seed++) {
        // Headbutt hits hardest right now, so only a planner opens with Stone or Gale.
        const b = battle({ seed, player: party('P', [['scarfox', 30, ['glare']]], 'player'), enemies: [party('E', [['bellowtoad', 20, ['pebble_toss', 'bellows_blast', 'headbutt']]], 'ai', ai)] });
        for (let t = 0; t < 4 && !b.result; t++) for (const e of b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }]]))) if (e.t === 'reaction') n++;
      }
      return n;
    };
    expect(reactions('warden')).toBeGreaterThan(reactions('trainer') + 10);
  });

  it('a Warden swaps out of a bad matchup, but not back and forth, and keeps a wall it has built', () => {
    let swapped = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle({ seed, player: party('P', [['thornquill', 30, ['glare']]], 'player'), enemies: [party('E', [['rivetoad', 20, ['rivet_ram']], ['samovarr', 20]], 'ai', 'warden')] });
      let n = 0;
      for (let t = 0; t < 8; t++) for (const e of b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }]]))) if (e.t === 'recall') n++;
      expect(n).toBeLessThanOrEqual(1);
      swapped += n;
    }
    expect(swapped).toBeGreaterThan(20);
    const walled = battle({ player: party('P', [['thornquill', 30, ['glare']]], 'player'), enemies: [party('E', [['rivetoad', 20, ['iron_hide']], ['samovarr', 20]], 'ai', 'warden')] });
    for (let t = 0; t < 8; t++) expect(walled.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }]])).some((e) => e.t === 'recall')).toBe(false);
  });

  it('two Glims of one Warden never call the same bench Glim', () => {
    let both = 0;
    for (let seed = 1; seed <= 200; seed++) {
      // Both hate Grove, and the same bench Glim is the best answer for either.
      const b = battle({ seed, format: 'double', player: party('P', [['thornquill', 30, ['glare']], ['thornquill', 30, ['glare']]], 'player'), enemies: [party('E', [['rivetoad', 20, ['rivet_ram']], ['rivetoad', 20, ['rivet_ram']], ['samovarr', 20], ['cindle', 20]], 'ai', 'warden')] });
      for (let t = 0; t < 5 && !b.result; t++) {
        const plans = new Set<string>();
        let swaps = 0;
        b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }], ['0-1', { kind: 'rest' }]]));
        for (const id of ['1-0', '1-1']) {
          const plan = b.turnActions.get(id);
          if (plan?.kind !== 'swap') continue;
          swaps++;
          plans.add(String(plan.partyIndex));
        }
        expect(plans.size).toBe(swaps);
        if (swaps === 2) both++;
      }
    }
    expect(both).toBeGreaterThan(0);
  });

  it('Ysolde sets up Surge again and again', () => {
    const team = TRAINERS.ysolde.team.map((g): [string, number, string[]] => [g.species, g.level, g.moves!]);
    let surges = 0;
    let turns = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle({ seed, format: 'double', player: party('P', [['cargolem', 30, ['glare']], ['cargolem', 30, ['glare']]], 'player'), enemies: [party('E', team, 'ai', 'warden')] });
      for (let t = 0; t < 6 && !b.result; t++) {
        const ev = b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }], ['0-1', { kind: 'rest' }]]));
        turns++;
        if (ev.some((e) => e.t === 'reaction' && e.reaction === 'surge')) surges++;
      }
    }
    expect(surges / turns).toBeGreaterThan(0.4);
  });

  it('Kestra opens with Gust Lane and keeps Firewhirls coming', () => {
    const team = TRAINERS.kestra.team.map((g): [string, number, string[]] => [g.species, g.level, g.moves!]);
    let lanes = 0;
    let whirls = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle({ seed, format: 'double', player: party('P', ['hearthorn', 'toadstoic', 'porchmoth', 'scarfox', 'cargolem'].map((s): [string, number] => [s, 33]), 'ai'), enemies: [party('E', team, 'ai', 'warden')] });
      while (!b.result && b.turn < 60) {
        for (const e of b.submitTurn(new Map())) if (e.t === 'reaction' && e.reaction === 'firewhirl' && e.by.startsWith('1-')) whirls++;
        if (b.turn === 1 && b.gustLane[1] > 0) lanes++;
      }
    }
    expect(lanes).toBeGreaterThan(35);
    expect(whirls / 40).toBeGreaterThan(0.6);
  });

  it('Edda drains Stamina with Hollow, and puts Glims to sleep', () => {
    const team = TRAINERS.edda.team.map((g): [string, number, string[]] => [g.species, g.level, g.moves!]);
    let [hollows, sleeps] = [0, 0];
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle({ seed, format: 'double', player: party('P', ['hearthorn', 'porchmoth', 'kitefinch', 'cargolem'].map((s): [string, number] => [s, 37]), 'ai'), enemies: [party('E', team, 'ai', 'warden')] });
      while (!b.result && b.turn < 60) {
        for (const e of b.submitTurn(new Map())) {
          if (e.t === 'reaction' && e.reaction === 'hollow' && e.by.startsWith('1-')) hollows++;
          if (e.t === 'status' && e.status === 'sleep') sleeps++;
        }
      }
    }
    expect(hollows / 40).toBeGreaterThan(1);
    expect(sleeps / 40).toBeGreaterThan(0.5);
  });

  it('Rowan steals Echoes, sings over them, and says so', () => {
    const team = TRAINERS.rowan.team.map((g): [string, number, string[]] => [g.species, g.level, g.moves!]);
    const count = (tactic: PartyRef['tactic']) => {
      let [steals, songs] = [0, 0];
      for (let seed = 1; seed <= 60; seed++) {
        const foe = { ...party('Rowan', team, 'ai', 'warden'), tactic, says: TRAINERS.rowan.says };
        const b = battle({ seed, format: 'double', player: party('P', ['hearthorn', 'porchmoth', 'moorwhal', 'verdantome', 'yarnulf'].map((s): [string, number] => [s, 44]), 'ai'), enemies: [foe] });
        let theirs = false;
        const lines: string[] = [];
        while (!b.result && b.turn < 60) {
          for (const e of b.submitTurn(new Map())) {
            if (e.t === 'reaction' && e.by.startsWith('1-') && theirs) steals++;
            if (e.t === 'echo') theirs = e.echo?.side === 0;
            if (e.t === 'move' && e.id.startsWith('1-') && e.move === 'echo_call') songs++;
            if (e.t === 'msg' && e.text.startsWith('Rowan: "')) lines.push(e.text);
          }
        }
        // Each line comes once, and only from somebody who fights this way.
        expect(new Set(lines).size).toBe(lines.length);
        if (!tactic) expect(lines).toEqual([]);
      }
      return { steals: steals / 60, songs: songs / 60 };
    };
    const [thief, other] = [count('echoThief'), count(undefined)];
    expect(thief.steals).toBeGreaterThan(1);
    expect(thief.songs).toBeGreaterThan(0.5);
    expect(other.songs).toBeLessThan(0.2);
  });

  it('an Echo thief goes for whoever left the last Echo', () => {
    const hits = (tactic: PartyRef['tactic']) => {
      let n = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const b = battle({ seed, format: 'double', player: party('P', [['cargolem', 45, ['glare']], ['cargolem', 45, ['glare']]], 'player'), enemies: [{ ...party('E', [['conchord', 41, ['bottle_rocket']], ['conchord', 41, ['bottle_rocket']]], 'ai', 'warden'), tactic }] });
        b.lastSetter[0] = b.active[0][1]!.glim.uid;
        b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }], ['0-1', { kind: 'rest' }]]));
        for (const id of ['1-0', '1-1']) { const a = b.turnActions.get(id); if (a?.kind === 'move' && a.target === '0-1') n++; }
      }
      return n;
    };
    expect(hits('echoThief')).toBeGreaterThan(100);
    expect(hits('echoThief')).toBeGreaterThan(hits(undefined));
  });

  describe('the last battle', () => {
    const rule = { count: 5, every: 2, loss: 0.06 };
    const rest = (...ids: string[]) => new Map<string, Action>(ids.map((id) => [id, { kind: 'rest' }]));
    const quiet = (lamps?: typeof rule) => battle({ seed: 5, format: 'double', lamps, player: party('P', [['cindle', 45, ['cinder']], ['kitefinch', 45, ['gust']]], 'player'), enemies: [party('E', [['cargolem', 45, ['glare']], ['cargolem', 45, ['glare']]], 'ai', 'trainer')] });

    it('a dark lamp weighs less on Story, and never takes all the damage', () => {
      const lamps = TRAINERS.orlo.lamps!;
      const power = (difficulty: Difficulty) => {
        const b = battle({ seed: 5, format: 'single', lamps, difficulty, player: party('P', [['cindle', 45, ['cinder']]], 'player'), enemies: [party('E', [['cargolem', 45, ['glare']]], 'ai', 'trainer')] });
        b.lampsLit = 0;
        return b.lampPower();
      };
      expect(power('hard')).toBe(power('normal'));
      expect(power('normal')).toBeGreaterThanOrEqual(0.2);
      expect(power('story')).toBeGreaterThan(power('normal'));
    });

    it('a lamp goes out every second turn, down to none, and each takes its share of the player\'s damage only', () => {
      const b = quiet(rule);
      const [mine, foe] = [b.active[0][0]!, b.active[1][0]!];
      const hit = (from: typeof mine, to: typeof mine) => b.computeDamage(from, to, { ...MOVES.cinder, power: 400 }, { roll: 1 }).damage;
      const [full, back] = [hit(mine, foe), hit(foe, mine)];
      const seen: number[] = [];
      for (let t = 0; t < 14; t++) {
        b.submitTurn(rest('0-0', '0-1'));
        seen.push(b.lampsLit);
        for (const c of b.all()) c.stages.atk = 0;
      }
      expect(seen).toEqual([5, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0]);
      expect(b.lampPower()).toBeCloseTo(0.7);
      expect(hit(mine, foe) / full).toBeCloseTo(0.7, 1);
      expect(hit(foe, mine)).toBe(back);
    });

    it('an Echo reaction of the player\'s side lights one again, but never more than there are', () => {
      const b = quiet(rule);
      const react = () => b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'cinder', target: '1-0' }], ['0-1', { kind: 'move', move: 'gust', target: '1-0' }]]));
      expect(react().some((e) => e.t === 'reaction')).toBe(true);
      expect(b.lampsLit).toBe(5);
      b.lampsLit = 2;
      b.turn = 2;
      react();
      expect(b.lampsLit).toBe(3);
    });

    it('leaves every other battle alone', () => {
      const b = quiet();
      const ev = [...Array(4)].flatMap(() => b.submitTurn(rest('0-0', '0-1')));
      expect(b.lampPower()).toBe(1);
      expect(ev.some((e) => e.t === 'lamps' || e.t === 'wake')).toBe(false);
    });

    const beside = () => {
      const ally = { ...party('Phaross', [['phaross', 45, ['steady_breath']]], 'ai', 'trainer'), wakes: { foesLeft: 1, heals: 1, moves: ['homeward_beam'], enters: '' } };
      return battle({ seed: 9, format: 'double', player: party('P', [['cargolem', 50, ['glare']]], 'player'), ally, enemies: [party('E', [['puffkin', 5, ['steady_breath']], ['puffkin', 5, ['steady_breath']], ['puffkin', 5, ['steady_breath']]], 'ai', 'trainer')] });
    };

    it('the partner wakes once, healed, when few foes are left', () => {
      const b = beside();
      const p = b.active[0][1]!;
      p.glim.hp = 10;
      expect(b.submitTurn(rest('0-0')).some((e) => e.t === 'wake')).toBe(false);
      expect(b.isAwake(p)).toBe(false);
      for (const g of b.setup.enemies[0].glims.slice(1)) g.hp = 0;
      expect(b.submitTurn(rest('0-0')).filter((e) => e.t === 'wake')).toHaveLength(1);
      expect([p.glim.hp, p.glim.moves, b.isAwake(p)]).toEqual([p.stats.hp, ['homeward_beam'], true]);
      expect(b.submitTurn(rest('0-0')).some((e) => e.t === 'wake')).toBe(false);
    });

    it('lets the player fill a fallen partner\'s place, until the partner wakes and takes it back', () => {
      const ally = { ...party('Phaross', [['phaross', 45, ['steady_breath']]], 'ai', 'trainer'), wakes: { foesLeft: 1, heals: 0.5, moves: ['homeward_beam'], enters: '' } };
      const b = battle({ seed: 9, format: 'double', player: party('P', [['cargolem', 50, ['glare']], ['snailor', 50, ['glare']], ['cindle', 50, ['glare']]], 'player'), ally, enemies: [party('E', [['puffkin', 5, ['steady_breath']], ['puffkin', 5, ['steady_breath']], ['puffkin', 5, ['steady_breath']]], 'ai', 'trainer')] });
      expect(b.pendingReplacements()).toEqual([]);
      const fall = () => { ally.glims[0].hp = 0; b.active[0][1] = null; };
      fall();
      b.submitTurn(rest('0-0'));
      expect(b.pendingReplacements()).toEqual([1]);
      b.submitReplacement(1, 1);
      expect(b.playerControlled().map((c) => c.glim.species)).toEqual(['cargolem', 'snailor']);
      expect(b.benchFor(0, 1)).toEqual([2]);
      for (const g of b.setup.enemies[0].glims.slice(1)) g.hp = 0;
      const ev = b.submitTurn(rest('0-0', '0-1'));
      expect(ev.filter((e) => ['recall', 'send', 'wake'].includes(e.t)).map((e) => e.t)).toEqual(['recall', 'send', 'wake']);
      expect(b.active[0].map((c) => c!.glim.species)).toEqual(['cargolem', 'phaross']);
      expect(b.setup.player.glims[1].hp).toBeGreaterThan(0);
      expect(b.benchFor(0, 0)).toEqual([1, 2]);
      fall();
      b.submitTurn(rest('0-0'));
      expect(b.pendingReplacements()).toEqual([1]);
    });

    it('goes on without a fallen partner, who gets up again when it wakes, and only that once', () => {
      const b = beside();
      const p = b.active[0][1]!;
      const fall = () => { b.setup.ally!.glims[0].hp = 0; b.active[0][1] = null; };
      fall();
      expect(b.submitTurn(rest('0-0')).some((e) => e.t === 'wake')).toBe(false);
      expect(b.result).toBeNull();
      expect(b.active[0][1]).toBeNull();
      for (const g of b.setup.enemies[0].glims.slice(1)) g.hp = 0;
      expect(b.submitTurn(rest('0-0')).filter((e) => e.t === 'wake' || e.t === 'send').map((e) => e.t)).toEqual(['send', 'wake']);
      expect(b.active[0][1]!.glim.hp).toBe(p.stats.hp);
      fall();
      expect(b.submitTurn(rest('0-0')).some((e) => e.t === 'wake')).toBe(false);
      expect(b.result).toBeNull();
    });
  });

  it('Brannoc sets off Firewhirl with a partner', () => {
    const team = TRAINERS.brannoc.team.map((g): [string, number, string[]] => [g.species, g.level, g.moves!]);
    let whirls = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle({ seed, format: 'double', player: party('P', ['hearthorn', 'rivetoad', 'buzzbat', 'cocoil'].map((s): [string, number] => [s, 23]), 'ai'), enemies: [party('E', team, 'ai', 'warden')] });
      while (!b.result && b.turn < 60) {
        for (const e of b.submitTurn(new Map())) if (e.t === 'reaction' && e.reaction === 'firewhirl' && e.by.startsWith('1-')) whirls++;
      }
    }
    expect(whirls / 40).toBeGreaterThan(0.4);
  });

  it('Edda catches Glims that rest', () => {
    const yarnulf = TRAINERS.edda.team.find((g) => g.species === 'yarnulf')!;
    let [caught, turns] = [0, 0];
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle({ seed, player: party('P', [['cargolem', 45, ['glare']]], 'player'), enemies: [party('E', [[yarnulf.species, yarnulf.level, yarnulf.moves]], 'ai', 'warden')] });
      for (let t = 0; t < 4 && !b.result; t++) {
        const ev = b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }]]));
        turns++;
        if (ev.some((e) => e.t === 'msg' && e.text.includes('resting!'))) caught++;
      }
    }
    expect(caught / turns).toBeGreaterThan(0.5);
  });

  it('a Warden uses Beckon to cover a hurt partner that is about to react', () => {
    const beckons = (ai: PartyRef['ai'], hurt: boolean, echo: boolean) => {
      let n = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const b = battle({ seed, format: 'double', player: party('P', [['cargolem', 26, ['glare']], ['cargolem', 26, ['glare']]], 'player'), enemies: [party('E', [['lampret', 24, ['arc_lash']], ['conchord', 23, ['splash_shot', 'beckon']]], 'ai', ai)] });
        const reactor = b.active[1][0]!;
        if (hurt) reactor.glim.hp = Math.floor(reactor.stats.hp * 0.6);
        if (echo) b.echo = { type: 'tide', turns: 3 } as never;
        b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }], ['0-1', { kind: 'rest' }]]));
        const plan = b.turnActions.get('1-1');
        if (plan?.kind === 'move' && plan.move === 'beckon') n++;
      }
      return n;
    };
    expect(beckons('warden', true, true)).toBeGreaterThan(25);
    expect(beckons('warden', false, true)).toBeLessThan(5);
    expect(beckons('warden', true, false)).toBeLessThan(5);
    expect(beckons('trainer', true, true)).toBeLessThan(5);
  });

  it('High Tea heals the whole side, and only the user in a single battle', () => {
    const tea = (partner: boolean) => {
      const b = battle({ format: partner ? 'double' : 'single', player: party('P', [['samovarr', 20, ['high_tea']], ['snailor', 20, ['salt_mist']]], 'player'), enemies: [party('E', [['snailor', 20, ['glare']], ['snailor', 20, ['glare']]])] });
      const mine = b.active[0].filter((c) => c !== null);
      for (const c of mine) c!.glim.hp = 5;
      b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'high_tea', target: '0-0' }], ['0-1', { kind: 'move', move: 'salt_mist', target: '1-0' }]]));
      return mine.map((c) => c!.glim.hp - 5 === Math.floor(c!.stats.hp * 0.25));
    };
    expect(tea(true)).toEqual([true, true]);
    expect(tea(false)).toEqual([true]);
  });

  it('Cold Snap hits harder while the foe has done nothing since it rested', () => {
    const b = battle({ player: party('P', [['cocoil', 30, ['iron_hide']]], 'player'), enemies: [party('E', [['yarnulf', 30, ['cold_snap']]])] });
    const [me, foe] = [b.active[0][0]!, b.active[1][0]!];
    const hit = (move: string) => b.computeDamage(foe, me, MOVES[move], { roll: 1 }).damage;
    const [normal, other] = [hit('cold_snap'), hit('snow_pounce')];
    b.submitTurn(new Map<string, Action>([['0-0', { kind: 'rest' }]]));
    expect(me.resting).toBe(true);
    expect(hit('cold_snap')).toBeGreaterThan(normal * 1.6);
    expect(hit('snow_pounce')).toBe(other);
    b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'iron_hide' }]]));
    expect(me.resting).toBe(false);
  });
  it('Stamina: Rest restores half, and a tired Glim rests instead of failing', () => {
    const b = battle({ player: party('P', [['cindle', 12, ['kiln_breath']]], 'player'), enemies: [party('E', [['snailor', 30, ['glare']]])] });
    const me = b.active[0][0]!;
    me.stamina = 1;
    const ev = b.submitTurn(new Map<string, Action>([['0-0', { kind: 'move', move: 'kiln_breath', target: '1-0' }]]));
    expect(ev.some((e) => e.t === 'msg' && e.text.includes('too tired'))).toBe(true);
    expect(me.stamina).toBeGreaterThan(1);
  });

  it('tag battles: an AI ally controls slot 1', () => {
    const b = new Battle({ kind: 'trainer', format: 'double', seed: 11,
      player: party('You', [['cindle', 10]], 'player'),
      ally: party('Tamsin', [['corkle', 10]], 'ai', 'trainer'),
      enemies: [party('Hush A', [['buzzbat', 9]]), party('Hush B', [['mimicrate', 9]])] });
    b.start();
    expect(b.active[0][1]?.party.name).toBe('Tamsin');
    expect(b.playerControlled().map((c) => c.id)).toEqual(['0-0']);
    let n = 0;
    while (!b.result && n++ < 100) {
      const mine = b.playerControlled();
      const acts = new Map<string, Action>();
      for (const c of mine) acts.set(c.id, { kind: 'move', move: c.glim.moves[0], target: b.foesOf(c)[0]?.id });
      b.submitTurn(acts);
    }
    expect(b.result).not.toBeNull();
  });
});

describe('learnable moves', () => {
  it('lists every move once, and keeps those of earlier forms after evolving', () => {
    for (const s of Object.values(SPECIES)) {
      const g = createGlim(s.id, 12, rng());
      const list = learnableMoves(g).map((q) => q.move);
      expect(new Set(list).size).toBe(list.length);
      for (const m of g.moves) expect(list).toContain(m);
      for (const e of s.evolutions) {
        const next = learnableMoves({ ...g, species: e.into }).map((q) => q.move);
        for (const m of list) expect(next).toContain(m);
      }
    }
  });
});

describe('endless lanterns', () => {
  const s = () => newGameState('Test', 1);
  it('are endless on Story and Normal, counted on Hard', () => {
    const g = s();
    g.flags.got_starter = true;
    g.bag.tin_lantern = 0;
    for (const difficulty of ['story', 'normal'] as const) expect(itemCount({ ...g, difficulty }, 'tin_lantern')).toBe(Infinity);
    expect(itemCount({ ...g, difficulty: 'hard' }, 'tin_lantern')).toBe(0);
    expect(isInfinite({ difficulty: 'normal' }, 'brass_lantern')).toBe(false);
    expect([countText(Infinity), countText(3)]).toEqual(['∞', 'x3']);
  });
  it('are not used up in battle unless counted', () => {
    const run = (infinite: string[], n: number) => {
      const bag = { tin_lantern: n };
      const b = battle({ kind: 'wild', bag, infinite, player: party('P', [['cindle', 5]], 'player'), enemies: [party('W', [['pressprig', 5]], 'ai', 'wild')] });
      const ev = b.submitTurn(new Map<string, Action>([[b.playerControlled()[0].id, { kind: 'bond', item: 'tin_lantern', timing: 'miss' }]]));
      return { left: bag.tin_lantern, thrown: ev.some((e) => e.t === 'bondThrow') };
    };
    expect(run(['tin_lantern'], 0)).toEqual({ left: 0, thrown: true });
    expect(run([], 2)).toEqual({ left: 1, thrown: true });
    expect(run([], 0)).toEqual({ left: 0, thrown: false });
  });
});

describe('bonding', () => {
  it('is more likely at low HP, with status and better lanterns', () => {
    const base = { hp: 30, maxHp: 30, catchRate: 190, lantern: 1, status: null, timing: 'miss' as const };
    const full = bondChance(base);
    expect(bondChance({ ...base, hp: 3 })).toBeGreaterThan(full);
    expect(bondChance({ ...base, status: 'sleep' })).toBeGreaterThan(bondChance({ ...base, status: 'burn' }));
    expect(bondChance({ ...base, lantern: 1.5 })).toBeGreaterThan(full);
    expect(bondChance({ ...base, timing: 'perfect' })).toBeGreaterThan(bondChance({ ...base, timing: 'good' }));
  });
  it('is clamped between 1% and 100%', () => {
    expect(bondChance({ hp: 100, maxHp: 100, catchRate: 1, lantern: 1, status: null, timing: 'miss' })).toBe(0.01);
    expect(bondChance({ hp: 1, maxHp: 100, catchRate: 255, lantern: 4, status: 'sleep', timing: 'perfect' })).toBe(1);
  });
  it('shake rolls match the chance on average', () => {
    const r = new Rng(99);
    let ok = 0;
    for (let i = 0; i < 20000; i++) if (bondShakes(0.4, () => r.next()).success) ok++;
    expect(ok / 20000).toBeCloseTo(0.4, 1);
  });
});

describe('XP & evolution', () => {
  it('level curve is monotonic', () => {
    for (let l = 2; l < 60; l++) expect(xpForLevel(l + 1)).toBeGreaterThan(xpForLevel(l));
  });
  it('shared XP: non-participants get 70%, catch-up boosts low levels', () => {
    expect(xpShare(100, 10, 10, false)).toBe(70);
    expect(xpShare(100, 10, 10, true)).toBe(100);
    expect(catchUpFactor(5, 10)).toBe(2);
    expect(catchUpFactor(20, 10)).toBe(0.5);
  });
  it('gaining XP levels up, keeps HP damage and lists new moves', () => {
    const g = createGlim('filamite', 5, rng());
    g.hp -= 3;
    const missing = maxHp(g) - g.hp;
    const r = gainXp(g, xpForLevel(8) - g.xp);
    expect(g.level).toBe(8);
    expect(r.levelsGained).toEqual([6, 7, 8]);
    expect(r.newMoves).toContain('charge_up');
    expect(maxHp(g) - g.hp).toBe(missing);
  });
  it('trainer battles yield more XP', () => {
    const g = createGlim('puffkin', 10, rng());
    expect(xpYield(g, true)).toBeGreaterThan(xpYield(g, false));
  });
  it('level evolution triggers and changes species', () => {
    const g = createGlim('filamite', 8, rng());
    expect(evolutionTarget(g, { area: 'mossback', time: 'day' })).toBeNull();
    g.level = 9;
    expect(evolutionTarget(g, { area: 'mossback', time: 'day' })).toBe('cocoil');
    const before = calcStats(g);
    evolve(g, 'cocoil', SPECIES);
    expect(g.species).toBe('cocoil');
    expect(calcStats(g).def).toBeGreaterThan(before.def);
  });
  it('wild levels stay near the team, and below a lone Glim', () => {
    const r = rng();
    for (let i = 0; i < 200; i++) {
      expect(wildLevel([3, 8], [{ level: 5 }], r)).toBeLessThanOrEqual(4);
      expect(wildLevel([3, 8], [{ level: 5 }, { level: 4 }], r)).toBeLessThanOrEqual(6);
      expect(wildLevel([9, 10], [{ level: 5 }], r)).toBe(9);
    }
  });
  it('turns a Kitefinch into Gustrel only at Galehook, from level 18', () => {
    const at = (level: number, area: string) => evolutionTarget(createGlim('kitefinch', level, new Rng(1)), { area, time: 'day' });
    expect(at(18, 'galehook')).toBe('gustrel');
    expect(at(17, 'galehook')).toBeNull();
    expect(at(30, 'mossback')).toBeNull();
    expect(at(30, 'wickham')).toBeNull();
  });

  it('turns a Driftlop into Aurorabbit only near Palefrost, from level 34', () => {
    const at = (level: number, area: string) => evolutionTarget(createGlim('driftlop', level, new Rng(1)), { area, time: 'day' });
    expect(at(34, 'palefrost')).toBe('aurorabbit');
    expect(at(33, 'palefrost')).toBeNull();
    expect(at(40, 'galehook')).toBeNull();
  });

  it('last forms arrive by level, after dark, or with trust', () => {
    const at = { area: 'mossback', time: 'day' as const };
    for (const [from, level, into] of [['wickhound', 32, 'hearthorn'], ['dispatter', 32, 'moorwhal'], ['thornquill', 32, 'verdantome'], ['bellowtoad', 30, 'foundrake']] as const) {
      expect(evolutionTarget(createGlim(from, level - 1, rng()), at), from).toBeNull();
      expect(evolutionTarget(createGlim(from, level, rng()), at)).toBe(into);
    }
    expect(evolutionTarget(createGlim('buzzbat', 30, rng()), at)).toBeNull();
    expect(evolutionTarget(createGlim('buzzbat', 19, rng()), { ...at, time: 'night' })).toBeNull();
    expect(evolutionTarget(createGlim('buzzbat', 20, rng()), { ...at, time: 'night' })).toBe('belfright');
    const fox = createGlim('scarfox', 30, rng());
    expect(evolutionTarget(fox, at)).toBeNull();
    fox.friendship = 160;
    expect(evolutionTarget(fox, at)).toBe('yarnulf');
  });
  it('a Glim evolves after gaining a level, or by fighting at the level cap', () => {
    const g = { hp: 10, level: 34 };
    expect(mayEvolve(g, 33, 39, false)).toBe(true);
    expect(mayEvolve(g, 34, 39, true)).toBe(false); // it can still level up
    expect(mayEvolve(g, 34, 34, true)).toBe(true);
    expect(mayEvolve(g, 34, 32, true)).toBe(true); // above the cap, from a switch of difficulty
    expect(mayEvolve(g, 34, 34, false)).toBe(false);
    expect(mayEvolve({ hp: 0, level: 34 }, 33, 34, true)).toBe(false);
  });
  it('starters evolve at 12, not before', () => {
    for (const s of ['cindle', 'corkle', 'pressprig']) {
      expect(evolutionTarget(createGlim(s, 11, rng()), { area: 'x', time: 'day' })).toBeFalsy();
      const g = createGlim(s, 12, rng());
      expect(evolutionTarget(g, { area: 'x', time: 'day' })).toBeTruthy();
    }
  });
});

describe('quests', () => {
  it('bonding moves an open quest on, once, and only for its species', () => {
    const s = newGameState('Wren', 0);
    expect(bondSteps(s, 'puffkin')).toEqual([]);
    s.quests.fernlight = { stage: 0, done: false };
    expect(bondSteps(s, 'filamite')).toEqual([]);
    expect(bondSteps(s, 'puffkin')).toEqual([{ id: 'fernlight', stage: 1 }]);
    s.quests.fernlight.stage = 1;
    expect(bondSteps(s, 'puffkin')).toEqual([]);
    s.quests.fernlight = { stage: 0, done: true };
    expect(bondSteps(s, 'puffkin')).toEqual([]);
  });
});

describe('saving', () => {
  it('round-trips a game state through a slot', () => {
    const m = new SaveManager(new MemoryStore());
    const s = newGameState('Wren', 2);
    s.party.push(createGlim('cindle', 5, rng()));
    s.flags.got_starter = true;
    m.save(2, s);
    const back = m.load(2)!;
    expect(back.player.name).toBe('Wren');
    expect(back.party[0].species).toBe('cindle');
    expect(back.flags.got_starter).toBe(true);
    expect(m.info(1).empty).toBe(true);
    expect(m.info(2)).toMatchObject({ empty: false, name: 'Wren', partyCount: 1 });
  });
  it('3 independent slots', () => {
    const m = new SaveManager(new MemoryStore());
    for (const slot of [1, 2, 3]) m.save(slot, newGameState(`P${slot}`, 0));
    expect([1, 2, 3].map((s) => m.load(s)!.player.name)).toEqual(['P1', 'P2', 'P3']);
    m.delete(2);
    expect(m.load(2)).toBeNull();
  });
  it('export/import works and rejects tampered or foreign files', () => {
    const m = new SaveManager(new MemoryStore());
    const s = newGameState('Ash', 1);
    m.save(1, s);
    const text = m.exportText(1)!;
    expect(m.importText(3, text).player.name).toBe('Ash');
    expect(() => deserialize('{"hello":1}')).toThrow(SaveError);
    expect(() => deserialize('not json')).toThrow(SaveError);
    const tampered = JSON.parse(text);
    tampered.data = tampered.data.replace('Ash', 'Bob');
    expect(() => deserialize(JSON.stringify(tampered))).toThrow(/damaged/);
  });
  it('asks for a backup after enough play, and an export counts as one', () => {
    const m = new SaveManager(new MemoryStore());
    const s = newGameState('Ash', 1);
    s.playTime = BACKUP_EVERY - 1;
    expect(backupDue(s)).toBe(false);
    s.playTime = BACKUP_EVERY;
    expect(backupDue(s)).toBe(true);
    m.save(1, s);
    const text = m.exportText(1)!;
    expect(backupDue(m.load(1)!)).toBe(false);
    expect(backupDue(deserialize(text))).toBe(false);
    expect(m.load(1)!.savedAt).toBe(s.savedAt);
  });
  it('gives saves from before the backup reminder a default, and still exports damaged ones', () => {
    const store = new MemoryStore();
    const old: Partial<GameState> = newGameState('Ash', 1);
    delete old.backupAt;
    expect(deserialize(serialize(old as GameState)).backupAt).toBe(0);
    store.setItem('glimwake.save.1', 'damaged');
    expect(new SaveManager(store).exportText(1)).toBe('damaged');
  });
  it('rejects saves that reference unknown content', () => {
    const s = newGameState('X', 0);
    s.party.push({ ...createGlim('cindle', 5, rng()), species: 'not_a_glim' });
    expect(() => deserialize(serialize(s))).toThrow(SaveError);
  });
});
