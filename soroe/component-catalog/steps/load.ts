/**
 * Opening the built catalog for the first time: gzip bytes and requests until the network is quiet,
 * and the time until the first story shows, on a line of 10 Mbit/s with 40 ms of latency.
 */
import path from 'node:path';

import { launch, serve } from '../../lib/browser';
import { stat } from '../../lib/stats';
import { projectDir, stories } from '../project';
import type { Suite } from '../tools';
import { turn } from './build';
import { waitFor } from './dev';

export async function load(suite: Suite, rounds: number): Promise<Record<string, unknown>> {
  const first = stories(suite)[0]!;
  const browser = await launch();
  const got = new Map(suite.tools.map((t) => [t.name, { ms: [] as number[], bytes: 0, requests: 0 }]));
  try {
    for (let round = 0; round <= rounds; round += 1) {
      for (const tool of turn(suite.tools, round)) {
        const server = serve(path.join(projectDir(suite, tool), tool.build.out));
        const context = await browser.newContext();
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.emulateNetworkConditions', {
          offline: false,
          latency: 40,
          downloadThroughput: 10e6 / 8,
          uploadThroughput: 10e6 / 8,
        });
        const t0 = performance.now();
        await page.goto(tool.uiUrl(server.url, first), { waitUntil: 'commit' });
        const ms = (await waitFor(page, '.app-root .btn', 60_000)) - t0;
        await page.waitForLoadState('networkidle');
        await Bun.sleep(500);
        const g = got.get(tool.name)!;
        if (round > 0) g.ms.push(ms);
        Object.assign(g, server.sent());
        await context.close();
        server.stop();
      }
    }
  } finally {
    await browser.close();
  }
  return Object.fromEntries(
    [...got].map(([name, g]) => [name, { first_story_ms: stat(g.ms), gzip_bytes: g.bytes, requests: g.requests }]),
  );
}
