/** 同じ条件で 2 回流した数字を、比べてよいかどうかの決まり。計測はここを通してから表に出す */

/** 1 つの道具の、1 つの項目。流した回ごとに、測った値を順に全部持つ */
export type Runs = readonly (readonly number[])[];
export type Summary = {
  /** 全部の値の中央値 */
  readonly middle: number;
  /** 全部の値の真ん中の半分（25%〜75%） */
  readonly low: number;
  readonly high: number;
  /** 流した回ごとの中央値 */
  readonly middles: readonly number[];
  /** 2 回流した差が、ばらつきに収まったか */
  readonly repeats: boolean;
};
/** `same` は、差がばらつきの中。`unclear` は、2 回で数字か勝ち負けが変わったので比べられない */
export type Verdict = 'less' | 'more' | 'same' | 'unclear';

/** これより小さい差は、ばらつきが 0 の項目（大きさなど）でも差と呼ばない */
const FLOOR = 0.01;

export function quantile(values: readonly number[], part: number): number {
  const sorted = values.toSorted((one, other) => one - other);
  const at = (sorted.length - 1) * part;
  const below = sorted[Math.floor(at)] ?? Number.NaN;
  const above = sorted[Math.ceil(at)] ?? Number.NaN;
  return below + (above - below) * (at - Math.floor(at));
}
export const median = (values: readonly number[]): number => quantile(values, 0.5);
const spread = (values: readonly number[]): number =>
  quantile(values, 0.75) - quantile(values, 0.25);

/** 回どうしの中央値の差が、1 回の中のばらつき（四分位の幅）か 1% の、大きいほうに収まれば「同じ数字が出た」とする */
export function repeats(runs: Runs): boolean {
  const middles = runs.map(median);
  if (runs.length < 2 || middles.some(Number.isNaN)) return false;
  const apart = Math.max(...middles) - Math.min(...middles);
  const allowed = Math.max(...runs.map(spread), Math.max(...middles.map(Math.abs)) * FLOOR);
  return apart <= allowed;
}
export function summarize(runs: Runs): Summary {
  const all = runs.flat();
  return {
    middle: median(all),
    low: quantile(all, 0.25),
    high: quantile(all, 0.75),
    middles: runs.map(median),
    repeats: repeats(runs),
  };
}
/** 1 回の中で、真ん中の半分どうしが重ならず、1% より離れていれば差がある */
function once(own: readonly number[], other: readonly number[]): 'less' | 'more' | 'same' {
  const far = Math.abs(median(own) - median(other)) > Math.abs(median(other)) * FLOOR;
  if (far && quantile(own, 0.75) < quantile(other, 0.25)) return 'less';
  if (far && quantile(own, 0.25) > quantile(other, 0.75)) return 'more';
  return 'same';
}
/** `own` は `other` より小さいか。どの回でも同じ答えのときだけ、答えにする */
export function versus(own: Runs, other: Runs): Verdict {
  if (!repeats(own) || !repeats(other)) return 'unclear';
  const answers = new Set(own.map((values, at) => once(values, other[at] ?? [])));
  const [answer = 'unclear'] = answers;
  return answers.size === 1 ? answer : 'unclear';
}
/** 数字そのものは回でそろわなくても、順番は言えることがある。どの回の真ん中の半分も、相手のどの回とも重ならないときだけ答える */
export function order(own: Runs, other: Runs): 'less' | 'more' | undefined {
  if (own.length < 2 || other.length < 2) return undefined;
  const answers = new Set(own.flatMap((mine) => other.map((theirs) => once(mine, theirs))));
  const [answer] = answers;
  return answers.size === 1 && answer !== 'same' ? answer : undefined;
}
