/** 比べる道具。どれも、同じ画面のフォルダーから、配るためのインストーラーまでを作る */
import { rm } from 'node:fs/promises';
import { basename, join } from 'node:path';

import { OUT, sizeOf } from './pages';

type Env = Record<string, string>;
export type Made = {
  /** 開くプログラム */
  readonly program: string;
  readonly installer: string;
};
export type Tool = {
  readonly label: string;
  /** `from` の画面からインストーラーを作る。計るのはこの間だけ */
  readonly build: (from: string) => Promise<void>;
  /** 前に作ったものを全部忘れる。取ってきた物は残す */
  readonly forget: () => Promise<void>;
  readonly made: () => Promise<Made>;
  /** できたインストーラーで入れた後の大きさ */
  readonly installed: () => Promise<number>;
};
const APPS = join(import.meta.dir, 'apps');
const PLATFORM = process.platform as 'darwin' | 'linux' | 'win32';
const ENDING = PLATFORM === 'win32' ? '.exe' : '';

/** Mac の hdiutil は、混んでいると「Resource busy」で落ちる。道具のせいではないので、そのときは測り直す */
export const isBusy = (error: unknown): boolean => /hdiutil|Resource busy/u.test(String(error));
async function run(cwd: string, env: Env, command: string[]): Promise<string> {
  const did = await Bun.$`${command}`
    .cwd(cwd)
    .env({ ...process.env, ...env })
    .nothrow()
    .quiet();
  if (did.exitCode !== 0)
    throw new Error(`${command.join(' ')}\n${did.stdout.toString()}\n${did.stderr.toString()}`);
  return did.stdout.toString();
}
const remove = async (...paths: string[]): Promise<void> => {
  await Promise.all(paths.map((path) => rm(path, { recursive: true, force: true })));
};
async function installerIn(folder: string, pattern: string): Promise<string> {
  const [found, more] = await Array.fromAsync(
    new Bun.Glob(pattern).scan({ cwd: folder, absolute: true }),
  );
  if (found === undefined || more !== undefined) throw new Error(`${folder}: ${pattern}`);
  return found;
}
/** Linux は包みを開き、Windows は本当に入れ、Mac は .dmg の中と同じ .app を数える */
async function placed(
  name: string,
  installer: string,
  mac: string,
  windows: string,
): Promise<number> {
  if (PLATFORM === 'darwin') return sizeOf(mac);
  if (PLATFORM === 'linux') {
    const to = join(OUT, `${name}-placed`);
    await remove(to);
    await Bun.$`dpkg-deb -x ${installer} ${to}`.quiet();
    return sizeOf(to);
  }
  const to = join(process.env['LOCALAPPDATA'] ?? '', windows);
  // 前の画面のファイルを残さない
  await remove(to);
  await Bun.$`${installer} /S`.quiet();
  return sizeOf(to);
}

/** `name` は apps の中のフォルダー。`more` は、その版にだけ要る指定 */
function okeru(name: string, label: string, more: string[] = []): Tool {
  const app = join(OUT, name);
  const installers = join(OUT, `${name}-installer`);
  const cwd = join(APPS, name);
  const id = `io.example.bench${name.replace('-', '')}`;
  const cli = [process.execPath, join(cwd, 'node_modules/@okeru/webview/dist/cli.js')];
  /** できたアプリ。Mac では .app、ほかではプログラム */
  let packed = '';
  const made = async (): Promise<Made> => {
    const { programIn } = (await import(
      join(cwd, 'node_modules/@okeru/webview/dist/index.js')
    )) as {
      programIn: (path: string) => string;
    };
    return {
      program: programIn(packed),
      installer: await installerIn(installers, '**/*.{deb,dmg,exe}'),
    };
  };
  return {
    label,
    build: async (from) => {
      const args = ['--id', id, '--app-version', '1.0.0', '--out', app, ...more];
      const said = await run(cwd, {}, [...cli, from, ...args]);
      packed = said.trim().replace(/ is ready to open$/u, '');
      await run(cwd, {}, [...cli, 'installer', app, '--out', installers]);
    },
    forget: () => remove(app, installers),
    made,
    installed: async () => placed(name, (await made()).installer, packed, join('Programs', id)),
  };
}

