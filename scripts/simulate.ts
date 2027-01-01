// Balance simulator. Plays thousands of battles with the real engine and prints a report.
// Usage: npm run simulate -- [part]
// Part 1: every Glim against every other. 2 to 5: one journey each (thoughtful, random-ish, Story, Hard). Default: all.
// Parts can run side by side.
import { Battle, type BattleSetup, type PartyRef, type Action, type AiLevel, type Difficulty } from '../src/engine/battle';
import { createGlim, healFull, MAX_LEVEL, wildLevel, type GlimInstance } from '../src/engine/glim';
import { levelCap } from '../src/engine/levelCap';
import { Rng } from '../src/engine/rng';
import { evolutionTarget, evolve, formAtLevel, learnableMoves } from '../src/engine/progression';
import { GROWN_XP } from '../src/data/maps/theEnding';
import { MOVES } from '../src/data/moves';
import { SPECIES } from '../src/data/species';
import { TRAINERS, RIVAL_PICK } from '../src/data/trainers';

const part = process.argv[2] ?? 'all';
const playing = (n: number): boolean => part === 'all' || part === String(n);
const rng = new Rng(20260101);
let battles = 0;
let stuck = 0;
const bugs = new Map<string, number>();

const side = (name: string, glims: GlimInstance[], ai: AiLevel): PartyRef => ({ name, glims, controller: 'ai', ai });

/** A careless player says yes to every new move and drops the oldest. */
function learnAll(b: Battle, party: GlimInstance[]): void {
  for (const { uid, move } of b.pendingLearns) {
    const g = party.find((q) => q.uid === uid);
    if (g && !g.moves.includes(move)) g.moves = [...g.moves.slice(1), move];
  }
}

function run(setup: BattleSetup): { win: boolean; turns: number; reactions: number } {
  battles++;
  const b = new Battle({ ...setup, seed: rng.int(1, 2 ** 30) });
  let reactions = 0;
  const count = (ev: Array<{ t: string }>) => {
    for (const e of ev) if (e.t === 'reaction') reactions++;
  };
  try {
    count(b.start());
    while (!b.result && b.turn < 100) count(b.submitTurn(new Map<string, Action>()));
  } catch (e) {
    const m = (e as Error).message;
    bugs.set(m, (bugs.get(m) ?? 0) + 1);
  }
  learnAll(b, setup.player.glims);
  if (!b.result) stuck++;
  for (const g of [...setup.player.glims, ...setup.enemies.flatMap((p) => p.glims)]) if (g.hp < 0 || !Number.isFinite(g.hp)) bugs.set('bad hp', (bugs.get('bad hp') ?? 0) + 1);
  return { win: b.result?.winner === 0, turns: b.turn, reactions };
}

const pct = (n: number, d: number) => `${((100 * n) / Math.max(1, d)).toFixed(0)}%`.padStart(4);

// ── 1. Every species against every other, evenly matched ────
const firstForms = Object.keys(SPECIES).filter((id) => !Object.values(SPECIES).some((s) => s.evolutions.some((e) => e.into === id)));
/** Players find the first evolution items around this level. */
const ITEM_FORMS_FROM = 16;
/** A Scarfox that comes along from the start trusts its player around this level. */
const FRIENDS_FROM = 24;
/** The form a Glim has reached by a level. */
const formAt = (id: string, level: number): string => {
  const e = SPECIES[id].evolutions.find(({ trigger: t }) => {
    if (t.kind === 'level') return t.level <= level;
    if (t.kind === 'item') return level >= ITEM_FORMS_FROM;
    return level >= (t.kind === 'friendship' ? FRIENDS_FROM : t.minLevel);
  });
  return e ? formAt(e.into, level) : id;
};

function evenMatrix(ids: string[], level: number, label: string): void {
  console.log(`\nEven 1v1 at level ${level} (${label}), smart AI on both sides`);
  const tally: Record<string, { w: number; n: number }> = Object.fromEntries(ids.map((i) => [i, { w: 0, n: 0 }]));
  let turns = 0;
  let n1 = 0;
  let first = 0;
  for (const a of ids) for (const z of ids) {
    if (a === z) continue;
    for (let k = 0; k < 12; k++) {
      const r = run({ kind: 'trainer', format: 'single', player: side('A', [createGlim(a, level, rng)], 'trainer'), enemies: [side('B', [createGlim(z, level, rng)], 'trainer')] });
      tally[a].n++;
      tally[z].n++;
      tally[r.win ? a : z].w++;
      turns += r.turns;
      n1++;
      if (r.win) first++;
    }
  }
  for (const id of [...ids].sort((a, b) => tally[b].w / tally[b].n - tally[a].w / tally[a].n)) console.log(`  ${SPECIES[id].name.padEnd(11)} ${pct(tally[id].w, tally[id].n)}  ${'#'.repeat(Math.round((30 * tally[id].w) / tally[id].n))}`);
  console.log(`  average length ${(turns / n1).toFixed(1)} turns, side A wins ${pct(first, n1)}`);
}

