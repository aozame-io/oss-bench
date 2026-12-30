/**
 * The numbers count only if the build really holds the catalog: every story of the first copy is
 * opened alone in Chrome, and must show something inside the theme wrapper (.app-root). For the
 * larger suites the last copy's stories are opened instead of all of them.
 */
import path from 'node:path';

import { launch, serve } from '../../lib/browser';
import { projectDir, stories } from '../project';
import type { StoryRef, Suite } from '../tools';

export async function verify(suite: Suite): Promise<Record<string, unknown>> {
  const all = stories(suite);
  const perCopy = all.length / suite.copies;
  const list = suite.copies === 1 ? all : all.slice(-perCopy);
  const browser = await launch();
  const result: Record<string, unknown> = {};
  try {
    for (const tool of suite.tools) {
      const server = serve(path.join(projectDir(suite, tool), tool.build.out));
      const context = await browser.newContext();
      const failed: string[] = [];
      const check = async (s: StoryRef): Promise<void> => {
        const page = await context.newPage();
        await page.goto(tool.storyUrl(server.url, s)).catch(() => undefined);
        const end = Date.now() + 15_000;
        let ok = false;
        while (!ok && Date.now() < end) {
          const found = await Promise.all(page.frames().map((f) => f.$('.app-root > *').catch(() => null)));
          ok = found.some((el) => el !== null);
          if (!ok) await Bun.sleep(30);
        }
        if (!ok) failed.push(`${s.title} / ${s.name}`);
        await page.close();
      };
      // Nothing is timed here: 8 pages at once
      const queue = [...list];
      await Promise.all(
        Array.from({ length: 8 }, async () => {
          for (let s = queue.shift(); s !== undefined; s = queue.shift()) await check(s);
        }),
      );
      await context.close();
      server.stop();
      result[tool.name] = { stories: all.length, checked: list.length, rendered: list.length - failed.length, failed };
      console.log(`  verify ${tool.name}: ${String(list.length - failed.length)}/${String(list.length)}`);
    }
  } finally {
    await browser.close();
  }
  return result;
}
