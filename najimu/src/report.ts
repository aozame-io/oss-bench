/** Writes the results as Markdown */
import type { Framework } from './measure/build';
import { SLOW, type Load } from './measure/load';
import type { ManyRow, Step } from './measure/many';
import type { Drawn } from './measure/server';
import type { Sizes } from './measure/sizes';
import type { Spread } from './measure/statistics';

export type Results = {
  date: string;
  rounds: number;
  machine: string;
  tools: Record<string, string>;
  libraries: { id: string; name: string; version: string }[];
  sizes: Record<string, Sizes>;
  frameworks: Partial<Record<Framework, number>>;
  /** `null` when Najimu was left out */
  esbuildCss: number | null;
  load: Record<string, Load>;
  server: Record<string, Drawn>;
  cards: ManyRow[];
  table: ManyRow[];
  data1000: ManyRow[];
  data10000: ManyRow[];
};

const digits = (value: number): string => value.toFixed(value < 10 ? 1 : 0);
const spread = (value: Spread | undefined): string =>
  value === undefined
    ? '–'
    : `${digits(value.median)} <sub>${digits(value.low)}–${digits(value.high)}</sub>`;
const kb = (value: number | undefined): string => (value === undefined ? '–' : value.toFixed(1));

const tableOf = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map((_, i) => (i === 0 ? '---' : '--:')), ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');

const FRAMEWORK_TITLES: Record<string, string> = {
  react: 'React',
  preact: 'Preact',
  hono: 'hono/jsx',
};

const STEP_NAMES: Record<Step, string> = {
  show: 'Show',
  change: 'Change one',
  reverse: 'Turn the order',
  sort: 'Sort by a column',
  select: 'Choose a row',
};

export function reportOf(results: Results): string {
  const { libraries, sizes, frameworks, esbuildCss, load, server } = results;
  const nameOf = (id: string): string => {
    const { name = id, version = '' } = libraries.find((one) => one.id === id) ?? {};
    return `${name} ${version}`.trim();
  };
  const drawn = (rows: readonly ManyRow[], steps: readonly Step[], hasParts = false): string =>
    tableOf(
      ['', ...steps.map((step) => `${STEP_NAMES[step]} (ms)`), 'Memory (MB)', 'Elements'],
      rows.map((row) => [
        hasParts ? `${nameOf(row.id)} \`${row.part}\`` : nameOf(row.id),
        ...steps.map((step) => spread(row[step])),
        spread(row.memory),
        row.elements.toLocaleString('en-US'),
      ]),
    );
  const tools = Object.entries(results.tools).map(([name, version]) => `${name} ${version}`);

  return `# Results

Written by \`bun run bench\`. Do not edit. What is measured and why is in [the README](../README.md).

${results.date}, ${tools.join(', ')}, ${results.machine}, ${String(results.rounds)} rounds (3 on a server and with 10,000 rows). Less is better everywhere. The big number is the median, and the middle half of the runs lies between the small ones. The times are only good to compare rows of the same table: another machine gives others.

## Size

JS and CSS that the library adds to an app, gzipped, without React, in KB.

${tableOf(
  ['', 'A button', '12 kinds of components'],
  libraries.flatMap(({ id }) => {
    const size = sizes[id];
    return size === undefined ? [] : [[nameOf(id), kb(size.button), kb(size.kinds)]];
  }),
)}

${
  esbuildCss === null
    ? ''
    : `esbuild keeps the styles of every component of Najimu, also of those that are not used. With it, the button alone brings ${kb(esbuildCss)} KB of CSS.`
}

Najimu with each framework that it works with. A whole app with the same 12 kinds, and the framework in it, in KB.

${tableOf(
  ['', 'The whole app'],
  Object.entries(frameworks).map(([name, size]) => [FRAMEWORK_TITLES[name] ?? name, kb(size)]),
)}

## First display

The screen with 12 kinds of components, drawn in the browser. The network has ${String(SLOW.latency)} ms of latency and ${String(SLOW.kilobitsPerSecond)} kbit/s, and the processor is slowed down ${String(SLOW.processor)} times.

${tableOf(
  ['', 'Until something shows (ms)', 'Work of the main thread (ms)'],
  Object.entries(load).map(([id, { shown, work }]) => [nameOf(id), spread(shown), spread(work)]),
)}

## Drawing on a server

\`renderToString\` in Bun, after warming up. The HTML is that of the 12 kinds, gzipped. MUI, Chakra UI and Ant Design write their styles into it; Najimu and Mantine have them in a CSS file, which counts in the sizes above.

${tableOf(
  ['', '12 kinds (ms)', 'A table with 1,000 rows (ms)', 'HTML (KB)'],
  Object.entries(server).map(([id, { kinds, table, html }]) => [
    nameOf(id),
    `${kinds.median.toFixed(2)} <sub>${kinds.low.toFixed(2)}–${kinds.high.toFixed(2)}</sub>`,
    spread(table),
    kb(html),
  ]),
)}

## 300 cards

Each with an avatar, a badge, a checkbox and a button.

${drawn(results.cards, ['show', 'change'])}

## A table with 1,000 rows

6 columns, with a badge and a button in each row. The plain table of each library. Ant Design has only one table, which can do more.

${drawn(results.table, ['show', 'change', 'reverse'])}

## A table that sorts and chooses by itself

Only the libraries that have one. \`DataTable\` of Najimu (with more than 200 rows) and \`Table virtual\` draw only the rows near what is in sight: that is faster, but the search of the browser does not find the others. Printing shows all rows of \`DataTable\`, but only those in sight of \`Table virtual\`.

### 1,000 rows

${drawn(results.data1000, ['show', 'change', 'sort', 'select'], true)}

### 10,000 rows

${drawn(results.data10000, ['show', 'change', 'sort', 'select'], true)}
`;
}
