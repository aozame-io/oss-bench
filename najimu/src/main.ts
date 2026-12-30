/**
 * Measures everything and writes `results/`.
 *
 *   bun src/main.ts                      all of it
 *   bun src/main.ts --only najimu,mui    only these. Prints, and writes nothing
 *   bun src/main.ts --rounds 1           a quick look whether everything still runs. Prints, and writes nothing
 */
import { cpus } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { buildKinds, buildMany, buildServer, ROOT } from './measure/build';
import { openChrome } from './measure/chrome';
import { LIBRARIES } from './measure/libraries';
import { measureLoad } from './measure/load';
import { CARDS, dataScenes, measureMany, TABLE } from './measure/many';
import { measureServer } from './measure/server';
import { measureEsbuildCss, measureFrameworks, measureSizes } from './measure/sizes';
import { reportOf, type Results } from './report';

const ROUNDS = 10;
/** Enough for what takes seconds each time, or varies little */
const FEW = 3;
const { values } = parseArgs({
  options: { only: { type: 'string' }, rounds: { type: 'string' } },
});
const rounds = values.rounds === undefined ? ROUNDS : Number(values.rounds);
if (!Number.isInteger(rounds) || rounds < 1) throw new Error('--rounds is a number from 1');
const only = values.only?.split(',');
const chosen = LIBRARIES.filter(({ id }) => only?.includes(id) ?? true);
if (only !== undefined && chosen.length !== only.length)
  throw new Error(`--only takes ${LIBRARIES.map(({ id }) => id).join(', ')}`);
const ids = chosen.map(({ id }) => id);

async function versionOf(name: string): Promise<string> {
  const { version } = (await Bun.file(join(ROOT, 'node_modules', name, 'package.json')).json()) as {
    version: string;
  };
  return version;
}

const say = (what: string): void => console.error(`${new Date().toISOString()} ${what}`);

say('sizes');
const sizes = await measureSizes(ids);
const frameworks = ids.includes('najimu') ? await measureFrameworks() : {};
const esbuildCss = ids.includes('najimu') ? await measureEsbuildCss() : null;

say('build');
const foldersBy = async (make: (library: (typeof chosen)[number]) => Promise<string>) =>
  new Map(await Promise.all(chosen.map(async (one) => [one.id, await make(one)] as const)));
const kinds = await foldersBy(buildKinds);
const many = await foldersBy(buildMany);
const servers = await foldersBy(buildServer);

say('server');
const server = await measureServer(servers, Math.min(rounds, FEW));

const browser = await openChrome();
const chrome = browser.version();
const inMany = (id: string): string => many.get(id) ?? '';
const scenes = (scene: typeof CARDS) => ids.map((id) => ({ id, folder: inMany(id), scene }));
const data = (count: number) =>
  dataScenes(count)
    .filter(({ id }) => ids.includes(id))
    .map(({ id, scene }) => ({ id, folder: inMany(id), scene }));

say('load');
const load = await measureLoad(browser, kinds, rounds);
say('cards');
const cards = await measureMany(browser, scenes(CARDS), rounds);
say('table');
const table = await measureMany(browser, scenes(TABLE), rounds);
say('data 1,000');
const data1000 = await measureMany(browser, data(1000), rounds);
say('data 10,000');
const data10000 = await measureMany(browser, data(10_000), Math.min(rounds, FEW));
await browser.close();

const results: Results = {
  date: new Date().toISOString().slice(0, 10),
  rounds,
  machine: `${cpus()[0]?.model ?? 'unknown'} × ${String(cpus().length)}`,
  tools: {
    Chrome: chrome,
    Bun: Bun.version,
    Vite: await versionOf('vite'),
    React: await versionOf('react'),
  },
  libraries: await Promise.all(
    chosen.map(async ({ id, name, from }) => ({
      id,
      name,
      version: from === null ? '' : await versionOf(from),
    })),
  ),
  sizes,
  frameworks,
  esbuildCss,
  load,
  server,
  cards,
  table,
  data1000,
  data10000,
};
const report = reportOf(results);
console.log(report);
if (only === undefined && rounds >= ROUNDS) {
  await Bun.write(join(ROOT, 'results/latest.json'), `${JSON.stringify(results, null, 2)}\n`);
  await Bun.write(join(ROOT, 'results/README.md'), report);
}
