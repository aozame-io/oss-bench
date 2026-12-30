/**
 * Dev server. first_story: command started -> the Button story shows in the tool's own UI, cold
 * (no caches) and warm (second start). hmr: Button's source saved -> the change is in the DOM,
 * noted inside the page by a MutationObserver. `reloads`: how many saves reloaded the page instead
 * of swapping the component.
 */
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { Page } from 'playwright';

import { launch } from '../../lib/browser';
import { killGroup, toolEnv } from '../../lib/proc';
import { stat } from '../../lib/stats';
import { projectDir, stories } from '../project';
import type { Suite, Tool } from '../tools';
import { turn } from './build';

const PORT = 6406;
const SAVES = 5;

const EDIT = {
  react: { file: 'src/c0/Button.tsx', find: 'className={`btn', attr: 'data-hmr="TAG" ' },
  vue: { file: 'src/c0/Button.vue', find: ":class=\"['btn'", attr: 'data-hmr="TAG" ' },
} as const;

/** Resolves with performance.now() of the moment some frame holds the selector. */
export async function waitFor(page: Page, selector: string, timeoutMs: number): Promise<number> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const found = await Promise.all(page.frames().map((f) => f.$(selector).catch(() => null)));
    if (found.some((el) => el !== null)) return performance.now();
    await Bun.sleep(5);
  }
  throw new Error(`"${selector}" did not show within ${String(timeoutMs)} ms at ${page.url()}`);
}

type Watch = { __seen?: Record<string, number>; __doc?: Document; __mark?: string; __watch?: () => void };

/** Runs in every document of the page: notes when an element with a new data-hmr value appears. */
const watcher = (): void => {
  const w = globalThis as Watch;
  w.__watch = () => {
    // An iframe's first navigation can keep the window but change the document
    if (w.__doc === document) return;
    w.__doc = document;
    const seen = (w.__seen ??= {});
    const look = (): void => {
      document.querySelectorAll('[data-hmr]').forEach((el) => {
        seen[el.getAttribute('data-hmr') ?? ''] ??= performance.timeOrigin + performance.now();
      });
    };
    new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true });
    look();
  };
  w.__watch();
};

async function save(page: Page, file: string, text: string, tag: string): Promise<{ ms: number; reload: boolean }> {
  await Promise.all(
    page.frames().map((f) =>
      f
        .evaluate((t) => {
          const w = globalThis as Watch;
          w.__watch?.();
          w.__mark = t;
        }, tag)
        .catch(() => undefined),
    ),
  );
  const t0 = Date.now();
  const p0 = performance.now();
  writeFileSync(file, text);
  const polled = (await waitFor(page, `[data-hmr="${tag}"]`, 60_000)) - p0;
  const notes = await Promise.all(
    page.frames().map((f) =>
      f
        .evaluate((t) => {
          const w = globalThis as Watch;
          return { at: w.__seen?.[t], kept: w.__mark === t };
        }, tag)
        .catch(() => undefined),
    ),
  );
  const hit = notes.find((n) => n?.at !== undefined);
  return { ms: hit?.at === undefined ? polled : hit.at - t0, reload: hit?.kept === false };
}

type Once = { first: number; hmr: number[]; reloads: number };

async function once(suite: Suite, tool: Tool, page: Page, cold: boolean): Promise<Once> {
  const root = projectDir(suite, tool);
  if (cold) tool.caches.forEach((c) => rmSync(path.join(root, c), { recursive: true, force: true }));
  const edit = EDIT[tool.framework];
  const file = path.join(root, edit.file);
  const original = readFileSync(file, 'utf8');
  if (!original.includes(edit.find)) throw new Error(`"${edit.find}" not in ${file}`);
  const t0 = performance.now();
  const proc = Bun.spawn([...tool.dev(PORT)], {
    cwd: root,
    env: toolEnv(),
    stdout: 'ignore',
    stderr: 'ignore',
    detached: true,
  });
  try {
    const url = tool.uiUrl(`http://localhost:${String(PORT)}`, stories(suite)[0]!);
    const up = async (): Promise<boolean> => await fetch(url).then((r) => r.status < 500, () => false);
    while (!(await up())) {
      if (proc.exitCode !== null) throw new Error(`${tool.name}: dev server ended with ${String(proc.exitCode)}`);
      if (performance.now() - t0 > 180_000) throw new Error(`${tool.name}: no answer within 180 s`);
      await Bun.sleep(10);
    }
    await page.goto(url, { waitUntil: 'commit' });
    const first = (await waitFor(page, '.app-root .btn', 180_000)) - t0;
    const saves: { ms: number; reload: boolean }[] = [];
    for (let k = 0; cold && k < SAVES; k += 1) {
      await Bun.sleep(1000);
      const tag = `t${String(k)}-${String(Date.now())}`;
      const text = original.replace(edit.find, `${edit.attr.replace('TAG', tag)}${edit.find}`);
      saves.push(await save(page, file, text, tag));
    }
    return { first, hmr: saves.map((s) => s.ms), reloads: saves.filter((s) => s.reload).length };
  } finally {
    writeFileSync(file, original);
    killGroup(proc);
    await proc.exited;
    await Bun.sleep(300);
  }
}

export async function dev(suite: Suite, rounds: number): Promise<Record<string, unknown>> {
  const browser = await launch();
  const got = new Map(suite.tools.map((t) => [t.name, { cold: [] as Once[], warm: [] as Once[] }]));
  try {
    for (let round = 0; round < rounds; round += 1) {
      for (const tool of turn(suite.tools, round)) {
        for (const kind of ['cold', 'warm'] as const) {
          const context = await browser.newContext();
          await context.addInitScript(watcher);
          const r = await once(suite, tool, await context.newPage(), kind === 'cold');
          got.get(tool.name)?.[kind].push(r);
          await context.close();
        }
      }
      console.log(`  dev round ${String(round + 1)}/${String(rounds)}`);
    }
  } finally {
    await browser.close();
  }
  return Object.fromEntries(
    [...got].map(([name, { cold, warm }]) => [
      name,
      {
        cold_first_story_ms: stat(cold.map((r) => r.first)),
        warm_first_story_ms: stat(warm.map((r) => r.first)),
        hmr_ms: stat(cold.flatMap((r) => r.hmr)),
        saves: cold.length * SAVES,
        reloads: cold.reduce((n, r) => n + r.reloads, 0),
      },
    ]),
  );
}
