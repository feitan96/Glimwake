import type { MoveData, TypeId } from '../data/schema';
import { MOVES } from '../data/moves';
import type { Action, Battle, Combatant } from './battle';
import { speciesOf, calcStats } from './glim';
import { findReaction, typeMultiplier } from './typechart';

interface Option {
  action: Action;
  score: number;
}

function estimateDamage(b: Battle, c: Combatant, t: Combatant, mv: MoveData, multi: boolean, reactionMult: number): number {
  const { damage } = b.computeDamage(c, t, mv, { multi, roll: 0.95 });
  return damage * reactionMult;
}

/** Echo type that will be on the field when `c` acts, given partner plans. */
function projectedEcho(b: Battle, c: Combatant, planned: Map<string, Action>, mv: MoveData) {
  return b.previewReaction(c, mv.id, planned);
}

/** Score for leaving an Echo that this Glim can react to itself next turn. */
const SELF_SETUP = 14;
/** Score for leaving an Echo that a faster partner can react to next turn. */
const NEXT_TURN_SETUP = 14;
/** Score for drawing attacks away from a hurt partner that is about to react. */
const GUARD_REACTOR = 65;
const HURT = 0.8;
/** Score for a Warden to start a Gust Lane, high enough to open with it unless a knockout is on offer. */
const WARDEN_LANE = 75;

/** Echo thieves: scores for reacting to an Echo the foes left, for hitting whoever leaves them, and for singing over one. */
const STEAL_ECHO = 45;
const HUNT_SETTER = 18;
const OVERWRITE_ECHO = 130;

function reactsTo(c: Combatant, echo: TypeId): boolean {
  return c.glim.moves.some((m) => MOVES[m] && MOVES[m].category !== 'status' && !!findReaction(echo, MOVES[m].type));
}

const callsEcho = (a: Action | undefined): boolean => a?.kind === 'move' && MOVES[a.move].effects.some((ef) => ef.kind === 'echoCall');

/** Whether a partner that has already planned its move will set off an Echo reaction with it. */
function aboutToReact(b: Battle, ally: Combatant, planned: Map<string, Action>): boolean {
  const plan = planned.get(ally.id);
  return plan?.kind === 'move' && !!b.previewReaction(ally, plan.move, planned).reaction;
}

