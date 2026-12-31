// Win rates of every Vigil night. Usage: npm run simulate:vigil -- [nights per row] [which ones, such as 1,2,6]
import { readFileSync } from 'node:fs';
import { playVigil, type Skill } from './vigilBot';
import { NIGHT_LIST } from '../src/data/vigil/nights';
import type { Difficulty } from '../src/engine/battle';

const N = Number(process.argv[2] ?? 24);
const wanted = process.argv[3]?.split(',').map(Number);
const names = JSON.parse(readFileSync('public/assets/tiles/cindermouth.json', 'utf8')) as Record<string, number>;
const ROWS: Array<[Difficulty, Skill, 'ready' | 'lent']> = [
  ['normal', 'careful', 'ready'], ['normal', 'careful', 'lent'], ['normal', 'careless', 'ready'], ['story', 'careless', 'ready'], ['story', 'careless', 'lent'],
  ['hard', 'careful', 'ready'], ['story', 'idle', 'ready'],
];
const mean = (list: number[]): string => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);
for (const night of NIGHT_LIST.filter((_, i) => !wanted || wanted.includes(i + 1))) {
  console.log(`${night.name}, ${N} nights each`);
  for (const [difficulty, skill, team] of ROWS) {
    const all = Array.from({ length: N }, (_, i) => playVigil(names, night.id, skill, difficulty, 1000 + i, team));
    if (night.endless) {
      const by = all.map((v) => v.score).sort((a, b) => a - b);
      console.log(`  ${difficulty.padEnd(7)} ${skill.padEnd(9)} ${team.padEnd(5)} team  score ${by[0]} to ${by[N - 1]}, middle ${by[Math.floor(N / 2)]}  minutes ${mean(all.map((v) => v.time / 60))}  giants ${mean(all.map((v) => v.stats.giants))}`);
      continue;
    }
    const won = all.filter((v) => v.result!.won);
    const stars = [1, 2, 3].map((s) => won.filter((v) => v.result!.stars === s).length).join('/');
    console.log(`  ${difficulty.padEnd(7)} ${skill.padEnd(9)} ${team.padEnd(5)} team  won ${((100 * won.length) / N).toFixed(0).padStart(3)}%  1/2/3 stars ${stars.padEnd(8)}  flames ${mean(all.map((v) => v.flames))}`
      + `  reactions ${mean(all.map((v) => v.stats.reactions))}  fainted ${mean(all.map((v) => v.stats.fainted))}`);
  }
}
