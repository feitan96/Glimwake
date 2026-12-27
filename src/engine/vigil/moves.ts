// What each battle move means on a Vigil field. Everything is worked out from the move's own data, so new moves work by themselves.
import type { MoveData } from '../../data/schema';
import { MOVES } from '../../data/moves';
import { STATUSES } from '../../data/statuses';
import type { GlimInstance } from '../glim';
import { speciesOf } from '../glim';

/** Front Glims meet Dims and hold them up. Back Glims keep their distance. */
export type Stance = 'front' | 'back';

/** One battle turn, in seconds. */
export const TURN_SECONDS = 3;
/** How long an Echo stays on a Dim. */
export const ECHO_SECONDS = TURN_SECONDS;
export const CONTACT_RANGE = 1.15;
const FAR_RANGE = 5;
const SPREAD_RANGE = 4;
/** Moves that hit everyone go out in a ring around their user. */
export const RING_RANGE = 2.5;
export const AURA_RANGE = 2.2;

/** Tiles from which a move reaches its target. */
export function moveRange(mv: MoveData): number {
  if (mv.contact) return CONTACT_RANGE;
  if (mv.target === 'all') return RING_RANGE;
  return mv.target === 'enemies' ? SPREAD_RANGE : FAR_RANGE;
}

/** How far from its target an attack also hits others. */
export function splashRange(mv: MoveData): number {
  return mv.target === 'enemies' ? 1.4 : mv.target === 'all' ? RING_RANGE : 0;
}

/** Seconds before a move can be used again, for a Glim of ordinary Speed. Quick moves come back sooner. */
export function rechargeSeconds(mv: MoveData): number {
  const base = 0.8 + 0.7 * mv.cost;
  if (mv.category === 'status') return 4 + 2 * base;
  return mv.priority > 0 ? base * 0.75 : base;
}

const isAttack = (mv: MoveData): boolean => mv.category !== 'status';

/** Attacks a Glim can use in a stance. Support moves work in both. */
export function stanceAttacks(moves: string[], stance: Stance): MoveData[] {
  return moves.map((id) => MOVES[id]).filter((mv) => isAttack(mv) && !!mv.contact === (stance === 'front'));
}

/** The stances a Glim can take with the moves it has. A Glim without any attack can only support from the back. */
export function stancesOf(g: Pick<GlimInstance, 'moves'>): Stance[] {
  const out = (['front', 'back'] as const).filter((s) => stanceAttacks(g.moves, s).length > 0);
  return out.length ? out : ['back'];
}

/** The stance in which a Glim hits harder. */
export function bestStance(g: Pick<GlimInstance, 'moves' | 'species'>): Stance {
  const sp = speciesOf(g as GlimInstance);
  const worth = (s: Stance) => Math.max(0, ...stanceAttacks(g.moves, s).map((mv) =>
    mv.power * (mv.category === 'physical' ? sp.base.atk : sp.base.mag) * (sp.types.includes(mv.type) ? 1.25 : 1)));
  return stancesOf(g).sort((a, b) => worth(b) - worth(a))[0];
}

/** Extra reach from the top of a wall. */
export const WALL_RANGE = 1;

/** The longest reach among the attacks of a stance. */
export function attackReach(moves: string[], stance: Stance, onWall: boolean): number {
  return Math.max(0, ...stanceAttacks(moves, stance).map(moveRange)) + (onWall ? WALL_RANGE : 0);
}

/** How often a Glim acts compared with one of ordinary Speed. */
export function baseSpeed(g: Pick<GlimInstance, 'species'>): number {
  return (60 + (speciesOf(g as GlimInstance).base.spe * 2) / 3) / 100;
}

export const statusSeconds = (s: keyof typeof STATUSES): number => STATUSES[s].turns[1] * TURN_SECONDS;

/** Light it takes to place a Glim: stronger species cost more. */
export function glimCost(g: Pick<GlimInstance, 'species'>): number {
  const b = speciesOf(g as GlimInstance).base;
  return Math.round((b.hp + b.atk + b.def + b.mag + b.spi + b.spe) / 10);
}

/** How many Dims a Front Glim can hold up at once. */
export function blockCount(g: Pick<GlimInstance, 'species'>): number {
  return { 16: 1, 24: 2, 32: 3 }[speciesOf(g as GlimInstance).overworld.size];
}
