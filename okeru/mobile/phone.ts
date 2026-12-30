/** つながっているエミュレーターか端末で、アプリを開いて測る */
import { homedir } from 'node:os';
import { join } from 'node:path';

import type { Values } from '../shared/rounds';

const ADB = join(
  process.env['ANDROID_HOME'] ?? join(homedir(), 'Android/Sdk'),
  'platform-tools/adb',
);
const shell = (...command: string[]): Promise<string> =>
  Bun.$`${ADB} shell ${command.join(' ')}`.quiet().text();

export async function facts(): Promise<Record<string, string>> {
  const prop = async (name: string): Promise<string> => (await shell('getprop', name)).trim();
  const webview = await shell('dumpsys', 'webviewupdate');
  return {
    device: await prop('ro.product.model'),
    android: `${await prop('ro.build.version.release')} (${await prop('ro.build.id')})`,
    webview: /Current WebView package[^:]*: (.*)/u.exec(webview)?.[1] ?? '',
  };
}
/** 入れて、端末が後からする最適化を先に済ませる。途中で始まると、開く時間が変わる */
export async function install(id: string, apk: string): Promise<void> {
  await Bun.$`${ADB} install -r ${apk}`.quiet();
  await shell('cmd', 'package', 'compile', '-m', 'speed-profile', '-f', id);
}
/** 開くところから、画面のコードが動くまでと、描かれるまで（ミリ秒）。時計は端末のものだけを使う */
export async function open(id: string, weighs: boolean): Promise<Values> {
  const resolved = await shell('cmd', 'package', 'resolve-activity', '--brief', id);
  const activity = resolved.trim().split('\n').at(-1) ?? '';
  await shell('am', 'force-stop', id);
  await Bun.$`${ADB} logcat -c`.quiet();
  await Bun.sleep(1000);
  const started = Number(
    (await shell('date', '+%s%3N;', 'am', 'start', '-n', activity)).split('\n')[0],
  );
  const end = Date.now() + 60_000;
  let said: RegExpExecArray | null = null;
  // oxlint-disable-next-line no-restricted-syntax -- 画面が書くまで待つ
  while (said === null) {
    if (Date.now() > end) throw new Error(`${id} は何も書かない`);
    await Bun.sleep(200);
    said = /bench (\d{13}) (\d{13})/u.exec(await Bun.$`${ADB} logcat -d`.quiet().text());
  }
  if (!weighs) {
    await shell('am', 'force-stop', id);
    return { script: Number(said[1]) - started, painted: Number(said[2]) - started };
  }
  await Bun.sleep(3000);
  // 画面を描くプロセスは、アプリとは別の名前で動く
  const all = await shell('dumpsys', 'meminfo');
  const byProcess = all.slice(all.indexOf('Total PSS by process'), all.indexOf('Total PSS by OOM'));
  const own = [...byProcess.matchAll(/^\s*([\d,]+)K: (\S+)/gmu)].filter(
    ({ 2: name = '' }) => name.startsWith(id) || name.includes('sandboxed_process'),
  );
  await shell('am', 'force-stop', id);
  return {
    memory: own.reduce((sum, [, much = '']) => sum + Number(much.replaceAll(',', '')), 0) / 1024,
  };
}
