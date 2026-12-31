// Typecheck, tests and the balance simulator, side by side.
// Usage: npm run check
import { runNode, TSX } from './runChild';

const SIMULATOR_PARTS = [1, 2, 3, 4, 5];
/** Nights of the Vigil that take about as long together as each other group. The last one is the Long Watch. */
const VIGIL_PARTS = ['1,2,3', '4', '5', '6'];
const JOBS: Array<{ name: string; args: string[]; report?: boolean }> = [
  { name: 'typecheck', args: ['node_modules/typescript/bin/tsc', '--noEmit'] },
  { name: 'tests', args: ['node_modules/vitest/vitest.mjs', 'run'] },
  ...SIMULATOR_PARTS.map((n) => ({ name: `simulate ${n}`, args: [TSX, 'scripts/simulate.ts', String(n)], report: true })),
  ...VIGIL_PARTS.map((n) => ({ name: `simulate vigil ${n}`, args: [TSX, 'scripts/simulateVigil.ts', '24', n], report: true })),
];

const results = await Promise.all(JOBS.map(async (job) => ({ ...job, ...(await runNode(job.args)) })));
// The win rates are for reading, not only for passing, so they are always shown.
for (const r of results) if (r.report || !r.ok) console.log(`\n=== ${r.name}\n${r.output.trim()}`);
console.log('');
for (const r of results) console.log(`${r.ok ? 'ok    ' : 'FAILED'} ${r.name} (${r.seconds}s)`);
if (results.some((r) => !r.ok)) process.exitCode = 1;
