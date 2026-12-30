/** 結果のファイルの形と、そこから作る表 */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

import type { Machine } from './machine';
import type { Samples } from './rounds';
import { type Runs, summarize, type Verdict, versus } from './stats';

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
const MARKS: Record<Verdict, string> = {
  less: '',
  more: '',
  same: '（okeru と差なし）',
  unclear: '（okeru と比べられない）',
};
export const runsOf = (result: Result, key: string, tool: string): Runs =>
  result.runs.map((one) => one[key]?.[tool] ?? []);

function cell(result: Result, metric: Metric, tool: string, own: string): string {
  const runs = runsOf(result, metric.key, tool);
  if (runs.flat().length === 0) return '—';
  const { middle, low, high, repeats, middles } = summarize(runs);
  const say = (value: number): string => value.toFixed(metric.digits);
  if (runs.length > 1 && !repeats) return `比べられない（${middles.map(say).join(' と ')}）`;
  const range = say(low) === say(high) ? '' : `（${say(low)}〜${say(high)}）`;
  // 1 回しか流さない --quick では、比べた答えは出せない
  const mark =
    tool === own || runs.length === 1 ? '' : MARKS[versus(runsOf(result, metric.key, own), runs)];
  return `${say(middle)}${range}${mark}`;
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
      '「比べられない」は、2 回の中央値の差がばらつきに収まらなかったか、回によって勝ち負けが変わったもの。「差なし」は、差がばらつきの中のもの。',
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