if (playing(1)) evenMatrix(firstForms, 9, 'first forms');
if (playing(1)) for (const level of [16, 24, 34]) evenMatrix([...new Set(firstForms.map((id) => formAt(id, level)))], level, 'evolved where possible');

// ── 2. The whole slice, played as a journey ─────────────────
interface Stat { w: number; n: number; turns: number; re: number; lv: number }

/** Beats needed in story order; wild numbers are how many a typical player meets first. */
const ROUTE: Array<{ wild?: number; first?: boolean; depths?: boolean; streets?: boolean; cliffs?: boolean; snow?: boolean; sea?: boolean; late?: number; night?: boolean; id?: string; with?: string; ally?: string }> = [
  { id: 'tamsin_1' }, { wild: 1, first: true }, { wild: 3 }, { id: 'pip' }, { wild: 3 }, { id: 'lyle' }, { wild: 2 }, { id: 'jory', with: 'sel' }, { wild: 2 }, { id: 'twins' }, { id: 'hush_a', with: 'hush_b', ally: 'tamsin_ally' },
  { wild: 3, depths: true }, { id: 'dell' }, { wild: 2, depths: true }, { id: 'torv' }, { id: 'vera' }, { wild: 2, depths: true }, { id: 'isolde' }, { wild: 2, depths: true }, { id: 'haul_crew' }, { wild: 1, depths: true }, { id: 'hush_c' }, { wild: 1, depths: true }, { id: 'tamsin_2' }, { id: 'brannoc' },
  { wild: 2, streets: true }, { id: 'clem' }, { wild: 1, streets: true }, { id: 'sedge' }, { wild: 1, streets: true }, { id: 'odo' }, { wild: 1, streets: true }, { id: 'perla' }, { wild: 1, streets: true }, { id: 'lamp_patrol' }, { id: 'hush_d' }, { id: 'ysolde' },
  { wild: 2, cliffs: true }, { id: 'ansel' }, { wild: 2, cliffs: true, night: true }, { id: 'petra' }, { wild: 2, cliffs: true }, { id: 'rope_team' }, { id: 'cosmo' }, { wild: 2, cliffs: true }, { id: 'nettie' }, { id: 'hush_e', with: 'hush_f' }, { id: 'tamsin_3' }, { id: 'kestra' },
  { wild: 2, snow: true }, { id: 'henrik' }, { wild: 2, snow: true }, { id: 'firewood_crew' }, { id: 'ivar' }, { wild: 2, snow: true, night: true }, { id: 'saga' }, { wild: 1, snow: true }, { id: 'astrid' }, { wild: 1, snow: true }, { id: 'hush_g', with: 'hush_h', ally: 'tamsin_ally_2' }, { id: 'edda' },
  { wild: 2, sea: true, night: true }, { id: 'sten' }, { wild: 1, sea: true, night: true }, { id: 'liv' }, { wild: 2, sea: true }, { id: 'lamp_walkers' }, { id: 'olaug' }, { wild: 1, sea: true, night: true }, { id: 'frode' },
  { id: 'hush_i' }, { id: 'hush_j' }, { id: 'hush_k', with: 'hush_l' }, { id: 'rowan' }, { id: 'orlo', ally: 'phaross_ally' },
  // `late`: wild battles until the strongest Glim has this level. Tamsin's last battle is made for a team at 50.
  { wild: 150, late: 50, night: true }, { id: 'tamsin_4' }, { wild: 150, late: MAX_LEVEL, night: true },
];
/** The battle that ends each chapter, and so raises the level cap. */
const CHAPTER_ENDS: Record<string, string> = { hush_a: 'chapter1', brannoc: 'chapter2', ysolde: 'chapter3', kestra: 'chapter4', edda: 'chapter5', orlo: 'chapter6' };
const wildPool = ['filamite', 'puffkin', 'kitefinch', 'scarfox', 'rivetoad'];
const depthsPool = ['teakit', 'rivetoad', 'cocoil', 'mimicrate', 'buzzbat'];
const streetsPool = ['snailor', 'mimicrate', 'riggle', 'lampret', 'shroudsail', 'scarfox'];
const cliffsPool = ['kitefinch', 'gustrel', 'bellowtoad', 'scarfox', 'porchmoth', 'bellwether'];
const seaPool = ['conchord', 'cargolem', 'driftlop', 'gustrel', 'porchmoth', 'toadstoic', 'yarnulf', 'shroudsail', 'belfright'];
const snowPool = ['globbit', 'driftlop', 'gustrel', 'scarfox', 'yarnulf', 'cargolem', 'belfright'];

