/** MUI and Chakra UI: a cache of its own for each request, so that each style is in the page once */
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';

export const draw = (page: ReactNode): string =>
  renderToString(<CacheProvider value={createCache({ key: 'css' })}>{page}</CacheProvider>);
