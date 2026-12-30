/** The value in the middle, and between which values the middle half of the runs lies */
export type Spread = { median: number; low: number; high: number };

function at(sorted: readonly number[], share: number): number {
  const place = (sorted.length - 1) * share;
  const before = sorted[Math.floor(place)] ?? Number.NaN;
  const after = sorted[Math.ceil(place)] ?? Number.NaN;
  return before + (after - before) * (place % 1);
}

export function spreadOf(values: readonly number[]): Spread {
  const sorted = values.toSorted((a, b) => a - b);
  return { median: at(sorted, 0.5), low: at(sorted, 0.25), high: at(sorted, 0.75) };
}

/** Starts each round with another one, so that nobody always runs first or on a warm machine */
export const turned = <T>(all: readonly T[], round: number): T[] => {
  const start = round % Math.max(1, all.length);
  return [...all.slice(start), ...all.slice(0, start)];
};
