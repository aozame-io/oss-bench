/** 1 回だけ開いて、画面が書いてくる時刻と速さ、使っているメモリーを読む */
import { mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

import type { Values } from '../shared/rounds';
import { OUT } from './pages';

type Process = { id: number; parent: number; name: string };
async function processes(): Promise<Process[]> {
  if (process.platform === 'win32') {
    const text =
      await Bun.$`powershell -NoProfile -Command ${'Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,Name | ConvertTo-Json -Compress'}`.text();
    const all = JSON.parse(text) as { ProcessId: number; ParentProcessId: number; Name: string }[];
    return all.map((one) => ({ id: one.ProcessId, parent: one.ParentProcessId, name: one.Name }));
  }
  const text = await Bun.$`ps -Ao pid=,ppid=,comm=`.text();
  return text
    .trim()
    .split('\n')
    .map((line) => {
      const [, id, parent, name] = /^\s*(\d+)\s+(\d+)\s+(.*)$/u.exec(line) ?? [];
      return { id: Number(id), parent: Number(parent), name: name ?? '' };
    });
}
/** そのプログラムと、そこから出たもの全部。Mac の WebView は親が違うので、開く前には無かったものを数える */
function familyOf(root: number, all: Process[], before: ReadonlySet<number>): number[] {
  const under = (id: number): number[] => [
    id,
    ...all.filter(({ parent }) => parent === id).flatMap((one) => under(one.id)),
  ];
  const web =
    process.platform === 'darwin'
      ? all.filter(({ id, name }) => name.includes('com.apple.WebKit') && !before.has(id))
      : [];
  return [...new Set([...under(root), ...web.map(({ id }) => id)])];
}
/** 使っているメモリ（MB）。ほかと分け合う分は、Linux では人数で割り、Mac と Windows では入れない */
async function memoryOf(ids: number[]): Promise<number> {
  if (process.platform === 'linux') {
    const all = await Promise.all(
      ids.map(async (id) => {
        const text = await Bun.file(`/proc/${String(id)}/smaps_rollup`)
          .text()
          .catch(() => '');
        return Number(/^Pss:\s+(\d+)/mu.exec(text)?.[1] ?? 0) / 1024;
      }),
    );
    return all.reduce((sum, one) => sum + one, 0);
  }
  if (process.platform === 'darwin') {
    const all = await Promise.all(
      ids.map(async (id) => {
        const text = await Bun.$`sudo footprint ${id}`.nothrow().quiet().text();
        const [, much, unit] = /Footprint: ([\d.]+) (KB|MB|GB)/u.exec(text) ?? [];
        if (much === undefined) throw new Error(`footprint: ${text.slice(0, 300)}`);
        return Number(much) * ({ KB: 1 / 1024, GB: 1024 }[unit ?? ''] ?? 1);
      }),
    );
    return all.reduce((sum, one) => sum + one, 0);
  }
  const text =
    await Bun.$`powershell -NoProfile -Command ${'Get-CimInstance Win32_PerfRawData_PerfProc_Process | Select-Object IDProcess,WorkingSetPrivate | ConvertTo-Json -Compress'}`.text();
  const all = JSON.parse(text) as { IDProcess: number; WorkingSetPrivate: number }[];
  return (
    all
      .filter((one) => ids.includes(one.IDProcess))
      .reduce((sum, one) => sum + one.WorkingSetPrivate, 0) /
    1024 /
    1024
  );
}

/**
 * 画面が最後に書く結果。まだなら空。
 * 測っている間に同じファイルを開くと、読み書きの数字が乱れ、Windows では画面が書けなくなる。
 * 結果は小さい JSON なので、大きさだけを見て、測るためのファイル（1 KB と 64 MB）は開かない
 */
async function saidIn(path: string): Promise<string> {
  try {
    const { size } = await stat(path);
    if (size < 3 || size === 1024 || size > 64 * 1024) return '';
    return await Bun.file(path).text();
  } catch {
    return '';
  }
}

/** root では、Chromium は守りを切らないと開かない。CI と普通のパソコンでは切らない */
export const NO_SANDBOX = process.platform === 'linux' && process.getuid?.() === 0;

/**
 * start は開いてから最初の行が動くまでと、画面が 2 回描かれるまで（ミリ秒）。
 * memory は 3 秒後のメモリー（MB）と、プロセスの数。files は画面とファイルの読み書き（ミリ秒）
 */
export async function open(
  name: string,
  program: string,
  kind: 'start' | 'memory' | 'files',
): Promise<Values> {
  const folder = join(OUT, 'said');
  await mkdir(folder, { recursive: true });
  const path = join(folder, `${kind}-${name}.json`);
  await Bun.write(path, 'x');
  const before = new Set((kind === 'memory' ? await processes() : []).map(({ id }) => id));
  const flags = name === 'electron' && NO_SANDBOX ? ['--no-sandbox'] : [];
  const start = Date.now();
  const app = Bun.spawn([program, ...flags, path], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wrong = new Response(app.stderr).text();
  const end = start + 180_000;
  try {
    let text = '';
    // oxlint-disable-next-line no-restricted-syntax -- 書かれるまで待つ
    while (!text.startsWith('{"')) {
      if (app.exitCode !== null || app.signalCode !== null)
        throw new Error(
          `${name} closed (${String(app.exitCode ?? app.signalCode)}): ${await wrong}`,
        );
      if (Date.now() > end) throw new Error(`${name} wrote nothing: ${text.slice(0, 80)}`);
      await Bun.sleep(kind === 'files' ? 500 : 50);
      text = await saidIn(path);
    }
    const { error, script, painted, ...files } = JSON.parse(text) as Record<string, number> & {
      error?: string;
    };
    if (error !== undefined) throw new Error(`${name}: ${error}`);
    if (kind === 'files') return files;
    if (kind === 'start')
      return { script: (script ?? Number.NaN) - start, painted: (painted ?? Number.NaN) - start };
    await Bun.sleep(3000);
    const ids = familyOf(app.pid, await processes(), before);
    return { memory: await memoryOf(ids), processes: ids.length };
  } finally {
    app.kill();
    await app.exited;
    // 前のプロセスが片づくのを待つ
    await Bun.sleep(process.platform === 'win32' ? 1500 : 500);
  }
}
