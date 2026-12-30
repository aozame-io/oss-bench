/**
 * Static build. Tools take turns inside a round, and the order turns too, so that a slow moment of
 * the machine does not always hit the same one. cold: no caches; warm: straight after, caches kept.
 */
import { rmSync } from 'node:fs';
import path from 'node:path';

import { du, timed, type Run } from '../../lib/proc';
import { stat } from '../../lib/stats';
import { projectDir } from '../project';
import type { Suite, Tool } from '../tools';

export const turn = <T>(xs: readonly T[], by: number): T[] => [
  ...xs.slice(by % xs.length),
  ...xs.slice(0, by % xs.length),
];

export function build(suite: Suite, rounds: number): Record<string, unknown> {
  const runs = new Map<string, { cold: Run[]; warm: Run[] }>(suite.tools.map((t) => [t.name, { cold: [], warm: [] }]));
  const once = (tool: Tool, cold: boolean): Run => {
    const root = projectDir(suite, tool);
    const drop = cold ? [tool.build.out, ...tool.caches] : [tool.build.out];
    drop.forEach((c) => rmSync(path.join(root, c), { recursive: true, force: true }));
    return timed(tool.build.cmd, root);
  };
  for (let round = 0; round <= rounds; round += 1) {
    for (const tool of turn(suite.tools, round)) {
      const cold = once(tool, true);
      const warm = once(tool, false);
      // Round 0 fills the file cache of the OS and is not counted.
      if (round === 0) continue;
      runs.get(tool.name)?.cold.push(cold);
      runs.get(tool.name)?.warm.push(warm);
    }
    console.log(`  build round ${String(round)}/${String(rounds)}`);
  }
  return Object.fromEntries(
    suite.tools.map((t) => {
      const { cold = [], warm = [] } = runs.get(t.name) ?? {};
      return [
        t.name,
        {
          cold_ms: stat(cold.map((r) => r.ms)),
          warm_ms: stat(warm.map((r) => r.ms)),
          cpu_ms: stat(cold.map((r) => r.cpuMs)),
          rss_mb: stat(cold.map((r) => r.rssMB)),
          output_bytes: du(path.join(projectDir(suite, t), t.build.out)),
        },
      ];
    }),
  );
}
