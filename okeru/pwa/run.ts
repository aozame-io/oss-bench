/**
 * @okeru/pwa と、vite-plugin-pwa・Serwist を比べる: `mise run pwa`。
 *
 *     bun pwa/run.ts [--quick] [--runs 2] [--build 10] [--visit 15]
 *
 * 同じ Vite のアプリをそれぞれで PWA にし、ビルド・届く大きさ・開く速さを代わる代わる測る。
 * それを最初から `runs` 回くり返し、同じ数字が出たかまで見る。ブラウザは playwright-core が決めた Chromium。
 */
import { rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { chromium } from 'playwright-core';

import { machine } from '../shared/machine';
import { keep, type Metric } from '../shared/result';
import { rounds, type Samples } from '../shared/rounds';
import { DELAY } from './serve';
import { build, change, distOf, makeParts, OUT, weigh } from './site';
import { visit } from './visit';

const OWN = import.meta.dir;
const METRICS: readonly Metric[] = [
  { key: 'worker', label: 'サービスワーカーの大きさ（gzip）', unit: 'KB', digits: 1 },
  { key: 'page', label: '画面に足されるコード（gzip）', unit: 'KB', digits: 1 },
  { key: 'build', label: 'アプリ全体のビルド', unit: 'ミリ秒', digits: 0 },
  { key: 'firstLoad', label: '最初に来て、画面が出るまで', unit: 'ミリ秒', digits: 0 },
  {
    key: 'ready',
    label: '最初に来て、つながらなくても使えるようになるまで',
    unit: 'ミリ秒',
    digits: 0,
  },
  { key: 'requests', label: '最初に来たときに、サーバーに届く数', unit: '回', digits: 0 },
  { key: 'sent', label: '最初に来たときに、届く大きさ', unit: 'KB', digits: 0 },
  { key: 'secondLoad', label: 'もう一度来て、画面が出るまで', unit: 'ミリ秒', digits: 0 },
  { key: 'offlineLoad', label: 'つながらないときに、画面が出るまで', unit: 'ミリ秒', digits: 0 },
  {
    key: 'updateReady',
    label: '新しい版が出たあとに来て、それが残るまで',
    unit: 'ミリ秒',
    digits: 0,
  },
  { key: 'updateRequests', label: '新しい版のときに、サーバーに届く数', unit: '回', digits: 0 },
  { key: 'updateSent', label: '新しい版のときに、届く大きさ', unit: 'KB', digits: 0 },
];
const TOOLS = {
  okeru: '@okeru/pwa',
  'vite-plugin-pwa': 'vite-plugin-pwa',
  serwist: 'Serwist',
  none: 'PWA にしない',
};
const names = Object.keys(TOOLS);

const { values: given } = parseArgs({
  options: {
    quick: { type: 'boolean', default: false },
    runs: { type: 'string' },
    build: { type: 'string' },
    visit: { type: 'string' },
  },
});
const count = (told: string | undefined, usual: number): number =>
  told === undefined ? (given.quick ? 1 : usual) : Number(told);
const times = {
  runs: count(given.runs, 2),
  build: count(given.build, 10),
  visit: count(given.visit, 15),
};
const say = (text: string): void => {
  console.warn(`${new Date().toISOString().slice(11, 19)} ${text}`);
};
const { dependencies } = (await Bun.file(join(OWN, 'app/package.json')).json()) as {
  dependencies: Record<string, string>;
};
// 手元に別の Chromium があるときだけ、場所を渡す。結果には本当の版が入る
const executablePath = process.env['CHROMIUM'];
const browser = await chromium.launch(executablePath === undefined ? {} : { executablePath });
const versions = { bun: Bun.version, chromium: browser.version(), ...dependencies };
say(JSON.stringify({ ...versions, ...times }));

await makeParts();
const nextOf = (tool: string): string => `${tool}-next`;
async function once(run: number): Promise<Samples> {
  say(`${String(run)}/${String(times.runs)} 回目: ビルド`);
  const built = await rounds(names, times.build, 1, async (tool, at) => {
    await change(at);
    return { build: await build(tool) };
  });
  // 次の版を先に作って、どけておく。そのあと、部品を 1 つだけ変えた今の版を作る
  await change(1000);
  await rounds(names, 1, 0, async (tool) => {
    await build(tool);
    await rm(distOf(nextOf(tool)), { recursive: true, force: true });
    await rename(distOf(tool), distOf(nextOf(tool)));
    return {};
  });
  await change(1001);
  await rounds(names, 1, 0, async (tool) => ({ build: await build(tool) }));
  const plain = await weigh('none');
  const sizes = await rounds(names, 1, 0, async (tool) => {
    const { worker, page } = await weigh(tool);
    return { worker, page: page - plain.page };
  });
  say(`${String(run)}/${String(times.runs)} 回目: 開く`);
  const visited = await rounds(names, times.visit, 1, (tool) => visit(browser, tool, nextOf(tool)));
  return { ...built, ...sizes, ...visited };
}
const runs = await Array.from({ length: times.runs }, (_, at) => at + 1).reduce<Promise<Samples[]>>(
  async (before, run) => [...(await before), await once(run)],
  Promise.resolve([]),
);
await browser.close();
const place = given.quick ? OUT : join(OWN, '../results/pwa');
const { webview: _, ...on } = await machine();
await keep(place, {
  kind: '@okeru/pwa',
  at: new Date().toISOString(),
  machine: on,
  versions,
  settings: { ...times, delay: `${String(DELAY)} ms` },
  tools: TOOLS,
  metrics: METRICS,
  runs,
});
