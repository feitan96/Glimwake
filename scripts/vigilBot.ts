// Plays a Vigil without a screen. The careful player sets up one good spot; the careless one puts things anywhere near the way.
import type { Boons } from '../src/data/vigil/upgrades';
import { TRIAL_CROWD, TRIAL_TEAM } from '../src/data/vigil/trial';
import { VIGIL_NIGHTS } from '../src/data/vigil/nights';
import type { Difficulty } from '../src/engine/battle';
import { SPECIES } from '../src/data/species';
import { createGlim, speciesOf } from '../src/engine/glim';
import { Rng } from '../src/engine/rng';
import { stancesOf, type Stance } from '../src/engine/vigil/moves';
import { startVigil } from '../src/engine/vigil/setup';
import type { Vigil } from '../src/engine/vigil/vigil';
import { STEPS_PER_SECOND } from '../src/engine/vigil/vigil';
import type { BuildId } from '../src/data/vigil/schema';
import { MAX_BRING, maxBring, recruits } from '../src/engine/vigil/progress';

export type Skill = 'careful' | 'careless' | 'idle';
/** People look at the field about this often, in seconds. */
const LOOKS = { careful: 1.5, careless: 5, idle: Infinity };

export function trialGlims(rng: Rng) {
  return TRIAL_TEAM.map((t) => createGlim(t.species, t.level, rng, { moves: t.moves }));
}

/** Nobody holds the Long Watch longer than this, in seconds. */
const LONGEST = 3600;

/** Tiles around a spot, nearest first. */
function near(x: number, y: number, r: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) out.push([x + dx, y + dy]);
  return out.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
}

/** Where to stand on the way from a gate: the front meets Dims a little before the fire. */
function spotsOn(v: Vigil, gate: string) {
  const way = v.route(gate);
  return { gate, way, spot: way[Math.max(0, way.length - 8)], back: way[Math.max(0, way.length - 5)] };
}

/** The lantern follows a Dim that would hide again, or else waits on the way of the group that came last or comes next. */
function shine(v: Vigil, roads: Array<ReturnType<typeof spotsOn>>): void {
  const sly = v.dims.filter((q) => !q.hidden && speciesOf(q.glim).overworld.behavior === 'hidden').sort((a, b) => fromFire(a) - fromFire(b))[0];
  if (sly) v.lantern = { x: Math.round(sly.x), y: Math.round(sly.y) };
  else if (v.dims.length) {
    const sneaks = v.night.waves.filter((w) => w.at <= v.time && SPECIES[w.species].overworld.behavior === 'hidden').at(-1);
    v.lantern = { ...(roads.find((r) => r.gate === sneaks?.gate) ?? roads[0]).spot };
  }
}

const fromFire = (q: { x: number; y: number }): number => Math.hypot(q.x - 6, q.y - 6.5);

function careful(v: Vigil, rng: Rng): void {
  const roads = v.gates.map((g) => spotsOn(v, g));
  shine(v, roads);
  // Every road gets its share of Glims, first the one with the fewest.
  const guards = (r: { gate: string }) => v.glims.filter((g) => roads.reduce((a, b) => (Math.hypot(b.spot.x - g.post.x, b.spot.y - g.post.y) < Math.hypot(a.spot.x - g.post.x, a.spot.y - g.post.y) ? b : a)).gate === r.gate);
  const road = roads.reduce((a, b) => (guards(b).length < guards(a).length ? b : a));
  const { spot, back } = road;
  const onWay = new Set(roads.flatMap((r) => r.way).map((p) => `${p.x},${p.y}`));
  const put = (kind: BuildId, x: number, y: number): boolean => {
    if (!v.night.builds.includes(kind)) return false;
    const at = near(x, y, 2).find(([a, b]) => !onWay.has(`${a},${b}`) && !v.buildBlock(kind, a, b));
    return !!at && v.build(kind, ...at);
  };
  const here = guards(road);
  const front = here.filter((g) => g.stance === 'front').length;
  // One to hold them up, two to hit them, then a second one up front.
  const wanted: Stance = front === 0 || (front === 1 && here.length >= 3) ? 'front' : 'back';
  const slots = v.roster.map((r, i) => ({ r, i })).filter(({ r }) => r.unit === null && r.rest <= 0);
  const fitting = slots.filter(({ r }) => r.stance === wanted);
  // People differ in whom they send first, so no night is won or lost by one lucky order.
  const next = fitting.length ? rng.pick(fitting) : slots[0];
  if (next && v.slotsLeft > 0) {
    const p = next.r.stance === 'front' ? spot : back;
    const at = near(p.x, p.y, 3).find(([x, y]) => !v.placeBlock(next.i, x, y));
    if (at) v.place(next.i, ...at);
  }
  const has = (k: BuildId) => v.builds.filter((b) => b.kind === k).length;
  const later = (['hearth', 'bellows', 'brazier'] as const).filter((k) => v.night.builds.includes(k)).sort((a, b) => has(a) - has(b))[0];
  if (v.glims.length >= 3 && !has('brazier') && put('brazier', spot.x, spot.y)) return;
  if (v.glims.length >= 4 && !has('bellows') && put('bellows', spot.x, spot.y)) return;
  if (v.glims.length >= v.night.slots && v.light > 110 && later) put(later, spot.x, spot.y);
  // The blows are for when it gets close: three Dims, or the giant, almost at the fire.
  const close = v.dims.filter((q) => fromFire(q) < 5);
  if (v.canStrike && (close.length >= 3 || close.some((q) => q.boss))) v.strikeAnvil();
}

function careless(v: Vigil, rng: Rng): void {
  const way = v.route('east');
  const p = rng.pick(v.gates.length > 1 ? v.route(rng.pick(v.gates)) : way);
  const at = rng.pick(near(p.x, p.y, 2));
  if (rng.chance(0.3)) v.build(rng.pick<BuildId>(['wall', 'wall', 'brazier', 'bellows']), ...at);
  else v.place(rng.int(0, v.roster.length - 1), ...at);
}

export function playVigil(names: Record<string, number>, night: string, skill: Skill, difficulty: Difficulty, seed: number, team: 'ready' | 'lent' = 'ready', boons?: Boons): Vigil {
  const rng = new Rng(seed);
  // Somebody who comes with a starter and nothing else gets the rest lent.
  const glims = team === 'ready' ? [...trialGlims(rng), ...(maxBring(VIGIL_NIGHTS[night]) > MAX_BRING ? TRIAL_CROWD.map((t) => createGlim(t.species, t.level, rng)) : [])] : recruits({ party: trialGlims(rng).slice(0, 1), vault: [] }, rng).map((r) => r.glim);
  // One tough Glim up front and a second to help it, the rest behind.
  const v = startVigil(night, names, glims, { difficulty, seed, boons, stances: skill === 'careless' ? glims.map((g) => rng.pick(stancesOf(g))) : undefined });
  let look = 0;
  while (!v.result) {
    if (v.time >= look) {
      if (skill === 'careful') careful(v, rng);
      else if (skill === 'careless') careless(v, rng);
      look += LOOKS[skill] * (0.6 + 0.8 * rng.next());
    }
    v.step();
    if (v.time > LONGEST) v.endWatch();
  }
  return v;
}
