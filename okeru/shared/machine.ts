/** どの機械で、どの版で測ったか。結果のファイルに必ず付ける */
import { arch, cpus, release, totalmem, version } from 'node:os';

export type Machine = Record<string, string>;
const said = async (command: string[]): Promise<string> => {
  const did = await Bun.$`${command}`
    .nothrow()
    .quiet()
    .catch(() => undefined);
  return did?.exitCode === 0 ? did.stdout.toString().trim() : '';
};
const powershell = (text: string): Promise<string> =>
  said(['powershell', '-NoProfile', '-Command', text]);
// oxlint-disable-next-line no-template-curly-in-string -- dpkg-query の書き方
const FORMAT = '-f=${Version}';
/** OS が持っている WebView の版。okeru と Tauri の数字は、これで変わる */
async function webview(): Promise<string> {
  if (process.platform === 'linux')
    return `WebKitGTK ${await said(['dpkg-query', '-W', FORMAT, 'libwebkit2gtk-4.1-0'])}`;
  if (process.platform === 'darwin')
    return `WebKit ${await said(['defaults', 'read', '/System/Library/Frameworks/WebKit.framework/Resources/Info', 'CFBundleVersion'])}`;
  const key = String.raw`HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}`;
  return `WebView2 ${await powershell(`(Get-ItemProperty '${key}').pv`)}`;
}
async function system(): Promise<string> {
  if (process.platform === 'linux')
    return /^PRETTY_NAME="(.*)"$/mu.exec(await Bun.file('/etc/os-release').text())?.[1] ?? '';
  if (process.platform === 'darwin') return `macOS ${await said(['sw_vers', '-productVersion'])}`;
  return version();
}
export async function machine(): Promise<Machine> {
  const image = process.env['ImageVersion'];
  return {
    system: await system(),
    kernel: release(),
    arch: arch(),
    cpu: cpus()[0]?.model.trim() ?? '',
    cores: String(cpus().length),
    ram: `${String(Math.round(totalmem() / 1024 ** 3))} GB`,
    webview: await webview(),
    // GitHub Actions の機械は、同じ名前のまま中身が新しくなる
    ...(image === undefined ? {} : { image: `${process.env['ImageOS'] ?? ''} ${image}` }),
  };
}
