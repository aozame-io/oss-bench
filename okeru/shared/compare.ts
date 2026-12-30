/** 別の日や別の機械の結果 2 つを比べる: `bun shared/compare.ts <前.json> <後.json>`。同じ数字が出なければ終了コード 1 */
import { type Result, runsOf } from './result';
import { median, order, repeats, type Verdict, versus } from './stats';

const WORDS: Record<Verdict, string> = {
  less: 'okeru が小さい',
  more: 'okeru が大きい',
  same: '差なし',
  unclear: '比べられない',
};
const read = (path: string): Promise<Result> => Bun.file(path).json() as Promise<Result>;
const [before = '', after = ''] = process.argv.slice(2);
const [one, other] = await Promise.all([read(before), read(after)]);
const facts = (result: Result): Record<string, string | number> => ({
  ...result.machine,
  ...result.versions,
  ...result.settings,
});
const [first, second] = [facts(one), facts(other)];
const changed = [...new Set([...Object.keys(first), ...Object.keys(second)])].filter(
  (key) => first[key] !== second[key],
);
if (changed.length > 0) {
  console.warn('条件が違います。数字の差は、この違いのせいかもしれません:');
  changed.forEach((key) => {
    console.warn(`  ${key}: ${String(first[key])} → ${String(second[key])}`);
  });
}
/** okeru はその道具より小さいか。数字がそろわなくても、順番が言えればそれを答える */
function side(result: Result, key: string, tool: string): Verdict {
  const [own = ''] = Object.keys(result.tools);
  const [mine, theirs] = [runsOf(result, key, own), runsOf(result, key, tool)];
  const verdict = versus(mine, theirs);
  return verdict === 'unclear' ? (order(mine, theirs) ?? verdict) : verdict;
}
const table = one.metrics.flatMap(({ key, label, unit, digits }) =>
  Object.keys(one.tools).flatMap((tool) => {
    const [was, is] = [runsOf(one, key, tool).flat(), runsOf(other, key, tool).flat()];
    if (was.length === 0 || is.length === 0) return [];
    return [
      {
        項目: `${label}（${unit}）`,
        道具: tool,
        前: median(was).toFixed(digits),
        後: median(is).toFixed(digits),
        同じ数字: repeats([was, is]) ? 'はい' : 'いいえ',
      },
    ];
  }),
);
console.warn(Bun.inspect.table(table));
const different = table.filter((row) => row.同じ数字 === 'いいえ').length;
console.warn(
  `${String(table.length)} 個のうち ${String(different)} 個が、ばらつきに収まりませんでした`,
);
// 機械が違えば数字は変わる。それでも変わってほしくないのは、どちらが小さいか
const sides = one.metrics.flatMap(({ key, label }) =>
  Object.keys(one.tools)
    .slice(1)
    .filter((tool) => [one, other].every((result) => runsOf(result, key, tool).flat().length > 0))
    .map((tool) => ({ label, tool, was: side(one, key, tool), is: side(other, key, tool) })),
);
const said = sides.filter(({ was, is }) => ![was, is].includes('unclear'));
const turned = said.filter(({ was, is }) => was !== is);
console.warn(
  `okeru との大小は、両方で答えが出た ${String(said.length)} 個のうち ${String(said.length - turned.length)} 個が同じ答えでした`,
);
turned.forEach(({ label, tool, was, is }) => {
  console.warn(`  ${label}、${tool}: ${WORDS[was]} → ${WORDS[is]}`);
});
if (different > 0) process.exitCode = 1;
