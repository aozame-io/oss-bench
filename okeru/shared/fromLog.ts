/** GitHub Actions の記録から、結果のファイルを作り直す: `bun shared/fromLog.ts <記録のファイル> <置く所>`。例: results/pwa/linux-x64 */
import { RAW, report, type Result } from './result';

const [log = '', to = ''] = process.argv.slice(2);
const lines = (await Bun.file(log).text()).split('\n').filter((line) => line.includes(RAW));
const result = JSON.parse(
  lines.map((line) => line.slice(line.indexOf(RAW) + RAW.length).trimEnd()).join(''),
) as Result;
await Bun.write(`${to}.json`, `${JSON.stringify(result, undefined, 1)}\n`);
await Bun.write(`${to}.md`, report(result));
