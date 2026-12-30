/** How a library draws on a server when it needs nothing special */
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';

export const draw = (page: ReactNode): string => renderToString(page);
