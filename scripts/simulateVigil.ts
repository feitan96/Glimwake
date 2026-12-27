// Win rates of the trial night. Usage: npm run simulate:vigil -- [nights per row]
import { readFileSync } from 'node:fs';
import { playVigil, type Skill } from './vigilBot';
import type { Difficulty } from '../src/engine/battle';

const N = Number(process.argv[2] ?? 40);
const names = JSON.parse(readFileSync('public/assets/tiles/cindermouth.json', 'utf8')) as Record<string, number>;
const ROWS: Array<[Difficulty, Skill]> = [['normal', 'careful'], ['normal', 'careless'], ['story', 'careless'], ['hard', 'careful'], ['story', 'idle']];
console.log(`Trial night, ${N} nights each`);
for (const [difficulty, skill] of ROWS) {
  let won = 0, flames = 0, reactions = 0, fainted = 0, time = 0;
  for (let i = 0; i < N; i++) {
    const v = playVigil(names, skill, difficulty, 1000 + i);
    if (v.result!.won) won++;
    flames += v.flames;
    reactions += v.stats.reactions;
    fainted += v.stats.fainted;
    time += v.time;
  }
  const mean = (n: number) => (n / N).toFixed(1);
  console.log(`  ${difficulty.padEnd(7)} ${skill.padEnd(9)} won ${((100 * won) / N).toFixed(0)}%  flames ${mean(flames)}  reactions ${mean(reactions)}  fainted ${mean(fainted)}  seconds ${mean(time)}`);
}
