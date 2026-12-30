/** Draws the pages of one built library again and again. `server.ts` starts a process of its own for each */
import { gzipSync } from 'node:zlib';

const [file = ''] = process.argv.slice(2);
type Drawn = { kinds: () => string; table: () => string };
const pages = (await import(file)) as Drawn;

const median = (values: number[]): number =>
  values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)] ?? Number.NaN;

function timed(draw: () => string, warmUp: number, times: number): number {
  Array.from({ length: warmUp }, draw);
  return median(
    Array.from({ length: times }, () => {
      const start = performance.now();
      draw();
      return performance.now() - start;
    }),
  );
}

const html = pages.kinds();
const rows = pages.table();
if (!html.includes('Two coffees') || !html.includes('Ready to read.'))
  throw new Error('the page with 12 kinds is not complete');
if (!rows.includes('person999@example.com')) throw new Error('the table is not complete');

console.log(
  JSON.stringify({
    kinds: timed(pages.kinds, 100, 100),
    table: timed(pages.table, 6, 9),
    html: gzipSync(html, { level: 9 }).length / 1000,
  }),
);
