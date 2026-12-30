/** The first display of the screen with 12 kinds of components, on a slow phone and a slow network */
import type { Browser } from 'playwright-core';

import { serve, withTab, workOf } from './chrome';
import { spreadOf, turned, type Spread } from './statistics';

/** The "Slow 4G" of Lighthouse, and a processor 4 times slower than this machine */
export const SLOW = { latency: 150, kilobitsPerSecond: 1600, processor: 4 } as const;

export type Load = { shown: Spread; work: Spread };

function once(
  browser: Browser,
  url: string,
  isStyled: boolean,
): Promise<{ shown: number; work: number }> {
  return withTab(browser, async (tab) => {
    const { page, cdp } = tab;
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: SLOW.latency,
      downloadThroughput: (SLOW.kilobitsPerSecond * 1000) / 8,
      uploadThroughput: (SLOW.kilobitsPerSecond * 1000) / 8,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW.processor });
    await page.goto(url);
    await page.getByText('Two coffees').waitFor();
    const button = await page.getByRole('button', { name: 'Leave' }).boundingBox();
    if (isStyled && (button?.height ?? 0) < 28) throw new Error(`${url}: the styles are missing`);
    const shown = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          new PerformanceObserver((list) => {
            const [entry] = list.getEntriesByName('first-contentful-paint');
            if (entry !== undefined) resolve(entry.startTime);
          }).observe({ type: 'paint', buffered: true });
        }),
    );
    await page.waitForTimeout(300);
    return { shown, work: await workOf(tab) };
  });
}

export async function measureLoad(
  browser: Browser,
  folders: ReadonlyMap<string, string>,
  rounds: number,
): Promise<Record<string, Load>> {
  const servers = await Promise.all(
    [...folders].map(async ([id, folder]) => ({
      id,
      server: await serve(folder),
      runs: [] as Awaited<ReturnType<typeof once>>[],
    })),
  );
  // One at a time: two at once would share the processor
  // oxlint-disable-next-line no-restricted-syntax -- one after the other
  for (const round of Array.from({ length: rounds }).keys()) {
    // oxlint-disable-next-line no-restricted-syntax -- one after the other
    for (const { id, server, runs } of turned(servers, round)) {
      // oxlint-disable-next-line no-await-in-loop -- one after the other
      runs.push(await once(browser, server.url.href, id !== 'html'));
    }
  }
  await Promise.all(servers.map(({ server }) => server.stop(true)));
  return Object.fromEntries(
    servers.map(({ id, runs }) => [
      id,
      {
        shown: spreadOf(runs.map(({ shown }) => shown)),
        work: spreadOf(runs.map(({ work }) => work)),
      },
    ]),
  );
}
