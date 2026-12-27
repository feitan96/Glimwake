// Runs playtest parts side by side on a server of its own, then lists what passed.
// Usage: npm run playtest:all -- [--fast] [--jobs 3] [parts, such as 28-33,40]
// --fast runs the game's clock at 3x. A part that fails there is tried again at normal speed.
// Screenshots and logs go to playtest-shots/all/.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { freemem } from 'node:os';
import { createServer } from 'vite';
import { PART_COUNT } from './driver';
import { runNode, TSX } from './runChild';

const OUT = 'playtest-shots/all';
const FAST_SPEED = 3;
const MAX_JOBS = 4;
const GB = 1024 ** 3;
/** Rough need of one browser, and what is left alone for everything else on the computer. */
const BROWSER_GB = 0.6;
const SPARE_GB = 1;
/** Parts that hand their save to the next one, so they run in order in one folder. */
const CHAIN = [1, 2, 3];

interface Outcome { part: number; result: string; ok: boolean; seconds: number }

function usage(message: string): never {
  console.log(`${message}\nUsage: npm run playtest:all -- [--fast] [--jobs 1 to ${MAX_JOBS}] [parts from 1 to ${PART_COUNT}, such as 28-33,40]`);
  process.exit(1);
}

function parseParts(text: string): number[] {
  return text.split(',').flatMap((piece) => {
    const m = /^(\d+)(?:-(\d+))?$/.exec(piece);
    const from = Number(m?.[1]);
    const to = Number(m?.[2] ?? from);
    if (!m || from < 1 || to > PART_COUNT || from > to) usage(`Not a part: ${piece}`);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  });
}

let fast = false;
let jobs = Math.max(1, Math.min(MAX_JOBS, Math.floor((freemem() / GB - SPARE_GB) / BROWSER_GB)));
const wanted = new Set<number>();
const args = process.argv.slice(2);
while (args.length) {
  const a = args.shift()!;
  if (a === '--fast') fast = true;
  else if (a === '--jobs') {
    jobs = Number(args.shift());
    if (!Number.isInteger(jobs) || jobs < 1 || jobs > MAX_JOBS) usage('--jobs needs a whole number.');
  } else parseParts(a).forEach((p) => wanted.add(p));
}
if (!wanted.size) for (let p = 1; p <= PART_COUNT; p++) wanted.add(p);

const chained = CHAIN.filter((p) => CHAIN.some((q) => q >= p && wanted.has(q)));
const queue: number[][] = [...(chained.length ? [chained] : []), ...[...wanted].filter((p) => !CHAIN.includes(p)).sort((a, b) => a - b).map((p) => [p])];

// No hot reload: a page must not refresh in the middle of a part.
const server = await createServer({ server: { port: 5199, hmr: false }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls!.local[0];
const start = Date.now();
const outcomes: Outcome[] = [];

async function play(part: number, dir: string, speed: number): Promise<{ ok: boolean; seconds: number }> {
  const r = await runNode([TSX, 'scripts/playtest.ts', dir, String(part)], { GLIMWAKE_URL: url, GLIMWAKE_SPEED: String(speed) });
  writeFileSync(`${dir}/part${part}-${speed}x.log`, r.output);
  return r;
}

async function runGroup(parts: number[]): Promise<void> {
  const dir = `${OUT}/${parts.length > 1 ? 'parts' : 'part'}-${parts.join('-')}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let blocked = false;
  for (const part of parts) {
    let o: Outcome = { part, result: 'not run: the part before it failed', ok: false, seconds: 0 };
    if (!blocked) {
      let r = await play(part, dir, fast ? FAST_SPEED : 1);
      o = { part, result: r.ok ? 'ok' : `FAILED, see ${dir}`, ok: r.ok, seconds: r.seconds };
      if (!r.ok && fast) {
        r = await play(part, dir, 1);
        o = { part, result: r.ok ? 'ok at normal speed only' : `FAILED at both speeds, see ${dir}`, ok: r.ok, seconds: o.seconds + r.seconds };
      }
    }
    blocked = !o.ok;
    outcomes.push(o);
    console.log(`part ${part}: ${o.result} (${o.seconds.toFixed(0)}s)`);
  }
}

console.log(`${queue.flat().length} parts, ${jobs} at a time, ${fast ? `${FAST_SPEED}x` : 'normal'} speed`);
await Promise.all(Array.from({ length: jobs }, async () => {
  for (let parts = queue.shift(); parts; parts = queue.shift()) await runGroup(parts);
}));
await server.close();

const failed = outcomes.filter((o) => !o.ok).map((o) => o.part).sort((a, b) => a - b);
const minutes = ((Date.now() - start) / 60000).toFixed(1);
console.log(`\n${outcomes.length - failed.length} of ${outcomes.length} parts passed in ${minutes} minutes`);
if (failed.length) console.log(`Failed: ${failed.join(', ')}`);
process.exit(failed.length ? 1 : 0);
