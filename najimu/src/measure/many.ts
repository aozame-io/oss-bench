/** Many cards and long tables: showing them, changing one, turning the order, and the memory they need */
import type { Browser } from 'playwright-core';

import type { Bench } from '../pages/many';
import { heapOf, serve, withTab, workOf, type Tab } from './chrome';
import { spreadOf, turned, type Spread } from './statistics';

declare const bench: Bench;

export type Step = 'show' | 'change' | 'reverse' | 'sort' | 'select';
export type Scene = { part: string; count: number; steps: readonly Step[]; isVirtual?: boolean };

const PLAIN = ['show', 'change', 'reverse'] as const;
const DATA = ['show', 'change', 'sort', 'select'] as const;
export const CARDS: Scene = { part: 'Cards', count: 300, steps: PLAIN.slice(0, 2) };
export const TABLE: Scene = { part: 'PeopleTable', count: 1000, steps: PLAIN };

/** The tables that sort and choose by themselves. The other libraries have none of their own */
const DATA_PARTS = [
  { id: 'najimu', part: 'DataTable', isVirtual: true },
  { id: 'antd', part: 'Table' },
  { id: 'antd', part: 'Table virtual', isVirtual: true },
];
export const dataScenes = (count: number): { id: string; scene: Scene }[] =>
  DATA_PARTS.map(({ id, ...scene }) => ({ id, scene: { ...scene, count, steps: DATA } }));

/** How a library did in a scene. Only the steps of the scene are there */
export type ManyRow = Partial<Record<Step, Spread>> & {
  id: string;
  part: string;
  memory: Spread;
  elements: number;
};

/** Runs a step, waits until the page is quiet, and returns how long the main thread worked for it */
async function timed(tab: Tab, step: Step, { part, count }: Scene): Promise<number> {
  const before = await workOf(tab);
  await tab.page.evaluate(
    async ([name, shown, many]) => {
      if (name === 'show') bench.show(shown, many);
      else bench[name]();
      // Some components measure themselves and draw again in the next frames: that belongs to the step
      await new Promise<void>((resolve) => {
        const afterwards = (): void => {
          setTimeout(resolve, 100);
        };
        requestAnimationFrame(() => {
          requestAnimationFrame(afterwards);
        });
      });
    },
    [step, part, count] as const,
  );
  const work = (await workOf(tab)) - before;
  const isDone = await tab.page.evaluate(([name, many]) => bench.check[name](many), [
    step,
    count,
  ] as const);
  if (!isDone) throw new Error(`${part} ${String(count)}: "${step}" changed nothing`);
  return work;
}

type Run = { work: Partial<Record<Step, number>>; memory: number; elements: number };

const once = (browser: Browser, url: string, scene: Scene): Promise<Run> =>
  withTab(browser, async (tab) => {
    await tab.page.goto(url);
    await tab.page.waitForFunction(() => 'bench' in globalThis);
    await tab.page.waitForTimeout(100);
    const empty = await heapOf(tab);
    const work: Run['work'] = {};
    let memory = Number.NaN;
    let elements = Number.NaN;
    // oxlint-disable-next-line no-restricted-syntax -- each step starts from what the one before left
    for (const step of scene.steps) {
      // oxlint-disable-next-line no-await-in-loop -- one after the other
      work[step] = await timed(tab, step, scene);
      if (step === 'show') {
        // oxlint-disable-next-line no-await-in-loop -- one after the other
        memory = (await heapOf(tab)) - empty;
        // oxlint-disable-next-line no-await-in-loop -- one after the other
        const [count, hasAll] = await tab.page.evaluate(
          (many) => [document.querySelectorAll('#root *').length, bench.check.all(many)] as const,
          scene.count,
        );
        if (hasAll === (scene.isVirtual ?? false))
          throw new Error(`${scene.part}: ${hasAll ? 'drew all rows' : 'left rows out'}`);
        elements = count;
      }
    }
    return { work, memory, elements };
  });

function rowOf({ id, scene, runs }: { id: string; scene: Scene; runs: readonly Run[] }): ManyRow {
  const steps = scene.steps.map(
    (step) => [step, spreadOf(runs.map(({ work }) => work[step] ?? Number.NaN))] as const,
  );
  return {
    id,
    part: scene.part,
    memory: spreadOf(runs.map(({ memory }) => memory)),
    elements: runs[0]?.elements ?? Number.NaN,
    ...Object.fromEntries(steps),
  };
}

export async function measureMany(
  browser: Browser,
  runsOf: readonly { id: string; folder: string; scene: Scene }[],
  rounds: number,
): Promise<ManyRow[]> {
  const all = await Promise.all(
    runsOf.map(async (one) => ({ ...one, server: await serve(one.folder), runs: [] as Run[] })),
  );
  // oxlint-disable-next-line no-restricted-syntax -- one after the other
  for (const round of Array.from({ length: rounds }).keys()) {
    // oxlint-disable-next-line no-restricted-syntax -- one after the other
    for (const { server, scene, runs } of turned(all, round)) {
      // oxlint-disable-next-line no-await-in-loop -- two at once would share the processor
      runs.push(await once(browser, server.url.href, scene));
    }
  }
  await Promise.all(all.map(({ server }) => server.stop(true)));
  return all.map(rowOf);
}
