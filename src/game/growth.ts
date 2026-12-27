// What follows when Glims gained XP or somebody new joins. Shared by battles and the Vigil.
import { SPECIES } from '../data/species';
import type { GlimInstance } from '../engine/glim';
import { levelCap } from '../engine/levelCap';
import { evolutionTarget, mayEvolve } from '../engine/progression';
import { isNight, receiveGlim } from '../engine/state';
import { evolveInto, learnMove } from './screens';
import { session } from './session';
import { ui } from './ui';

export async function learnAll(team: GlimInstance[], learns: Array<{ uid: string; move: string }>): Promise<void> {
  for (const { uid, move } of learns) {
    const g = team.find((q) => q.uid === uid);
    if (g) await learnMove(g, move);
  }
}

/** Offers an evolution to everyone who is ready. `keepForm` remembers who was stopped at the level cap. */
export async function evolveReady(team: GlimInstance[], levels: Map<string, number>, fought: string[], area: string, keepForm: Set<string>): Promise<void> {
  const s = session.state;
  for (const g of team) {
    const before = levels.get(g.uid);
    if (before === undefined || !mayEvolve(g, before, levelCap(s), fought.includes(g.uid))) continue;
    const grew = g.level > before;
    if (!grew && keepForm.has(g.uid)) continue;
    const into = evolutionTarget(g, { area, time: isNight(s.clock) ? 'night' : 'day' });
    if (into && !(await evolveInto(g, into)) && !grew) keepForm.add(g.uid);
  }
}

/** A new Glim joins: journal, nickname, and the team or the Vault. */
export async function welcome(g: GlimInstance): Promise<void> {
  const { name } = SPECIES[g.species];
  if (!session.state.journal.bonded.includes(g.species)) await ui.say(`${name} was added to your journal!`);
  if ((await ui.ask(`Give ${name} a nickname?`)) === 0) g.nickname = (await ui.textField(`${name}'s nickname`, '', 10, true)) ?? undefined;
  if (receiveGlim(session.state, g) === 'vault') await ui.say(`Your team is full, so ${g.nickname ?? name} went to Orlo's Vault. Use his desk in the Lamp House, or a lantern desk at an inn, to swap.`);
}
