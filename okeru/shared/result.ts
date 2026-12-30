/** 結果のファイルの形と、そこから作る表 */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import type { Machine } from './machine';
import type { Samples } from './rounds';
import { order, type Runs, summarize, versus } from './stats';

export type Metric = {
  readonly key: string;
  readonly label: string;
  readonly unit: string;
  readonly digits: number;
};
export type Result = {
  /** 何の比較か（webview など） */
  readonly kind: string;
  readonly at: string;
  readonly machine: Machine;
  readonly versions: Record<string, string>;
  /** 回数など、測り方の設定 */
  readonly settings: Record<string, string | number>;
  /** 順番のまま。先頭が okeru */
  readonly tools: Record<string, string>;
  readonly metrics: readonly Metric[];
  /** 同じことを流した回ごとの、生の値 */
  readonly runs: readonly Samples[];
};
/** okeru と比べた一言。表の数字だけで分かるときは空 */
function mark(own: Runs, other: Runs): string {
  const verdict = versus(own, other);
  if (verdict === 'same') return '（okeru と差なし）';
  if (verdict !== 'unclear') return '';
  const side = order(own, other);
  if (side === undefined) return '（okeru と比べられない）';
  return side === 'less' ? '（どの回も okeru より大きい）' : '（どの回も okeru より小さい）';
}
export const runsOf = (result: Result, key: string, tool: string): Runs =>
  result.runs.map((one) => one[key]?.[tool] ?? []);

function cell(result: Result, metric: Metric, tool: string, own: string): string {
  const runs = runsOf(result, metric.key, tool);
  if (runs.flat().length === 0) return '—';
  const { middle, low, high, repeats, middles } = summarize(runs);
  const say = (value: number): string => value.toFixed(metric.digits);
  // 1 回しか流さない --quick では、比べた答えは出せない
  const note = tool === own || runs.length === 1 ? '' : mark(runsOf(result, metric.key, own), runs);
  if (runs.length > 1 && !repeats) return `そろわない（${middles.map(say).join(' と ')}）${note}`;
  const range = say(low) === say(high) ? '' : `（${say(low)}〜${say(high)}）`;
  return `${say(middle)}${range}${note}`;
}
const rows = (head: string[], body: string[][]): string =>
  [head, head.map(() => '---'), ...body].map((one) => `| ${one.join(' | ')} |`).join('\n');

export function report(result: Result): string {
  const tools = Object.keys(result.tools);
  const [own = ''] = tools;
  const table = rows(
    ['', ...Object.values(result.tools)],
    result.metrics.map((metric) => [
      `${metric.label}（${metric.unit}）`,
      ...tools.map((tool) => cell(result, metric, tool, own)),
    ]),
  );
  const facts = { ...result.machine, ...result.versions, ...result.settings };
  return [
    `# ${result.kind}: ${result.machine['system'] ?? ''} ${result.machine['arch'] ?? ''}`,
    `${result.at} に測った。どの項目も小さいほうが良い。`,
    table,
    [
      `数字は、同じ条件で ${String(result.runs.length)} 回流した値全部の中央値。（）は、値の真ん中の半分が入る範囲。`,
      '「そろわない」は、回ごとの中央値の差がばらつきに収まらず、1 つの数字にできなかったもの。それでも、どの回どうしを比べても離れているときは、どちらが大きいかだけを書く。「比べられない」は、それも言えないもの。「差なし」は、差がばらつきの中のもの。',
    ].join('\n'),
    '## 測った機械と版',
    rows(
      ['', ''],
      Object.entries(facts).map(([key, value]) => [key, String(value)]),
    ),
    '',
  ].join('\n\n');
}

/** 記録に出した生の値の、行の頭 */
export const RAW = 'raw|';
/** 生の値を .json に、表を .md に書く。GitHub Actions では、表を実行のページにも出す */
export async function keep(place: string, result: Result): Promise<void> {
  await mkdir(place, { recursive: true });
  const path = join(place, `${process.platform}-${process.arch}`);
  const text = report(result);
  await Bun.write(`${path}.json`, `${JSON.stringify(result, undefined, 1)}\n`);
  await Bun.write(`${path}.md`, text);
  const summary = process.env['GITHUB_STEP_SUMMARY'];
  if (summary !== undefined) await Bun.write(summary, text);
  // 成果物は日がたつと消えるので、生の値を記録にも出す。shared/fromLog.ts が読む
  if (process.env['GITHUB_ACTIONS'] !== undefined)
    (JSON.stringify(result).match(/.{1,4000}/gu) ?? []).forEach((part) => {
      console.warn(`${RAW}${part}`);
    });
  console.warn(`${text}\n${path}.json に生の値、.md に表を書いた`);
}