/** Moves that cost this little can be used turn after turn. */
const CHEAP = 2;

/** What a careful player picks in Learn moves: one cheap attack of its own type, then the hardest hits of different types. */
function bestMoves(g: GlimInstance): string[] {
  const s = SPECIES[g.species];
  const worth = (id: string) => {
    const m = MOVES[id];
    return m.target === 'all' ? 0 : ((m.power * (m.accuracy || 100)) / 100) * (s.types.includes(m.type) ? 1.5 : 1) * (m.category === 'physical' ? s.base.atk : s.base.mag);
  };
  const known = learnableMoves(g).filter((q) => q.level <= g.level).map((q) => q.move);
  const hits = known.filter((id) => worth(id) > 0).sort((a, z) => worth(z) - worth(a));
  const own = (id: string) => s.types.includes(MOVES[id].type);
  const picked = new Set<string>();
  const cheap = hits.find((id) => own(id) && MOVES[id].cost <= CHEAP);
  if (cheap) picked.add(cheap);
  for (const id of hits) if (picked.size < 4 && ![...picked].some((q) => MOVES[q].type === MOVES[id].type && q !== cheap)) picked.add(id);
  for (const id of [...hits, ...known]) if (picked.size < 4) picked.add(id);
  return [...picked];
}

function journey(starter: string, difficulty: Difficulty, policy: AiLevel, out: Record<string, Stat>): GlimInstance[] {
  const party = [createGlim(starter, 5, rng)];
  const flags: Record<string, boolean> = {};
  const foeTeam = (id: string): PartyRef => ({ tactic: TRAINERS[id].tactic, wakes: TRAINERS[id].wakes, ...side(TRAINERS[id].name, TRAINERS[id].team.map((t) => createGlim(t.species === '$rival' ? formAtLevel(RIVAL_PICK[starter], t.level) : t.species, t.level, rng, { moves: t.moves })), TRAINERS[id].ai) });
  let area = 'mossback';
  const after = (night = false) => {
    for (const g of party) {
      const into = evolutionTarget(g, { area, time: night ? 'night' : 'day' });
      if (into) evolve(g, into, SPECIES);
      if (policy !== 'wild') g.moves = bestMoves(g);
      healFull(g);
    }
  };
  for (const step of ROUTE) {
    const key = step.first ? 'first_wild' : step.id ?? (step.late ? `wild_to_${step.late}` : step.sea ? 'wild_sea' : step.snow ? 'wild_snow' : step.cliffs ? 'wild_clif' : step.streets ? 'wild_sunk' : step.depths ? 'wild_deep' : 'wild');
    if (step.cliffs) area = 'galehook';
    if (step.snow) area = 'palefrost';
    if (step.sea) area = 'lighthouse';
    const pool = step.sea || step.late ? seaPool : step.snow ? snowPool : step.cliffs ? cliffsPool : step.streets ? streetsPool : step.depths ? depthsPool : wildPool;
    const range: [number, number] = step.late ? [46, 55] : step.sea ? [37, 40] : step.snow ? [30, 34] : step.cliffs ? [26, 31] : step.streets ? [16, 20] : step.depths ? [11, 15] : [3, 8];
    const count = step.wild ?? 1;
    for (let i = 0; i < count; i++) {
      if (step.late && Math.max(...party.map((g) => g.level)) >= step.late) break;
      // Two bonds along the way, like most players.
      if (step.wild && !step.first && party.length < 3 && i === 0) party.push(createGlim(rng.pick(wildPool.filter((q) => !party.some((p) => p.species === q))), wildLevel([3, 7], party, rng), rng));
      if (step.depths && party.length < 4) party.push(createGlim(rng.pick(pool.filter((q) => !party.some((p) => p.species === q))), wildLevel(range, party, rng), rng));
      if (step.cliffs && party.length < 5) party.push(createGlim(rng.pick(pool.filter((q) => !party.some((p) => p.species === q))), wildLevel(range, party, rng), rng));
      if (step.snow && party.length < 6) party.push(createGlim(rng.pick(pool.filter((q) => !party.some((p) => p.species === q))), wildLevel(range, party, rng), rng));
      const lead = rng.int(0, party.length - 1);
      const order = step.wild ? [party[lead], ...party.filter((_, q) => q !== lead)] : [...party].sort((a, b) => b.level - a.level);
      const enemies = step.id ? [foeTeam(step.id), ...(step.with ? [foeTeam(step.with)] : [])] : [side('Wild', [createGlim(rng.pick(pool), wildLevel(range, party, rng), rng)], 'wild')];
      const double = !!step.with || !!step.ally || !!(step.id && TRAINERS[step.id].doublesSpecialist);
      const r = run({ kind: step.id ? 'trainer' : 'wild', format: double ? 'double' : 'single', player: side('You', order, policy), enemies, ally: step.ally ? foeTeam(step.ally) : undefined, lamps: step.id ? TRAINERS[step.id].lamps : undefined, difficulty, levelCap: levelCap({ difficulty, flags }), xpRate: step.late ? GROWN_XP : 1 });
      const s = (out[key] ??= { w: 0, n: 0, turns: 0, re: 0, lv: 0 });
      s.n++;
      if (r.win) s.w++;
      s.turns += r.turns;
      s.re += r.reactions;
      s.lv += Math.max(...party.map((g) => g.level));
      after(step.night);
    }
    if (step.id && CHAPTER_ENDS[step.id]) flags[CHAPTER_ENDS[step.id]] = true;
  }
  return party;
}

