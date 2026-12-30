/**
 * Every story as a test in Chrome (play functions and accessibility checks): `soroe test` against
 * Vitest with Storybook's addon, the way each tool's guide sets it up. Cold caches, as on CI.
 */
import { rmSync } from 'node:fs';
import path from 'node:path';

import { chromePath } from '../../lib/browser';
import { timed, toolEnv } from '../../lib/proc';
import { stat } from '../../lib/stats';
import { projectDir } from '../project';
import type { Suite } from '../tools';
import { turn } from './build';

export function test(suite: Suite, rounds: number): Record<string, unknown> {
  const tools = suite.tools.filter((t) => t.test !== undefined);
  const env = toolEnv({ PW_CHROMIUM: chromePath(), BUN_CHROME_PATH: chromePath(), NO_COLOR: '1' });
  const got = new Map(tools.map((t) => [t.name, { ms: [] as number[], cpu: [] as number[], summary: '' }]));
  for (let round = 0; round <= rounds; round += 1) {
    for (const tool of turn(tools, round)) {
      const root = projectDir(suite, tool);
      tool.caches.forEach((c) => rmSync(path.join(root, c), { recursive: true, force: true }));
      const r = timed(tool.test ?? [], root, env);
      const g = got.get(tool.name)!;
      g.summary = r.out.split('\n').filter((l) => /passed|failed/iu.test(l)).slice(-3).join(' | ').trim();
      if (round === 0) continue;
      g.ms.push(r.ms);
      g.cpu.push(r.cpuMs);
    }
    console.log(`  test round ${String(round)}/${String(rounds)}`);
  }
  return Object.fromEntries([...got].map(([n, g]) => [n, { ms: stat(g.ms), cpu_ms: stat(g.cpu), summary: g.summary }]));
}
