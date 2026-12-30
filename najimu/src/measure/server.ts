/** Drawing on a server, in Bun. Each library has a process of its own in each round */
import { join } from 'node:path';

import { $ } from 'bun';

import { spreadOf, turned, type Spread } from './statistics';

type Run = { kinds: number; table: number; html: number };
/** Times in ms. `html` is the size of the page with 12 kinds, with the styles that are written into it */
export type Drawn = { kinds: Spread; table: Spread; html: number };

export async function measureServer(
  files: ReadonlyMap<string, string>,
  rounds: number,
): Promise<Record<string, Drawn>> {
  const all = [...files].map(([id, file]) => ({ id, file, runs: [] as Run[] }));
  const script = join(import.meta.dir, 'serverRun.ts');
  // oxlint-disable-next-line no-restricted-syntax -- one after the other
  for (const round of Array.from({ length: rounds }).keys()) {
    // oxlint-disable-next-line no-restricted-syntax -- one after the other
    for (const { file, runs } of turned(all, round)) {
      // oxlint-disable-next-line no-await-in-loop -- two at once would share the processor
      const said: unknown = await $`NODE_ENV=production bun ${script} ${file}`.quiet().json();
      runs.push(said as Run);
    }
  }
  return Object.fromEntries(
    all.map(({ id, runs }) => [
      id,
      {
        kinds: spreadOf(runs.map(({ kinds }) => kinds)),
        table: spreadOf(runs.map(({ table }) => table)),
        html: runs[0]?.html ?? Number.NaN,
      },
    ]),
  );
}
