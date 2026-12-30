/** What is kept of repeated measurements: every sample, and the numbers the tables use. */
export type Stat = {
  readonly median: number;
  readonly min: number;
  readonly max: number;
  readonly samples: readonly number[];
};

export function median(xs: readonly number[]): number {
  const s = xs.toSorted((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  const hi = s[mid];
  if (hi === undefined) return Number.NaN;
  return s.length % 2 === 1 ? hi : ((s[mid - 1] ?? hi) + hi) / 2;
}

export function stat(xs: readonly number[]): Stat {
  const r = (n: number): number => Math.round(n * 10) / 10;
  return { median: r(median(xs)), min: r(Math.min(...xs)), max: r(Math.max(...xs)), samples: xs.map(r) };
}

/** True when the slowest run of `a` is still faster than the fastest run of `b`, or the other way round. */
export const apart = (a: Stat, b: Stat): boolean => a.max < b.min || b.max < a.min;
