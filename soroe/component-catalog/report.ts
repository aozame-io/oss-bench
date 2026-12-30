/** Turns the JSON files of one results folder into RESULTS.md. usage: bun report.ts <folder> */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { readJson } from '../lib/proc';
import type { Stat } from '../lib/stats';

type Row = Record<string, unknown>;
type Table = Record<string, Row>;

const isStat = (v: unknown): v is Stat => typeof v === 'object' && v !== null && 'median' in v;
const sec = (v: unknown): string => (isStat(v) ? `${(v.median / 1000).toFixed(2)} s` : '');
const ms = (v: unknown): string => (isStat(v) ? `${v.median.toFixed(0)} ms` : '');
const mb = (n: unknown): string => (typeof n === 'number' ? `${(n / 1e6).toFixed(1)} MB` : '');
const times = (v: unknown, ref: unknown): string =>
  isStat(v) && isStat(ref) && v !== ref ? ` (${(v.median / ref.median).toFixed(1)}x)` : '';

const minus = (a: unknown, b: unknown): number | undefined =>
  typeof a === 'number' && typeof b === 'number' ? a - b : undefined;

export function report(dir: string): void {
  const suites = readdirSync(dir).filter((f) => f.endsWith('.meta.json')).map((f) => f.replace('.meta.json', '')).toSorted();
  const lines = [`# ${path.basename(dir)}`, '', 'Medians; (n x) is the time against Soroe. Every sample is in the JSON files.', ''];
  suites.forEach((name) => {
    const load = (step: string): Table => {
      const f = path.join(dir, `${name}.${step}.json`);
      return existsSync(f) ? readJson<Table>(f) : {};
    };
    const meta = readJson<Row & { versions: Record<string, string> }>(path.join(dir, `${name}.meta.json`));
    const [b, v, l, d, t, i] = ['build', 'verify', 'load', 'dev', 'test', 'install'].map(load) as [Table, Table, Table, Table, Table, Table];
    const base = i['base'] ?? {};
    const tools = Object.keys(meta.versions);
    const col = (title: string, cell: (n: string) => string): string[] => [title, ...tools.map(cell)];
    const withRef = (tab: Table, key: string, f: (x: unknown) => string) => (n: string) =>
      f(tab[n]?.[key]) + times(tab[n]?.[key], tab['soroe']?.[key]);
    const cols = [
      col('tool', (n) => `${n} ${meta.versions[n] ?? ''}`),
      col('rendered', (n) => (v[n] ? `${String(v[n]['rendered'])}/${String(v[n]['checked'])}` : '')),
      col('build, cold', withRef(b, 'cold_ms', sec)),
      col('build, warm', withRef(b, 'warm_ms', sec)),
      col('build CPU', (n) => sec(b[n]?.['cpu_ms'])),
      col('build peak memory', (n) => (isStat(b[n]?.['rss_mb']) ? `${(b[n]['rss_mb'] as Stat).median.toFixed(0)} MB` : '')),
      col('output', (n) => mb(b[n]?.['output_bytes'])),
      col('first load (gzip)', (n) => (l[n] ? `${mb(l[n]['gzip_bytes'])}, ${String(l[n]['requests'])} req` : '')),
      col('first load, 10 Mbit/s', withRef(l, 'first_story_ms', sec)),
      col('dev start, cold', withRef(d, 'cold_first_story_ms', sec)),
      col('dev start, warm', withRef(d, 'warm_first_story_ms', sec)),
      col('save to screen', withRef(d, 'hmr_ms', ms)),
      col('saves that reloaded', (n) => (d[n] ? `${String(d[n]['reloads'])}/${String(d[n]['saves'])}` : '')),
      col('all stories as tests', withRef(t, 'ms', sec)),
      col('npm install, cold', withRef(i, 'npm_ms', sec)),
      col('added packages', (n) => String(minus(i[n]?.['packages'], base['packages']) ?? '')),
      col('added node_modules', (n) => mb(minus(i[n]?.['node_modules_bytes'], base['node_modules_bytes']))),
    ].filter((c) => c.slice(1).some((x) => x !== ''));
    const rows = ['x', ...tools].map((_, r) => `| ${cols.map((c) => c[r] || '-').join(' | ')} |`);
    lines.push(`## ${name}`, '', rows[0]!, `|${' --- |'.repeat(cols.length)}`, ...rows.slice(1), '');
    lines.push(`${String(meta['date']).slice(0, 10)}, ${String(meta['cpu'])}, ${String(meta['cores'])} cores, Bun ${String(meta['bun'])}, Node ${String(meta['node'])}.`, '');
  });
  writeFileSync(path.join(dir, 'RESULTS.md'), lines.join('\n'));
}

if (import.meta.main) report(path.resolve(process.argv[2] ?? '.'));
