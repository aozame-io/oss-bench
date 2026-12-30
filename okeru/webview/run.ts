/**
 * @okeru/webview と、Tauri・Electron を比べる: `mise run webview`。
 *
 *     bun webview/run.ts [--quick] [--tools okeru,tauri,…] [--runs 2] [--first 3] [--again 5] [--start 20] [--memory 10] [--files 5]
 *
 * 作る・大きさ・開く・メモリー・ファイルの読み書きを、どの道具も代わる代わる測る。
 * それを最初から `runs` 回くり返し、同じ数字が出たかまで見る。画面が無ければ `xvfb-run -a` を付ける。
 */
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { machine } from '../shared/machine';
import { keep, type Metric } from '../shared/result';
import { rounds, type Samples, type Values } from '../shared/rounds';
import { NO_SANDBOX, open } from './open';
import { bare, makePages, OUT, page, sizeOf } from './pages';
import { isBusy, TOOLS } from './tools';

const OWN = import.meta.dir;
const METRICS: readonly Metric[] = [
  { key: 'bareInstaller', label: 'ほぼ空のアプリ、インストーラー', unit: 'MB', digits: 2 },
  { key: 'bareInstalled', label: 'ほぼ空のアプリ、入れた後', unit: 'MB', digits: 2 },
  { key: 'pageInstaller', label: '画面が 8.8 MB のアプリ、インストーラー', unit: 'MB', digits: 2 },
  { key: 'pageInstalled', label: '画面が 8.8 MB のアプリ、入れた後', unit: 'MB', digits: 2 },
  { key: 'first', label: '最初に作る時間（取ってくる時間は除く）', unit: '秒', digits: 1 },
  { key: 'again', label: '画面を 1 行直して作り直す時間', unit: '秒', digits: 1 },
  { key: 'script', label: '開いて、画面のコードが動き出すまで', unit: 'ミリ秒', digits: 0 },
  { key: 'painted', label: '開いて、画面が描かれるまで', unit: 'ミリ秒', digits: 0 },
  { key: 'memory', label: '開いて 3 秒後のメモリー', unit: 'MB', digits: 0 },
  { key: 'processes', label: '動いているプロセス', unit: '個', digits: 0 },
  { key: 'small', label: '画面の 4 KB のファイル 200 個を読む', unit: 'ミリ秒', digits: 1 },
  { key: 'large', label: '画面の 8 MB のファイルを読む', unit: 'ミリ秒', digits: 1 },
  { key: 'ask', label: 'パソコンの 1 KB のファイルを読む', unit: 'ミリ秒', digits: 2 },
  { key: 'save', label: 'パソコンに 1 KB のファイルを書く', unit: 'ミリ秒', digits: 2 },
  { key: 'readMuch', label: 'パソコンの 64 MB のファイルを読む', unit: 'ミリ秒', digits: 0 },
  { key: 'writeMuch', label: 'パソコンに 64 MB のファイルを書く', unit: 'ミリ秒', digits: 0 },
];

const { values: given } = parseArgs({
  options: {
    quick: { type: 'boolean', default: false },
    tools: { type: 'string', default: 'okeru,tauri,tauri-cargo,tauri-plugins,electron' },
    runs: { type: 'string' },
    first: { type: 'string' },
    again: { type: 'string' },
    start: { type: 'string' },
    memory: { type: 'string' },
    files: { type: 'string' },
  },
});
const { quick } = given;
const count = (told: string | undefined, usual: number): number =>
  told === undefined ? (quick ? 1 : usual) : Number(told);
const times = {
  runs: count(given.runs, 2),
  first: count(given.first, 3),
  again: count(given.again, 5),
  start: count(given.start, 20),
  memory: count(given.memory, 10),
  files: count(given.files, 5),
};
const names = given.tools.split(',');
const toolOf = (name: string): (typeof TOOLS)[string] => {
  const tool = TOOLS[name];
  if (tool === undefined) throw new Error(`${name} はありません: ${Object.keys(TOOLS).join(' ')}`);
  return tool;
};
const tools = names.map(toolOf);

const versionOf = async (path: string): Promise<string> =>
  ((await Bun.file(join(OWN, 'apps', path, 'package.json')).json()) as { version: string }).version;
/** 書いてある版と違うもので測らない */
async function versions(): Promise<Record<string, string>> {
  const { packageManager } = (await Bun.file(join(OWN, '../package.json')).json()) as {
    packageManager: string;
  };
  if (packageManager !== `bun@${Bun.version}`)
    throw new Error(
      `Bun は ${packageManager} で流してください（mise install）。今は ${Bun.version}`,
    );
  const cargo = await Bun.file(join(OWN, 'apps/tauri/Cargo.lock')).text();
  return {
    bun: Bun.version,
    rust: (await Bun.$`rustc --version`.cwd(join(OWN, 'apps/tauri')).text()).trim(),
    '@okeru/webview': await versionOf('okeru/node_modules/@okeru/webview'),
    // 測ったときだけ、前の版も書く
    ...(names.includes('okeru-before')
      ? {
          '@okeru/webview（前の版）': await versionOf('okeru-before/node_modules/@okeru/webview'),
        }
      : {}),
    tauri: /name = "tauri"\nversion = "(.*)"/u.exec(cargo)?.[1] ?? '',
    '@tauri-apps/cli': await versionOf('tauri/node_modules/@tauri-apps/cli'),
    electron: await versionOf('electron/node_modules/electron'),
    'electron-builder': await versionOf('electron/node_modules/electron-builder'),
  };
}
const say = (text: string): void => {
  console.warn(`${new Date().toISOString().slice(11, 19)} ${text}`);
};
const MB = 1024 * 1024;