for (const [n, difficulty, policy, label] of [[2, 'normal', 'trainer', 'Normal, thoughtful player'], [3, 'normal', 'wild', 'Normal, random-ish player'], [4, 'story', 'wild', 'Story, random-ish player'], [5, 'hard', 'trainer', 'Hard, thoughtful player']] as const) {
  if (!playing(n)) continue;
  console.log(`\nJourney: ${label}   (win rate, turns, reactions per battle, top level on arrival)`);
  const all: Record<string, Stat> = {};
  const byStarter: string[] = [];
  let endLv = 0;
  for (const st of ['cindle', 'corkle', 'pressprig']) {
    const mine: Record<string, Stat> = {};
    for (let k = 0; k < 100; k++) endLv += Math.max(...journey(st, difficulty, policy, mine).map((g) => g.level));
    for (const [k, v] of Object.entries(mine)) {
      const a = (all[k] ??= { w: 0, n: 0, turns: 0, re: 0, lv: 0 });
      for (const f of ['w', 'n', 'turns', 're', 'lv'] as const) a[f] += v[f];
    }
    byStarter.push(`${st}: ${['tamsin_1', 'first_wild', 'pip', 'lyle', 'jory', 'twins', 'hush_a', 'dell', 'torv', 'vera', 'isolde', 'haul_crew', 'hush_c', 'tamsin_2', 'brannoc', 'clem', 'sedge', 'odo', 'perla', 'lamp_patrol', 'hush_d', 'ysolde', 'ansel', 'petra', 'rope_team', 'cosmo', 'nettie', 'hush_e', 'tamsin_3', 'kestra', 'henrik', 'firewood_crew', 'ivar', 'saga', 'astrid', 'hush_g', 'edda', 'sten', 'liv', 'lamp_walkers', 'olaug', 'frode', 'hush_i', 'hush_j', 'hush_k', 'rowan', 'orlo', 'tamsin_4'].map((k) => `${k} ${pct(mine[k].w, mine[k].n)}`).join('  ')}`);
  }
  for (const [k, v] of Object.entries(all)) console.log(`  ${k.padEnd(9)} ${pct(v.w, v.n)}  ${(v.turns / v.n).toFixed(1).padStart(5)}  ${(v.re / v.n).toFixed(1)}  L${(v.lv / v.n).toFixed(1)}${k.startsWith('wild_to') ? `  ${(v.n / 300).toFixed(0)} battles` : ''}`);
  console.log(`  ends at level ${(endLv / 300).toFixed(1)}`);
  for (const l of byStarter) console.log(`    ${l}`);
}

console.log(`\n${battles} battles, ${stuck} without a result after 100 turns, ${bugs.size ? [...bugs].map(([m, n]) => `${m} x${n}`).join('; ') : 'no engine errors'}`);
if (stuck > battles * 0.002 || bugs.size) process.exitCode = 1;
