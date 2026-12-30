/** 同じ画面のフォルダーから、配る形（release）の Android のアプリを作る。署名の鍵は、どちらも同じ試し用のもの */
import { cp, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';

export const OUT = join(import.meta.dir, 'out');
export const PAGES = { bare: join(OUT, 'bare'), page: join(OUT, 'page') };
export type PageName = keyof typeof PAGES;
const APPS = join(import.meta.dir, 'apps');
const KEY = join(OUT, 'key.jks');
const SECRET = 'benchmark';

async function run(cwd: string, command: string[]): Promise<void> {
  const did = await Bun.$`${command}`.cwd(cwd).nothrow().quiet();
  if (did.exitCode !== 0)
    throw new Error(`${command.join(' ')}\n${did.stdout.toString()}\n${did.stderr.toString()}`);
}
export async function makePages(): Promise<void> {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  const from = join(import.meta.dir, 'page');
  await cp(from, PAGES.bare, { recursive: true });
  await cp(from, PAGES.page, { recursive: true });
  // よくあるアプリの部品の代わり: 半分だけ縮む 8 MB
  let seed = 1;
  const large = new Uint8Array(8 * 1024 * 1024).map((_, at) => {
    seed = (seed * 48_271) % 2_147_483_647;
    return at % 128 < 64 ? seed & 255 : 0;
  });
  await Bun.write(join(PAGES.page, 'large.bin'), large);
  const names = ['-dname', 'CN=Bench', '-alias', 'bench', '-keyalg', 'RSA'];
  const secrets = ['-storepass', SECRET, '-keypass', SECRET];
  await run(OUT, ['keytool', '-genkeypair', '-keystore', KEY, ...names, ...secrets]);
}
/** Android Studio の「署名して作る」と同じ渡し方 */
const SIGNED = [
  `-Pandroid.injected.signing.store.file=${KEY}`,
  `-Pandroid.injected.signing.store.password=${SECRET}`,
  '-Pandroid.injected.signing.key.alias=bench',
  `-Pandroid.injected.signing.key.password=${SECRET}`,
];
const assemble = (project: string): Promise<void> =>
  run(project, ['./gradlew', '--quiet', '--no-build-cache', ':app:assembleRelease', ...SIGNED]);

export type Tool = {
  readonly label: string;
  readonly id: string;
  /** プロジェクトの場所 */
  readonly project: string;
  readonly build: (page: PageName) => Promise<void>;
  /** プロジェクトを作り直すところから。取ってきた物は残す */
  readonly forget: () => Promise<void>;
};
const okeruAt = join(APPS, 'okeru/mobile');
const capacitorAt = join(APPS, 'capacitor/android');
export const TOOLS: Record<string, Tool> = {
  okeru: {
    label: '@okeru/mobile',
    id: 'io.example.benchokeru',
    project: join(okeruAt, 'android'),
    build: async (page) => {
      const cli = [process.execPath, 'node_modules/@okeru/mobile/dist/cli.js', PAGES[page]];
      const args = ['--id', 'io.example.benchokeru', '--for', 'android', '--app-version', '1.0.0'];
      await run(join(APPS, 'okeru'), [...cli, ...args]);
      await assemble(join(okeruAt, 'android'));
    },
    forget: () => rm(okeruAt, { recursive: true, force: true }),
  },
  capacitor: {
    label: 'Capacitor',
    id: 'io.example.benchcapacitor',
    project: capacitorAt,
    build: async (page) => {
      const cwd = join(APPS, 'capacitor');
      const config = {
        appId: 'io.example.benchcapacitor',
        appName: 'Bench',
        webDir: `../../out/${page}`,
        // 開くまでの時刻を、配る形でも記録に出す
        loggingBehavior: 'production',
      };
      await Bun.write(join(cwd, 'capacitor.config.json'), JSON.stringify(config));
      const cli = [process.execPath, '--bun', 'node_modules/@capacitor/cli/bin/capacitor'];
      const isMade = await Bun.file(join(capacitorAt, 'gradlew')).exists();
      await run(cwd, [...cli, ...(isMade ? ['copy', 'android'] : ['add', 'android'])]);
      await assemble(capacitorAt);
    },
    forget: () => rm(capacitorAt, { recursive: true, force: true }),
  },
};
export const apkOf = (tool: Tool): string =>
  join(tool.project, 'app/build/outputs/apk/release/app-release.apk');
