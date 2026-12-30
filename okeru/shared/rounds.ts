/** 代わる代わる測るところ。続けて測ると、機械が温まった・混んできたという差が片方に寄る */
export type Values = Record<string, number>;
export type Samples = Record<string, Record<string, number[]>>;

/**
 * どの道具も 1 回ずつを `times` 周。始める道具を毎周ずらす。`skip` 周ぶんは先に回して捨てる。
 * 返すのは 項目 → 道具 → 値
 */
export async function rounds(
  names: readonly string[],
  times: number,
  skip: number,
  task: (name: string, at: number) => Promise<Values>,
): Promise<Samples> {
  const found: Samples = {};
  // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ順に測る
  for (let at = 0; at < times + skip; at += 1) {
    const shift = at % names.length;
    // oxlint-disable-next-line no-restricted-syntax -- 1 つずつ順に測る
    for (const name of [...names.slice(shift), ...names.slice(0, shift)]) {
      const values = await task(name, at);
      if (at < skip) continue;
      Object.entries(values).forEach(([key, value]) => {
        const byName = found[key] ?? {};
        byName[name] = [...(byName[name] ?? []), value];
        found[key] = byName;
      });
    }
  }
  return found;
}
