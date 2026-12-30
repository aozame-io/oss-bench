/** Running the tools: wall time, CPU time and peak memory of a command, and killing a dev server. */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export type Run = { readonly ms: number; readonly cpuMs: number; readonly rssMB: number; readonly out: string };

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** The same environment for every tool: no telemetry, no browser opened, CI mode. */
export const toolEnv = (extra: Record<string, string> = {}): Record<string, string | undefined> => ({
  ...process.env,
  STORYBOOK_DISABLE_TELEMETRY: '1',
  DO_NOT_TRACK: '1',
  BROWSER: 'none',
  CI: '1',
  ...extra,
});

/**
 * Runs a command to its end and throws with its output when it fails. `cpuMs` counts all the
 * processes it started; `rssMB` is the peak of the largest single process.
 */
export function timed(cmd: readonly string[], cwd: string, env = toolEnv()): Run {
  const t0 = performance.now();
  const r = Bun.spawnSync([...cmd], { cwd, env, stdout: 'pipe', stderr: 'pipe' });
  const ms = performance.now() - t0;
  const out = `${r.stdout.toString()}\n${r.stderr.toString()}`;
  if (r.exitCode !== 0)
    throw new Error(`${cmd.join(' ')} failed in ${cwd} (exit ${String(r.exitCode)}):\n${out.slice(-4000)}`);
  return {
    ms,
    cpuMs: Number(r.resourceUsage.cpuTime.total) / 1000,
    rssMB: r.resourceUsage.maxRSS / 1024 / 1024,
    out,
  };
}

/** Ends a server and everything it started (it must have been spawned with `detached`). */
export function killGroup(proc: Bun.Subprocess): void {
  try {
    process.kill(-proc.pid, 'SIGKILL');
  } catch {
    proc.kill('SIGKILL');
  }
}

/** Bytes of the files under a folder (symlinks not followed). */
export function du(dir: string): number {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .reduce((sum, e) => sum + statSync(path.join(e.parentPath, e.name)).size, 0);
}

export const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;
export const writeJson = (file: string, value: unknown): void =>
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
