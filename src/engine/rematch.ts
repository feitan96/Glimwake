import { REMATCH_LIST, type RematchData } from '../data/rematches';
import type { TrainerData } from '../data/schema';
import { TRAINERS } from '../data/trainers';
import { MAX_LEVEL } from './glim';
import { formAtLevel } from './progression';
import type { GameState } from './state';

/** A Warden's Glims are never further than this below the player's strongest. */
const WARDEN_GAP = 2;
/** This far above their first level, trainers swap old moves for the ones their Glims know by now. */
const OUTGROWN = 5;

type Team = readonly { level: number }[];

const clampLevel = (n: number): number => Math.max(1, Math.min(MAX_LEVEL, Math.round(n)));
const average = (team: Team): number => team.reduce((sum, g) => sum + g.level, 0) / Math.max(1, team.length);

/** Battles the player has won, or that the story has moved past. */
export function availableRematches(s: Pick<GameState, 'flags' | 'quests'>, list: RematchData[] = REMATCH_LIST): RematchData[] {
  return list.filter(({ trainer, passed, from }) => {
    if (from && !s.flags[from]) return false;
    if (s.flags[`beat_${trainer}`]) return true;
    if (!passed) return false;
    return 'flag' in passed ? !!s.flags[passed.flag] : (s.quests[passed.quest]?.stage ?? -1) >= passed.stage;
  });
}

export function isDouble(r: RematchData): boolean {
  return !!r.with || !!r.ally || !!TRAINERS[r.trainer].doublesSpecialist;
}

/** Trainers match the party's average level, Wardens its strongest Glim. Gaps within the team are kept. */
export function rematchLevels(t: Pick<TrainerData, 'team' | 'ai'>, party: Team): number[] {
  if (t.ai === 'warden') {
    const mine = Math.max(1, ...party.map((g) => g.level));
    const theirs = Math.max(...t.team.map((g) => g.level));
    return t.team.map((g) => clampLevel(mine - Math.min(WARDEN_GAP, theirs - g.level)));
  }
  const shift = average(party) - average(t.team);
  return t.team.map((g) => clampLevel(g.level + shift));
}

/** The same trainer with a team grown, or held back, to suit the player's party. */
export function rematchTrainer(t: TrainerData, party: Team): TrainerData {
  const levels = rematchLevels(t, party);
  const team = t.team.map((g, i) => ({
    // '$rival' finds its own form when the battle starts.
    species: g.species === '$rival' ? g.species : formAtLevel(g.species, levels[i]),
    level: levels[i],
    moves: t.ai === 'warden' || levels[i] < g.level + OUTGROWN ? g.moves : undefined,
  }));
  return { ...t, team };
}
