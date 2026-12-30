/** @jsxRuntime automatic */
/** @jsxImportSource hono/jsx/dom */
import { render } from 'hono/jsx/dom';

import { Kinds } from '#kinds';

const Page = Kinds as () => null;
const root = document.querySelector<HTMLElement>('#root');
if (root) render(<Page />, root);
