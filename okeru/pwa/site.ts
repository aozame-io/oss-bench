/** 同じ画面を、道具ごとに PWA にする。画面の部品はここで作る（毎回同じ中身） */
import { mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

const APP = join(import.meta.dir, 'app');
const MADE = join(APP, 'src/made');
export const OUT = join(import.meta.dir, 'out');
/** 毎回同じ、縮まない中身 */
function noise(length: number, from: number): Uint8Array<ArrayBuffer> {
  let seed = from;
  return new Uint8Array(length).map(() => {
    seed = (seed * 48_271) % 2_147_483_647;
    return seed & 255;
  });
}
const part = (at: number, more = ''): string =>
  [
    ...Array.from(
      { length: 80 },
      (_, line) =>
        `const value${String(line)} = 'part ${String(at)} ${String((at * 7919 + line * 104_729) % 1_000_003)}';`,
    ),
    `export default [${Array.from({ length: 80 }, (_, line) => `value${String(line)}`).join(', ')}].join('${more}');\n`,
  ].join('\n');

/** よくあるアプリの大きさ: 後から読む部品 60 個（約 4 KB ずつ）と、写真 12 枚（60 KB ずつ） */
export async function makeParts(): Promise<void> {
  await rm(OUT, { recursive: true, force: true });
  await rm(MADE, { recursive: true, force: true });
  await mkdir(MADE, { recursive: true });
  await Promise.all([
    ...Array.from({ length: 60 }, (_, at) =>
      Bun.write(join(MADE, `part${String(at)}.ts`), part(at)),
    ),
    ...Array.from({ length: 12 }, (_, at) =>
      Bun.write(join(MADE, `photo${String(at)}.jpg`), noise(60 * 1024, at + 1)),
    ),
  ]);
}
/** 部品 1 つの 1 行だけを変える */
export const change = (at: number): Promise<number> =>
  Bun.write(join(MADE, 'part7.ts'), part(7, String(at)));

export const distOf = (tool: string): string => join(OUT, tool);
export async function build(tool: string): Promise<number> {
  const env = { ...process.env, TOOL: tool, OUT_DIR: distOf(tool), NODE_ENV: 'production' };
  const start = performance.now();
  const did = await Bun.$`${process.execPath} --bun node_modules/vite/bin/vite.js build`
    .cwd(APP)
    .env(env)
    .nothrow()
    .quiet();
  if (did.exitCode !== 0)
    throw new Error(`${tool}\n${did.stdout.toString()}\n${did.stderr.toString()}`);
  return performance.now() - start;
}
export const filesIn = async (folder: string): Promise<string[]> => {
  const all = await readdir(folder, { recursive: true, withFileTypes: true });
  return all
    .filter((one) => one.isFile())
    .map((one) =>
      join(one.parentPath, one.name)
        .slice(folder.length + 1)
        .replaceAll('\\', '/'),
    );
};
/** 届く大きさ（gzip）。サービスワーカーと、画面のコードを分ける */
export async function weigh(tool: string): Promise<{ worker: number; page: number }> {
  const folder = distOf(tool);
  const scripts = (await filesIn(folder)).filter((name) => name.endsWith('.js'));
  const sizes = await Promise.all(
    scripts.map(async (name) => ({
      isWorker: !name.startsWith('assets/'),
      bytes: Bun.gzipSync(await Bun.file(join(folder, name)).bytes()).byteLength,
    })),
  );
  const sum = (isWorker: boolean): number =>
    sizes.filter((one) => one.isWorker === isWorker).reduce((all, one) => all + one.bytes, 0);
  return { worker: sum(true) / 1024, page: sum(false) / 1024 };
}
