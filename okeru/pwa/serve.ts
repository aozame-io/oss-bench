/** できたフォルダーを配り、届けた数と大きさを数えるサーバー。返事ごとに `DELAY` ミリ秒待ち、離れたサーバーの代わりにする */
import { join } from 'node:path';

export const DELAY = 20;
export type Site = {
  readonly url: string;
  /** 前に聞いてから届けた数と、中身の大きさ（KB） */
  readonly took: () => { requests: number; sent: number };
  /** つながらない代わり。何を聞かれても断る */
  readonly down: (isDown: boolean) => void;
  readonly stop: () => Promise<void>;
};
export async function serve(folder: string): Promise<Site> {
  let requests = 0;
  let sent = 0;
  let refuses = false;
  const server = Bun.serve({
    port: 0,
    fetch: async (request) => {
      const { pathname } = new URL(request.url);
      const file = Bun.file(join(folder, pathname === '/' ? 'index.html' : pathname));
      await Bun.sleep(DELAY);
      requests += 1;
      if (refuses) return new Response('down', { status: 503 });
      if (!(await file.exists())) return new Response('not found', { status: 404 });
      const bytes = await file.bytes();
      const tag = `"${Bun.hash(bytes).toString(36)}"`;
      const headers = {
        'content-type': file.type,
        etag: tag,
        // 名前に中身の印が付くものだけ、聞かずに使ってよい
        'cache-control': pathname.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      };
      if (request.headers.get('if-none-match') === tag)
        return new Response(undefined, { status: 304, headers });
      const isText = /javascript|css|html|json/u.test(file.type);
      const body = isText ? Bun.gzipSync(bytes) : bytes;
      sent += body.byteLength;
      return new Response(body, {
        headers: isText ? { ...headers, 'content-encoding': 'gzip' } : headers,
      });
    },
  });
  await Promise.resolve();
  return {
    url: server.url.href,
    took: () => {
      const told = { requests, sent: sent / 1024 };
      requests = 0;
      sent = 0;
      return told;
    },
    down: (isDown) => {
      refuses = isDown;
    },
    stop: () => server.stop(true),
  };
}
