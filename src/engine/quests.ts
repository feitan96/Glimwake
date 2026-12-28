import { QUEST_LIST, type QuestData } from '../data/quests';
import type { GameState } from './state';

/** Quests that begin by themselves: the one before them is done, or the player has what it would have given. Old saves pick them up the same way. */
export function dueQuests(s: Pick<GameState, 'quests' | 'bag'>, list: QuestData[] = QUEST_LIST): string[] {
  return list.filter((q) => !s.quests[q.id] && ((q.after && s.quests[q.after]?.done) || (q.orWith && s.bag[q.orWith] > 0))).map((q) => q.id);
}

/** Open quests that move on when a Glim of this species is bonded, with their new stage. */
export function bondSteps(s: Pick<GameState, 'quests'>, species: string, list: QuestData[] = QUEST_LIST): Array<{ id: string; stage: number }> {
  return list.flatMap((q) => {
    const now = s.quests[q.id];
    if (!now || now.done || q.onBond?.species !== species || q.onBond.stage <= now.stage) return [];
    return [{ id: q.id, stage: q.onBond.stage }];
  });
}

/** The quest to show in the menu and on arrival: the pinned one while it is open, or else the first open one. */
export function currentQuest(s: Pick<GameState, 'quests' | 'pinned'>, list: QuestData[] = QUEST_LIST): { quest: QuestData; objective: string } | null {
  const open = list.filter((q) => s.quests[q.id] && !s.quests[q.id].done);
  const quest = open.find((q) => q.id === s.pinned) ?? open[0];
  return quest ? { quest, objective: quest.stages[s.quests[quest.id].stage] } : null;
}