function scoreMove(b: Battle, c: Combatant, mv: MoveData, targetId: string | undefined, planned: Map<string, Action>, smart: boolean): number {
  const ally = b.allyOf(c);
  const foes = b.foesOf(c);
  const hpFrac = c.glim.hp / c.stats.hp;
  let score = 0;
  const thief = c.party.tactic === 'echoThief';
  const foesEcho = b.echo && b.echo.side !== c.side ? b.echo.type : null;

  if (mv.category !== 'status') {
    const { reaction, echoBefore } = smart ? projectedEcho(b, c, planned, mv) : { reaction: null, echoBefore: null };
    if (thief && reaction && foesEcho && echoBefore === foesEcho) score += STEAL_ECHO;
    const rMult = reaction?.powerMult ?? 1;
    let targets: Combatant[] = [];
    if (mv.target === 'enemy') {
      const t = targetId ? b.byId(targetId) : foes[0];
      if (t) targets = [t];
    } else if (mv.target === 'enemies') targets = foes;
    else if (mv.target === 'all') targets = b.all().filter((x) => x !== c && x.glim.hp > 0);
    const multi = targets.length > 1;
    for (const t of targets) {
      const dmg = estimateDamage(b, c, t, mv, multi, rMult) * (mv.accuracy ? mv.accuracy / 100 : 1);
      const frac = Math.min(1, dmg / Math.max(1, t.glim.hp));
      if (t.side === c.side) {
        // Hitting our own partner is costly.
        score -= frac * 140 + (dmg >= t.glim.hp ? 80 : 0);
      } else {
        score += frac * 100 + (dmg >= t.glim.hp ? 45 : 0);
        if (thief && b.lastSetter[t.side] === t.glim.uid) score += HUNT_SETTER;
        // Focus fire: partner already attacking this target.
        if (smart && ally) {
          const pa = planned.get(ally.id);
          if (pa && pa.kind === 'move' && pa.target === t.id && MOVES[pa.move]?.category !== 'status') score += 15;
        }
      }
    }
    if (reaction && smart) score += 25 + (reaction.status ? 10 : 0);
    // Smart users like to set up a partner's reaction (setter first, reactor second).
    if (smart && ally && ally.party.controller === 'ai' && !reaction && mv.type !== 'plain') {
      const allyFaster = b.effectiveSpeed(ally) > b.effectiveSpeed(c);
      if (!allyFaster && reactsTo(ally, mv.type)) score += 12;
      else if (allyFaster && c.party.ai === 'warden' && reactsTo(ally, mv.type)) score += NEXT_TURN_SETUP;
    }
    // Wardens fighting alone set up their own reaction for the next turn.
    if (c.party.ai === 'warden' && !ally && !reaction && mv.type !== 'plain' && reactsTo(c, mv.type)) score += SELF_SETUP;
  } else {
    const effects = mv.effects;
    const foe = targetId ? b.byId(targetId) : foes[0];
    for (const ef of effects) {
      switch (ef.kind) {
        case 'status': {
          if (foe && !b.statusOf(foe)) {
            const resist = ef.status === 'burn' && speciesOf(foe.glim).types.includes('ember');
            score += resist ? 0 : (ef.status === 'sleep' ? 50 : 40) * (mv.accuracy / 100);
          }
          break;
        }
        case 'stage': {
          const who = ef.who === 'target' ? foe : ef.who === 'ally' ? ally : c;
          if (!who) break;
          const cur = who.stages[ef.stat];
          if (ef.amount > 0) score += cur >= 2 ? 0 : (c.turnsOut < 2 && hpFrac > 0.6 ? 28 : 10) * (ef.who === 'allySide' ? 1.4 : 1);
          else score += cur <= -2 ? 0 : 16;
          break;
        }
        case 'heal': {
          for (const who of ef.who === 'self' ? [c] : mv.target === 'allySide' ? [c, ally] : [ally]) {
            const f = who && who.glim.hp > 0 ? who.glim.hp / who.stats.hp : 1;
            score += f < 0.5 ? 70 * (1 - f) : 0;
          }
          break;
        }
        case 'protect':
          score += !c.lastWasProtect && hpFrac < 0.35 ? 35 : 0;
          break;
        case 'shelter': {
          if (!ally) break;
          const foeSpread = foes.some((f) => f.glim.moves.some((m) => MOVES[m] && MOVES[m].target !== 'enemy' && MOVES[m].category !== 'status'));
          score += foeSpread ? 26 : 0;
          break;
        }
        case 'beckon':
          if (ally && ally.glim.hp / ally.stats.hp < 0.4 && hpFrac > 0.5) score += 45;
          else if (ally && c.party.ai === 'warden' && hpFrac > 0.4 && ally.glim.hp / ally.stats.hp < HURT && aboutToReact(b, ally, planned)) score += GUARD_REACTOR;
          break;
        case 'spur':
          if (ally && planned.get(ally.id)?.kind === 'move') score += 30;
          break;
        case 'gustLane':
          if (ally && b.gustLane[c.side] === 0) score += c.party.ai === 'warden' ? WARDEN_LANE : 34;
          break;
        case 'echoCall': {
          const t = speciesOf(c.glim).types[0];
          if (ally && t !== 'plain' && smart) {
            score += reactsTo(ally, t) ? 32 : 0;
            // Nothing is sung over that the partner is about to use, or that the foes cannot use either.
            if (thief && foesEcho && foesEcho !== t && !aboutToReact(b, ally, planned) && !callsEcho(planned.get(ally.id)) && foes.some((f) => reactsTo(f, foesEcho))) score += OVERWRITE_ECHO;
          }
          break;
        }
        default:
          break;
      }
    }
  }

  // Stamina economy: expensive moves cost a bit of score when running low.
  const remaining = c.stamina - b.moveCost(c, mv);
  if (remaining < 2) score -= 6;
  return score;
}

