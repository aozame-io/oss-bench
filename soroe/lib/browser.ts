/** Headless Chrome for every bench, and a static file server that counts what it sends. */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { chromium, type Browser } from 'playwright';

/** PW_CHROMIUM names another Chrome than the one Playwright installed. */
export const chromePath = (): string => process.env['PW_CHROMIUM'] ?? chromium.executablePath();
export const launch = (): Promise<Browser> => chromium.launch({ executablePath: chromePath() });

export type Served = {
  readonly url: string;
  /** Requests answered and bytes sent (gzip) since the last reset. */
  readonly sent: () => { requests: number; bytes: number };
  readonly reset: () => void;
  readonly stop: () => void;
};

const COMPRESSED = /\.(?:html|js|mjs|css|json|svg|txt|map)$/u;

/** Serves one build as a CDN would: gzip for text, index.html for folders and for app routes. */
export function serve(dir: string): Served {
  const root = path.resolve(dir);
  const gz = new Map<string, Uint8Array<ArrayBuffer>>();
  let requests = 0;
  let bytes = 0;
  const server = Bun.serve({
    port: 0,
    idleTimeout: 60,
    fetch(req) {
      let file = path.join(root, decodeURIComponent(new URL(req.url).pathname));
      if (file !== root && !file.startsWith(root + path.sep)) return new Response('forbidden', { status: 403 });
      if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!existsSync(file) && path.extname(file) === '') file = path.join(root, 'index.html');
      requests += 1;
      if (!existsSync(file)) return new Response('not found', { status: 404 });
      const type = Bun.file(file).type;
      if (!COMPRESSED.test(file)) {
        bytes += statSync(file).size;
        return new Response(Bun.file(file));
      }
      const body = gz.get(file) ?? Bun.gzipSync(readFileSync(file));
      gz.set(file, body);
      bytes += body.byteLength;
      return new Response(body, { headers: { 'content-type': type, 'content-encoding': 'gzip' } });
    },
  });
  return {
    url: `http://localhost:${String(server.port)}`,
    sent: () => ({ requests, bytes }),
    reset: () => {
      requests = 0;
      bytes = 0;
    },
    stop: () => void server.stop(true),
  };
}
