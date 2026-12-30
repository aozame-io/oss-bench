/**
 * @okeru/mobile と Capacitor を、Android で比べる: `mise run mobile`。
 *
 *     bun mobile/run.ts [--quick] [--runs 2] [--first 3] [--again 10] [--start 20] [--memory 10]
 *
 * Android の SDK と、起動したエミュレーター（か、つないだ端末）が要る。配る形のアプリを作り、代わる代わる測る。
 */
import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { machine } from '../shared/machine';
import { keep, type Metric } from '../shared/result';
import { rounds, type Samples } from '../shared/rounds';
import { facts, install, open } from './phone';
import { apkOf, makePages, OUT, type PageName, PAGES, type Tool, TOOLS } from './tools';

const OWN = import.meta.dir;
const METRICS: readonly Metric[] = [
  { key: 'bareApk', label: 'ほぼ空のアプリ、APK', unit: 'MB', digits: 2 },
  { key: 'pageApk', label: '画面が 8 MB のアプリ、APK', unit: 'MB', digits: 2 },
  { key: 'first', label: '最初に作る時間（取ってくる時間は除く）', unit: '秒', digits: 1 },
  { key: 'again', label: '画面を 1 行直して作り直す時間', unit: '秒', digits: 1 },
  { key: 'script', label: '開いて、画面のコードが動き出すまで', unit: 'ミリ秒', digits: 0 },
  { key: 'painted', label: '開いて、画面が描かれるまで', unit: 'ミリ秒', digits: 0 },
  { key: 'memory', label: '開いて 3 秒後のメモリー', unit: 'MB', digits: 0 },
];
const { values: given } = parseArgs({
  options: {
    quick: { type: 'boolean', default: false },
    runs: { type: 'string' },
    first: { type: 'string' },
    again: { type: 'string' },
    start: { type: 'string' },
    memory: { type: 'string' },
  },
});
const count = (told: string | undefined, usual: number): number =>
  told === undefined ? (given.quick ? 1 : usual) : Number(told);
const times = {
  runs: count(given.runs, 2),
  first: count(given.first, 3),
  again: count(given.again, 10),
  start: count(given.start, 20),
  memory: count(given.memory, 10),
};
const names = Object.keys(TOOLS);
const toolOf = (name: string): Tool => {
  const tool = TOOLS[name];
  if (tool === undefined) throw new Error(name);
  return tool;
};
const say = (text: string): void => {
  console.warn(`${new Date().toISOString().slice(11, 19)} ${text}`);
};
const versionOf = async (path: string): Promise<string> =>
  ((await Bun.file(join(OWN, 'apps', path, 'package.json')).json()) as { version: string }).version;
const gradleOf = async (name: string): Promise<string> =>
  /gradle-([\d.]+)-/u.exec(
    await Bun.file(join(toolOf(name).project, 'gradle/wrapper/gradle-wrapper.properties')).text(),
  )?.[1] ?? '';

let changes = 0;
async function change(): Promise<void> {
  changes += 1;
  const path = join(PAGES.page, 'index.html');
  const text = await Bun.file(path).text();
  await Bun.write(path, `${text.replace(/<!--\d+-->$/u, '')}<!--${String(changes)}-->`);
}
async function build(name: string, page: PageName): Promise<number> {
  const start = performance.now();
  await toolOf(name).build(page);
  return (performance.now() - start) / 1000;
}
const apk = async (name: string): Promise<number> =>
  (await stat(apkOf(toolOf(name)))).size / 1024 / 1024;

async function once(run: number): Promise<Samples> {
  say(`${String(run)}/${String(times.runs)} 回目: 作る`);
  const first = await rounds(names, times.first, 0, async (name) => {
    await toolOf(name).forget();
    return { first: await build(name, 'page') };
  });
  const bare = await rounds(names, 1, 0, async (name) => {
    await build(name, 'bare');
    return { bareApk: await apk(name) };
  });
  // 画面のフォルダーを替えた 1 回めは捨てる
  const again = await rounds(names, times.again, 1, async (name) => {
    await change();
    return { again: await build(name, 'page') };
  });
  const large = await rounds(names, 1, 0, async (name) => ({ pageApk: await apk(name) }));
  await rounds(names, 1, 0, async (name) => {
    await install(toolOf(name).id, apkOf(toolOf(name)));
    return {};
  });
  say(`${String(run)}/${String(times.runs)} 回目: 開く`);
  const start = await rounds(names, times.start, 1, (name) => open(toolOf(name).id, false));
  const memory = await rounds(names, times.memory, 1, (name) => open(toolOf(name).id, true));
  return { ...first, ...bare, ...again, ...large, ...start, ...memory };
}

await makePages();
const on = { ...(await machine()), ...(await facts()) };
say(JSON.stringify({ ...on, ...times }));
say('要るものを取ってくる');
await rounds(names, 1, 0, async (name) => ({ ready: await build(name, 'page') }));
const versions = {
  bun: Bun.version,
  java: (await Bun.$`java -version`.quiet()).stderr.toString().split('\n')[0] ?? '',
  '@okeru/mobile': await versionOf('okeru/node_modules/@okeru/mobile'),
  '@capacitor/android': await versionOf('capacitor/node_modules/@capacitor/android'),
  'gradle（okeru）': await gradleOf('okeru'),
  'gradle（Capacitor）': await gradleOf('capacitor'),
};
const runs = await Array.from({ length: times.runs }, (_, at) => at + 1).reduce<Promise<Samples[]>>(
  async (before, run) => [...(await before), await once(run)],
  Promise.resolve([]),
);
await keep(given.quick ? OUT : join(OWN, '../results/mobile'), {
  kind: '@okeru/mobile（Android）',
  at: new Date().toISOString(),
  machine: on,
  versions,
  settings: times,
  tools: Object.fromEntries(names.map((name) => [name, toolOf(name).label])),
  metrics: METRICS,
  runs,
});
