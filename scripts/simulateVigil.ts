// Win rates of every Vigil night. Usage: npm run simulate:vigil -- [nights per row]
import { readFileSync } from 'node:fs';
import { playVigil, type Skill } from './vigilBot';
import { NIGHT_LIST } from '../src/data/vigil/nights';
import type { Difficulty } from '../src/engine/battle';

const N = Number(process.argv[2] ?? 30);
const names = JSON.parse(readFileSync('public/assets/tiles/cindermouth.json', 'utf8')) as Record<string, number>;
const ROWS: Array<[Difficulty, Skill]> = [['normal', 'careful'], ['normal', 'careless'], ['story', 'careless'], ['hard', 'careful'], ['story', 'idle']];
const mean = (list: number[]): string => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);
for (const night of NIGHT_LIST) {
  console.log(`${night.name}, ${N} nights each`);
  for (const [difficulty, skill] of ROWS) {
    const all = Array.from({ length: N }, (_, i) => playVigil(names, night.id, skill, difficulty, 1000 + i));
    const won = all.filter((v) => v.result!.won);
    const stars = [1, 2, 3].map((s) => won.filter((v) => v.result!.stars === s).length).join('/');
    console.log(`  ${difficulty.padEnd(7)} ${skill.padEnd(9)} won ${((100 * won.length) / N).toFixed(0).padStart(3)}%  1/2/3 stars ${stars.padEnd(8)}  flames ${mean(all.map((v) => v.flames))}`
      + `  reactions ${mean(all.map((v) => v.stats.reactions))}  fainted ${mean(all.map((v) => v.stats.fainted))}`);
  }
}
