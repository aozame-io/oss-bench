export type Process = { id: number; parent: number; name: string };

/**
 * そのプログラムと、そこから出たもの全部。Mac の WebView は親が違うので、開く前には無かったものを数える。
 * Windows の親の番号は、親が終わって番号が使い回されても残り、輪になることもある。
 * 開く前からあったものは数えず、同じものを 2 度たどらない
 */
export function familyOf(root: number, all: Process[], before: ReadonlySet<number>): number[] {
  const fresh = all.filter(({ id }) => !before.has(id));
  const grow = (found: ReadonlySet<number>): ReadonlySet<number> => {
    const next = fresh.filter(({ id, parent }) => found.has(parent) && !found.has(id));
    return next.length === 0 ? found : grow(new Set([...found, ...next.map(({ id }) => id)]));
  };
  const web =
    process.platform === 'darwin'
      ? fresh.filter(({ name }) => name.includes('com.apple.WebKit')).map(({ id }) => id)
      : [];
  return [...new Set([...grow(new Set([root])), ...web])];
}
