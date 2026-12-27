// Runs one command to the end and keeps what it prints, so several can run side by side.
import { spawn, type ChildProcess } from 'node:child_process';

export interface ChildResult { ok: boolean; output: string; seconds: number }

const running = new Set<ChildProcess>();
process.on('exit', () => running.forEach((c) => c.kill()));
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => process.exit(130));

/** Starts Node with these arguments. Never rejects: a command that cannot start counts as failed. */
export function runNode(args: string[], env: Record<string, string> = {}): Promise<ChildResult> {
  const start = Date.now();
  return new Promise((done) => {
    const child = spawn(process.execPath, args, { env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    running.add(child);
    let output = '';
    const finish = (ok: boolean): void => {
      running.delete(child);
      done({ ok, output, seconds: Math.round((Date.now() - start) / 100) / 10 });
    };
    child.stdout.on('data', (s) => (output += s));
    child.stderr.on('data', (s) => (output += s));
    child.on('error', (e) => {
      output += e.message;
      finish(false);
    });
    child.on('close', (code) => finish(code === 0));
  });
}

export const TSX = 'node_modules/tsx/dist/cli.mjs';
