/** 新しいブラウザで、最初に来る・もう一度来る・つながらずに来る・新しい版が出たあとに来る、を順にする */
import { cp } from 'node:fs/promises';

import type { Browser, Page } from 'playwright-core';

import type { Values } from '../shared/rounds';
import { serve } from './serve';
import { distOf, filesIn } from './site';

/** 画面のファイルが全部ブラウザに残り、つながらなくても開けるようになるのを待つ。来てからのミリ秒 */
const kept = (page: Page, names: readonly string[]): Promise<number> =>
  page.evaluate(async (paths) => {
    const missing = async (): Promise<boolean> => {
      const found = await Promise.all(
        paths.map((path) => caches.match(path, { ignoreSearch: true })),
      );
      return found.includes(undefined);
    };
    const end = performance.now() + 60_000;
    // oxlint-disable-next-line no-restricted-syntax -- 残るまで待つ
    while (await missing()) {
      if (performance.now() > end) throw new Error('not kept');
      await new Promise((resolve) => {
        setTimeout(resolve, 10);
      });
    }
    await navigator.serviceWorker.ready;
    return performance.now();
  }, names);
async function load(page: Page, url: string): Promise<number> {
  await page.goto(url);
  const handle = await page.waitForFunction(() => globalThis.loaded);
  return (await handle.jsonValue()) ?? Number.NaN;
}
const assetsIn = async (tool: string): Promise<string[]> =>
  (await filesIn(distOf(tool)))
    .filter((name) => name.startsWith('assets/'))
    .map((name) => `/${name}`);

/** `next` は、部品を 1 つだけ変えた次の版。`none` は PWA にしていないので、残すことに関わるものは測らない */
export async function visit(browser: Browser, tool: string, next: string): Promise<Values> {
  const folder = `${distOf(tool)}-served`;
  await cp(distOf(tool), folder, { recursive: true, force: true });
  const site = await serve(folder);
  const context = await browser.newContext();
  try {
    const found: Values = {};
    const first = await context.newPage();
    found['firstLoad'] = await load(first, site.url);
    if (tool !== 'none') {
      found['ready'] = await kept(first, await assetsIn(tool));
      // 登録のあとの細かい取得が終わるまで
      await Bun.sleep(1000);
    }
    const { requests, sent } = site.took();
    found['requests'] = requests;
    found['sent'] = sent;
    await first.close();

    const second = await context.newPage();
    found['secondLoad'] = await load(second, site.url);
    await second.close();
    if (tool === 'none') return found;

    await context.setOffline(true);
    site.down(true);
    const offline = await context.newPage();
    found['offlineLoad'] = await load(offline, site.url);
    await offline.close();
    await context.setOffline(false);
    site.down(false);

    // 前の版のファイルは残したまま、次の版を置く
    await cp(distOf(next), folder, { recursive: true, force: true });
    site.took();
    const updating = await context.newPage();
    await load(updating, site.url);
    found['updateReady'] = await kept(updating, await assetsIn(next));
    await Bun.sleep(1000);
    const update = site.took();
    found['updateRequests'] = update.requests;
    found['updateSent'] = update.sent;
    return found;
  } finally {
    await context.close();
    await site.stop();
  }
}