function moveOptions(b: Battle, c: Combatant, planned: Map<string, Action>, smart: boolean): Option[] {
  const opts: Option[] = [];
  for (const id of c.glim.moves) {
    const mv = MOVES[id];
    if (!mv || !b.canUseMove(c, id)) continue;
    if (mv.target === 'enemy') {
      for (const f of b.foesOf(c)) opts.push({ action: { kind: 'move', move: id, target: f.id }, score: scoreMove(b, c, mv, f.id, planned, smart) });
    } else if (mv.target === 'ally') {
      const a = b.allyOf(c);
      if (a) opts.push({ action: { kind: 'move', move: id, target: a.id }, score: scoreMove(b, c, mv, a.id, planned, smart) });
    } else {
      opts.push({ action: { kind: 'move', move: id }, score: scoreMove(b, c, mv, undefined, planned, smart) });
    }
  }
  return opts;
}

function bestSwap(b: Battle, c: Combatant, planned: Map<string, Action>): { index: number; gain: number } | null {
  // A bench Glim the partner has already called is taken.
  const ally = b.allyOf(c);
  const plan = ally && ally.party === c.party ? planned.get(ally.id) : undefined;
  const bench = b.benchFor(c.side, c.slot).filter((i) => !(plan?.kind === 'swap' && plan.partyIndex === i));
  if (!bench.length) return null;
  const foes = b.foesOf(c);
  const matchup = (types: readonly string[]) => {
    let s = 0;
    for (const f of foes) {
      const ft = speciesOf(f.glim).types;
      for (const t of ft) s -= typeMultiplier(t, types as never) - 1;
      for (const t of types) s += typeMultiplier(t as never, ft) - 1;
    }
    return s;
  };
  const current = matchup(speciesOf(c.glim).types);
  let best: { index: number; gain: number } | null = null;
  for (const i of bench) {
    const g = c.party.glims[i];
    const hp = g.hp / calcStats(g).hp;
    const gain = matchup(speciesOf(g).types) - current - (1 - hp);
    if (!best || gain > best.gain) best = { index: i, gain };
  }
  return best;
}

export function chooseAiAction(b: Battle, c: Combatant, planned: Map<string, Action>): Action {
  const level = c.party.ai;
  const smart = level !== 'wild';
  const opts = moveOptions(b, c, planned, smart);
  const rest: Option = { action: { kind: 'rest' }, score: c.stamina <= 2 ? 55 : c.stamina <= 4 ? 8 : -20 };
  if (opts.length === 0) return rest.action;

  if (level === 'wild') {
    if (b.rng.chance(0.6)) {
      const damaging = opts.filter((o) => o.action.kind === 'move' && MOVES[o.action.move].category !== 'status');
      const pool = b.rng.chance(0.7) && damaging.length ? damaging : opts;
      return b.rng.pick(pool).action;
    }
  }

  if (level === 'warden') {
    const sw = bestSwap(b, c, planned);
    // Leaving would throw away a wall that has just been built.
    const walled = c.stages.def + c.stages.spi >= 2;
    if (sw && sw.gain > (walled ? 2 : 0.9) && c.turnsOut > 0 && b.rng.chance(0.45)) return { kind: 'swap', partyIndex: sw.index };
  } else if (level === 'trainer') {
    const sw = bestSwap(b, c, planned);
    if (sw && sw.gain > 2 && c.turnsOut > 1 && b.rng.chance(0.2)) return { kind: 'swap', partyIndex: sw.index };
  }

  const all = [...opts, rest];
  const noise = level === 'warden' ? 0.05 : level === 'trainer' ? 0.15 : 0.35;
  let best = all[0];
  let bestScore = -Infinity;
  for (const o of all) {
    const s = o.score * (1 + (b.rng.next() * 2 - 1) * noise) + b.rng.next() * 2;
    if (s > bestScore) {
      bestScore = s;
      best = o;
    }
  }
  return best.action;
}
