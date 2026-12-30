/** What the Ant Design guide says for a server: collect the styles, and put them in front of the page */
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';

export function draw(page: ReactNode): string {
  const cache = createCache();
  const html = renderToString(<StyleProvider cache={cache}>{page}</StyleProvider>);
  return extractStyle(cache) + html;
}