/** 画面を 1 行だけ変える。何も変えないと、Cargo は何もしない */
let changes = 0;
async function change(): Promise<void> {
  changes += 1;
  const path = join(page, 'index.html');
  const text = await Bun.file(path).text();
  await Bun.write(path, `${text.replace(/<!--.*-->$/u, '')}<!--${String(changes)}-->`);
}
async function build(name: string, from: string, left = 3): Promise<number> {
  const start = performance.now();
  try {
    await toolOf(name).build(from);
  } catch (error) {
    if (left === 0 || !isBusy(error)) throw error;
    say(`${name}: 混んでいたので作り直す`);
    return build(name, from, left - 1);
  }
  return (performance.now() - start) / 1000;
}
async function sizes(name: string, what: 'bare' | 'page'): Promise<Values> {
  const tool = toolOf(name);
  return {
    [`${what}Installer`]: (await sizeOf((await tool.made()).installer)) / MB,
    [`${what}Installed`]: (await tool.installed()) / MB,
  };
}
/** 途中で止まっても、そこまでの値が記録に残るように */
function sofar(samples: Samples): Samples {
  say(`  ${JSON.stringify(samples)}`);
  return samples;
}
async function once(run: number): Promise<Samples> {
  const step = (text: string): void => {
    say(`${String(run)}/${String(times.runs)} 回目: ${text}`);
  };
  step('最初に作る');
  const first = await rounds(names, times.first, 0, async (name) => {
    await toolOf(name).forget();
    const took = await build(name, page);
    say(`  ${name} ${took.toFixed(1)} 秒`);
    return { first: took };
  });
  step('ほぼ空のアプリの大きさ');
  const small = await rounds(names, 1, 0, async (name) => {
    await build(name, bare);
    return sizes(name, 'bare');
  });
  // 画面のフォルダーを替えた 1 回めは捨てる
  step('1 行直して作り直す');
  const again = await rounds(names, times.again, 1, async (name) => {
    await change();
    return { again: await build(name, page) };
  });
  const large = await rounds(names, 1, 0, (name) => sizes(name, 'page'));
  const programs = Object.fromEntries(
    await Promise.all(names.map(async (name) => [name, (await toolOf(name).made()).program])),
  ) as Record<string, string>;
  const opened = (kind: 'start' | 'memory' | 'files', many: number): Promise<Samples> => {
    step({ start: '開く', memory: 'メモリー', files: 'ファイルの読み書き' }[kind]);
    return rounds(names, many, 1, (name) => open(name, programs[name] ?? '', kind)).then(sofar);
  };
  sofar({ ...small, ...again, ...large });
  const start = await opened('start', times.start);
  const memory = await opened('memory', times.memory);
  const files = await opened('files', times.files);
  return { ...first, ...small, ...again, ...large, ...start, ...memory, ...files };
}

if (process.platform === 'linux' && process.env['DISPLAY'] === undefined)
  throw new Error('画面がありません。xvfb-run -a mise run webview で流してください');
const used = await versions();
const on = await machine();
say(JSON.stringify({ ...on, ...used, ...times }));
await makePages();
await Bun.$`${process.execPath} node_modules/@tauri-apps/cli/tauri.js icon ${join(OWN, 'page/icon.png')}`
  .cwd(join(OWN, 'apps/tauri'))
  .quiet();
await Bun.$`cargo fetch --locked`.cwd(join(OWN, 'apps/tauri')).quiet();
// NSIS や Electron の部品は、最初に包むときに取ってくる。測る前に 1 回ずつ作って、開くところまで済ませる
say('要るものを取ってきて、1 回ずつ開く');
await rounds(names, 1, 0, async (name) => {
  await build(name, page);
  // 開けないなら、何時間も測る前にここで分かる
  return open(name, (await toolOf(name).made()).program, 'start');
});

const runs = await Array.from({ length: times.runs }, (_, at) => at + 1).reduce<Promise<Samples[]>>(
  async (before, run) => [...(await before), await once(run)],
  Promise.resolve([]),
);
await keep(quick ? OUT : join(OWN, '../results/webview'), {
  kind: '@okeru/webview',
  at: new Date().toISOString(),
  machine: on,
  versions: used,
  settings: { ...times, chromiumSandbox: NO_SANDBOX ? 'off (root)' : 'on' },
  tools: Object.fromEntries(names.map((name, at) => [name, tools[at]?.label ?? name])),
  metrics: METRICS,
  runs,
});
