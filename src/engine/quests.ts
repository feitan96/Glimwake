import { QUEST_LIST, type QuestData } from '../data/quests';
import type { GameState } from './state';

/** Open quests that move on when a Glim of this species is bonded, with their new stage. */
export function bondSteps(s: Pick<GameState, 'quests'>, species: string, list: QuestData[] = QUEST_LIST): Array<{ id: string; stage: number }> {
  return list.flatMap((q) => {
    const now = s.quests[q.id];
    if (!now || now.done || q.onBond?.species !== species || q.onBond.stage <= now.stage) return [];
    return [{ id: q.id, stage: q.onBond.stage }];
  });
}
