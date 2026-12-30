/** Chrome with a page of its own for each run, and what it says about its own work */
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { chromium, type Browser, type CDPSession, type Page } from 'playwright-core';

export const openChrome = (): Promise<Browser> => {
  const path = process.env['CHROME_PATH'];
  return chromium.launch(path === undefined ? { channel: 'chrome' } : { executablePath: path });
};

const TYPES = { js: 'text/javascript', css: 'text/css' } as const;

/** Serves a folder of `build.ts`, gzipped, with a page around it. The files are read once, before the runs */
export async function serve(folder: string): Promise<Bun.Server<undefined>> {
  const files = await Promise.all(
    (['js', 'css'] as const).map(async (kind) => {
      const file = Bun.file(join(folder, `app.${kind}`));
      const body = (await file.exists()) ? gzipSync(await file.bytes(), { level: 9 }) : null;
      return [`/app.${kind}`, { body, type: TYPES[kind] }] as const;
    }),
  );
  const found = new Map<string, (typeof files)[number][1]>(
    files.filter(([, { body }]) => body !== null),
  );
  const css = found.has('/app.css') ? '<link rel="stylesheet" href="/app.css">' : '';
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><title>bench</title>${css}<script type="module" src="/app.js"></script><body><div id="root"></div></body></html>`;
  return Bun.serve({
    port: 0,
    fetch(request) {
      const file = found.get(new URL(request.url).pathname);
      if (file === undefined)
        return new Response(html, { headers: { 'content-type': 'text/html' } });
      return new Response(file.body, {
        headers: { 'content-type': file.type, 'content-encoding': 'gzip' },
      });
    },
  });
}

export type Tab = { page: Page; cdp: CDPSession };

/** A new tab in a profile of its own, without a cache. An error in the page stops the run */
export async function withTab<T>(browser: Browser, run: (tab: Tab) => Promise<T>): Promise<T> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    const result = await run({ page, cdp });
    if (errors[0] !== undefined) throw errors[0];
    return result;
  } finally {
    await context.close();
  }
}

/** How long the main thread has worked since the tab opened, in ms: scripts, styles, layout and paint */
export async function workOf({ cdp }: Tab): Promise<number> {
  const { metrics } = await cdp.send('Performance.getMetrics');
  return (metrics.find(({ name }) => name === 'TaskDuration')?.value ?? Number.NaN) * 1000;
}

/** What JavaScript holds after everything unused is thrown away, in MB */
export async function heapOf({ cdp }: Tab): Promise<number> {
  await cdp.send('HeapProfiler.collectGarbage');
  const { usedSize } = await cdp.send('Runtime.getHeapUsage');
  return usedSize / 1e6;
}
