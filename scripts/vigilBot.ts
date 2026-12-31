// Plays a Vigil without a screen. The careful player sets up one good spot; the careless one puts things anywhere near the way.
import { TRIAL_CROWD, TRIAL_TEAM } from '../src/data/vigil/trial';
import { VIGIL_NIGHTS } from '../src/data/vigil/nights';
import type { Difficulty } from '../src/engine/battle';
import { createGlim } from '../src/engine/glim';
import { Rng } from '../src/engine/rng';
import { stancesOf } from '../src/engine/vigil/moves';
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

function careful(v: Vigil): void {
  const way = v.route('east');
  const spot = way[Math.max(0, way.length - 8)];
  const back = way[Math.max(0, way.length - 5)];
  if (v.dims.length) v.lantern = { x: spot.x, y: spot.y };
  const onWay = new Set(way.map((p) => `${p.x},${p.y}`));
  const put = (kind: BuildId, x: number, y: number): boolean => {
    if (!v.night.builds.includes(kind)) return false;
    const at = near(x, y, 2).find(([a, b]) => !onWay.has(`${a},${b}`) && !v.buildBlock(kind, a, b));
    return !!at && v.build(kind, ...at);
  };
  const front = v.glims.filter((g) => g.stance === 'front').length;
  const slots = v.roster.map((r, i) => ({ r, i })).filter(({ r }) => r.unit === null && r.rest <= 0);
  const next = slots.find(({ r }) => (front < 2 ? r.stance === 'front' : r.stance === 'back')) ?? slots[0];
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
  const close = v.dims.filter((q) => Math.hypot(q.x - 6, q.y - 6.5) < 5);
  if (v.canStrike && (close.length >= 3 || close.some((q) => q.boss))) v.strikeAnvil();
}

function careless(v: Vigil, rng: Rng): void {
  const way = v.route('east');
  const p = rng.pick(v.gates.length > 1 ? v.route(rng.pick(v.gates)) : way);
  const at = rng.pick(near(p.x, p.y, 2));
  if (rng.chance(0.3)) v.build(rng.pick<BuildId>(['wall', 'wall', 'brazier', 'bellows']), ...at);
  else v.place(rng.int(0, v.roster.length - 1), ...at);
}

export function playVigil(names: Record<string, number>, night: string, skill: Skill, difficulty: Difficulty, seed: number, team: 'ready' | 'lent' = 'ready'): Vigil {
  const rng = new Rng(seed);
  // Somebody who comes with a starter and nothing else gets the rest lent.
  const glims = team === 'ready' ? [...trialGlims(rng), ...(maxBring(VIGIL_NIGHTS[night]) > MAX_BRING ? TRIAL_CROWD.map((t) => createGlim(t.species, t.level, rng)) : [])] : recruits({ party: trialGlims(rng).slice(0, 1), vault: [] }, rng).map((r) => r.glim);
  // One tough Glim up front and a second to help it, the rest behind.
  const v = startVigil(night, names, glims, { difficulty, seed, stances: skill === 'careless' ? glims.map((g) => rng.pick(stancesOf(g))) : undefined });
  const every = LOOKS[skill] * STEPS_PER_SECOND;
  for (let i = 0; !v.result; i++) {
    if (i % every === 0 && skill !== 'idle') skill === 'careful' ? careful(v) : careless(v, rng);
    v.step();
    if (v.time > LONGEST) v.endWatch();
  }
  return v;
}