const BUNDLES = { darwin: 'app,dmg', win32: 'nsis', linux: 'deb' }[PLATFORM];
/** 自動更新のプラグインは、設定が無いと開けない。見に行く先は空にする */
const PLUGINS = { updater: { endpoints: [], pubkey: '' } };
/** `profile` は Cargo.toml の設定（最も小さくなる公式のおすすめ）から変えるところ */
function tauri(name: string, label: string, profile: Env, plugins = false): Tool {
  const target = join(OUT, `${name}-target`);
  const bundle = join(target, 'release/bundle');
  const cwd = join(APPS, 'tauri');
  const app = join(bundle, 'macos/bench-tauri.app');
  const cli = [process.execPath, join(cwd, 'node_modules/@tauri-apps/cli/tauri.js')];
  const installer = (): Promise<string> => installerIn(bundle, '{deb,dmg,nsis}/*.{deb,dmg,exe}');
  return {
    label,
    build: async (from) => {
      // `D:\…` は、Tauri には D という名前の Web の住所に見えるので、相対の形で渡す
      const build = {
        frontendDist: `../../out/${basename(from)}`,
        // プラグインを使うアプリでは、その命令を消さない
        removeUnusedCommands: !plugins,
      };
      const env = {
        CARGO_TARGET_DIR: target,
        // CI だと Finder での並べ替えを飛ばす。手元のパソコンと同じことをさせる
        TAURI_BUNDLER_DMG_IGNORE_CI: 'true',
        ...profile,
      };
      await run(cwd, env, [
        ...cli,
        'build',
        '--bundles',
        BUNDLES,
        '--config',
        JSON.stringify({ build, ...(plugins ? { plugins: PLUGINS } : {}) }),
        ...(plugins ? ['--features', 'plugins'] : []),
      ]);
    },
    forget: () => remove(target),
    made: async () => ({
      // Mac では .app の中のものを開く。外のものは、画面のある普通のアプリとして扱われない
      program:
        PLATFORM === 'darwin'
          ? join(app, 'Contents/MacOS/bench-tauri')
          : join(target, `release/bench-tauri${ENDING}`),
      installer: await installer(),
    }),
    installed: async () => placed(name, await installer(), app, 'bench-tauri'),
  };
}

function electron(): Tool {
  const outdir = join(OUT, 'electron');
  const cwd = join(APPS, 'electron');
  const app = join(outdir, 'mac-arm64/bench-electron.app');
  const installer = (): Promise<string> => installerIn(outdir, '*.{deb,dmg,exe}');
  return {
    label: 'Electron',
    build: async (from) => {
      const base = (await Bun.file(join(cwd, 'builder.json')).json()) as object;
      const page = { from: `../../out/${basename(from)}`, to: 'page' };
      const config = join(OUT, 'electron.json');
      await Bun.write(
        config,
        JSON.stringify({
          ...base,
          files: ['main.mjs', 'preload.cjs', 'package.json', page],
          directories: { output: '../../out/electron' },
        }),
      );
      const cli = [process.execPath, join(cwd, 'node_modules/electron-builder/cli.js')];
      await run(cwd, {}, [...cli, '--config', config]);
    },
    forget: () => remove(outdir),
    made: async () => ({
      program: {
        darwin: join(app, 'Contents/MacOS/bench-electron'),
        win32: join(outdir, 'win-unpacked/bench-electron.exe'),
        linux: join(outdir, 'linux-unpacked/bench-electron'),
      }[PLATFORM],
      installer: await installer(),
    }),
    installed: async () => placed('electron', await installer(), app, 'Programs/bench-electron'),
  };
}
/** Cargo が何も書かないときの設定。アプリは大きくなるが、作り直すのは速い */
const FAST = {
  CARGO_PROFILE_RELEASE_OPT_LEVEL: '3',
  CARGO_PROFILE_RELEASE_STRIP: 'none',
  CARGO_PROFILE_RELEASE_LTO: 'false',
  CARGO_PROFILE_RELEASE_PANIC: 'unwind',
  CARGO_PROFILE_RELEASE_CODEGEN_UNITS: '16',
};
export const TOOLS: Record<string, Tool> = {
  okeru: okeru('okeru', '@okeru/webview'),
  tauri: tauri('tauri', 'Tauri（最も小さくなる設定）', {}),
  'tauri-cargo': tauri('tauri-cargo', 'Tauri（Cargo の既定の設定）', FAST),
  'tauri-plugins': tauri(
    'tauri-plugins',
    'Tauri（okeru に近い機能を公式プラグインで足す）',
    {},
    true,
  ),
  electron: electron(),
  // 前の版と比べたいときに、言われたときだけ測る。0.1 は、言わないと Mac で Intel との両対応になる
  'okeru-before': okeru(
    'okeru-before',
    '@okeru/webview の前の版',
    PLATFORM === 'darwin' ? ['--mac', 'arm64'] : [],
  ),
  // create-tauri-app が最初から書く設定。言われたときだけ測る
  'tauri-template': tauri('tauri-template', 'Tauri（create-tauri-app の設定）', {
    CARGO_PROFILE_RELEASE_OPT_LEVEL: '3',
  }),
};
